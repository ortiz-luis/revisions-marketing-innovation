import CardPicture from '../components/CardPicture'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useStore } from '../lib/store'
import type { Card } from '../lib/types'
import { asksForTerm, buildQueue, studyOrder, gradeAnswer, masteryOf, MASTERY_LABEL } from '../lib/srs'
import { cardSides, choiceOptions } from '../lib/practice'
import { pct, plural } from '../lib/utils'
import { speak } from '../lib/tts'
import { sfx } from '../lib/sound'
import { explainMiss, hasAi, resolveConfig, AIError } from '../lib/ai'
import { navigate, Empty, Spinner } from '../components/ui'
import { StudyHead, Summary, ignoreHeldKey, useChoiceKeys, usePendingMiss, useSessionLog, useCardPool, useStudyQueue } from '../components/study'
import { IBrain, ISpeaker, ISpark, ICheck, IX } from '../components/Icons'

type Kind = 'choice' | 'written'
interface Q { card: Card; kind: Kind; options: string[]; prompt: string; answer: string; flip: boolean }

/** Cards the user barely knows get recognition; known cards get recall. */
function kindFor(c: Card): Kind {
  return masteryOf(c) <= 1 ? 'choice' : 'written'
}

function buildQ(card: Card, pool: Card[], reverse: boolean): Q {
  const options = reverse || kindFor(card) === 'choice' ? choiceOptions(card, pool, reverse) : []
  const kind = options.length >= (reverse ? 2 : 3) ? 'choice' : 'written'
  const flip = reverse || (kind === 'written' && asksForTerm(card.def))
  return {card, kind, options, flip, ...cardSides(card, flip)}
}

