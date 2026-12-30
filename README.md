# Révisions : Marketing de l'innovation

Static study site for the course. No account, no server: progress stays in the
visitor's browser. Based on [QuizBuddy](https://github.com/timlightson/quizbuddy-web)
(MIT, see `LICENSE`), without its landing page, accounts, and AI features.

```bash
npm ci
npm run dev      # http://localhost:5173
npm test
npm run build    # static site in dist/, works on any host or subfolder
```

**Course content** lives in `src/lib/seed.ts`. For a new session, add a
`makeSet(...)` with a new id and title; returning visitors get it on their next
visit. The rules for writing cards are in that file and checked by `npm test`.

**Publishing:** `.github/workflows/deploy.yml` deploys to GitHub Pages on every
push to `main`, once Pages is set to "GitHub Actions" in the repository settings.
