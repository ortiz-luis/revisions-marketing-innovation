import { useState } from 'react'
import { useStore } from '../lib/store'
import { interleave, isTrouble, studyItems, type StudyItem } from '../lib/practice'
import { isDue } from '../lib/srs'
import type { StudySet } from '../lib/types'
import { DEEP_TECHNIQUES, type DeepTechnique, type PracticeMode } from '../components/practiceModes'
import { StudyHead } from '../components/study'
import { Chip, navigate } from '../components/ui'
import { gradient, initials } from '../lib/gradients'
import { plural, shuffle } from '../lib/utils'
import PracticeRound, { type AnswerFormat } from './PracticeRound'
import { BrainDump, MissingSet } from './PracticeLabs'

type Scope = 'all' | 'due' | 'missed' | 'starred'
type Order = 'priority' | 'random'
const scopes = {
  all: 'Toutes les fiches', due: 'Fiches à réviser et nouvelles', missed: 'Fiches avec erreurs', starred: 'Fiches favorites',
}

function filterItems(items: StudyItem[], scope: Scope) {
  return items.filter(item => scope === 'all' ||
    (scope === 'due' && (item.card.due === null || isDue(item.card))) ||
    (scope === 'missed' && isTrouble(item)) ||
    (scope === 'starred' && item.card.starred))
}

function SelectField<T extends string>({label, value, options, onChange}: {
  label: string; value: T; options: Record<T,string>; onChange: (value:T) => void
}) {
  return <label className="col g6">
    <span className="fw6 fs14">{label}</span>
    <select className="select" value={value} onChange={e => onChange(e.target.value as T)}>
      {(Object.keys(options) as T[]).map(key => <option key={key} value={key}>{options[key]}</option>)}
    </select>
  </label>
}

function Pick<T extends string>({label, value, options, onChange}: {
  label: string; value: T; options: Record<T,string>; onChange: (value:T) => void
}) {
  return <div role="group" aria-label={label}>
    <div className="fw6 fs14 mb8">{label}</div>
    <div className="row g8 wrap-flex">
      {(Object.keys(options) as T[]).map(key => <Chip key={key} on={value === key} onClick={() => onChange(key)}>{options[key]}</Chip>)}
    </div>
  </div>
}

const answerFormats: Record<AnswerFormat, string> = {typed:'Écrire la réponse', choice:'Choix multiple'}

export default function Practice({mode,id}: {mode:PracticeMode;id:string}) {
  const set = useStore(s => s.sets.find(item => item.id === id))
  const [round, setRound] = useState(0)
  const [format, setFormat] = useState<AnswerFormat>('typed')
  const [playing, setPlaying] = useState(false)
  if (!set) return <MissingSet/>
  const items = studyItems(set)
  if (!items.length) return <MissingSet setId={set.id}/>
  if (mode === 'deep') return <DeepStudy set={set} items={items}/>

  if (mode === 'blank' || playing) return <PracticeRound key={round} mode={mode} items={items} title={set.title}
    setId={set.id} format={format} onRestart={() => mode === 'blank' ? setRound(round + 1) : setPlaying(false)}
    restartLabel={mode === 'blank' ? 'Nouvelle partie' : 'Changer les options'}/>
  const name = mode === 'swap' ? 'Chasse à l’erreur' : 'Quête'
  return <div className="study-shell">
    <StudyHead title={set.title} subtitle={name} value={0} max={1} setId={id}/>
    <div className="study-body"><div className="study-center">
      <div className="game-cover" data-game={mode}>
        <div className="game-art" aria-hidden="true">
          {mode === 'quest'
            ? [1,2,3].map(n => <div key={n} className="quest-door"><b>{n}</b><i/></div>)
            : <><div className="paper-card">{items[0].card.term}</div><span className="sticker">échangées ?</span><div className="paper-card">{(items[1] ?? items[0]).card.term}</div></>}
        </div>
        <h1 className="game-title">{name}</h1>
        <p>{mode === 'swap'
          ? 'Certaines fiches ont été mélangées. Repère celles qui ne vont pas ensemble, puis corrige-les.'
          : 'Trois questions par salle. Franchis-les toutes et rattrape tes erreurs au point de contrôle.'}</p>
      </div>
      <div className="paper-card game-setup">
        <Pick label="Comment veux-tu répondre ?" value={format} options={answerFormats} onChange={setFormat}/>
        <button className="btn btn-accent btn-lg" onClick={() => setPlaying(true)}>{mode === 'quest' ? 'Ouvrir la première porte' : 'Commencer la chasse'}</button>
      </div>
    </div></div>
  </div>
}

