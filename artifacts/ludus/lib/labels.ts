/**
 * Centralised copy maps so home/edit-profile/profile/onboarding render the
 * same human-readable strings for the same enum value.
 *
 * Keep this file dependency-free at runtime — it is imported by both UI
 * screens and analytics-friendly helpers.
 */

export interface WorkoutCopy {
  nameLight: string;
  nameBold: string;
  tag: string;
  duration: string;
}

export function workoutCopy(focus: string | undefined, mins: number): WorkoutCopy {
  const duration = `${Math.max(1, Math.round(mins))} MIN`;
  const f = (focus ?? '').toLowerCase();
  if (f === 'conditioning' || f === 'cardio') {
    return { nameLight: 'Engine /', nameBold: 'Cardio', tag: 'CONDITIONING', duration };
  }
  if (
    f === 'push' || f === 'pull' || f === 'legs' ||
    f === 'strength' || f === 'upper' || f === 'lower' || f === 'full_body'
  ) {
    return {
      nameLight: 'Power /',
      nameBold: 'Strength',
      tag: f.toUpperCase().replace('_', ' '),
      duration,
    };
  }
  if (f === 'mobility' || f === 'recovery') {
    return { nameLight: 'Flow /', nameBold: 'Mobility', tag: 'MOBILITY', duration };
  }
  return { nameLight: 'Foundations /', nameBold: 'All-Round', tag: 'ALL-ROUND', duration };
}

export function getTierLabel(score: number, tier?: string): string {
  if (tier) return tier;
  if (score >= 85) return 'CHAMPION';
  if (score >= 70) return 'WARRIOR';
  if (score >= 55) return 'GLADIATOR';
  return 'RECRUIT';
}

export const GOAL_LABEL: Record<string, string> = {
  strength: 'Get stronger',
  fat_loss: 'Burn fat / lean out',
  endurance: 'Build endurance',
  wellness: 'Feel better overall',
};

export const LEVEL_LABEL: Record<string, string> = {
  starting: 'Starting from scratch',
  some_weeks: 'I train some weeks',
  consistent: "I'm consistent",
};

export const EQUIPMENT_LABEL: Record<string, string> = {
  bodyweight: 'Just my body',
  basic: 'Basic gear (bands, DBs)',
  full_gym: 'Full home gym',
};
