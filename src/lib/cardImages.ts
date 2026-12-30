import type { Card } from './types'

export type CardSide = 'term' | 'def'
export const imageField = { term: 'termImage', def: 'defImage' } as const

export const imageFileTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/gif']
export const imageInputAccept = imageFileTypes.join(',')
const maxInputBytes = 16 * 1024 * 1024
const maxEncodedLength = 64_000

// Card pictures use the same private library snapshots as card text. Allow
// some space below the account service's 1.5 MB request cap for future reviews.
export const imageLibraryBudget = 1_375_000

export function validCardImage(value: unknown): value is string {
  return typeof value === 'string' && value.length <= maxEncodedLength &&
    /^data:image\/(?:webp|jpeg|png);base64,[a-z0-9+/]+={0,2}$/i.test(value)
}

export function hasCardSide(card: Card, side: CardSide) {
  return Boolean(card[side].trim()) || validCardImage(card[imageField[side]])
}

export function anatomyDefinition(definition: string) {
  const missing = ['Find', 'Origin', 'Insertion', 'Action', 'Nerve']
    .filter(label => !new RegExp(`^\\s*${label}\\s*:`, 'im').test(definition))
    .map(label => `${label}: `)
  if (!missing.length) return definition
  const separator = !definition || definition.endsWith('\n\n') ? '' : definition.endsWith('\n') ? '\n' : '\n\n'
  return definition + separator + missing.join('\n')
}

export async function prepareCardImage(file: File): Promise<string> {
  if (!imageFileTypes.includes(file.type)) throw new Error('Choisis une image PNG, JPEG, WebP ou GIF.')
  if (file.size > maxInputBytes) throw new Error('Choisis une image de moins de 16 Mo ou recadre ta capture.')
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    try { await image.decode() }
    catch { throw new Error('Impossible d’ouvrir cette image. Enregistre-la en PNG ou JPEG.') }
    const {naturalWidth, naturalHeight} = image
    if (!naturalWidth || !naturalHeight || naturalWidth * naturalHeight > 50_000_000) {
      throw new Error('Cette image est trop grande. Recadre-la ou réduis ses dimensions.')
    }
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Ce navigateur n’a pas pu traiter l’image.')
    for (const size of [1080, 900, 720, 560]) {
      const scale = Math.min(1, size / Math.max(naturalWidth, naturalHeight))
      canvas.width = Math.max(1, Math.round(naturalWidth * scale))
      canvas.height = Math.max(1, Math.round(naturalHeight * scale))
      context.drawImage(image, 0, 0, canvas.width, canvas.height)
      const webp = canvas.toDataURL('image/webp', 0.82)
      const encoded = webp.startsWith('data:image/webp;') ? webp : canvas.toDataURL('image/jpeg', 0.82)
      if (validCardImage(encoded)) return encoded
    }
    throw new Error('Cette image reste trop lourde. Essaie de la recadrer.')
  } finally {
    URL.revokeObjectURL(url)
  }
}