function DeepStudy({set,items}: {set:StudySet;items:StudyItem[]}) {
  const [technique, setTechnique] = useState<DeepTechnique>(() => items.some(isTrouble) ? 'repair' : 'teach')
  const [scope, setScope] = useState<Scope>('all')
  const [count, setCount] = useState('10')
  const [order, setOrder] = useState<Order>('priority')
  const [session, setSession] = useState<StudyItem[]>()
  const eligible = filterItems(items, technique === 'repair' && scope === 'all' ? 'missed' : scope)
    .filter(item => technique !== 'repair' || isTrouble(item))
  const canStart = eligible.length >= (technique === 'contrast' ? 2 : 1)
  const configure = () => setSession(undefined)
  if (session) return technique === 'dump'
    ? <BrainDump set={set} items={session} onRestart={configure}/>
    : <PracticeRound mode={technique} items={session} setId={set.id} title={set.title}
        onRestart={configure} restartLabel="Changer les options" limit={Number(count)} onExit={configure}/>

  return <div className="study-shell">
    <StudyHead title={set.title} subtitle="Approfondir" value={0} max={1} setId={set.id}/>
    <div className="study-body"><div className="study-center">
      <h1 className="h1 mb16">Comment veux-tu <span className="hl">approfondir ?</span></h1>
      <fieldset className="practice-fieldset technique-grid mb24">
        <legend className="sr-only">Technique</legend>
        {DEEP_TECHNIQUES.map(option => <label key={option.key} className="technique" data-selected={technique === option.key}
          style={{['--c' as string]:option.color}}>
          <input type="radio" name="deep-technique" checked={technique === option.key}
            onChange={() => {setTechnique(option.key);setScope('all')}}/>
          <span className="technique-ic"><option.icon size={22}/></span>
          <strong>{option.name}</strong><span className="fs14">{option.sub}</span>
        </label>)}
      </fieldset>
      <div className="paper-card">
      <div className="grid3 g12">
        <SelectField label="Fiches" value={scope} options={technique === 'repair' ? {...scopes,all:'Toutes les fiches ratées'} : scopes} onChange={setScope}/>
        <SelectField label="Durée" value={count} options={{'5':'5 au maximum','10':'10 au maximum','15':'15 au maximum','25':'25 au maximum'}} onChange={setCount}/>
        <SelectField label="Ordre" value={order} options={{priority:'Par priorité',random:'Mélanger'}} onChange={setOrder}/>
      </div>
      <div className="row wrap-flex g12 mt16">
        <button className="btn btn-accent btn-lg" disabled={!canStart} onClick={() => {
          const ordered = order === 'random' ? shuffle(eligible) : eligible
          setSession(technique === 'dump' ? ordered.slice(0,Number(count)) : ordered)
        }}>Commencer</button>
        <p className="hint">{canStart ? `${plural(eligible.length,'fiche')} à travailler`
          : technique === 'contrast' ? 'Il faut au moins deux fiches pour comparer.'
          : technique === 'repair' ? 'Aucune fiche ratée pour l’instant. Essaie une autre technique.' : 'Aucune fiche ne correspond.'}</p>
      </div>
    </div></div></div>
  </div>
}

