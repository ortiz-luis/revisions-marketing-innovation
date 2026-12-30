import CardPicture from '../components/CardPicture'
import { useState } from 'react'
import { Empty, navigate } from '../components/ui'
import { StudyHead, Summary, ignoreHeldKey, useChoiceKeys, useSessionLog } from '../components/study'
import { useStore } from '../lib/store'
import { gradeAnswer, normalize, type Grade } from '../lib/srs'
import { cardSides, choiceOptions, isTrouble, makeBlank, neighbors, type StudyItem } from '../lib/practice'
import { pct, shuffle } from '../lib/utils'
import { DEEP_TECHNIQUES, MIXED_REVIEW, PRACTICE_MODES, type DeepTechnique, type PracticeMode } from '../components/practiceModes'

type RoundMode = Exclude<PracticeMode, 'deep'> | Exclude<DeepTechnique, 'dump'> | 'mix'
export type AnswerFormat = 'typed' | 'choice'
type Question = { item: StudyItem; peer?: StudyItem; swapped?: boolean; blank?: NonNullable<ReturnType<typeof makeBlank>>; retry?: boolean }
type Result = { question: Question; correct: boolean; confident: boolean }

function makeQuestions(mode: RoundMode, items: StudyItem[], limit: number) {
  const pool = mode === 'repair' ? items.filter(isTrouble) : items
  const termUses = new Map<string, number>()
  const definitionUses = new Map<string, number>()
  if (mode === 'swap') {
    for (const {card} of pool) {
      const term = normalize(card.term), definition = normalize(card.def)
      termUses.set(term, (termUses.get(term) ?? 0) + 1)
      definitionUses.set(definition, (definitionUses.get(definition) ?? 0) + 1)
    }
  }
  const questions: Question[] = []
  for (const item of pool) {
    if (mode === 'blank') {
      const blank = makeBlank(item.card)
      if (blank) questions.push({item, blank})
    } else if (mode === 'swap' || mode === 'contrast') {
      if (mode === 'swap' && (termUses.get(normalize(item.card.term)) !== 1 ||
        definitionUses.get(normalize(item.card.def)) !== 1)) continue
      const peer = neighbors(item, pool).find(candidate =>
        mode === 'contrast' || (definitionUses.get(normalize(candidate.card.def)) === 1 &&
          termUses.get(normalize(candidate.card.term)) === 1))
      if (peer) questions.push({item, peer, swapped: mode === 'swap' && Math.random() < 0.5})
    } else questions.push({item})
    if (questions.length === limit) break
  }
  return questions
}

