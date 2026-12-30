import test from 'node:test'
import assert from 'node:assert/strict'
import { seedFolders, seedSets } from '../src/lib/seed'
import { asksForTerm, normalize } from '../src/lib/srs'
import { delatex } from '../src/lib/latex'

const unique = (values: string[], what: string) =>
  assert.deepEqual(values.filter((v, i) => values.indexOf(v) !== i), [], `duplicate ${what}`)

test('course sets suit the study modes', () => {
  const sets = seedSets()
  unique(sets.map(s => s.id), 'set ids')
  unique(sets.map(s => s.title), 'set titles')
  for (const s of sets) {
    assert.ok(seedFolders().some(f => f.id === s.folderId), s.id)
    assert.ok(s.cards.length >= 4, s.id)
    unique(s.cards.map(c => normalize(c.term)), `terms in ${s.id}`)
    unique(s.cards.map(c => normalize(c.def)), `definitions in ${s.id}`)
    for (const c of s.cards) {
      assert.equal(delatex(c.term), c.term)
      assert.equal(delatex(c.def), c.def)
      // Whichever side gets typed has to be short enough to type.
      if (s.id.startsWith('cas-')) assert.equal(asksForTerm(c.def), false, c.def)
      else if (!s.id.startsWith('questions-') && asksForTerm(c.def)) assert.ok(c.term.length <= 65, c.term)
    }
  }
})
