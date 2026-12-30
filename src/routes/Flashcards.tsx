import CardPicture from '../components/CardPicture'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { hasCardSide } from '../lib/cardImages'
import { hasFullCardBack, hasSectionContent, sectionCards, sectionProgress, sectionValue } from '../lib/cardSections'
import type { Card, CardSection, StudySet } from '../lib/types'
import { useStore } from '../lib/store'
import { buildQueue, DAY, schedule, studyOrder, type Grade } from '../lib/srs'
import { speak } from '../lib/tts'
import { plural, untilTime } from '../lib/utils'
import { navigate, Empty, Chip } from '../components/ui'
import { StudyHead, Summary, useSessionLog, useCardPool, useStudyQueue } from '../components/study'
import { ICards, IStar, ISpeaker, IArrowL, IArrowR } from '../components/Icons'

const GRADES: { g: Grade; label: string; key: string; cls: string }[] = [
  { g: 'again', label: 'À revoir',  key: '1', cls: 'btn-danger' },
  { g: 'hard',  label: 'Difficile',   key: '2', cls: '' },
  { g: 'good',  label: 'Bien',   key: '3', cls: '' },
  { g: 'easy',  label: 'Facile',   key: '4', cls: '' },
]

export default function Flashcards({ id, anki = false }: { id: string; anki?: boolean }) {
  const set = useStore(s => s.sets.find(x => x.id === id))
  const [selected, setSelected] = useState<string[]>([])
  const [pickerOpen, setPickerOpen] = useState(false)
  if (!set) return <div className="wrap"><Empty icon={<ICards size={22} />} title="Paquet introuvable" body=""
    action={<button className="btn" onClick={() => navigate('/')}>Accueil</button>} /></div>
  const sections = (set.sections ?? []).filter(section => selected.includes(section.id))
  return <FlashcardsRound key={JSON.stringify(sections.map(section => section.id))} set={set} anki={anki} sections={sections}
    picker={<SectionPicker set={set} selected={sections} onSelect={setSelected}
      open={pickerOpen} onToggle={() => setPickerOpen(value => !value)}/>}/>
}

function SectionPicker({set, selected, onSelect, open, onToggle}: {
  set: StudySet; selected: CardSection[]; onSelect: (ids: string[]) => void; open: boolean; onToggle: () => void
}) {
  if (!set.sections?.length) return null
  const ids = selected.map(section => section.id)
  const title = selected.length === 0 ? 'Fiche complète' : selected.length === 1 ? selected[0].name || 'Section sans titre' : `${selected.length} sections`
  return <div className="study-center study-section-options">
    <div className="card study-section-picker">
      <button type="button" className="btn btn-ghost btn-sm" aria-expanded={open} onClick={onToggle}>
        Contenu à réviser <strong>{title}</strong>
      </button>
      {open && <div className="col g8 mt12">
        <button className={`btn ${selected.length === 0 ? 'btn-primary' : ''}`} onClick={() => onSelect([])}>Fiche complète</button>
        <fieldset className="practice-fieldset">
          <legend className="hint mb4">Choisis une ou plusieurs sections</legend>
          {set.sections.map(section => {
            const name = section.name.trim() || 'Section sans titre'
            const available = set.cards.filter(card => card.term.trim() && hasSectionContent(card, section))
            const reviewed = available.filter(card => (card.sectionProgress?.[section.id]?.seen ?? 0) > 0).length
            return <label key={section.id} className="practice-check">
              <input type="checkbox" checked={ids.includes(section.id)} onChange={event =>
                onSelect(event.target.checked ? [...ids, section.id] : ids.filter(id => id !== section.id))}/>
              <span>{name} <span className="hint">· {reviewed} / {available.length} révisées</span></span>
            </label>
          })}
        </fieldset>
      </div>}
    </div>
  </div>
}

