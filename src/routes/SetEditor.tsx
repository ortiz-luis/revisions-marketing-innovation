import { CardSectionFields, CardSectionsEditor } from '../components/CardSectionsEditor'
import CardSideEditor from '../components/CardSideEditor'
import { anatomyDefinition, hasCardSide } from '../lib/cardImages'
import { useEffect, useMemo, useState } from 'react'
import { useStore } from '../lib/store'
import { blankCard } from '../lib/factory'
import type { Card } from '../lib/types'
import {
  COL_SEP_CHAR, DEFAULT_PARSE, detectOptions, parsePairs,
  type ColSep, type ParseOptions, type RowSep,
} from '../lib/import'
import { LANGS } from '../lib/tts'
import { defineTerms, hasAi, resolveConfig, AIError } from '../lib/ai'
import { plural } from '../lib/utils'
import { navigate, Modal, toast, useConfirm, Spinner } from '../components/ui'
import { IPlus, ITrash, IStar, ISpark, IUp, ICheck, IList } from '../components/Icons'

/* ---------------- Paste import ---------------- */

function ImportModal({ onClose, onAdd }: { onClose: () => void; onAdd: (cards: Card[]) => void }) {
  const [text, setText] = useState('')
  const [opts, setOpts] = useState<ParseOptions>(DEFAULT_PARSE)
  const [touched, setTouched] = useState(false)

  // Guess the separators from the first paste, then stop overriding the user.
  useEffect(() => {
    if (!touched && text.trim()) setOpts(detectOptions(text))
  }, [text, touched])

  const parsed = useMemo(() => parsePairs(text, opts), [text, opts])
  const set = (patch: Partial<ParseOptions>) => { setTouched(true); setOpts(o => ({ ...o, ...patch })) }

  return (
    <Modal
      title="Importer des fiches"
      sub="Colle depuis un document, un tableur ou une autre application."
      wide
      onClose={onClose}
      footer={
        <>
          <button className="btn" onClick={onClose}>Annuler</button>
          <button className="btn btn-accent" disabled={!parsed.length}
                  onClick={() => { onAdd(parsed); toast(`Fiches ajoutées : ${parsed.length}`); onClose() }}>
            Ajouter {plural(parsed.length, 'fiche')}
          </button>
        </>
      }
    >
      <div className="field mb16">
        <label className="label">Colle ici</label>
        <textarea
          className="textarea mono" style={{ minHeight: 170 }}
          placeholder={'Ciblage\tChoisir les segments visés\nPersona\tPortrait fictif du segment'}
          value={text} onChange={e => setText(e.target.value)} autoFocus
        />
      </div>

      <div className="grid2 g12 mb16">
        <div className="field">
          <label className="label">Entre terme et définition</label>
          <select aria-label="Entre terme et définition" className="select" value={opts.col}
                  onChange={e => set({ col: e.target.value as ColSep })}>
            <option value="tab">Tabulation</option>
            <option value="comma">Virgule</option>
            <option value="dash">Tiret ( - )</option>
            <option value="equals">Égal ( = )</option>
            <option value="colon">Deux-points ( : )</option>
          </select>
        </div>
        <div className="field">
          <label className="label">Entre les fiches</label>
          <select aria-label="Entre les fiches" className="select" value={opts.row}
                  onChange={e => set({ row: e.target.value as RowSep })}>
            <option value="newline">Retour à la ligne</option>
            <option value="blankline">Ligne vide</option>
            <option value="semicolon">Point-virgule</option>
          </select>
        </div>
      </div>

      <label className="row g8 fs14 mb16" style={{ cursor: 'pointer' }}>
        <input type="checkbox" checked={opts.swap} onChange={e => set({ swap: e.target.checked })} />
        La définition vient en premier
      </label>

      <div className="panel" style={{ padding: 14 }}>
        <div className="row-between mb8">
          <span className="eyebrow">Aperçu</span>
          <span className="fs12 muted">{plural(parsed.length, 'fiche')} en tout</span>
        </div>
        {parsed.length === 0 ? (
          <div className="hint">
            {text.trim()
              ? `Aucun « ${COL_SEP_CHAR[opts.col].trim() || 'tabulation'} » sur ces lignes : essaie un autre séparateur.`
              : 'Rien de collé pour l’instant.'}
          </div>
        ) : (
          <div className="col g6" style={{ maxHeight: 190, overflowY: 'auto' }}>
            {parsed.slice(0, 40).map((c, i) => (
              <div key={i} className="row g10 fs13">
                <span className="fw6 trunc" style={{ minWidth: 130, maxWidth: 130 }}>{c.term}</span>
                <span className="muted trunc grow">{c.def}</span>
              </div>
            ))}
            {parsed.length > 40 && <div className="hint mt4">+ {parsed.length - 40} autres</div>}
          </div>
        )}
      </div>
    </Modal>
  )
}

