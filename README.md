# valeriobottari.dev

My personal portfolio as a junior full-stack developer: a bilingual site where scrolling moves a 3D camera through my projects, with a plain version for devices without WebGL or with reduced motion.

**Live:** https://valeriobottari.dev (English) · https://valeriobottari.dev/it (Italian)

<p align="center">
  <img src="docs/readme/home-desktop.jpg" alt="Home page: name, role, three facts and the start of the 3D camera path" width="720">
</p>
<p align="center">
  <img src="docs/readme/project-desktop.jpg" alt="Scrolling stops the camera at the HR app from my internship" width="520">
  <img src="docs/readme/home-phone.jpg" alt="Home page on a phone" width="180">
</p>

## Features

- Home page with a 3D camera driven by scrolling, through three of my projects
- Three real screens per project inside the 3D scene, and a "how it works" diagram on two case studies
- Plain HTML version when WebGL is missing, the user prefers reduced motion or the 3D scene fails; the text is always in the page
- English at `/`, Italian under `/it`
- Case studies, résumé, privacy and cookie pages in both languages; the résumé downloads as a PDF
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

The résumé PDFs behind the "Download CV" button are not in this repository: the button works on the live site. Locally the link returns 404 and the browser test for the download fails.

Other scripts: `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:browser`.

## License

MIT, see [LICENSE](LICENSE).
