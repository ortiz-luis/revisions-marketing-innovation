let voices: SpeechSynthesisVoice[] = []

function loadVoices() {
  if (typeof speechSynthesis === 'undefined') return
  voices = speechSynthesis.getVoices()
}

if (typeof speechSynthesis !== 'undefined') {
  loadVoices()
  speechSynthesis.addEventListener('voiceschanged', loadVoices)
}

export function ttsAvailable(): boolean {
  return typeof speechSynthesis !== 'undefined'
}

/** Best voice for a BCP-47 tag, preferring an exact match then the language. */
function pickVoice(lang: string): SpeechSynthesisVoice | undefined {
  if (!voices.length) loadVoices()
  const base = lang.split('-')[0]
  return (
    voices.find(v => v.lang === lang) ??
    voices.find(v => v.lang.replace('_', '-') === lang) ??
    voices.find(v => v.lang.startsWith(base))
  )
}

export function speak(text: string, lang = 'en-US', rate = 0.95) {
  if (!ttsAvailable() || !text.trim()) return
  speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = lang
  u.rate = rate
  const v = pickVoice(lang)
  if (v) u.voice = v
  speechSynthesis.speak(u)
}

export function stopSpeaking() {
  if (ttsAvailable()) speechSynthesis.cancel()
}

export const LANGS: { code: string; label: string }[] = [
  { code: 'en-US', label: 'Anglais (États-Unis)' },
  { code: 'en-GB', label: 'Anglais (Royaume-Uni)' },
  { code: 'es-ES', label: 'Espagnol (Espagne)' },
  { code: 'es-MX', label: 'Espagnol (Mexique)' },
  { code: 'fr-FR', label: 'Français' },
  { code: 'de-DE', label: 'Allemand' },
  { code: 'it-IT', label: 'Italien' },
  { code: 'pt-BR', label: 'Portugais (Brésil)' },
  { code: 'ja-JP', label: 'Japonais' },
  { code: 'ko-KR', label: 'Coréen' },
  { code: 'zh-CN', label: 'Chinois (mandarin)' },
  { code: 'ru-RU', label: 'Russe' },
  { code: 'ar-SA', label: 'Arabe' },
  { code: 'hi-IN', label: 'Hindi' },
  { code: 'la', label: 'Latin' },
]