export default function PracticeRound({
  mode, items, setId, title, onRestart, restartLabel = 'Nouvelle partie', onExit,
  format = 'typed', reverse = true, limit = mode === 'quest' ? 9 : 15,
}: {
  mode: RoundMode; items: StudyItem[]; setId: string; title: string; onRestart: () => void
  restartLabel?: string; onExit?: () => void; format?: AnswerFormat; reverse?: boolean; limit?: number
}) {
  const meta = [...PRACTICE_MODES, ...DEEP_TECHNIQUES, MIXED_REVIEW].find(entry => entry.key === mode)!
  const [questions, setQuestions] = useState(() => makeQuestions(mode, items, limit))
  const [pool] = useState(() => items.map(item => item.card))
  const back = onExit ?? (() => navigate(`/set/${setId}`))
  const [mainCount, setMainCount] = useState(questions.length)
  const [results, setResults] = useState<Result[]>([])
  const [streak, setStreak] = useState(0)
  const [points, setPoints] = useState(0)
  const question = questions[results.length]
  const review = useStore(s => s.review)
  const record = useSessionLog()

  if (!questions.length) {
    const body = mode === 'repair'
      ? 'Les fiches ratées dans Apprendre, Test ou un autre mode apparaîtront ici.'
      : mode === 'blank'
        ? 'Ajoute une définition plus longue ou entoure le mot à cacher de {{doubles accolades}}.'
        : 'Ce mode demande des fiches complètes, avec des termes et définitions différents.'
    return <div className="wrap"><Empty icon={<meta.icon size={22}/>} title={mode === 'repair' ? 'Aucune erreur à revoir' : 'Aucune fiche utilisable'}
      body={body} action={<button className="btn" onClick={back}>{onExit ? restartLabel : 'Retour au paquet'}</button>}/></div>
  }

  function finish(grade: Grade, confident: boolean, correct: boolean) {
    const {card, setId} = question.item
    review(setId, card.id, grade)
    record(correct)
    setResults(old => [...old, {question, correct, confident}])
    if (mode === 'quest') {
      setPoints(value => value + (correct ? 100 + Math.min(streak, 4) * 25 : 0))
      setStreak(correct ? streak + 1 : 0)
    }
    if ((mode === 'repair' || mode === 'quest' || mode === 'swap') && !correct && !question.retry) {
      setQuestions(old => [...old, {...question, retry:true}])
    }
  }

  const first = results.filter(result => !result.question.retry)
  const passed = first.filter(result => result.correct).length
  const retries = results.filter(result => result.question.retry)
  const remaining = results.filter((result, i) => !result.correct &&
    !results.slice(i + 1).some(later => later.question.item.card.id === result.question.item.card.id))
  const surprises = results.filter(result => result.confident && !result.correct)

  const missed = [...new Map(results.filter(result => !result.correct)
    .map(({question}) => [question.item.card.id, question])).values()]
  const redo = () => {
    setQuestions(missed.map(question => ({...question, retry:false})))
    setMainCount(missed.length)
    setResults([]); setStreak(0); setPoints(0)
  }

  return <div className="study-shell">
    <StudyHead title={title} subtitle={meta.name} value={results.length} max={questions.length} setId={setId} onExit={onExit}
      onShuffle={mode !== 'quest' && mode !== 'mix' && question ? () => setQuestions(queue =>
        [...queue.slice(0, results.length + 1), ...shuffle(queue.slice(results.length + 1))]) : undefined}/>
    <div className="study-body">
      <div className="study-center">
        {question ? <>
          {mode === 'quest' && <>
            <div className="quest-map mb24" aria-label="Progression dans les salles">
              {Array.from({length:Math.ceil(mainCount / 3)}, (_,index) => {
                const total = Math.min(3,mainCount - index * 3)
                const attempts = first.slice(index * 3,index * 3 + total)
                const solved = attempts.map(result => result.correct || retries.some(retry =>
                  retry.question.item.card.id === result.question.item.card.id && retry.correct))
                const cleared = solved.filter(Boolean).length
                const here = !question.retry && index === Math.floor(first.length / 3)
                return <div key={index} className="quest-room" data-cleared={cleared === total} data-here={here}
                  aria-label={`Salle ${index + 1} : ${cleared} sur ${total}${here ? ', tu es ici' : ''}`}>
                  {here && <span className="sticker quest-here" aria-hidden="true">toi</span>}
                  <div className="quest-door" aria-hidden="true"><b>{cleared === total ? '★' : index + 1}</b><i/></div>
                  <div className="quest-pips" aria-hidden="true">
                    {Array.from({length:total}, (_,pip) => <i key={pip} data-state={pip >= solved.length ? 'todo' : solved[pip] ? 'done' : 'missed'}/>)}
                  </div>
                </div>
              })}
            </div>
            <div className="row g8 wrap-flex mb16">
              <strong className="grow">{question.retry ? 'Point de contrôle : rattrape tes erreurs' : `Salle ${Math.floor(results.length / 3) + 1} sur ${Math.ceil(mainCount / 3)}`}</strong>
              <span className="badge badge-accent num">{points} points</span>
              <span className={streak >= 2 ? 'badge badge-amber num' : 'badge num'}>série : {streak}</span>
            </div>
          </>}
          {mode === 'mix' && <div className="hint mb8">Paquet : {question.item.source}</div>}
          {question.retry && mode !== 'quest' && <div className="eyebrow mb8">Fiche ratée à reprendre</div>}
          <QuestionCard key={results.length} mode={mode} question={question} onFinish={finish} format={format} reverse={reverse} pool={pool}/>
        </> : <Summary
          title={mode === 'quest' ? (remaining.length ? 'Quête terminée' : 'Toutes les salles franchies') : 'Partie terminée'}
          percent={pct(passed, mainCount)}
          missed={missed.map(({item}) => item.card)}
          onDrill={redo}
          lines={[
            { label:'Du premier coup', value:`${passed} / ${mainCount}` },
            mode === 'quest' ? { label:'Points', value:points } : { label:'À revoir', value:missed.length },
            retries.length ? { label:'Rattrapées', value:`${retries.filter(result => result.correct).length} / ${retries.length}` }
              : { label:'Questions', value:results.length },
          ]}
          setId={setId} onBack={onExit ? null : back}
          onAgain={onRestart} againLabel={restartLabel}
        >
          {mode === 'confidence' && <p className="mb24">
            {surprises.length > 0 ? <>Tu avais confiance, mais erreur sur : <strong>{surprises.map(({question}) => question.item.card.term).join(', ')}</strong></>
              : 'Aucune erreur là où tu avais confiance.'}
          </p>}
        </Summary>}
      </div>
    </div>
  </div>
}

