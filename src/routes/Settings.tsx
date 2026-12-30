import { importMissingSets } from '../lib/accounts'
import { session } from '../lib/accountSession'
import { useRef } from 'react'
import { useStore } from '../lib/store'
import type { AppState, Settings } from '../lib/types'
import { speak, ttsAvailable } from '../lib/tts'
import { sfx } from '../lib/sound'
import { download } from '../lib/utils'
import { toast, useConfirm, Chip } from '../components/ui'
import { ISun, IMoon, IGear, ISpeaker, IDownload, ITrash } from '../components/Icons'

function Row({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="row-between wrap-flex" style={{ padding: '14px 0', alignItems: 'flex-start' }}>
      <div style={{ maxWidth: 400 }}>
        <div className="fw5 fs14">{title}</div>
        {hint && <div className="hint mt4">{hint}</div>}
      </div>
      <div>{children}</div>
    </div>
  )
}

export default function SettingsPage() {
  const settings = useStore(s => s.settings)
  const setSettings = useStore(s => s.setSettings)
  const importState = useStore(s => s.importState)
  const resetAll = useStore(s => s.resetAll)
  const sets = useStore(s => s.sets)
  const folders = useStore(s => s.folders)
  const scores = useStore(s => s.scores)
  const tests = useStore(s => s.tests)
  const days = useStore(s => s.days)
  const { confirm, dialog } = useConfirm()
  const fileRef = useRef<HTMLInputElement>(null)

  const set = (patch: Partial<Settings>) => setSettings(patch)

  const exportAll = () => {
    const payload: Partial<AppState> = { sets, folders, scores, tests, days, settings }
    download(`quizbuddy-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(payload, null, 2))
    toast('Sauvegarde téléchargée')
  }

  const importFile = (f: File, addOnly = false) => {
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result)) as Partial<AppState>
        if (!Array.isArray(data.sets)) throw new Error('no sets in file')
        if (data.sets.some(s => !s || typeof s.id !== 'string' || typeof s.title !== 'string' || !Array.isArray(s.cards))) {
          throw new Error('Invalid sets')
        }
        if (addOnly) {
          const added = importMissingSets(data)
          toast(added ? `Paquets ajoutés : ${added}` : 'Tous les paquets de cette sauvegarde sont déjà là')
        } else {
          importState(data)
          toast(`Paquets restaurés : ${data.sets.length}`)
        }
      } catch {
        toast('Ce fichier n’est pas une sauvegarde QuizBuddy')
      }
    }
    reader.readAsText(f)
  }

  return (
    <div className="wrap wrap-narrow">
      <h1 className="h1 greet mb4">Tes <span className="hl">réglages</span></h1>
      <div className="body-lg mb32">
        Gère ta bibliothèque et tes préférences de révision.
      </div>

      <h2 className="file-tab" style={{ background: '#ffd84d' }}>Apparence</h2>
      <div className="card card-pad file-card mb24" style={{ borderColor: '#ffd84d' }}>
        <Row title="Thème">
          <div className="row g10" role="group" aria-label="Thème">
            {([['light', 'Clair', ISun], ['dark', 'Sombre', IMoon], ['system', 'Système', IGear]] as const).map(([key, label, Icon]) => (
              <button key={key} className="theme-pick" data-look={key} data-on={settings.theme === key}
                      aria-pressed={settings.theme === key} onClick={() => set({ theme: key })}>
                <span className="theme-mini" aria-hidden="true"><i /><i /></span>
                <span className="row g4"><Icon size={13} /> {label}</span>
              </button>
            ))}
          </div>
        </Row>
      </div>

      <h2 className="file-tab" style={{ background: '#8fd0ff' }}>Révisions</h2>
      <div className="card card-pad file-card mb24" style={{ borderColor: '#8fd0ff' }}>
        <Row title="Objectif du jour" hint="Révisions par jour, affichées à l’accueil. Chaque jour réussi gagne une étoile dans Progression.">
          <input className="input num" aria-label="Objectif du jour" type="number" min={5} max={500} style={{ width: 100 }}
                 value={settings.dailyGoal}
                 onChange={e => set({ dailyGoal: Math.max(5, +e.target.value || 30) })} />
        </Row>
        <hr className="divider" />
        <Row title="Nouvelles fiches par séance"
             hint="Limite le nombre de fiches inconnues par partie dans Apprendre.">
          <input className="input num" aria-label="Nouvelles fiches par séance" type="number" min={0} max={100} style={{ width: 100 }}
                 value={settings.newPerSession}
                 onChange={e => set({ newPerSession: Math.max(0, +e.target.value || 0) })} />
        </Row>
        <hr className="divider" />
        <Row title="Correction des réponses écrites"
             hint="Strict : orthographe presque exacte. Normal : tolère fautes de frappe et articles. Souple : accepte une réponse qui contient l’idée clé.">
          <div className="row g6">
            {(['strict', 'normal', 'lenient'] as const).map(g => (
              <Chip key={g} on={settings.grading === g} onClick={() => set({ grading: g })}>
                {{ strict: 'Strict', normal: 'Normal', lenient: 'Souple' }[g]}
              </Chip>
            ))}
          </div>
        </Row>
        <hr className="divider" />
        <Row title="Côté affiché en premier" hint="Le côté montré d’abord dans Fiches.">
          <div className="row g6">
            <Chip on={settings.askWith === 'term'} onClick={() => set({ askWith: 'term' })}>Terme</Chip>
            <Chip on={settings.askWith === 'def'} onClick={() => set({ askWith: 'def' })}>Définition</Chip>
          </div>
        </Row>
      </div>

      <h2 className="file-tab" style={{ background: '#ffb3d1' }}>Son</h2>
      <div className="card card-pad file-card mb24" style={{ borderColor: '#ffb3d1' }}>
        <Row title="Sons des réponses" hint="Petits sons quand tu réponds juste ou faux.">
          <div className="row g8">
            <Chip on={settings.soundEnabled} onClick={() => set({ soundEnabled: !settings.soundEnabled })}>
              {settings.soundEnabled ? 'Activé' : 'Désactivé'}
            </Chip>
            <button className="btn btn-sm" onClick={() => sfx.right()}>Test</button>
          </div>
        </Row>
        <hr className="divider" />
        <Row title="Lire les fiches à voix haute"
             hint={ttsAvailable()
               ? 'Ajoute un bouton d’écoute, avec les voix de ton appareil.'
               : 'Ton navigateur ne propose pas la synthèse vocale.'}>
          <Chip on={settings.ttsEnabled} onClick={() => set({ ttsEnabled: !settings.ttsEnabled })}>
            {settings.ttsEnabled ? 'Activé' : 'Désactivé'}
          </Chip>
        </Row>
        {settings.ttsEnabled && ttsAvailable() && (
          <>
            <hr className="divider" />
            <Row title="Vitesse de lecture">
              <div className="row g10">
                <input type="range" aria-label="Vitesse de lecture" min={0.5} max={1.5} step={0.05} value={settings.ttsRate}
                       onChange={e => set({ ttsRate: +e.target.value })} style={{ width: 150 }} />
                <span className="mono muted num" style={{ minWidth: 34 }}>{settings.ttsRate.toFixed(2)}</span>
                <button className="btn btn-sm btn-icon" aria-label="Écouter un exemple"
                        onClick={() => speak('Segmentation, ciblage, positionnement.',
                                            'fr-FR', settings.ttsRate)}>
                  <ISpeaker size={14} />
                </button>
              </div>
            </Row>
          </>
        )}
      </div>

      <h2 className="file-tab" style={{ background: '#8ff0d2' }}>Tes données</h2>
      <div className="card card-pad file-card mb32" style={{ borderColor: '#8ff0d2' }}>
        <Row title="Tout sauvegarder"
             hint={`${sets.length} paquets, ${sets.reduce((n, s) => n + s.cards.length, 0)} fiches, avec toute la progression et les scores.`}>
          <button className="btn btn-sm" onClick={exportAll}><IDownload size={14} /> Exporter en JSON</button>
        </Row>
        <hr className="divider" />
        <Row title="Ajouter les paquets manquants d’une sauvegarde" hint="Ajoute les paquets absents et conserve les tiens.">
          <label className="btn btn-sm">
            Ajouter depuis un JSON…
            <input type="file" accept="application/json" aria-label="Ajouter des paquets depuis un JSON" style={{ position:'absolute', opacity:0, width:1, height:1 }}
                   onChange={e => { const f = e.target.files?.[0]; if (f) importFile(f, true); e.target.value = '' }} />
          </label>
        </Row>
        <hr className="divider" />
        <Row title="Restaurer une sauvegarde" hint="Remplace tes paquets actuels par ceux du fichier.">
          <>
            <input ref={fileRef} type="file" accept="application/json" hidden
                   onChange={e => { const f = e.target.files?.[0]; if (f) importFile(f); e.target.value = '' }} />
            <button className="btn btn-sm" onClick={() => fileRef.current?.click()}>Choisir un fichier…</button>
          </>
        </Row>
        <hr className="divider" />
        <Row title="Repartir de zéro" hint="Efface la progression, les scores, tes paquets et tes réglages. Les paquets du cours reviennent à la prochaine visite.">
          <button className="btn btn-danger btn-sm" onClick={() => confirm({
            title: 'Tout supprimer ?',
            body: session ? 'Les paquets, la progression et les scores du compte seront supprimés. Exporte d’abord une sauvegarde si besoin.' : 'Les paquets, la progression et les scores de cet appareil seront supprimés. Exporte d’abord une sauvegarde si besoin.',
            run: () => { resetAll(); toast('Réinitialisation terminée') },
          })}><ITrash size={14} /> Réinitialiser</button>
        </Row>
      </div>

      <div className="hint ta-c">QuizBuddy · données gardées sur cet appareil</div>
      {dialog}
    </div>
  )
}
