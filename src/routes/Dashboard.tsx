import { useMemo, useState } from 'react'
import { useStore } from '../lib/store'
import { dueCount, masteryOf, newCount } from '../lib/srs'
import { dayKey, plural, pct, relTime } from '../lib/utils'
import { gradient, initials } from '../lib/gradients'
import { navigate, Bar, Chip, MasteryBar, Empty, Modal } from '../components/ui'
import {
  ICards, IPlus, IFlame, IBolt, IClock, IList, IGame, ITarget, IChevR,
} from '../components/Icons'
import { useStreak, useLevel } from '../App'

const ACTIONS = [
  {
    name: 'Fiches', icon: ICards, color: 'linear-gradient(140deg,#fb923c,#ff6b6b)',
    desc: 'Écris tes propres fiches et commence à réviser.', cta: 'Créer', to: 'new',
  },
  {
    name: 'Test blanc', icon: IList, color: 'linear-gradient(140deg,#f472b6,#7c6cf0)',
    desc: 'Génère un test à partir d’un paquet.', cta: 'Commencer', to: 'test',
  },
  {
    name: 'Jouer', icon: IGame, color: 'linear-gradient(140deg,#ffb020,#fb923c)',
    desc: 'Associer, Météores ou Quiz éclair : tout compte dans tes révisions.', cta: 'Jouer', to: 'game',
  },
]

const GAMES = [
  { key: 'match', name: 'Associer', min: 3 },
  { key: 'meteor', name: 'Météores', min: 2 },
  { key: 'rush', name: 'Quiz éclair', min: 4 },
]

/** Which deck? Only offers the ones the mode can actually run. */
function DeckPicker({ kind, onClose }: { kind: 'test' | 'game'; onClose: () => void }) {
  const sets = useStore(s => s.sets)
  const [game, setGame] = useState(GAMES[0])
  const min = kind === 'test' ? 2 : game.min
  const ready = sets.filter(s => s.cards.filter(c => c.term.trim() && c.def.trim()).length >= min)
  const mode = kind === 'test' ? 'test' : game.key
  return (
    <Modal title={kind === 'test' ? 'Se tester sur…' : 'Choisis un jeu et un paquet'} onClose={onClose}>
      {kind === 'game' && (
        <div className="row g8 mb20 wrap-flex">
          {GAMES.map(g => <Chip key={g.key} on={game.key === g.key} onClick={() => setGame(g)}>{g.name}</Chip>)}
        </div>
      )}
      <div className="pick-grid">
        {ready.map(s => (
          <button key={s.id} className="pick-deck" style={{ background: gradient(s.id) }}
                  onClick={() => navigate(`/study/${mode}/${s.id}`)}>
            <span className="cover-mark" aria-hidden="true">{initials(s.title)}</span>
            <b>{s.title}</b>
            <span>{plural(s.cards.length, 'fiche')}</span>
          </button>
        ))}
      </div>
      {!ready.length && <p className="hint">Il faut d’abord un paquet avec au moins {min} fiches complètes.</p>}
    </Modal>
  )
}

function SetCard({ id }: { id: string }) {
  const set = useStore(s => s.sets.find(x => x.id === id))!
  const lastAt = useStore(s => s.lastStudied[id])
  const due = dueCount(set.cards)
  const counts = useMemo(() => {
    const c = [0, 0, 0, 0, 0]
    for (const card of set.cards) c[masteryOf(card)] += 1
    return c
  }, [set.cards])
  const strong = counts[3] + counts[4]

  return (
    <button className="card card-hover deck-card" style={{ overflow: 'hidden', textAlign: 'left', padding: 0 }}
            onClick={() => navigate(`/set/${set.id}`)}>
      <div className="cover" style={{ background: gradient(set.id), borderRadius: 0, minHeight: 88 }}>
        <span className="cover-mark" aria-hidden="true">{initials(set.title)}</span>
        <div style={{ position: 'relative' }}>
          <div className="fs12" style={{ opacity: .85, fontWeight: 600 }}>
            {set.subject || 'Général'}
          </div>
          <div style={{ fontSize: 17, fontWeight: 700, letterSpacing: '-.02em', marginTop: 2 }}
               className="trunc">
            {set.title}
          </div>
        </div>
        {due > 0 && (
          <span className="sticker sticker-due">{due} à réviser</span>
        )}
      </div>
      <div style={{ padding: 16 }}>
        <MasteryBar counts={counts} />
        <div className="row-between mt10">
          <span className="fs12 muted">{pct(strong, set.cards.length)} % solides</span>
          <span className="fs12 dim">
            {plural(set.cards.length, 'fiche')}{lastAt && ` · ${relTime(lastAt)}`}
          </span>
        </div>
      </div>
    </button>
  )
}

