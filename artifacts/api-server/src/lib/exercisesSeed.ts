import { db, exercises, type InsertExercise } from "@workspace/db";
import { EXERCISES } from "@workspace/coach-engine";
import { logger } from "./logger";

let seededInProcess = false;

export async function seedSystemExercises(): Promise<void> {
  if (seededInProcess) return;
  seededInProcess = true;
  try {
    for (const e of EXERCISES) {
      const row: InsertExercise = {
        id: e.id,
        name: e.name,
        category: e.category,
        pattern: e.pattern,
        equipment: e.equipment as string[],
        difficulty: e.difficulty,
        isCompound: e.isCompound,
        reps: e.reps,
        imageUrl: e.imageUrl ?? null,
        scaler: e.scaler ?? null,
        clubbaTags: e.clubbaTags as string[],
        cues: e.cues,
        regressions: e.regressions,
        alternatives: e.alternatives,
        createdBy: null,
        isSystem: true,
      };
      await db
        .insert(exercises)
        .values(row)
        .onConflictDoUpdate({
          target: exercises.id,
          // Re-sync system rows on every boot so catalog edits in code reach
          // the DB without a manual migration. User-owned rows (isSystem=false)
          // are unaffected because they have non-conflicting ids.
          set: {
            name: row.name,
            category: row.category,
            pattern: row.pattern,
            equipment: row.equipment,
            difficulty: row.difficulty,
            isCompound: row.isCompound,
            reps: row.reps,
            imageUrl: row.imageUrl,
            scaler: row.scaler,
            clubbaTags: row.clubbaTags,
            cues: row.cues,
            regressions: row.regressions,
            alternatives: row.alternatives,
            isSystem: true,
            updatedAt: new Date(),
          },
        });
    }
    logger.info({ count: EXERCISES.length }, "system exercises seeded");
  } catch (err) {
    seededInProcess = false;
    logger.error({ err }, "failed to seed system exercises");
  }
}
