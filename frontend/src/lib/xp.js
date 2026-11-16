// XP and levels (Makasi). Read back from the saved workouts every time, never stored: nothing
// new to sync, merge or back up, and editing or deleting a workout moves the total with it.
//
// A finished session is worth XP_WORKOUT, each completed work set XP_SET (warm-ups count for
// nothing) and each record set that day XP_PR. A session with no completed work set is worth 0.
// Level n starts at levelStart(n): 0, 200, 600, 1200, 2000… each level 200 XP longer than the
// one before, so the first levels come in a session or two and the last ones take years.
import { hasCompletedWork, isWarmupRow } from './workout-model.js'

export const XP_WORKOUT = 50
export const XP_SET = 5
export const XP_PR = 25

/** XP one saved workout is worth. */
export function workoutXp(w) {
  if (!w || !Array.isArray(w.entries)) return 0
  let sets = 0
  for (const e of w.entries) {
    for (const s of (Array.isArray(e?.sets) ? e.sets : [])) {
      if (hasCompletedWork(s) && !isWarmupRow(s)) sets++
    }
  }
  if (!sets) return 0
  const prs = Array.isArray(w.prs) ? w.prs.length : 0
  return XP_WORKOUT + sets * XP_SET + prs * XP_PR
}

/** XP of every saved workout together. */
export function totalXp(workouts) {
  if (!Array.isArray(workouts)) return 0
  return workouts.reduce((sum, w) => sum + workoutXp(w), 0)
}

/** The XP at which level n (1-based) starts. */
export const levelStart = n => 100 * n * (n - 1)

/** Where a total stands: its level, how far into it, and what is left to the next. */
export function levelOf(xp) {
  const x = Math.max(0, Math.floor(Number(xp) || 0))
  let level = 1
  while (levelStart(level + 1) <= x) level++
  const from = levelStart(level)
  const to = levelStart(level + 1)
  return { level, xp: x, into: x - from, span: to - from, toNext: to - x, progress: (x - from) / (to - from) }
}

// The title each level range carries, as English source strings for t(). Ordered by the level
// it starts at.
export const RANKS = [
  [1, 'Rookie'],
  [3, 'Apprentice'],
  [6, 'Regular'],
  [10, 'Strong one'],
  [15, 'Athlete'],
  [20, 'Champion'],
  [30, 'Titan'],
  [40, 'Legend'],
]

/** The title of a level (an English source string). */
export function rankOf(level) {
  let name = RANKS[0][1]
  for (const [from, r] of RANKS) if (level >= from) name = r
  return name
}

/**
 * Whether a level-up should be celebrated: the level now is above the one this device last
 * showed. A device that has never shown one (null) celebrates nothing; it just starts counting.
 */
export function levelUpSince(seen, level) {
  const s = Number.parseInt(seen, 10)
  if (!Number.isFinite(s)) return false
  return level > s
}
