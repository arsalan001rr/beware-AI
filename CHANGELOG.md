# Changelog

All notable changes to BEWARE AI are documented in this file.

## [Unreleased]

### Improved
- Updated canonical URLs, Open Graph metadata, `sitemap.xml`, `robots.txt`, and CORS allowlist to support `https://beware-ai.vercel.app/`.
- Replaced `three` WebGL particle background with a lightweight Canvas 2D particle field, removing ~530 kB from the production bundle.
- Removed unused Vite starter template assets (`src/App.css`, `src/assets/hero.png`, `src/assets/react.svg`, `src/assets/vite.svg`, `public/icons.svg`).
- Unified modal, onboarding, and input card color tokens into the Midnight Navy & Electric Blue design system.
- Added global `:focus-visible` keyboard focus rings, expanded `prefers-reduced-motion` rules, and added `aria-current` / `aria-haspopup` navigation attributes.
- Added shareable "Copy Summary" actions to Phone Number Checker and Website & URL Checker results.
- Fixed duplicate-report test isolation in `tests/security.test.js`.
- Added `LICENSE`, `CONTRIBUTING.md`, `SECURITY.md`, `CODE_OF_CONDUCT.md`, GitHub issue/PR templates, and GitHub Actions CI workflow.