function QuestionCard({ mode, question, onFinish, format, reverse, pool }: {
  mode: RoundMode; question: Question; format: AnswerFormat; reverse: boolean; pool: StudyItem['card'][]
  onFinish: (grade: Grade, confident: boolean, correct: boolean) => void
}) {
  const {item:{card}, blank, peer, swapped} = question
  const grading = useStore(s => s.settings.grading)
  const [typed, setTyped] = useState('')
  const [confidence, setConfidence] = useState<'guess' | 'unsure' | 'sure'>()
  const [verdict, setVerdict] = useState<boolean | null>(null)
  const [match, setMatch] = useState<boolean | null>(null)
  const [revealed, setRevealed] = useState(false)
  const narrative = mode === 'teach' || mode === 'contrast'
  const actualSwap = mode === 'swap' && !question.retry
  const chosen = actualSwap && swapped ? peer!.card : card
  const sides = cardSides(chosen, reverse)
  const expected = blank?.answer ?? sides.answer
  const prompt = blank?.prompt ?? (narrative ? card.term : sides.prompt)
  const [options] = useState(() => format === 'choice' && !narrative && !blank ? choiceOptions(chosen,pool,reverse) : [])
  const hasChoices = options.length > 1
  const confidenceNeeded = mode === 'confidence' && !confidence
  const answering = !confidenceNeeded && (!actualSwap || (match === false && swapped)) && verdict === null && !revealed
  const grade = (ok: boolean, partial = false) => onFinish(ok ? partial ? 'hard' : 'good' : 'again', confidence === 'sure', ok)
  const typedCorrect = () => normalize(typed) === normalize(expected) ||
    (!blank && expected.length > 10 && gradeAnswer(typed, expected, grading) === 'correct')

  useChoiceKeys(options, option => {setTyped(option);setVerdict(option === expected)}, Boolean(answering && hasChoices))

  return <div className="practice-question">
    <div className="paper-card prompt-card mb24">
    <div className="eyebrow prompt-tag">{blank ? blank.cue : mode === 'teach' ? 'Explique ou donne un exemple'
      : mode === 'contrast' ? 'Explique la différence' : actualSwap ? 'Vont-elles ensemble ?' : reverse ? 'Retrouve le terme' : 'Retrouve la définition'}</div>
    {actualSwap && <div className="h2 mb8">{card.term}</div>}
    <div className="practice-prompt">{prompt}{mode === 'contrast' && <><span className="muted"> vs. </span>{peer!.card.term}</>}</div>

    {!blank && <div className="row wrap-flex g8">
      <CardPicture image={narrative || actualSwap ? card.termImage : reverse ? chosen.defImage : chosen.termImage}
        label={narrative || actualSwap || !reverse ? 'Image du terme' : 'Image de la définition'}/>
      {mode === 'contrast' && <CardPicture image={peer?.card.termImage} label="Image du second terme"/>}
    </div>}
    </div>

    {confidenceNeeded && <div>
      <div className="hint mb8">Penses-tu pouvoir répondre ?</div>
      <div className="row g8 wrap-flex">
        {(['guess','unsure','sure'] as const).map((choice,i) => <button key={choice} className="btn" onClick={() => setConfidence(choice)}>
          {['Au hasard','Je crois','Sans hésiter'][i]}
        </button>)}
      </div>
    </div>}

    {actualSwap && match === null && <div className="row g8 wrap-flex">
      <button className="btn" onClick={() => {setMatch(true); setVerdict(!swapped)}}>Elles vont ensemble</button>
      <button className="btn" onClick={() => {setMatch(false); if (!swapped) setVerdict(false)}}>Il y a une erreur</button>
    </div>}

    {answering && hasChoices && <div className="col g8">
      {actualSwap && <p className="hint">Quel est le bon terme ?</p>}
      {options.map((option,index) => <button className="choice" key={option}
        onClick={() => {setTyped(option);setVerdict(option === expected)}}>
        <span className="choice-key">{index + 1}</span><span>{option}</span>
      </button>)}
      <button className="btn" onClick={() => setVerdict(false)}>Voir la réponse</button>
    </div>}

    {answering && !hasChoices && (
      <form onSubmit={e => { e.preventDefault(); if (typed.trim()) narrative ? setRevealed(true) : setVerdict(typedCorrect()) }}>
        {format === 'choice' && <p className="hint mb8">Pas assez de réponses différentes pour proposer des choix. Écris ta réponse.</p>}
        {narrative
          ? <textarea className="textarea" rows={5} aria-label="Ton explication" placeholder="Écris ton explication…"
              value={typed} onChange={e => setTyped(e.target.value)}/>
          : <input autoFocus className="input input-lg" autoComplete="off" aria-label={blank ? 'Mot manquant' : reverse ? 'Terme' : 'Définition'}
              placeholder={actualSwap ? 'Quel est le bon terme ?' : blank ? 'Écris le mot manquant' : reverse ? 'Écris le terme' : 'Écris la définition'}
              value={typed} onChange={e => setTyped(e.target.value)}/>}
        <div className="row g8 wrap-flex mt12">
          <button className="btn btn-accent" disabled={!typed.trim()}>{narrative ? 'Comparer avec la fiche' : 'Vérifier'}</button>
          <button type="button" className="btn" onClick={() => setVerdict(false)}>Voir la réponse</button>
        </div>
      </form>
    )}

    {(revealed || verdict !== null) && <div className="mt16">
      <div className="practice-answer verdict" data-v={verdict === null ? undefined : verdict ? 'correct' : 'wrong'} aria-live="polite">
        <strong>{revealed ? 'Compare ton explication' : verdict ? 'Correct' : 'Revois la réponse'}</strong>
        {typed && <p className="hint mt4">Tu as écrit : {typed}</p>}
        {blank ? <><p className="mt8"><strong>{blank.answer}</strong></p><p className="mt8">{blank.full}</p></>
          : <p className="mt8"><strong>{chosen.term}</strong> · {chosen.def}</p>}
        {mode === 'contrast' && <p className="mt8"><strong>{peer!.card.term}</strong> · {peer!.card.def}</p>}
        {actualSwap && swapped && <p className="mt8"><strong>{card.term}</strong> · {card.def}</p>}
        <CardPicture image={blank || narrative || actualSwap || !reverse ? chosen.defImage : chosen.termImage}
          label={blank || narrative || actualSwap || !reverse ? 'Image de la définition' : 'Image du terme'}/>
        {actualSwap && swapped && <CardPicture image={chosen.termImage} label="Image du bon terme"/>}
        {mode === 'contrast' && <CardPicture image={peer?.card.defImage} label="Image de la seconde définition"/>}
      </div>
      <div className="row g8 wrap-flex mt12">
        {revealed ? <>
          <button className="btn btn-accent" onClick={() => grade(true)}>J’ai su expliquer</button>
          <button className="btn" onClick={() => grade(false)}>J’ai oublié quelque chose</button>
        </> : <>
          <button autoFocus onKeyDown={ignoreHeldKey} className="btn btn-accent" onClick={() => grade(verdict === true, actualSwap && !swapped)}>Continuer</button>
          {verdict === false && !hasChoices && typed.trim() && <button className="btn" onClick={() => grade(true)}>Compter ma réponse</button>}
        </>}
      </div>
    </div>}
  </div>
}
