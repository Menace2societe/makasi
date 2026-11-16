import { describe, it, expect } from 'vitest'
import { workoutXp, totalXp, levelStart, levelOf, rankOf, levelUpSince, XP_WORKOUT, XP_SET, XP_PR } from './xp.js'

const set = (o = {}) => ({ w: 60, r: 8, done: true, ...o })

describe('workoutXp', () => {
  it('pays the session, each completed work set and each record', () => {
    const w = { entries: [{ sets: [set(), set(), set({ done: false })] }, { sets: [set()] }], prs: [{ id: 'a' }] }
    expect(workoutXp(w)).toBe(XP_WORKOUT + 3 * XP_SET + XP_PR)
  })
  it('leaves warm-ups out', () => {
    const w = { entries: [{ sets: [set({ warmup: true }), set({ phase: 'warmup' }), set()] }] }
    expect(workoutXp(w)).toBe(XP_WORKOUT + XP_SET)
  })
  it('counts a single-arm set once a side is done', () => {
    const w = { entries: [{ sets: [{ sides: { L: { done: true }, R: { done: false } } }] }] }
    expect(workoutXp(w)).toBe(XP_WORKOUT + XP_SET)
  })
  it('gives nothing for a session without completed work, or junk', () => {
    expect(workoutXp({ entries: [{ sets: [set({ done: false })] }] })).toBe(0)
    expect(workoutXp({ entries: [] })).toBe(0)
    expect(workoutXp(null)).toBe(0)
    expect(workoutXp({ entries: 'x' })).toBe(0)
  })
  it('adds every workout up', () => {
    const one = { entries: [{ sets: [set()] }] }
    expect(totalXp([one, one, null])).toBe(2 * (XP_WORKOUT + XP_SET))
    expect(totalXp(undefined)).toBe(0)
  })
})

describe('levels', () => {
  it('start at 0, 200, 600, 1200', () => {
    expect([1, 2, 3, 4].map(levelStart)).toEqual([0, 200, 600, 1200])
  })
  it('place a total inside its level', () => {
    expect(levelOf(0)).toMatchObject({ level: 1, into: 0, span: 200, toNext: 200, progress: 0 })
    expect(levelOf(199).level).toBe(1)
    expect(levelOf(200)).toMatchObject({ level: 2, into: 0, span: 400, toNext: 400 })
    expect(levelOf(800)).toMatchObject({ level: 3, into: 200, progress: 1 / 3 })
    expect(levelOf(-5).level).toBe(1)
    expect(levelOf('nope').xp).toBe(0)
  })
  it('carry a title by range', () => {
    expect(rankOf(1)).toBe('Rookie')
    expect(rankOf(2)).toBe('Rookie')
    expect(rankOf(3)).toBe('Apprentice')
    expect(rankOf(10)).toBe('Strong one')
    expect(rankOf(99)).toBe('Legend')
  })
})

describe('levelUpSince', () => {
  it('celebrates only a level above the one last shown', () => {
    expect(levelUpSince('3', 4)).toBe(true)
    expect(levelUpSince('4', 4)).toBe(false)
    expect(levelUpSince('5', 4)).toBe(false)
  })
  it('says nothing on a device that never showed a level', () => {
    expect(levelUpSince(null, 7)).toBe(false)
    expect(levelUpSince('', 7)).toBe(false)
  })
})
