# valeriobottari.dev

My personal portfolio as a junior full-stack developer: a bilingual site where scrolling moves a 3D camera through my projects, with a plain version for devices without WebGL or with reduced motion.

**Live:** https://valeriobottari.dev (English) · https://valeriobottari.dev/it (Italian)

<p align="center">
  <img src="docs/screenshot-flythrough/desktop-en-0.jpg" alt="Home page: name, role and the start of the 3D camera path" width="720">
</p>
<p align="center">
  <img src="docs/screenshot-flythrough/desktop-en-2.jpg" alt="Scrolling stops the camera at the MatchPro project" width="520">
  <img src="docs/screenshot-flythrough/telefono-en-0.jpg" alt="Home page on a phone" width="180">
</p>

## Features

- Home page with a 3D camera driven by scrolling, through three of my projects
- Plain HTML version when WebGL is missing, the user prefers reduced motion or the 3D scene fails; the text is always in the page
- English at `/`, Italian under `/it`
- Case studies and résumé in both languages; privacy and cookie pages in Italian
- No backend and no forms: contact links open email or LinkedIn

## Stack

| Area | Tools |
| --- | --- |
| Frontend | Next.js 16 (App Router), React 19, TypeScript |
| 3D and motion | three.js with @react-three/fiber, Motion |
| Fonts | Self-hosted in `public/fonts` (SIL OFL) |
| Tests | Node test runner for content, routing and scroll-path maths; Playwright scripts for browser checks |
| Hosting | Vercel (no GitHub Actions CI) |

## How I built it

This is my own site, built with AI coding agents. I decide what the site says and how it should behave, test it in the browser on desktop and mobile sizes, review the result and get it corrected.

## Run locally

```bash
npm ci
npm run dev        # http://localhost:3000
npm run build      # production build, as on Vercel
```

No environment variables or API keys are needed.

Other scripts: `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:browser`.

## License

MIT, see [LICENSE](LICENSE).
