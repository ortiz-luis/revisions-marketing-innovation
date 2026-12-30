import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useStore } from '../lib/store'
import { navigate } from '../components/ui'
import { IBolt, IBrain, ICards, ICheck, IGame, IList, IPen } from '../components/Icons'

const FIRST_SET = 's1-definitions'

/** Stagger helper: each animated piece starts a little after the previous one. */
const at = (delay: number, extra?: Record<string, string>) =>
  ({ '--d': `${delay}s`, ...extra }) as CSSProperties

function Fan() {
  return (
    <div className="wl-fan" aria-hidden="true">
      {['Segmentation', 'Ciblage', 'Positionnement', 'Persona', 'Marketing mix'].map((word, i) => (
        <div key={word} className="paper-card wl-fan-card"
             style={at(0.15 + i * 0.12, { '--r': `${(i - 2) * 7}deg`, '--x': `${(i - 2) * 70}%`, zIndex: `${2 - Math.abs(i - 2)}`, justifyItems: ['start', 'start', 'center', 'end', 'end'][i] })}>{word}</div>
      ))}
    </div>
  )
}

/** The one scene you can touch: it behaves like a real card. */
function TryCard() {
  const [flipped, setFlipped] = useState(false)
  return (
    <div className="wl-try">
      <button className="wl-flip" data-flipped={flipped} aria-live="polite" onClick={() => setFlipped(f => !f)}>
        <span className="paper-card wl-face" aria-hidden={flipped}>
          <small>Question</small><b>Persona</b><em>Touche la carte</em>
        </span>
        <span className="paper-card wl-face wl-face-back" aria-hidden={!flipped}>
          <small>Réponse</small><b>Portrait-robot fictif d’un segment</b><em>Tu le savais ?</em>
        </span>
      </button>
      <div className="row g8 wl-grades" data-on={flipped} aria-hidden="true">
        <span className="sticker" style={{ background: '#ff9d9d' }}>À revoir</span>
        <span className="sticker" style={{ background: '#2fe0b0' }}>Bien</span>
      </div>
    </div>
  )
}

function Spacing() {
  return (
    <div className="wl-time" aria-hidden="true">
      <div className="wl-time-line"><i /></div>
      {['Aujourd’hui', 'Demain', '6 jours', '2 semaines'].map((when, i) => (
        <div key={when} className="wl-stop" style={at(0.4 + i * 0.7)}>
          <span className="wl-dot"><ICheck size={18} /></span>
          <b>{when}</b>
        </div>
      ))}
    </div>
  )
}

const MODES = [
  { icon: IBrain, name: 'Apprendre', when: 'Pour commencer', color: '#2fe0b0' },
  { icon: ICards, name: 'Fiches', when: 'Pour revoir vite', color: '#7c6cf0' },
  { icon: IPen, name: 'Écrire', when: 'Pour répondre sans aide', color: '#f472b6' },
  { icon: IList, name: 'Test', when: 'Pour avoir une note', color: '#4aa8ff' },
  { icon: IGame, name: 'Associer, Météores', when: 'Pour réviser en jouant', color: '#ffb020' },
  { icon: IBolt, name: 'Quiz éclair', when: 'Pour aller vite', color: '#fb923c' },
]

function Modes() {
  return (
    <ul className="wl-modes">
      {MODES.map((m, i) => (
        <li key={m.name} className="card wl-mode" style={at(0.1 + i * 0.13)}>
          <span className="wl-mode-ic" style={{ background: m.color }} aria-hidden="true"><m.icon size={20} /></span>
          <span><b>{m.name}</b><small>{m.when}</small></span>
        </li>
      ))}
    </ul>
  )
}

function Path() {
  return (
    <ol className="wl-path">
      {[
        ['S1 à S6', 'Apprendre le cours'],
        ['Cas', 'Reconnaître les notions dans des exemples'],
        ['Examen', 'Rédiger, puis comparer au modèle'],
      ].map(([name, what], i) => (
        <li key={name} className="paper-card" style={at(0.2 + i * 0.55)}>
          <span className="wl-num" aria-hidden="true">{i + 1}</span>
          <span><b>{name}</b><small>{what}</small></span>
        </li>
      ))}
    </ol>
  )
}