/* ---------------- Editor ---------------- */

export default function SetEditor({ id }: { id: string }) {
  const set = useStore(s => s.sets.find(x => x.id === id))
  const settings = useStore(s => s.settings)
  const updateSet = useStore(s => s.updateSet)
  const updateCard = useStore(s => s.updateCard)
  const setCardImage = useStore(s => s.setCardImage)
  const removeCard = useStore(s => s.removeCard)
  const addCards = useStore(s => s.addCards)
  const toggleStar = useStore(s => s.toggleStar)
  const reorderCards = useStore(s => s.reorderCards)
  const deleteSet = useStore(s => s.deleteSet)
  const { confirm, dialog } = useConfirm()

  // Opening "New set" and walking away shouldn't leave an empty set behind.
  useEffect(() => () => {
    setTimeout(() => {
      if (location.hash.includes(id)) return
      const s = useStore.getState().sets.find(x => x.id === id)
      const untouched = s && ['', 'Paquet sans titre'].includes(s.title.trim()) && !s.description.trim() && !s.subject.trim() &&
        !s.sections?.length && s.cards.every(c => !hasCardSide(c, 'term') && !hasCardSide(c, 'def') && !c.hint)
      if (untouched) deleteSet(id)
    })
  }, [id, deleteSet])

  const [showImport, setShowImport] = useState(false)
  const [defining, setDefining] = useState(false)

  if (!set) { navigate('/'); return null }

  const blanks = set.cards.filter(c => c.term.trim() && !hasCardSide(c, 'def'))

  const fillDefs = async () => {
    setDefining(true)
    try {
      const map = await defineTerms(resolveConfig(settings), blanks.map(c => c.term.trim()), set.subject)
      let n = 0
      for (const c of blanks) {
        const def = map.get(c.term.trim().toLowerCase())
        const latest = useStore.getState().sets.find(item => item.id === set.id)?.cards.find(card => card.id === c.id)
        if (def && latest?.term === c.term && !hasCardSide(latest, 'def')) {
          updateCard(set.id, c.id, { def })
          n += 1
        }
      }
      toast(n ? `Filled in ${plural(n, 'definition')}` : 'No matches came back')
    } catch (e) {
      toast(e instanceof AIError ? e.message : 'Something went wrong')
    } finally {
      setDefining(false)
    }
  }

  return (
    <div className="wrap">
      <div className="row-between mb24 wrap-flex">
        <div className="h1">Modifier le paquet</div>
        <div className="row g8">
          <button className="btn" onClick={() => setShowImport(true)}>
            <IList size={15} /> Importer
          </button>
          <button className="btn btn-primary" onClick={() => navigate(`/set/${set.id}`)}>
            <ICheck size={15} /> Terminé
          </button>
        </div>
      </div>

      <div className="card card-pad mb24">
        <div className="field mb16">
          <label className="label">Titre</label>
          <input className="input input-lg" value={set.title} placeholder="ex. S3 · Politique de produit"
                 onChange={e => updateSet(set.id, { title: e.target.value })} />
        </div>
        <div className="field mb16">
          <label className="label">Description</label>
          <input className="input" value={set.description} placeholder="À quoi sert ce paquet ? (facultatif)"
                 onChange={e => updateSet(set.id, { description: e.target.value })} />
        </div>
        <div className="grid3 g12">
          <div className="field">
            <label className="label">Matière</label>
            <input className="input" value={set.subject} placeholder="Marketing"
                   onChange={e => updateSet(set.id, { subject: e.target.value })} />
          </div>
          <div className="field">
            <label className="label">Langue du terme</label>
            <select aria-label="Langue du terme" className="select" value={set.termLang}
                    onChange={e => updateSet(set.id, { termLang: e.target.value })}>
              {LANGS.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
            </select>
          </div>
          <div className="field">
            <label className="label">Langue de la définition</label>
            <select aria-label="Langue de la définition" className="select" value={set.defLang}
                    onChange={e => updateSet(set.id, { defLang: e.target.value })}>
              {LANGS.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
            </select>
          </div>
        </div>
      </div>

      <CardSectionsEditor set={set}/>

      {hasAi(settings) && blanks.length > 0 && (
        <div className="card card-pad mb16 row-between wrap-flex" style={{ borderColor: 'var(--accent-line)' }}>
          <div>
            <div className="h3">{plural(blanks.length, 'term')} without a definition</div>
            <div className="hint mt4">Claude can write them from the term and subject.</div>
          </div>
          <button className="btn btn-accent btn-sm" onClick={fillDefs} disabled={defining}>
            {defining ? <><Spinner /> Writing…</> : <><ISpark size={14} /> Fill them in</>}
          </button>
        </div>
      )}

      <div className="row-between mb12 wrap-flex g8">
        <div className="eyebrow">{plural(set.cards.length, 'fiche')}</div>
        <span className="hint">Colle une capture d’écran dans Terme ou Définition pour la joindre.</span>
      </div>

      <div className="col g8">
        {set.cards.map((c, i) => (
          <div key={c.id} className="crow">
            <div className="crow-n">{i + 1}</div>
            <CardSideEditor label="Terme" number={i + 1} text={c.term} image={c.termImage}
              onText={term => updateCard(set.id, c.id, { term })}
              onImage={image => setCardImage(set.id, c.id, 'term', image)}/>
            <CardSideEditor label="Définition" number={i + 1} text={c.def} image={c.defImage}
              onText={def => updateCard(set.id, c.id, { def })}
              onImage={image => setCardImage(set.id, c.id, 'def', image)}
              onTemplate={() => {
                const def = anatomyDefinition(c.def)
                if (def !== c.def) updateCard(set.id, c.id, { def })
              }}/>
            <div className="row g4">
              <button className="btn btn-ghost btn-icon btn-sm" title="Ajouter aux favoris"
                      style={{ color: c.starred ? 'var(--amber)' : undefined }}
                      onClick={() => toggleStar(set.id, c.id)}>
                <IStar size={14} filled={c.starred} />
              </button>
              <button className="btn btn-ghost btn-icon btn-sm" title="Monter" disabled={i === 0}
                      onClick={() => reorderCards(set.id, i, i - 1)}>
                <IUp size={14} />
              </button>
              <button className="btn btn-ghost btn-icon btn-sm" title="Supprimer la fiche"
                      onClick={() => {
                        removeCard(set.id, c.id)
                        toast('Fiche supprimée', { label: 'Annuler', run: () => {
                          const now = useStore.getState().sets.find(s => s.id === set.id)?.cards
                          if (now && !now.some(x => x.id === c.id)) {
                            updateSet(set.id, { cards: [...now.slice(0, i), c, ...now.slice(i)] })
                          }
                        } })
                      }}>
                <ITrash size={14} />
              </button>
            </div>
            <CardSectionFields set={set} card={c} number={i + 1}/>
          </div>
        ))}
      </div>

      <div className="row g8 mt16">
        <button className="btn" onClick={() => addCards(set.id, [blankCard()])}>
          <IPlus size={15} /> Ajouter une fiche
        </button>
        <button className="btn btn-ghost" onClick={() =>
          addCards(set.id, Array.from({ length: 5 }, () => blankCard()))}>
          En ajouter 5
        </button>
      </div>

      <div className="mt32">
        <button className="btn btn-danger btn-sm" onClick={() => confirm({
          title: `Supprimer « ${set.title} » ?`,
          body: 'Toutes les fiches et la progression seront supprimées définitivement.',
          run: () => { deleteSet(set.id); toast('Paquet supprimé'); navigate('/') },
        })}><ITrash size={14} /> Supprimer le paquet</button>
      </div>

      {showImport && (
        <ImportModal
          onClose={() => setShowImport(false)}
          onAdd={cards => addCards(set.id, cards)}
        />
      )}
      {dialog}
    </div>
  )
}
