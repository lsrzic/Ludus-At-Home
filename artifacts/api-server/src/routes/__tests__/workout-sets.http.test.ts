import { after, before, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import express, { type Express, type Request, type Response, type NextFunction } from "express";
import request from "supertest";
import { eq, inArray } from "drizzle-orm";
import {
  db,
  users,
  profiles,
  workoutSets,
  workoutSetRounds,
  sessions,
  sessionExercises,
  type User,
  // eslint-disable-next-line import/extensions -- run via `tsx --test` which requires the .ts extension; tsconfig excludes *.test.ts.
} from "@workspace/db";
// eslint-disable-next-line import/extensions
import workoutSetsRouter from "../workout-sets.ts";
// eslint-disable-next-line import/extensions
import { seedSystemExercises } from "../../lib/exercisesSeed.ts";

// --- Test app -------------------------------------------------------------
//
// Mounts the real workout-sets router behind a test auth shim that injects
// `req.user` from an `x-test-user-id` header. The shared `requireAuth`
// middleware short-circuits when `req.user` is already populated (see
// middlewares/auth.ts), so the rest of the route runs untouched against the
// real database.

function makeTestApp(): Express {
  const app = express();
  app.use(express.json());
  app.use(async (req: Request, res: Response, next: NextFunction) => {
    const id = req.header("x-test-user-id");
    if (id) {
      const row = (await db.select().from(users).where(eq(users.id, id)).limit(1))[0];
      if (row) req.user = row;
    }
    next();
  });
  app.use(workoutSetsRouter);
  return app;
}

// --- Test fixtures --------------------------------------------------------

const TEST_USER_PREFIX = "test:t60:";

async function createTestUser(role: "member" | "coach"): Promise<User> {
  const externalId = `${TEST_USER_PREFIX}${role}:${crypto.randomUUID()}`;
  const [user] = await db.insert(users).values({ externalId }).returning();
  await db.insert(profiles).values({
    userId: user.id,
    name: `T60 ${role}`,
    level: "intermediate",
    goal: "hybrid",
    equipment: ["bodyweight"],
    tier: role === "coach" ? "pro" : "free",
    trainingDays: "3",
    sessionDuration: "30",
    primaryGoal: "general",
    consistency: "consistent",
    planSummary: "test",
    planFocus: "test",
    coachSignOff: "test",
    role,
  });
  return user;
}

function makeRound(n: number, exerciseId: string, withCoachFields = true) {
  return {
    roundNumber: n,
    exerciseId,
    cues: withCoachFields ? [`cue for round ${n}`] : [],
    regressions: withCoachFields ? [`regression ${n}`] : [],
    alternatives: withCoachFields ? ["c2"] : [],
  };
}

function makeBody(
  exerciseId: string,
  overrides: Record<string, unknown> = {},
  withCoachFields = true,
) {
  return {
    scope: "member",
    name: `T60 Set ${Date.now()}`,
    outcome: "strength",
    level: "intermediate",
    format: "tabata",
    published: false,
    rounds: Array.from({ length: 8 }, (_, i) =>
      makeRound(i + 1, exerciseId, withCoachFields),
    ),
    ...overrides,
  };
}

// --- Cleanup --------------------------------------------------------------

const createdUserIds = new Set<string>();
function track(u: User) {
  createdUserIds.add(u.id);
  return u;
}

async function cleanup() {
  if (createdUserIds.size === 0) return;
  const ids = [...createdUserIds];
  // Cascade via FKs would clean these, but we delete sessions/sets first
  // explicitly to keep ordering deterministic across schema changes.
  const userSets = await db
    .select({ id: workoutSets.id })
    .from(workoutSets)
    .where(inArray(workoutSets.ownerId, ids));
  if (userSets.length > 0) {
    const setIds = userSets.map((s) => s.id);
    await db.delete(workoutSetRounds).where(inArray(workoutSetRounds.setId, setIds));
    await db.delete(workoutSets).where(inArray(workoutSets.id, setIds));
  }
  const userSessions = await db
    .select({ id: sessions.id })
    .from(sessions)
    .where(inArray(sessions.userId, ids));
  if (userSessions.length > 0) {
    const sessIds = userSessions.map((s) => s.id);
    await db.delete(sessionExercises).where(inArray(sessionExercises.sessionId, sessIds));
    await db.delete(sessions).where(inArray(sessions.id, sessIds));
  }
  await db.delete(profiles).where(inArray(profiles.userId, ids));
  await db.delete(users).where(inArray(users.id, ids));
  createdUserIds.clear();
}

// --- Tests ----------------------------------------------------------------

describe("workout-sets HTTP gating", () => {
  let app: Express;
  let member: User;
  let coach: User;
  const exerciseId = "c1"; // Burpees, from the seeded system catalog

  before(async () => {
    app = makeTestApp();
    await seedSystemExercises();
  });

  beforeEach(async () => {
    member = track(await createTestUser("member"));
    coach = track(await createTestUser("coach"));
  });

  after(async () => {
    await cleanup();
  });

  // -- Authoring (POST /workout-sets) --------------------------------------

  it("rejects free members trying to author a non-Tabata Set with 402 format_locked_pro", async () => {
    const res = await request(app)
      .post("/workout-sets")
      .set("x-test-user-id", member.id)
      .send(makeBody(exerciseId, { format: "amrap" }));
    assert.equal(res.status, 402);
    assert.equal(res.body.error, "format_locked_pro");
  });

  it("rejects members trying to author a coach-scope Set with 403 coach_only", async () => {
    const res = await request(app)
      .post("/workout-sets")
      .set("x-test-user-id", member.id)
      .send(makeBody(exerciseId, { scope: "coach" }));
    assert.equal(res.status, 403);
    assert.equal(res.body.error, "coach_only");
  });

  it("rejects members trying to publish (member scope, published=true) with 403 member_cannot_publish", async () => {
    const res = await request(app)
      .post("/workout-sets")
      .set("x-test-user-id", member.id)
      .send(makeBody(exerciseId, { scope: "member", published: true }));
    assert.equal(res.status, 403);
    assert.equal(res.body.error, "member_cannot_publish");
  });

  it("strips cues, regressions, and alternatives from a member's POST response", async () => {
    const res = await request(app)
      .post("/workout-sets")
      .set("x-test-user-id", member.id)
      .send(makeBody(exerciseId));
    assert.equal(res.status, 200);
    for (const round of res.body.rounds) {
      assert.deepEqual(round.cues, []);
      assert.deepEqual(round.regressions, []);
      assert.deepEqual(round.alternatives, []);
    }
  });

  it("preserves cues/regressions/alternatives on a coach's POST response", async () => {
    const res = await request(app)
      .post("/workout-sets")
      .set("x-test-user-id", coach.id)
      .send(makeBody(exerciseId, { scope: "coach", published: true }));
    assert.equal(res.status, 200);
    assert.ok(res.body.rounds[0].cues.length > 0);
    assert.ok(res.body.rounds[0].regressions.length > 0);
    assert.ok(res.body.rounds[0].alternatives.length > 0);
  });

  it("rejects non-Tabata formats for everyone in v1, including coaches", async () => {
    const res = await request(app)
      .post("/workout-sets")
      .set("x-test-user-id", coach.id)
      .send(makeBody(exerciseId, { format: "amrap" }));
    assert.equal(res.status, 402);
    assert.equal(res.body.error, "format_locked_pro");
  });

  // -- Reading a published coach Set as a free member ----------------------

  it("strips cues/regressions/alternatives when a member reads a published coach Set", async () => {
    // Coach authors a published Set with cues etc.
    const created = await request(app)
      .post("/workout-sets")
      .set("x-test-user-id", coach.id)
      .send(makeBody(exerciseId, { scope: "coach", published: true }))
      .expect(200);

    // Sanity: coach owner sees their own coach fields.
    const coachView = await request(app)
      .get(`/workout-sets/${created.body.id}`)
      .set("x-test-user-id", coach.id)
      .expect(200);
    assert.ok(coachView.body.rounds[0].cues.length > 0);

    // Member reading the same Set must NOT see coach fields.
    const memberView = await request(app)
      .get(`/workout-sets/${created.body.id}`)
      .set("x-test-user-id", member.id)
      .expect(200);
    for (const round of memberView.body.rounds) {
      assert.deepEqual(round.cues, [], "cues must be stripped for free member");
      assert.deepEqual(round.regressions, [], "regressions must be stripped for free member");
      assert.deepEqual(round.alternatives, [], "alternatives must be stripped for free member");
    }
  });

  it("strips cues/regressions/alternatives in /workout-sets/coach list for free members", async () => {
    await request(app)
      .post("/workout-sets")
      .set("x-test-user-id", coach.id)
      .send(makeBody(exerciseId, { scope: "coach", published: true }))
      .expect(200);

    const memberList = await request(app)
      .get("/workout-sets/coach")
      .set("x-test-user-id", member.id)
      .expect(200);
    assert.ok(memberList.body.sets.length > 0);
    for (const set of memberList.body.sets) {
      for (const round of set.rounds) {
        assert.deepEqual(round.cues, []);
        assert.deepEqual(round.regressions, []);
        assert.deepEqual(round.alternatives, []);
      }
    }
  });

  // -- Playing a published coach Set as a free member ----------------------

  it("strips coach cue 'notes' from launched session when a free member plays a Pro Set", async () => {
    const created = await request(app)
      .post("/workout-sets")
      .set("x-test-user-id", coach.id)
      .send(makeBody(exerciseId, { scope: "coach", published: true }))
      .expect(200);

    // Coach launching their own published Set keeps the cue notes.
    const coachLaunch = await request(app)
      .post(`/workout-sets/${created.body.id}/launch`)
      .set("x-test-user-id", coach.id)
      .expect(200);
    const coachNotes = coachLaunch.body.rounds.flatMap((r: { exercises: { prescription: { notes?: string } }[] }) =>
      r.exercises.map((e) => e.prescription.notes),
    );
    assert.ok(coachNotes.some((n: string | undefined) => typeof n === "string" && n.length > 0));

    // Free member launching the same Set must not receive cue notes.
    const memberLaunch = await request(app)
      .post(`/workout-sets/${created.body.id}/launch`)
      .set("x-test-user-id", member.id)
      .expect(200);
    for (const r of memberLaunch.body.rounds as { exercises: { prescription: { notes?: string } }[] }[]) {
      for (const e of r.exercises) {
        assert.equal(
          e.prescription.notes,
          undefined,
          "coach cue notes must not leak into a free member's launched session",
        );
      }
    }
  });
});
