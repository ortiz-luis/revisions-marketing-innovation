import { hasFullCardBack } from '../lib/cardSections'
import CardPicture from '../components/CardPicture'
import { hasCardSide } from '../lib/cardImages'
import { PRACTICE_MODES } from '../components/practiceModes'
import { useMemo, useState } from 'react'
import { useStore } from '../lib/store'
import { MASTERY_LABEL, MASTERY_VAR, dueCount, isLeech, masteryOf } from '../lib/srs'
import { plural, pct, untilTime, download } from '../lib/utils'
import { toTSV } from '../lib/import'
import { speak } from '../lib/tts'
import { navigate, MasteryBar, Empty, useConfirm, toast, Chip } from '../components/ui'
import { gradient } from '../lib/gradients'
import {
  ICards, IEdit, IStar, ISpeaker, IPen, IGame, IList,
  ITrash, ICopy, IDownload, ITarget, IBrain, IBolt, ILayers,
} from '../components/Icons'

const MODES = [
  { key: 'cards',  name: 'Fiches', icon: ICards, sub: 'Retourner et s’évaluer',  color: '#7c6cf0' },
  { key: 'anki',   name: 'Révision Anki', icon: ITarget, sub: 'Révision espacée',      color: '#06b6d4' },
  { key: 'learn',  name: 'Apprendre',      icon: IBrain, sub: 'Les erreurs reviennent jusqu’à être sues',   color: '#2fe0b0' },
  { key: 'test',   name: 'Test',       icon: IList,  sub: 'Examen généré',       color: '#4aa8ff' },
  { key: 'write',  name: 'Écrire',      icon: IPen,   sub: 'Écrire la réponse',      color: '#f472b6' },
  { key: 'match',  name: 'Associer',      icon: ILayers, sub: 'Contre la montre',      color: '#ffb020' },
  { key: 'meteor', name: 'Météores',     icon: IGame,  sub: 'Écrire avant l’impact', color: '#ff6b6b' },
  { key: 'rush',   name: 'Quiz éclair',  icon: IBolt,  sub: 'Manche rapide',          color: '#fb923c' },
] as const