type MixOrder = 'alternate' | 'random' | 'deck'
export function MixedReview({initialId}: {initialId?:string}) {
  const sets = useStore(s => s.sets)
  const [selected, setSelected] = useState<string[]>(initialId ? [initialId] : [])
  const [search, setSearch] = useState('')
  const [scope, setScope] = useState<Scope>('all')
  const [order, setOrder] = useState<MixOrder>('alternate')
  const [count, setCount] = useState('15')
  const [format, setFormat] = useState<AnswerFormat>('typed')
  const [direction, setDirection] = useState<'term' | 'definition'>('term')
  const [items, setItems] = useState<StudyItem[]>()
  const groups = sets.map(set => ({set,items:filterItems(studyItems(set),scope)}))
  const active = groups.filter(group => selected.includes(group.set.id) && group.items.length)
  const available = active.reduce((n,group) => n + group.items.length,0)
  const configure = () => setItems(undefined)
  if (items) return <PracticeRound mode="mix" items={items} title="Révision mixte" setId={initialId ?? ''}
    format={format} reverse={direction === 'term'} limit={Number(count)} onRestart={configure}
    restartLabel="Changer les options" onExit={configure}/>

  function start() {
    const pools = active.map(group => group.items)
    const limit = Number(count)
    setItems(order === 'alternate' ? interleave(pools,limit)
      : (order === 'random' ? shuffle(pools.flat()) : pools.flat()).slice(0,limit))
  }

  const shown = groups.filter(({set}) => set.title.toLowerCase().includes(search.trim().toLowerCase()))
  return <div className="wrap">
    <h1 className="h1 greet mb8">Mélange des <span className="hl">paquets</span></h1>
    <p className="body-lg mb24">Mélanger les thèmes oblige à trouver quelle idée s’applique. Chaque réponse compte dans le paquet d’origine.</p>
    {sets.length > 6 && <input className="input mb16" aria-label="Chercher un paquet" placeholder="Chercher un paquet…" value={search}
      onChange={e => setSearch(e.target.value)}/>}
    <fieldset className="practice-fieldset mix-decks mb32">
      <legend className="sr-only">Choisir les paquets</legend>
      {shown.map(group => {
        const on = selected.includes(group.set.id)
        return <label className="pick-deck" key={group.set.id} data-on={on} data-empty={!group.items.length} style={{background:gradient(group.set.id)}}>
          <input type="checkbox" checked={on} disabled={!group.items.length && !on} onChange={e =>
            setSelected(e.target.checked ? [...selected,group.set.id] : selected.filter(id => id !== group.set.id))}/>
          <span className="cover-mark" aria-hidden="true">{initials(group.set.title)}</span>
          {on && <span className="sticker pick-tick" aria-hidden="true">ajouté ✓</span>}
          <b>{group.set.title}</b>
          <span>{group.items.length ? plural(group.items.length,'fiche') : 'Aucune fiche ne correspond'}</span>
        </label>
      })}
    </fieldset>
    {sets.length < 2 && <p className="hint mb24">Il faut deux paquets à mélanger.</p>}
    <div className="paper-card mix-tray">
      <div className="grid3 g12">
        <SelectField label="Fiches" value={scope} options={scopes} onChange={setScope}/>
        <SelectField label="Ordre des paquets" value={order} options={{alternate:'Alterner les paquets',random:'Tout mélanger',deck:'Un paquet à la fois'}} onChange={setOrder}/>
        <SelectField label="Durée" value={count} options={{'5':'5 au maximum','10':'10 au maximum','15':'15 au maximum','25':'25 au maximum','40':'40 au maximum'}} onChange={setCount}/>
        <SelectField label="Type de réponse" value={format} options={answerFormats} onChange={setFormat}/>
        <SelectField label="Répondre avec" value={direction} options={{term:'Le terme, à partir de la définition',definition:'La définition, à partir du terme'}} onChange={setDirection}/>
      </div>
      <div className="row wrap-flex g12 mt16">
        <div className="mix-stack" aria-hidden="true">
          {active.slice(0,5).map(group => <i key={group.set.id} style={{background:gradient(group.set.id)}}>{initials(group.set.title)}</i>)}
        </div>
        <button className="btn btn-accent btn-lg" disabled={active.length < 2} onClick={start}>Commencer la révision mixte</button>
        <p className="hint">{active.length < 2 ? active.length ? 'Choisis encore un paquet.' : 'Choisis au moins deux paquets.' : `${plural(Math.min(available,Number(count)),'question')} dans ${plural(active.length,'paquet')}`}</p>
        {initialId && <button className="btn btn-ghost" onClick={() => navigate(`/set/${initialId}`)}>Retour au paquet</button>}
      </div>
    </div>
  </div>
}