export default function Dashboard() {
  const sets = useStore(s => s.sets)
  const days = useStore(s => s.days)
  const goal = useStore(s => s.settings.dailyGoal)
  const createSet = useStore(s => s.createSet)
  const loadSamples = useStore(s => s.loadSamples)
  const streak = useStreak()
  const { level, into, span } = useLevel()

  const today = days[dayKey()] ?? { reviews: 0, correct: 0, ms: 0 }
  const totalDue = sets.reduce((n, s) => n + dueCount(s.cards), 0)
  const totalNew = sets.reduce((n, s) => n + newCount(s.cards), 0)
  const totalCards = sets.reduce((n, s) => n + s.cards.length, 0)

  const dueSets = sets
    .map(s => ({ set: s, due: dueCount(s.cards) }))
    .filter(x => x.due > 0)
    .sort((a, b) => b.due - a.due)

  const hour = new Date().getHours()
  const greeting = hour < 5 ? 'Encore debout' : hour < 12 ? 'Bonjour'
    : hour < 18 ? 'Bonjour' : 'Bonsoir'

  const [picking, setPicking] = useState<'test' | 'game' | null>(null)

  const act = (to: string) => {
    if (to === 'new') { navigate(`/set/${createSet()}/edit`); return }
    if (to === 'test' || to === 'game') { setPicking(to); return }
    navigate(to)
  }

  if (sets.length === 0) {
    return (
      <div className="wrap">
        <Empty
          icon={<ICards size={22} />}
          title="Ta bibliothèque est vide"
          body="Recharge les paquets du cours ou écris tes propres fiches."
          action={
            <div className="col g10" style={{ alignItems: 'center' }}>
              <div className="row g8 wrap-flex" style={{ justifyContent: 'center' }}>
                <button className="btn btn-accent btn-lg" onClick={loadSamples}>
                  <ICards size={16} /> Recharger le cours
                </button>
                <button className="btn btn-lg" onClick={() => navigate(`/set/${createSet()}/edit`)}>
                  <IPlus size={16} /> Partir de zéro
                </button>
              </div>
            </div>
          }
        />
      </div>
    )
  }

  return (
    <div className="wrap wrap-wide">
      {picking && <DeckPicker kind={picking} onClose={() => setPicking(null)} />}
      <div className="h1 mb4 greet">
        {greeting.split(' ').slice(0, -1).join(' ')}{' '}
        <span className="hl">{greeting.split(' ').slice(-1)[0]}.</span>
      </div>
      <div className="body-lg mb24">
        {totalDue > 0
          ? `${plural(totalDue, 'fiche')} à réviser dans ${plural(dueSets.length, 'paquet')}.`
          : totalNew > 0
            ? `Rien à réviser : ${plural(totalNew, 'fiche')} à découvrir.`
            : 'Tout est à jour. Rien à réviser pour le moment.'}
      </div>

      <div className="actions-wrap mb32">
      <div className="actions">
        {ACTIONS.map(a => (
          <button key={a.name} className="action" onClick={() => act(a.to)}
                  style={{ ['--c' as string]: a.color.match(/#[0-9a-f]{6}/i)?.[0] }}>
            <div className="action-ic" style={{ background: a.color }}><a.icon size={20} /></div>
            <div className="action-name">{a.name}</div>
            <div className="action-desc">{a.desc}</div>
            <span className="action-go">{a.cta} <IChevR size={13} /></span>
          </button>
        ))}
      </div>
      </div>

      <div className="grid3 g12 mb32">
        <div className="card card-pad row g14">
          <div className="ring" style={{ ['--p' as string]: Math.min(100, pct(today.reviews, goal)) }}>
            <span>{Math.min(100, pct(today.reviews, goal))}%</span>
          </div>
          <div className="grow">
            <div className="h3">Objectif du jour</div>
            <div className="hint mt4">
              {today.reviews >= goal
                ? `Atteint : ${today.reviews} / ${goal}.`
                : `${today.reviews} / ${goal} révisions`}
            </div>
          </div>
        </div>

        <div className="card card-pad row g14">
          <div className="action-ic" style={{
            margin: 0, width: 46, height: 46,
            background: streak > 0 ? 'linear-gradient(140deg,#ffb020,#fb923c)' : 'var(--surface-3)',
          }}>
            <IFlame size={20} />
          </div>
          <div className="grow">
            <div className="stat-v" style={{ fontSize: 24 }}>{streak}</div>
            <div className="stat-l">{streak < 2 ? 'jour d’affilée' : 'jours d’affilée'}</div>
          </div>
        </div>

        <div className="card card-pad">
          <div className="row-between mb8">
            <div className="h3">Niveau {level}</div>
            <span className="fs12 dim num">{into} / {span} XP</span>
          </div>
          <Bar value={into} max={span} lg />
          <div className="hint mt8">{totalCards} fiches dans ta bibliothèque</div>
        </div>
      </div>

      {dueSets.length > 0 && (
        <>
          <div className="eyebrow mb12">À réviser</div>
          <div className="col g8 mb32">
            {dueSets.slice(0, 5).map(({ set, due }) => (
              <div key={set.id} className="set-row" onClick={() => navigate(`/set/${set.id}`)}>
                <div className="set-swatch" style={{ background: gradient(set.id) }}>
                  {initials(set.title)}
                </div>
                <div className="grow" style={{ minWidth: 0 }}>
                  <div className="fs15 fw6 trunc">{set.title}</div>
                  <div className="hint mt2">{plural(due, 'fiche')} à réviser · {set.cards.length} au total</div>
                </div>
                <div className="row g8" onClick={e => e.stopPropagation()}>
                  <button className="btn btn-sm" onClick={() => navigate(`/study/cards/${set.id}`)}>
                    <IClock size={14} /> Réviser
                  </button>
                  <button className="btn btn-accent btn-sm" onClick={() => navigate(`/study/learn/${set.id}`)}>
                    <IBolt size={14} /> Apprendre
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <div className="row-between mb12">
        <div className="eyebrow">Tes paquets</div>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/set/${createSet()}/edit`)}>
          <IPlus size={14} /> Nouveau paquet
        </button>
      </div>
      <div className="grid-auto g14">
        {sets.map(s => <SetCard key={s.id} id={s.id} />)}
      </div>

      {totalDue === 0 && totalNew === 0 && totalCards > 0 && (
        <div className="card card-pad mt32 row g12">
          <ITarget size={20} className="muted" />
          <div>
            <div className="h3">Tout est planifié</div>
            <div className="hint mt4">
              Les révisions sont espacées exprès : revenir trop tôt sur une fiche n’aide pas à la retenir. Fais plutôt un jeu ou ajoute du contenu.
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