export default function Learn({ id }: { id: string }) {
  const set = useStore(s => s.sets.find(x => x.id === id))
  const settings = useStore(s => s.settings)
  const { newPerSession } = settings
  const review = useStore(s => s.review)
  // A miss is held until you move on, so "I was right" can take it back.
  const { pending: pendingWrong, settle: settleMiss } = usePendingMiss()
  const record = useSessionLog()

  const [reverse, setReverse] = useState(false)
  const [nonce, setNonce] = useState(0)
  const pool = useCardPool(set?.cards, nonce)

  // "Drill what I missed" narrows the round; choices still draw on the whole set.
  const [only, setOnly] = useState<string[] | null>(() =>
    new URLSearchParams(location.hash.split('?')[1] ?? '').get('only')?.split(',') ?? null)
  const [missed, setMissed] = useState<Card[]>([])
  const initial = useMemo(() => {
    const missedOnly = only ? pool.filter(c => only.includes(c.id)) : []
    if (missedOnly.length) return studyOrder(missedOnly)
    // What's due plus a capped helping of new cards; everything once you're caught up.
    const due = buildQueue(pool, { newPerSession })
    return due.length ? due : studyOrder(pool)
  }, [pool, only, newPerSession])
  const { cards: queue, edit, shuffleFrom } = useStudyQueue(initial)
  const [index, setIndex] = useState(0)
  const [right, setRight] = useState(0)
  const [asked, setAsked] = useState(0)
  const [typed, setTyped] = useState('')
  const [verdict, setVerdict] = useState<'correct' | 'close' | 'wrong' | null>(null)
  const [picked, setPicked] = useState<string | null>(null)
  const [coach, setCoach] = useState('')
  const [coaching, setCoaching] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const target = queue[index]
  const q = useMemo(() => (target ? buildQ(target, pool, reverse) : null), [target, pool, reverse])

  useEffect(() => {
    if (q?.kind === 'written' && !verdict) inputRef.current?.focus()
  }, [q, verdict])

  useChoiceKeys(q?.options ?? [], opt => pick(opt), q?.kind === 'choice' && !verdict)

  if (!set) {
    return <div className="wrap"><Empty icon={<IBrain size={22} />} title="Paquet introuvable" body=""
      action={<button className="btn" onClick={() => navigate('/')}>Accueil</button>} /></div>
  }

  if (!pool.length) {
    return (
      <div className="wrap">
        <Empty icon={<IBrain size={22} />} title="Pas encore assez de fiches"
               body="Ajoute une fiche avec un terme et une définition."
               action={<button className="btn" onClick={() => navigate(`/set/${set.id}/edit`)}>Ajouter des fiches</button>} />
      </div>
    )
  }

  const settle = (v: 'correct' | 'close' | 'wrong', card: Card) => {
    setVerdict(v)
    setAsked(n => n + 1)
    const ok = v !== 'wrong'
    if (ok) {
      record(true)
      setRight(n => n + 1)
      if (settings.soundEnabled) sfx.right()
      review(set.id, card.id, v === 'correct' ? 'good' : 'hard')
    } else {
      if (settings.soundEnabled) sfx.wrong()
      setMissed(m => m.some(c => c.id === card.id) ? m : [...m, card])
      pendingWrong.current = () => { record(false); review(set.id, card.id, 'again') }
    }
  }

  const override = () => {
    if (!q || !pendingWrong.current) return
    pendingWrong.current = null
    setMissed(m => m.filter(c => c.id !== q.card.id))
    setVerdict('correct'); setRight(n => n + 1)
    record(true)
    review(set.id, q.card.id, 'good')
  }

  const next = () => {
    settleMiss()
    // A miss comes back a few cards later, until it's answered right once.
    if (verdict === 'wrong' && q) {
      edit(cards => [...cards.slice(0, index + 4), q.card, ...cards.slice(index + 4)])
    }
    setVerdict(null); setTyped(''); setPicked(null); setCoach('')
    setIndex(n => n + 1)
  }

  const submitWritten = () => {
    if (!q || verdict) return
    settle(gradeAnswer(typed, q.answer, reverse ? 'strict' : settings.grading), q.card)
  }

  const pick = (opt: string) => {
    if (!q || verdict) return
    setPicked(opt)
    settle(opt === q.answer ? 'correct' : 'wrong', q.card)
  }

  const restart = (ids: string[] | null) => {
    setOnly(ids); setNonce(n => n + 1)
    setIndex(0); setRight(0); setAsked(0); setMissed([])
    setVerdict(null); setTyped(''); setPicked(null); setCoach('')
  }

  const askCoach = async () => {
    if (!q) return
    setCoaching(true)
    try {
      setCoach(await explainMiss(resolveConfig(settings), q.prompt, q.answer, typed || picked || ''))
    } catch (e) {
      setCoach(e instanceof AIError ? e.message : 'Could not reach your AI provider.')
    } finally {
      setCoaching(false)
    }
  }

  if (!q) {
    return (
      <div className="study-shell">
        <StudyHead title={set.title} subtitle="Apprendre" value={asked} max={queue.length} setId={set.id} />
        <div className="study-body">
          <Summary
            title="Partie terminée"
            percent={pct(right, asked)}
            missed={missed}
            onDrill={() => restart(missed.map(c => c.id))}
            lines={[
              { label: 'Correct', value: right },
              { label: 'À revoir', value: missed.length },
              { label: 'Questions posées', value: asked },
            ]}
            setId={set.id}
            onAgain={() => restart(null)}
            againLabel="Encore une partie"
          />
        </div>
      </div>
    )
  }

  return (
    <div className="study-shell">
      <StudyHead
        title={set.title} subtitle={only ? 'Apprendre · seulement tes erreurs' : 'Apprendre'}
        value={asked} max={queue.length} setId={set.id}
        onShuffle={() => shuffleFrom(index === 0 && !verdict && !typed ? 0 : index + 1)}
        right={<span className="badge">{MASTERY_LABEL[masteryOf(q.card)]}</span>}
      />

      <div className="study-body">
        <div className="study-center">
          <div className="row-between wrap-flex g8 mb12">
            <div className="eyebrow">{q.kind === 'choice' ? 'Choisis' : 'Écris'} {q.flip ? 'le terme' : 'la définition'}</div>
            <label className="row g8 fs13">
              <span>Répondre avec</span>
              <select className="select" value={reverse ? 'term' : 'definition'} disabled={!!verdict}
                onChange={e => {setReverse(e.target.value === 'term');setTyped('')}}>
                <option value="definition">La définition (adaptatif)</option>
                <option value="term">Le terme (choix multiple)</option>
              </select>
            </label>
          </div>
          {reverse && q.kind === 'written' && <p className="hint mb8">Il manque des termes différents pour proposer des choix. Écris le terme.</p>}

          <div className="paper-card prompt-card mb24">
            <div className="row-between">
              <div className="display card-side-text" style={{ fontSize: 'clamp(22px, 3vw, 30px)' }}>
                {q.prompt}
              </div>
              {settings.ttsEnabled && (
                <button className="btn btn-ghost btn-icon" aria-label="Écouter"
                        onClick={() => speak(q.prompt, q.flip ? set.defLang : set.termLang, settings.ttsRate)}>
                  <ISpeaker size={16} />
                </button>
              )}
            </div>
            <CardPicture image={q.flip ? q.card.defImage : q.card.termImage} label={q.flip ? 'Image de la définition' : 'Image du terme'}/>
            {q.card.hint && <div className="hint mt8">Indice : {q.card.hint}</div>}
          </div>

          {q.kind === 'choice' ? (
            <div className="col g8">
              {q.options.map((opt, n) => {
                let state: string | undefined
                if (verdict) {
                  if (opt === q.answer) state = 'correct'
                  else if (opt === picked) state = 'wrong'
                  else state = 'muted'
                }
                return (
                  <button key={opt} className="choice" data-state={state}
                          disabled={!!verdict} onClick={() => pick(opt)}>
                    <span className="choice-key">{n + 1}</span>
                    <span className="card-side-text">{opt}</span>
                  </button>
                )
              })}
            </div>
          ) : (
            <div>
              <input
                ref={inputRef} className="input input-lg"
                placeholder={q.flip ? 'Écris le terme…' : 'Écris la définition…'} value={typed}
                disabled={!!verdict}
                onChange={e => setTyped(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.repeat) { e.preventDefault(); submitWritten() } }}
              />
              {!verdict && (
                <div className="row g8 mt12">
                  <button className="btn btn-accent btn-lg grow" onClick={submitWritten}
                          disabled={!typed.trim()}>
                    Vérifier
                  </button>
                  <button className="btn btn-lg" onClick={() => settle('wrong', q.card)}>
                    Je ne sais pas
                  </button>
                </div>
              )}
            </div>
          )}

          {verdict && (
            <div className="mt24 fade-in">
              <div className="card card-pad verdict" data-v={verdict} style={{
                borderColor: verdict === 'wrong' ? 'var(--red-line)' : 'var(--green-line)',
                background: verdict === 'wrong' ? 'var(--red-soft)' : 'var(--green-soft)',
              }}>
                <div className="row g10 mb8">
                  {verdict === 'wrong'
                    ? <IX size={17} style={{ color: 'var(--red)' }} />
                    : <ICheck size={17} style={{ color: 'var(--green)' }} />}
                  <span className="h3" style={{
                    color: verdict === 'wrong' ? 'var(--red)' : 'var(--green)',
                  }}>
                    {verdict === 'correct' ? 'Correct'
                      : verdict === 'close' ? 'Presque : c’est compté' : 'Pas tout à fait'}
                  </span>
                </div>
                {verdict !== 'correct' && (
                  <div className="fs14 card-side-text">
                    <span className="muted">Réponse : </span>{q.answer}
                  </div>
                )}
                <CardPicture image={q.flip ? q.card.termImage : q.card.defImage} label={q.flip ? 'Image du terme' : 'Image de la définition'}/>
                {verdict === 'wrong' && (
                  <div className="hint mt8">Cette fiche reviendra bientôt.</div>
                )}
              </div>

              {verdict === 'wrong' && hasAi(settings) && (
                <div className="mt12">
                  {coach ? (
                    <div className="panel fs14" style={{ padding: 14 }}>{coach}</div>
                  ) : (
                    <button className="btn btn-sm" onClick={askCoach} disabled={coaching}>
                      {coaching ? <><Spinner /> Thinking…</> : <><ISpark size={14} /> Why did I miss this?</>}
                    </button>
                  )}
                </div>
              )}

              <div className="row g8 mt16">
                <button className="btn btn-primary btn-lg grow" onClick={next} onKeyDown={ignoreHeldKey} autoFocus>Continuer</button>
                {verdict === 'wrong' && q.kind === 'written' && typed.trim() && (
                  <button className="btn btn-lg" onClick={override}>J’avais raison</button>
                )}
              </div>
            </div>
          )}

          <div className="hint ta-c mt24">
            Encore {plural(queue.length - asked, 'fiche')} dans cette partie · {pct(right, asked)} % de réussite
          </div>
        </div>
      </div>
    </div>
  )
}