function Week() {
  return (
    <div className="paper-card wl-week" aria-hidden="true">
      {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((day, i) => (
        <div key={i}><b>{day}</b><i style={at(0.3 + i * 0.22)}>★</i></div>
      ))}
    </div>
  )
}

const STEPS: { title: ReactNode; text: string; scene: () => ReactNode }[] = [
  {
    title: <>Tout le cours, <span className="hl">en petites fiches.</span></>,
    text: 'Les six séances de marketing de l’innovation, prêtes à réviser. Voici comment en profiter, en une minute.',
    scene: Fan,
  },
  {
    title: <>Réponds d’abord, <span className="hl">regarde ensuite.</span></>,
    text: 'Chercher la réponse dans ta tête aide bien plus à retenir que relire le cours. Essaie avec cette carte.',
    scene: TryCard,
  },
  {
    title: <>Le site choisit <span className="hl">quand revoir.</span></>,
    text: 'Une fiche sue revient de plus en plus tard. Une fiche ratée revient vite. Suis simplement « à réviser » sur l’accueil.',
    scene: Spacing,
  },
  {
    title: <>À chaque moment <span className="hl">son mode.</span></>,
    text: 'Ouvre un paquet et choisis. Si tu hésites, prends Apprendre.',
    scene: Modes,
  },
  {
    title: <>Avance dans <span className="hl">cet ordre.</span></>,
    text: 'L’examen : 3 questions de cours et une étude de cas. Pour t’entraîner à rédiger, choisis Approfondir, puis Expliquer.',
    scene: Path,
  },
  {
    title: <>Un peu <span className="hl">chaque jour.</span></>,
    text: '15 minutes par jour valent mieux qu’une longue soirée la veille. Garde le même appareil et le même navigateur : ta progression y est enregistrée.',
    scene: Week,
  },
]

export default function Welcome() {
  const [step, setStep] = useState(0)
  const setSettings = useStore(s => s.setSettings)
  const hasFirstSet = useStore(s => s.sets.some(x => x.id === FIRST_SET))
  const heading = useRef<HTMLHeadingElement>(null)
  const last = step === STEPS.length - 1
  const { title, text, scene: Scene } = STEPS[step]

  const go = (to: number) => setStep(Math.max(0, Math.min(STEPS.length - 1, to)))
  const leave = (to: string) => { setSettings({ onboarded: true }); navigate(to) }

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(step + 1)
      if (e.key === 'ArrowLeft') go(step - 1)
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [step])

  // Screen readers announce the new step; sighted users keep their place.
  useEffect(() => { heading.current?.focus({ preventScroll: true }) }, [step])

  return (
    <main className="wl">
      <div className="wl-top">
        <span className="fs13 muted">Étape {step + 1} sur {STEPS.length}</span>
        <button className="btn btn-ghost btn-sm" onClick={() => leave('/')}>Passer</button>
      </div>

      <div className="wl-body" key={step}>
        <div className="wl-scene"><Scene /></div>
        <h1 className="h1 greet wl-title" ref={heading} tabIndex={-1}>{title}</h1>
        <p className="body-lg wl-text">{text}</p>
      </div>

      <div className="wl-foot">
        <div className="wl-dots">
          {STEPS.map((_, i) => (
            <button key={i} aria-label={`Aller à l’étape ${i + 1}`} aria-current={i === step ? 'step' : undefined}
                    onClick={() => go(i)} />
          ))}
        </div>
        <div className="row g8 wl-nav">
          {step > 0 && <button className="btn btn-lg" onClick={() => go(step - 1)}>Précédent</button>}
          {last && hasFirstSet && <button className="btn btn-lg" onClick={() => leave('/')}>Voir les paquets</button>}
          {last
            ? <button className="btn btn-accent btn-lg" onClick={() => leave(hasFirstSet ? `/study/learn/${FIRST_SET}` : '/')}>Commencer à réviser</button>
            : <button className="btn btn-accent btn-lg" onClick={() => go(step + 1)}>Suivant</button>}
        </div>
      </div>
    </main>
  )
}