function FullCardSections({card, sections}: {card: Card; sections: CardSection[]}) {
  const filled = sections.filter(section => hasSectionContent(card, section))
  if (!filled.length) return null
  return <dl className="flashcard-sections">
    {filled.map(section => <div key={section.id}>
      <dt>{section.name.trim() || 'Section sans titre'}</dt>
      <dd className="card-side-text">{section.type === 'text' ? sectionValue(card,section)
        : <CardPicture image={sectionValue(card,section)} label={section.name.trim() || 'Image de la section'}/>}</dd>
    </div>)}
  </dl>
}

type ReviewCard = Card & { originalId?: string; section?: CardSection }

function FlashcardsRound({set, anki, sections, picker}: {
  set: StudySet; anki: boolean; sections: CardSection[]; picker: ReactNode
}) {
  const sectionMode = sections.length > 0
  const subtitle = anki ? 'Révision Anki' : 'Fiches'
  const settings = useStore(s => s.settings)
  const { newPerSession } = settings
  const review = useStore(s => s.review)
  const toggleStar = useStore(s => s.toggleStar)
  const record = useSessionLog()

  const [scope, setScope] = useState<'due' | 'all' | 'starred'>(sectionMode && !anki ? 'all' : 'due')
  const [flipped, setFlipped] = useState(false)
  const [i, setI] = useState(0)
  const [graded, setGraded] = useState(0)
  const [nonce, setNonce] = useState(0)
  const [flipFirst, setFlipFirst] = useState(!sectionMode && settings.askWith === 'def')
  const retried = useRef(new Set<string>())

  const sourceCards: ReviewCard[] = sectionMode ? sectionCards(set.cards, sections) : set.cards
  const pool = useCardPool(sourceCards, nonce, card => sectionMode ||
    (hasCardSide(card, 'term') && hasFullCardBack(card, set.sections)))

  const initial = useMemo(() => {
    if (scope === 'starred') return studyOrder(pool.filter(c => c.starred))
    if (scope === 'all') return studyOrder(pool)
    const due = buildQueue(pool, { newPerSession }, Date.now(), anki)
    return due.length || anki ? due : studyOrder(pool)
  }, [pool, scope, newPerSession, anki])
  const { cards: queue, edit, shuffleFrom } = useStudyQueue(initial)

  const card = queue[i]
  const liveCard = set.cards.find(item => item.id === (card?.originalId ?? card?.id))
  const progress = liveCard && (card?.section ? sectionProgress(liveCard, card.section) : liveCard)

  const go = (delta: number) => {
    setFlipped(false)
    setI(value => Math.min(queue.length, Math.max(0, value + delta)))
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector('[role="dialog"]')) return
      if (e.repeat || (e.target instanceof HTMLElement && e.target.matches('input, textarea, select'))) return
      if (e.key === ' ' && e.target instanceof HTMLButtonElement) return
      if (e.key === ' ') { e.preventDefault(); setFlipped(f => !f); return }
      if (e.key === 'ArrowLeft') { go(-1); return }
      if (e.key === 'ArrowRight') { go(1); return }
      if (!flipped || !card) return
      const g = GRADES.find(x => x.key === e.key)
      if (g) { e.preventDefault(); grade(g.g) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const grade = (g: Grade) => {
    if (!liveCard || !progress) return
    const now = Date.now()
    const nextDue = anki ? schedule(progress, g, now, true).due : null
    review(set.id, liveCard.id, g, anki, card.section?.id)
    record(g !== 'again')
    if (nextDue && nextDue - now < DAY && queue.length - i > 2 && !retried.current.has(card.id)) {
      retried.current.add(card.id)
      edit(cards => [...cards.slice(0, i + 3), card, ...cards.slice(i + 3)])
    }
    setGraded(n => n + 1)
    go(1)
  }

  const restart = (nextScope = scope) => {
    retried.current.clear()
    setScope(nextScope); setI(0); setFlipped(false); setGraded(0); setNonce(n => n + 1)
  }

  if (queue.length === 0) {
    if (anki && pool.length && scope === 'due') {
      return (
        <div className="study-shell">
          <StudyHead title={set.title} subtitle={subtitle} value={0} max={0} setId={set.id} />
          <div className="study-body">
            {picker}
            <Empty icon={<ICards size={22} />} title="Aucune fiche à réviser"
                   body="Tu peux tout revoir pour t’entraîner davantage."
                   action={<button className="btn" onClick={() => restart('all')}>Prendre de l’avance</button>} />
          </div>
        </div>
      )
    }
    return (
      <div className="wrap">
        {picker}
        <Empty icon={<ICards size={22} />} title="Aucune fiche à afficher"
               body={scope === 'starred' ? 'Ajoute d’abord des fiches aux favoris.' : sectionMode
                 ? 'Remplis les sections choisies sur des fiches ayant un terme, ou choisis d’autres sections.'
                 : 'Il faut un terme, et au verso une définition, une image ou une section.'}
               action={<button className="btn" onClick={() => scope === 'starred'
                 ? restart('all') : navigate(`/set/${set.id}`)}>{scope === 'starred' ? 'Afficher toutes les fiches' : 'Retour au paquet'}</button>} />
      </div>
    )
  }

  if (i >= queue.length) {
    return (
      <div className="study-shell">
        <StudyHead title={set.title} subtitle={subtitle} value={queue.length} max={queue.length} setId={set.id} />
        <div className="study-body">
          {picker}
          <Summary
            title="Paquet terminé"
            sticker="terminé ✓"
            lines={[
              { label: 'Fiches vues', value: queue.length },
              { label: 'Évaluées', value: graded },
              { label: 'Sélection', value: scope === 'due' ? 'À réviser' : scope === 'all' ? 'Toutes' : 'Favoris' },
            ]}
            setId={set.id}
            onAgain={() => restart()}
            againLabel={anki && scope === 'due' ? 'Chercher les fiches à réviser' : undefined}
          />
        </div>
      </div>
    )
  }

  const imageSection = card.section?.type === 'image'
  const backFirst = imageSection ? !flipFirst : flipFirst
  const front = backFirst ? card.def : card.term
  const back = backFirst ? card.term : card.def
  const frontImage = backFirst ? card.defImage : card.termImage
  const backImage = backFirst ? card.termImage : card.defImage
  const frontLang = backFirst ? set.defLang : set.termLang
  const backLang = backFirst ? set.termLang : set.defLang
  const sectionName = card.section?.name.trim() || 'Section sans titre'
  const definitionLabel = card.section ? sectionName : 'Définition'
  const frontLabel = backFirst ? definitionLabel : 'Terme'
  const backLabel = backFirst ? 'Terme' : definitionLabel
  const directionLabel = sections.length > 1 ? (flipFirst ? 'Sens inversé' : 'Sens normal')
    : backFirst ? (sectionMode ? 'Section d’abord' : 'Définition d’abord') : 'Terme d’abord'
  const fullSections = card.section ? [] : set.sections ?? []

  return (
    <div className="study-shell">
      <StudyHead
        title={set.title} subtitle={subtitle}
        value={i} max={queue.length} setId={set.id}
        onShuffle={() => shuffleFrom(i === 0 && !flipped ? 0 : i + 1)}
      />

      <div className="study-body">
        {picker}
        <div className="study-center">
          <div className="row g6 mb16 wrap-flex" style={{ justifyContent: 'center' }}>
            <Chip on={scope === 'due'} onClick={() => { if (scope !== 'due') restart('due') }}>
              {anki ? 'À réviser + nouvelles' : 'À réviser d’abord'}
            </Chip>
            <Chip on={scope === 'all'} onClick={() => { if (scope !== 'all') restart('all') }}>
              {anki ? 'Prendre de l’avance' : 'Toutes les fiches'}
            </Chip>
            <Chip on={scope === 'starred'} onClick={() => { if (scope !== 'starred') restart('starred') }}>Favoris</Chip>
            <Chip on={flipFirst} onClick={() => {setFlipFirst(v => !v);setFlipped(false)}}>
              {directionLabel}
            </Chip>
          </div>

          {card.section && <div className="ta-c mb8">
            <strong>{sectionName}</strong>
            <span className="hint"> · {imageSection && !flipFirst ? 'Trouve le terme' : 'Retrouve la réponse'}</span>
          </div>}
          <div className="flip-scene">
            <div className="flip-card" data-flipped={flipped} onClick={() => setFlipped(f => !f)}>
              <div className="flip-face" aria-hidden={flipped}>
                <span className="eyebrow flip-corner">{frontLabel}</span>
                {!flipped && <div className="flip-tools" onClick={e => e.stopPropagation()}>
                  {settings.ttsEnabled && front.trim() && (
                    <button className="btn btn-ghost btn-icon btn-sm" aria-label="Écouter"
                            onClick={() => speak(front, frontLang, settings.ttsRate)}>
                      <ISpeaker size={15} />
                    </button>
                  )}
                  <button className="btn btn-ghost btn-icon btn-sm" aria-label="Ajouter aux favoris"
                          style={{ color: liveCard?.starred ? 'var(--amber)' : undefined }}
                          onClick={() => liveCard && toggleStar(set.id, liveCard.id)}>
                    <IStar size={15} filled={liveCard?.starred} />
                  </button>
                </div>}
                {!flipped && <>
                  {front && <div className={front.length > 90 ? 'flip-text flip-text-sm' : 'flip-text'}>{front}</div>}
                  <CardPicture image={frontImage} label={`Image : ${frontLabel}`} className="flip-picture"/>
                  {backFirst && <FullCardSections card={card} sections={fullSections}/>}
                </>}
                <div className="hint flip-instruction">Clique ou appuie sur Espace pour retourner</div>
              </div>

              <div className="flip-face flip-back" aria-hidden={!flipped}>
                <span className="eyebrow flip-corner">{backLabel}</span>
                {flipped && <div className="flip-tools" onClick={e => e.stopPropagation()}>
                  {settings.ttsEnabled && back.trim() && (
                    <button className="btn btn-ghost btn-icon btn-sm" aria-label="Écouter"
                            onClick={() => speak(back, backLang, settings.ttsRate)}>
                      <ISpeaker size={15} />
                    </button>
                  )}
                </div>}
                {flipped && <>
                  {back && <div className={back.length > 90 ? 'flip-text flip-text-sm' : 'flip-text'}>{back}</div>}
                  <CardPicture image={backImage} label={`Image : ${backLabel}`} className="flip-picture"/>
                  {!backFirst && <FullCardSections card={card} sections={fullSections}/>}
                  {card.hint && <div className="hint mt16">Indice : {card.hint}</div>}
                </>}
              </div>
            </div>
          </div>

          {flipped ? (
            <div className="mt24 fade-in">
              <div className="eyebrow ta-c mb8">Tu la connaissais bien ?</div>
              <div className="grid4 g8">
                {GRADES.map(g => (
                  <button key={g.g} className={`btn btn-lg ${g.cls}`} onClick={() => grade(g.g)}
                          style={anki ? { flexDirection: 'column', gap: 2 } : undefined}>
                    <span>{g.label} <span className="mono dim">{g.key}</span></span>
                    {anki && progress && (
                      <small className="muted">{untilTime(schedule(progress, g.g, Date.now(), true).due ?? null)}</small>
                    )}
                  </button>
                ))}
              </div>
              <div className="hint ta-c mt8">
                {anki
                  ? 'Une fiche peut revenir pendant cette séance. « Facile » efface les rappels dus aux erreurs passées.'
                  : '« À revoir » rend cette fiche prioritaire.'}
              </div>
            </div>
          ) : (
            <div className="row g8 mt24" style={{ justifyContent: 'center' }}>
              <button className="btn" disabled={i === 0} onClick={() => go(-1)}>
                <IArrowL size={15} /> Retour
              </button>
              <button className="btn btn-primary btn-lg" onClick={() => setFlipped(true)}>
                Voir la réponse
              </button>
              <button className="btn" onClick={() => go(1)}>
                Passer <IArrowR size={15} />
              </button>
            </div>
          )}

          <div className="hint ta-c mt16">
            Encore {plural(queue.length - i, 'fiche')}
          </div>
        </div>
      </div>
    </div>
  )
}
