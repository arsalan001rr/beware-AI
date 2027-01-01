# Contributing to BEWARE AI

Thank you for helping make BEWARE AI safer, clearer, and more accessible for everyone!

## Development Workflow

1. Fork the repository and create a feature branch:
   ```bash
   git checkout -b feat/your-feature-name
   ```
2. Install dependencies and copy `.env.example` to `.env`:
   ```bash
   npm install
   cp .env.example .env
   ```
3. Make your changes following these project principles:
   - **Never** expose API keys or secrets in client-side (`src/`) code or commit `.env` files.
   - **Never** fabricate safety guarantees, mock NPCI/RBI access, or bypass PIN/OTP input blocks.
   - Preserve WCAG 2.2 AA accessibility (semantic HTML, keyboard focus, `aria-*` attributes, contrast, and `prefers-reduced-motion`).
   - Keep responsive layouts clean from `320px` mobile screens up to wide desktops.
4. Verify your changes before opening a PR:
   ```bash
   npm run lint
   npm test
   npm run build
   ```

## Pull Request Guidelines

- Keep PRs focused and well-scoped.
- Describe the problem solved, the changes made, and how you tested them.
- Update documentation (`README.md`, `.env.example`, etc.) if you add or change configuration or features.
