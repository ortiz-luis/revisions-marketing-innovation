import { useMemo, useState } from 'react'
import { useStore } from '../lib/store'
import { masteryOf, isLeech, MASTERY_LABEL, MASTERY_VAR } from '../lib/srs'
import { dayKey, addDays, fmtDuration, pct, plural, relTime } from '../lib/utils'
import { MasteryBar, Empty, navigate } from '../components/ui'
import { IArrowL, IArrowR, IChart, IFlame, ITarget } from '../components/Icons'
import { useStreak } from '../App'

const WEEKS = 26

type DayLog = { reviews: number; correct: number; ms: number }

/** A wall calendar: a sticker for every day you studied, a gold star for hitting the goal. */
function StickerCalendar({ days, goal }: { days: Record<string, DayLog>; goal: number }) {
  const [back, setBack] = useState(0)
  const now = new Date()
  const month = new Date(now.getFullYear(), now.getMonth() - back, 1)
  const length = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const logs = Array.from({ length }, (_, i) => {
    const date = new Date(month.getFullYear(), month.getMonth(), i + 1)
    return { date, log: days[dayKey(date)] }
  })
  const studied = logs.filter(d => d.log?.reviews).length
  return (
    <div className="paper-card calendar">
      <div className="row-between mb12">
        <button className="btn btn-ghost btn-icon" aria-label="Mois précédent" onClick={() => setBack(b => b + 1)}><IArrowL size={16} /></button>
        <div className="ta-c">
          <h2 className="h2">{month.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</h2>
          <div className="hint">{studied ? `${plural(studied, 'jour')} de travail` : 'Aucune vignette pour l’instant'}</div>
        </div>
        <button className="btn btn-ghost btn-icon" aria-label="Mois suivant" disabled={!back} onClick={() => setBack(b => b - 1)}><IArrowR size={16} /></button>
      </div>
      <div className="calendar-grid">
        {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => <b key={i} aria-hidden="true">{d}</b>)}
        {logs.map(({ date, log }, i) => {
          const n = log?.reviews ?? 0
          const text = n ? `${plural(n, 'révision')}, ${pct(log!.correct, n)} % de réussite${n >= goal ? ', objectif atteint' : ''}` : 'pas de révision'
          return (
            <div key={i} className="calendar-day" data-today={dayKey(date) === dayKey(now)} title={text}
                 aria-label={`${date.toLocaleDateString('fr-FR', { month: 'short', day: 'numeric' })}: ${text}`} role="img"
                 style={i === 0 ? { gridColumnStart: (date.getDay() + 6) % 7 + 1 } : undefined}>
              <span>{i + 1}</span>
              {n > 0 && <i data-goal={n >= goal} data-tone={i % 4}>{n >= goal ? '★' : n}</i>}
            </div>
          )
        })}
      </div>
      <div className="hint mt12">★ : objectif de {goal} révisions atteint. Les autres vignettes indiquent le nombre de révisions.</div>
    </div>
  )
}

