// Makasi: the level card on Home. XP is read back from the saved workouts (lib/xp.js); the only
// thing kept on this device is the last level the card showed, so a level-up is celebrated once.
import { useEffect, useMemo, useState } from 'react'
import { t } from '../lib/i18n.js'
import { fmtNum } from '../lib/format.js'
import { totalXp, levelOf, rankOf, levelUpSince, XP_WORKOUT, XP_SET, XP_PR } from '../lib/xp.js'

const SEEN_KEY = 'makasi_seen_level'
const readSeen = () => { try { return localStorage.getItem(SEEN_KEY) } catch { return null } }
const writeSeen = n => { try { localStorage.setItem(SEEN_KEY, String(n)) } catch { /* ignore */ } }

/** The level as a raised hexagon, its number in the middle. Drawn, so it scales with the text. */
export function LevelBadge({ level, size = 64 }) {
  const digits = String(level).length
  return (
    <svg className="lvl-badge" width={size} height={size * 1.08} viewBox="0 0 100 108" aria-hidden="true">
      <polygon className="lvl-badge-side" points="50,10 92,32 92,80 50,104 8,80 8,32" />
      <polygon className="lvl-badge-face" points="50,4 92,26 92,74 50,98 8,74 8,26" />
      <polygon className="lvl-badge-rim" points="50,14 83,31 83,69 50,88 17,69 17,31" />
      <text x="50" y="53" textAnchor="middle" dominantBaseline="central" fontSize={digits > 2 ? 30 : digits > 1 ? 38 : 46}>{level}</text>
    </svg>
  )
}

export function LevelCard({ S }) {
  const xp = useMemo(() => totalXp(S.workouts), [S.workouts])
  const lv = levelOf(xp)
  const [party, setParty] = useState(false)
  // Grows from empty on the first paint so the bar visibly fills to where you stand.
  const [fill, setFill] = useState(0)

  useEffect(() => {
    const seen = readSeen()
    if (levelUpSince(seen, lv.level)) setParty(true)
    writeSeen(lv.level)
  }, [lv.level])

  useEffect(() => {
    const id = requestAnimationFrame(() => setFill(lv.progress))
    return () => cancelAnimationFrame(id)
  }, [lv.progress])

  const rank = t(rankOf(lv.level))
  return (
    <div className={'card lvl-card' + (party ? ' party' : '')}>
      {party && (
        <div className="lvl-up" role="status">
          <span className="lvl-up-burst" aria-hidden="true" />
          <strong>{t('Level up!')}</strong>
          <span>{t('Level {0}: {1}. Keep it up.', lv.level, rank)}</span>
        </div>
      )}
      <div className="lvl-row">
        <LevelBadge level={lv.level} />
        <div className="lvl-main">
          <div className="lvl-title">
            <span className="lvl-rank">{rank}</span>
            <span className="lvl-num">{t('Level {0}', lv.level)}</span>
          </div>
          <div className="lvl-bar" role="progressbar" aria-label={t('Level {0}', lv.level)}
            aria-valuemin={0} aria-valuemax={lv.span} aria-valuenow={lv.into}>
            <i style={{ transform: `scaleX(${Math.max(fill, 0.02)})` }} />
          </div>
          <div className="lvl-meta">
            <span>{t('{0} XP to level {1}', fmtNum(lv.toNext), lv.level + 1)}</span>
            <span className="lvl-total">{t('{0} XP in total', fmtNum(lv.xp))}</span>
          </div>
        </div>
      </div>
      <div className="lvl-rule small dim">{t('A session {0} XP, a work set {1} XP, a record {2} XP.', XP_WORKOUT, XP_SET, XP_PR)}</div>
    </div>
  )
}
