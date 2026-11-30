// Shared pure helpers for BABEL

export function getTodayISO() {
  return new Date().toISOString().split('T')[0];
}

export function addDaysISO(days, baseDateStr) {
  const base = baseDateStr ? new Date(`${baseDateStr}T00:00:00Z`) : new Date();
  base.setUTCDate(base.getUTCDate() + days);
  return base.toISOString().split('T')[0];
}

export function isWordDue(nextReview, todayISO) {
  if (!nextReview) return false;
  return nextReview <= todayISO;
}

/**
 * Single source of truth for session scoring.
 * `results` items: { correct, score, hintsUsed, hintCost }
 * `score` is already net of power-up costs, so hintCost is reported
 * for the breakdown without being deducted a second time.
 */
export function computeSessionTotals(results = []) {
  const total = results.length;
  const correct = results.filter(r => r.correct).length;
  const baseScore = results.reduce((sum, r) => sum + (r.score || 0), 0);
  const hintCost = results.reduce((sum, r) => sum + (r.hintCost || 0), 0);
  const hintsUsed = results.reduce((sum, r) => sum + (r.hintsUsed || 0), 0);
  const timeBonus = correct > 0 ? Math.round((correct / Math.max(total, 1)) * 150) : 0;
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
  const accuracyBonus = Math.round(accuracy * 8);
  const finalScore = Math.max(baseScore + accuracyBonus + timeBonus, 0);

  return {
    total,
    correct,
    baseScore,
    grossScore: baseScore + hintCost,
    hintCost,
    hintsUsed,
    timeBonus,
    accuracy,
    accuracyBonus,
    finalScore,
    xpGained: Math.round(finalScore / 10),
  };
}

/** Add XP and roll over as many levels as earned, preserving cumulative XP. */
export function applyXp(player, xp) {
  if (!xp || xp <= 0) return player;
  let experience = player.experience + xp;
  let level = player.level;
  let experienceToNext = player.experienceToNext;
  while (experience >= experienceToNext) {
    level += 1;
    experienceToNext += 2000;
  }
  return { ...player, experience, level, experienceToNext };
}

export function computeSessionGrade(accuracy) {
  if (accuracy >= 80) return { grade: 'S', label: 'Masterful', color: 'var(--clr-gold)' };
  if (accuracy >= 60) return { grade: 'A', label: 'Strong Work', color: 'var(--clr-success)' };
  if (accuracy >= 40) return { grade: 'B', label: 'Solid Effort', color: 'var(--clr-accent)' };
  return { grade: 'C', label: 'Keep Practicing', color: 'var(--clr-warning)' };
}

export const LANGUAGE_META = {
  fi: { name: 'Finnish', code: 'FI', color: 'var(--lang-fi)' },
  es: { name: 'Spanish', code: 'ES', color: 'var(--lang-es)' },
  fr: { name: 'French',  code: 'FR', color: 'var(--lang-fr)' },
  de: { name: 'German',  code: 'DE', color: 'var(--lang-de)' },
  en: { name: 'English', code: 'EN', color: 'var(--lang-en)' },
};
