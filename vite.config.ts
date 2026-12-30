/// <reference types="node" />
import { createHash } from 'node:crypto'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * Offline support: a service worker that saves every built file up front.
 * Pages always come from the network when there is one, so a deploy shows up on
 * the next load instead of being hidden behind the saved copy.
 */
const offline = (): Plugin => ({
  name: 'offline', apply: 'build', enforce: 'post',
  generateBundle(_, bundle) {
    const files = Object.keys(bundle).filter(f => !f.endsWith('.html') && !f.endsWith('.map'))
    const version = createHash('sha256').update(files.join()).digest('hex').slice(0, 12)
    this.emitFile({ type: 'asset', fileName: 'sw.js', source: `
const CACHE = 'quizbuddy-${version}'
const FILES = ${JSON.stringify(['./', ...files])}
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())))
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('quizbuddy-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())))
self.addEventListener('fetch', e => {
  const { request } = e
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return
  if (request.mode === 'navigate') {
    e.respondWith(fetch(request).catch(() => caches.match('./', { ignoreVary: true })))
  } else {
    e.respondWith(caches.match(request, { ignoreVary: true }).then(hit => hit || fetch(request)))
  }
})
` })
  },
})

// Relative assets plus hash routing: the build runs from any host or subfolder.
export default defineConfig({
  base: './',
  plugins: [react(), offline()],
  server: { port: 5173 },
  build: { chunkSizeWarningLimit: 700 },
})
