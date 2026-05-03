import { describe, it } from "node:test";
import assert from "node:assert/strict";
// eslint-disable-next-line import/extensions -- run via `tsx --test` which requires the .ts extension; tsconfig excludes *.test.ts.
import { gateInputPure, tabataRoundCountError } from "../workout-sets.ts";

type SetInput = Parameters<typeof gateInputPure>[0];

function makeRound(n: number, opts: Partial<SetInput["rounds"][number]> = {}) {
  return {
    roundNumber: n,
    exerciseId: "ex_pushup",
    prescribedReps: null,
    prescribedUnit: null,
    cues: opts.cues ?? ["keep elbows tucked"],
    regressions: opts.regressions ?? ["knees down"],
    alternatives: opts.alternatives ?? ["incline pushup"],
  };
}

function makeInput(overrides: Partial<SetInput> = {}): SetInput {
  return {
    scope: "member",
    name: "Test Set",
    outcome: "strength",
    level: "beginner",
    format: "tabata",
    published: false,
    rounds: Array.from({ length: 8 }, (_, i) => makeRound(i + 1)),
    ...overrides,
  };
}

describe("workout-sets gateInputPure (Pro gating)", () => {
  it("rejects free (non-coach) members who pick a non-Tabata format", () => {
    const input = makeInput({ format: "amrap" });
    const result = gateInputPure(input, false);
    assert.ok(result.error, "expected gating error");
    assert.equal(result.error?.status, 402);
    assert.equal(result.error?.body.error, "format_locked_pro");
  });

  it("also rejects coaches when they pick a non-Tabata format (v1 not implemented)", () => {
    // v1 only ships tabata; the gate is global, not just for free members.
    const input = makeInput({ format: "emom" });
    const result = gateInputPure(input, true);
    assert.equal(result.error?.body.error, "format_locked_pro");
  });

  it("rejects members who try to author a coach-scope set", () => {
    const input = makeInput({ scope: "coach" });
    const result = gateInputPure(input, false);
    assert.ok(result.error);
    assert.equal(result.error?.status, 403);
    assert.equal(result.error?.body.error, "coach_only");
  });

  it("allows coaches to author coach-scope sets", () => {
    const input = makeInput({ scope: "coach" });
    const result = gateInputPure(input, true);
    assert.equal(result.error, undefined);
    assert.equal(result.input.scope, "coach");
  });

  it("rejects member-scope sets that ask to be published", () => {
    const input = makeInput({ scope: "member", published: true });
    const result = gateInputPure(input, false);
    assert.equal(result.error?.status, 403);
    assert.equal(result.error?.body.error, "member_cannot_publish");
  });

  it("rejects coach-scope publish=true from a non-coach viewer (coach_only fires first)", () => {
    const input = makeInput({ scope: "coach", published: true });
    const result = gateInputPure(input, false);
    assert.equal(result.error?.body.error, "coach_only");
  });

  it("allows coaches to publish coach-scope sets", () => {
    const input = makeInput({ scope: "coach", published: true });
    const result = gateInputPure(input, true);
    assert.equal(result.error, undefined);
    assert.equal(result.input.published, true);
  });

  it("strips cues, regressions, and alternatives from non-coach writes", () => {
    const input = makeInput({
      rounds: Array.from({ length: 8 }, (_, i) =>
        makeRound(i + 1, {
          cues: ["secret coaching cue"],
          regressions: ["secret regression"],
          alternatives: ["secret_alt_id"],
        }),
      ),
    });
    const result = gateInputPure(input, false);
    assert.equal(result.error, undefined);
    for (const r of result.input.rounds) {
      assert.deepEqual(r.cues, []);
      assert.deepEqual(r.regressions, []);
      assert.deepEqual(r.alternatives, []);
    }
  });

  it("preserves cues, regressions, and alternatives for coach writes", () => {
    const input = makeInput({
      scope: "coach",
      rounds: Array.from({ length: 8 }, (_, i) =>
        makeRound(i + 1, {
          cues: ["brace your core"],
          regressions: ["band assist"],
          alternatives: ["ex_situp"],
        }),
      ),
    });
    const result = gateInputPure(input, true);
    assert.equal(result.error, undefined);
    assert.deepEqual(result.input.rounds[0]!.cues, ["brace your core"]);
    assert.deepEqual(result.input.rounds[0]!.regressions, ["band assist"]);
    assert.deepEqual(result.input.rounds[0]!.alternatives, ["ex_situp"]);
  });
});

describe("workout-sets tabataRoundCountError", () => {
  it("returns null for non-tabata formats (handled by format gate)", () => {
    const input = makeInput({ format: "amrap", rounds: [makeRound(1)] });
    assert.equal(tabataRoundCountError(input), null);
  });

  it("rejects tabata sets that don't have exactly 8 rounds", () => {
    const input = makeInput({ rounds: [makeRound(1), makeRound(2)] });
    const err = tabataRoundCountError(input);
    assert.equal(err?.status, 400);
    assert.equal(err?.body.error, "tabata_requires_8_rounds");
  });

  it("rejects tabata sets with duplicate or out-of-range round numbers", () => {
    const dupRounds = Array.from({ length: 8 }, (_, i) => makeRound(i + 1));
    dupRounds[7] = makeRound(1); // duplicate roundNumber=1
    const err = tabataRoundCountError(makeInput({ rounds: dupRounds }));
    assert.equal(err?.body.error, "tabata_invalid_round_numbers");
  });

  it("accepts a well-formed 8-round tabata set", () => {
    assert.equal(tabataRoundCountError(makeInput()), null);
  });
});