export default function SetView({ id }: { id: string }) {
  const set = useStore(s => s.sets.find(x => x.id === id))
  const settings = useStore(s => s.settings)
  const toggleStar = useStore(s => s.toggleStar)
  const deleteSet = useStore(s => s.deleteSet)
  const duplicateSet = useStore(s => s.duplicateSet)
  const resetProgress = useStore(s => s.resetProgress)
  const { confirm, dialog } = useConfirm()
  const [filter, setFilter] = useState<'all' | 'starred' | 'hard' | 'new'>('all')

  const counts = useMemo(() => {
    const c = [0, 0, 0, 0, 0]
    for (const card of set?.cards ?? []) c[masteryOf(card)] += 1
    return c
  }, [set?.cards])

  if (!set) {
    return (
      <div className="wrap">
        <Empty icon={<ICards size={22} />} title="Paquet introuvable"
               body="Il a peut-être été supprimé."
               action={<button className="btn" onClick={() => navigate('/')}>Retour à l’accueil</button>} />
      </div>
    )
  }

  const due = dueCount(set.cards)
  const leeches = set.cards.filter(isLeech)
  const empty = set.cards.filter(c => !hasCardSide(c, 'term') || !hasFullCardBack(c, set.sections)).length
  const textReady = set.cards.filter(c => c.term.trim() && c.def.trim()).length

  const shown = set.cards.filter(c => {
    if (filter === 'starred') return c.starred
    if (filter === 'hard') return isLeech(c) || (c.seen > 2 && c.correct / c.seen < 0.6)
    if (filter === 'new') return c.due === null
    return true
  })

  const start = (mode: string) => {
    const minimum = ({ cards:1, anki:1, learn:1, write:1, match:3, rush:4, test:2, meteor:2, swap:2 } as Record<string, number>)[mode] ?? 1
    const ready = mode === 'cards' || mode === 'anki' ? set.cards.length - empty : textReady
    if (ready < minimum) { toast(`Ajoute d’abord au moins ${minimum} fiche(s) complète(s)`); return }
    navigate(`/study/${mode}/${set.id}`)
  }

  return (
    <div className="wrap">
      <div className="cover cover-hero mb24" style={{ background: gradient(set.id) }}>
        {/* A loose stack of this set's own cards, fanned off the right edge. */}
        <div className="hero-stack" aria-hidden="true">
          {set.cards.filter(c => c.term.trim()).slice(0, 3).reverse().map((c, i) => (
            <div key={c.id} className="hero-card" style={{ ['--i' as string]: i }}>
              <span>{c.term}</span>
            </div>
          ))}
        </div>
        <div style={{ position: 'relative' }}>
          <div className="row g8 mb8 wrap-flex">
            <span className="badge" style={{ background: 'rgba(0,0,0,.28)', color: '#fff' }}>
              {plural(set.cards.length, 'fiche')}
            </span>
            {set.subject && (
              <span className="badge" style={{ background: 'rgba(0,0,0,.28)', color: '#fff' }}>
                {set.subject}
              </span>
            )}
            {due > 0 && (
              <span className="badge" style={{ background: 'rgba(0,0,0,.28)', color: '#fff' }}>
                {due} à réviser
              </span>
            )}
            {empty > 0 && (
              <span className="badge" style={{ background: 'rgba(0,0,0,.35)', color: '#ffd9d9' }}>
                {plural(empty, 'incomplète')}
              </span>
            )}
          </div>
          <div className="h1" style={{ color: '#fff', fontSize: 'clamp(26px,3.6vw,40px)' }}>
            {set.title}
          </div>
          {set.description && (
            <div style={{ color: 'rgba(255,255,255,.88)', marginTop: 8, maxWidth: 620, fontSize: 15 }}>
              {set.description}
            </div>
          )}
          <div className="row g8 mt16 wrap-flex">
            <button className="btn btn-lg" onClick={() => start('learn')}
                    style={{ background: '#fff', color: '#16161d', borderColor: '#fff' }}>
              <IBolt size={16} /> Commencer
            </button>
            <button className="btn btn-lg" onClick={() => navigate(`/set/${set.id}/edit`)}
                    style={{ background: 'rgba(0,0,0,.28)', color: '#fff', borderColor: 'rgba(255,255,255,.35)' }}>
              <IEdit size={15} /> Modifier
            </button>
          </div>
        </div>
      </div>

      <div className="row-between wrap-flex g8 mb12">
        <h2 className="eyebrow">Modes de révision</h2>
        <button className="btn btn-sm" onClick={() => navigate(`/mixed-review/${set.id}`)}>
          <ILayers size={14}/> Mélanger des paquets
        </button>
      </div>
      <div className="mode-grid study-mode-grid mb24">
        {[...MODES, ...PRACTICE_MODES].map(m => (
          <button key={m.key} className="mode" onClick={() => start(m.key)}
                  style={{ ['--c' as string]: m.color }}>
            <div className="mode-ic" style={{ background: m.color }}><m.icon size={17} /></div>
            <div style={{ minWidth: 0 }}>
              <div className="mode-name">{m.name}</div>
              <div className="mode-sub">{m.sub}</div>
            </div>
          </button>
        ))}
      </div>

      <div className="card card-pad mb24">
        <div className="row-between mb12 wrap-flex">
          <div className="h3">Progression</div>
          <div className="row g12 wrap-flex">
            {MASTERY_LABEL.map((label, i) => (
              <span key={label} className="row g6 fs12 muted">
                <i className="mdot" style={{ background: `var(${MASTERY_VAR[i]})` }} />
                {label} {counts[i]}
              </span>
            ))}
          </div>
        </div>
        <MasteryBar counts={counts} />
        <div className="row-between mt12">
          <span className="fs13 muted">
            {pct(counts[3] + counts[4], set.cards.length)} % au niveau solide ou plus
          </span>
          <button className="btn btn-ghost btn-sm" onClick={() => confirm({
            title: 'Réinitialiser la progression ?',
            body: 'Toutes les fiches redeviennent nouvelles. Leur contenu est conservé.',
            run: () => { resetProgress(set.id); toast('Progression réinitialisée') },
          })}>Réinitialiser la progression</button>
        </div>
      </div>

      {leeches.length > 0 && (
        <div className="card card-pad mb24" style={{ borderColor: 'var(--red-line)' }}>
          <div className="row g10 mb8">
            <ITarget size={17} style={{ color: 'var(--red)' }} />
            <div className="h3">Encore oubliées : {plural(leeches.length, 'fiche')}</div>
          </div>
          <div className="hint mb12">
            Tu les as oubliées au moins cinq fois. Répéter davantage ne suffit généralement pas : réécris la définition avec tes mots ou ajoute un indice.
          </div>
          <div className="col g6">
            {leeches.slice(0, 5).map(c => (
              <div key={c.id} className="row g10 fs13">
                <span className="fw6" style={{ minWidth: 120 }}>{c.term}</span>
                <span className="muted trunc grow">{c.def}</span>
                <span className="badge badge-red">{plural(c.lapses, 'oubli')}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="row-between mb12 wrap-flex">
        <div className="eyebrow">Fiches</div>
        <div className="row g6 wrap-flex">
          {(['all', 'starred', 'hard', 'new'] as const).map(f => (
            <Chip key={f} on={filter === f} onClick={() => setFilter(f)}>
              {f === 'all' ? 'Toutes' : f === 'starred' ? 'Favoris' : f === 'hard' ? 'Difficiles' : 'Nouvelles'}
            </Chip>
          ))}
        </div>
      </div>

      <div className="col g8">
        {shown.map((c, i) => (
          <div key={c.id} className="card card-pad">
            <div className="row g12" style={{ alignItems: 'flex-start' }}>
              <span className="mono dim" style={{ minWidth: 24, paddingTop: 2 }}>{i + 1}</span>
              <div className="grow" style={{ minWidth: 0 }}>
                <div className="row g8 mb4">
                  <span className="fw6">{c.term || <em className="dim">vide</em>}</span>
                  <button className="btn btn-ghost btn-icon btn-sm"
                          onClick={() => speak(c.term, set.termLang, settings.ttsRate)}
                          aria-label="Écouter le terme">
                    <ISpeaker size={13} />
                  </button>
                </div>
                <CardPicture image={c.termImage} label="Image du terme" className="set-picture"/>
                <div className="muted fs14 card-side-text">{c.def || (!c.defImage && <em className="dim">pas de définition</em>)}</div>
                <CardPicture image={c.defImage} label="Image de la définition" className="set-picture"/>
                {c.hint && <div className="hint mt4">Indice : {c.hint}</div>}
              </div>
              <div className="row g8" style={{ alignItems: 'center' }}>
                <div className="col" style={{ alignItems: 'flex-end', gap: 2 }}>
                  <span className="row g6 fs12 muted">
                    <i className="mdot" style={{ background: `var(${MASTERY_VAR[masteryOf(c)]})` }} />
                    {MASTERY_LABEL[masteryOf(c)]}
                  </span>
                  <span className="fs12 dim num">{untilTime(c.due)}</span>
                </div>
                <button className="btn btn-ghost btn-icon btn-sm"
                        onClick={() => toggleStar(set.id, c.id)}
                        aria-label={c.starred ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                        style={{ color: c.starred ? 'var(--amber)' : undefined }}>
                  <IStar size={15} filled={c.starred} />
                </button>
              </div>
            </div>
          </div>
        ))}
        {shown.length === 0 && (
          <div className="hint ta-c" style={{ padding: 32 }}>Aucune fiche ne correspond à ce filtre.</div>
        )}
      </div>

      <div className="row g8 mt32 wrap-flex">
        <button className="btn btn-sm" onClick={() => {
          const nid = duplicateSet(set.id)
          if (nid) { toast('Paquet dupliqué'); navigate(`/set/${nid}`) }
        }}><ICopy size={14} /> Dupliquer</button>
        <button className="btn btn-sm" onClick={() => {
          download(`${set.title.replace(/[^\w]+/g, '-').toLowerCase()}.txt`, toTSV(set.cards), 'text/plain')
          toast('Exporté')
        }}><IDownload size={14} /> Exporter</button>
        <button className="btn btn-danger btn-sm" onClick={() => confirm({
          title: `Supprimer « ${set.title} » ?`,
          body: `Le paquet (${plural(set.cards.length, 'fiche')}) et sa progression seront supprimés définitivement.`,
          run: () => { deleteSet(set.id); toast('Paquet supprimé'); navigate('/') },
        })}><ITrash size={14} /> Supprimer le paquet</button>
      </div>

      {dialog}
    </div>
  )
}