export default function Stats() {
  const sets = useStore(s => s.sets)
  const days = useStore(s => s.days)
  const tests = useStore(s => s.tests)
  const scores = useStore(s => s.scores)
  const goal = useStore(s => s.settings.dailyGoal)
  const streak = useStreak()

  const allCards = useMemo(() => sets.flatMap(s => s.cards), [sets])

  const counts = useMemo(() => {
    const c = [0, 0, 0, 0, 0]
    for (const card of allCards) c[masteryOf(card)] += 1
    return c
  }, [allCards])

  const totals = useMemo(() => {
    let reviews = 0, correct = 0, ms = 0
    for (const d of Object.values(days)) { reviews += d.reviews; correct += d.correct; ms += d.ms }
    return { reviews, correct, ms }
  }, [days])

  // Calendar grid, Sunday-first columns, oldest week on the left.
  const grid = useMemo(() => {
    const today = new Date()
    const end = addDays(today, 6 - today.getDay()) // pad to end of this week
    const cells: { key: string; date: Date; n: number }[] = []
    for (let i = WEEKS * 7 - 1; i >= 0; i--) {
      const date = addDays(end, -i)
      const key = dayKey(date)
      cells.push({ key, date, n: days[key]?.reviews ?? 0 })
    }
    return cells
  }, [days])

  const peak = Math.max(1, ...grid.map(c => c.n))
  const level = (n: number) =>
    n === 0 ? 0 : n >= peak * 0.75 ? 4 : n >= peak * 0.5 ? 3 : n >= peak * 0.25 ? 2 : 1

  const leeches = useMemo(
    () => sets.flatMap(s => s.cards.filter(isLeech).map(c => ({ set: s, card: c }))),
    [sets],
  )

  const activeDays = Object.values(days).filter(d => d.reviews > 0).length

  if (allCards.length === 0) {
    return (
      <div className="wrap">
        <Empty icon={<IChart size={22} />} title="Pas encore de données"
               body="Révise un peu et ta progression apparaîtra ici : régularité, réussite et fiches difficiles."
               action={<button className="btn btn-accent" onClick={() => navigate('/')}>Voir tes paquets</button>} />
      </div>
    )
  }

  return (
    <div className="wrap wrap-wide">
      <h1 className="h1 greet mb4">Regarde tes <span className="hl">progrès.</span></h1>
      <div className="body-lg mb24">
        {totals.reviews.toLocaleString('fr-FR')} révisions en {plural(activeDays, 'jour')} de travail.
      </div>

      <div className="note-grid mb32">
        {([
          [<>{streak} <IFlame size={26} /></>, streak < 2 ? 'jour d’affilée' : 'jours d’affilée'],
          [`${pct(totals.correct, totals.reviews)}%`, 'de réussite au total'],
          [fmtDuration(totals.ms), 'de travail'],
          [counts[3] + counts[4], `fiches solides sur ${allCards.length}`],
        ] as const).map(([value, label], i) => (
          <div key={label} className="note" data-tone={i}><strong>{value}</strong><span>{label}</span></div>
        ))}
      </div>

      <div className="progress-top mb32">
        <StickerCalendar days={days} goal={goal} />
        <div className="card card-pad">
          <div className="h3 mb12">Maîtrise de tous les paquets</div>
          <MasteryBar counts={counts} />
          <div className="col g8 mt16">
            {MASTERY_LABEL.map((label, i) => (
              <div key={label} className="row-between fs14">
                <span className="row g8">
                  <i className="mdot" style={{ background: `var(${MASTERY_VAR[i]})` }} />
                  {label}
                </span>
                <span className="num muted">{counts[i]} · {pct(counts[i], allCards.length)}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card card-pad mb32">
        <div className="row-between mb16 wrap-flex">
          <div>
            <h2 className="h3">Vue d’ensemble</h2>
            <div className="hint mt4">{WEEKS} dernières semaines · plus la couleur est vive, plus il y a de révisions</div>
          </div>
          <div className="row g6 fs12 muted">
            moins
            {[0, 1, 2, 3, 4].map(l => <i key={l} className="heat-cell" data-lv={l} />)}
            plus
          </div>
        </div>
        <div style={{ overflowX: 'auto', paddingBottom: 4 }}>
          <div className="heat">
            {grid.map(c => (
              <div key={c.key} className="heat-cell" data-lv={level(c.n)}
                   title={`${c.key} — ${plural(c.n, 'révision')}`} />
            ))}
          </div>
        </div>
      </div>

      <div className="mb32">
        <div className="card card-pad">
          <div className="h3 mb12">Tests récents</div>
          {tests.length === 0 ? (
            <div className="hint">Aucun test pour l’instant.</div>
          ) : (
            <div className="marked-papers">
              {tests.slice(0, 6).map(t => (
                <div key={t.id} className="paper-card">
                  <span className="red-pen">{pct(t.score, t.total)}%</span>
                  <div className="fw6 fs14">{sets.find(x => x.id === t.setId)?.title ?? 'Paquet supprimé'}</div>
                  <div className="hint">{t.score} / {t.total} · {relTime(t.at)}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid2 g16 mb32">
        <div className="card card-pad">
          <div className="h3 mb12 row g8"><ITarget size={16} /> Fiches souvent oubliées</div>
          {leeches.length === 0 ? (
            <div className="hint">
              Rien pour l’instant. Une fiche arrive ici après cinq oublis.
            </div>
          ) : (
            <div className="col g10">
              {leeches.slice(0, 8).map(({ set, card }) => (
                <div key={card.id} className="row-between fs14">
                  <div className="grow" style={{ minWidth: 0 }}>
                    <div className="fw6 trunc">{card.term}</div>
                    <div className="dim fs12 trunc">{set.title}</div>
                  </div>
                  <button className="btn btn-ghost btn-sm nowrap"
                          onClick={() => navigate(`/set/${set.id}/edit`)}>
                    {plural(card.lapses, 'oubli')} · corriger
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card card-pad">
          <div className="h3 mb12">Records des jeux</div>
          {scores.length === 0 ? (
            <div className="hint">Aucun jeu pour l’instant.</div>
          ) : (
            <div className="col g10">
              {sets.map(s => {
                const mine = scores.filter(x => x.setId === s.id)
                if (!mine.length) return null
                const match = mine.filter(x => x.game === 'match').map(x => x.value)
                const meteor = mine.filter(x => x.game === 'meteor').map(x => x.value)
                const rush = mine.filter(x => x.game === 'rush').map(x => x.value)
                return (
                  <div key={s.id}>
                    <div className="fw6 fs14 trunc mb4">{s.title}</div>
                    <div className="row g8 wrap-flex">
                      {match.length > 0 && <span className="ribbon" data-game="match">Associer {Math.min(...match)}s</span>}
                      {meteor.length > 0 && <span className="ribbon" data-game="meteor">Météores {Math.max(...meteor)}</span>}
                      {rush.length > 0 && <span className="ribbon" data-game="rush">Quiz éclair {Math.max(...rush)}</span>}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
