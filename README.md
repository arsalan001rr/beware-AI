# BEWARE AI — Stop. Check. Stay Safe.

**Live Website:** [https://beware-ai.vercel.app/](https://beware-ai.vercel.app/)

BEWARE AI is an AI-powered digital safety companion built for Indian internet users, families, students, and elders. It helps people pause and verify suspicious UPI IDs, bank IFSC details, phone numbers, phishing links, panic-inducing messages, and family impersonation attempts **before** transferring money or sharing sensitive details.

---

## The Problem It Solves

Modern digital fraud in India rarely succeeds through technical hacking—it works by manufacturing **panic and artificial urgency**. Fraudsters impersonate CBI/TRAI officers ("Digital Arrest"), spoof family members with AI voice cloning, send deceptive UPI Collect / QR refund traps, and trick victims into acting within minutes.

BEWARE AI interrupts panic with calm, transparent verification tools, honest source attribution, and strict privacy boundaries—without ever collecting UPI PINs, OTPs, CVVs, or banking passwords.

---

## Key Features

1. **UPI ID & Bank Account / IFSC Checker** (`api/verify-payment.js`, `src/components/UpiBankCheckerView.jsx`)
   - Validates UPI VPA syntax, maps 70+ Indian PSP handles to Sponsor Banks & Apps, and flags suspicious keywords (`kyc`, `refund`, `verify`, etc.).
   - Explicitly enforces NPCI/RBI privacy boundaries (never fabricates or exposes private account-holder details).
   - Blocks 4-digit and 6-digit PIN/OTP-like entries in the Bank Account Checker, masks account digits via SHA-256 digests, and queries authorized public IFSC branch metadata (`ifsc.razorpay.com`).
2. **Family Impersonation Shield & FamilyShield Live Circles** (`src/components/FamilyImpersonationShieldView.jsx`, `src/components/FamilyShieldView.jsx`, `api/family.js`)
   - Playbooks and checklists for callers impersonating Parents, Siblings, Friends, Relatives, College Classmates, or Bank Staff.
   - Offline Family Passphrase verification, trusted callback protocols, and live FamilyShield SOS/alert coordination.
3. **AI Scam Message & Screenshot Detector** (`api/analyze.js`, `src/components/ScamInputCard.jsx`, `src/components/ResultsDashboard.jsx`)
   - Analyzes SMS, WhatsApp messages, emails, and screenshots (PNG/JPG/WEBP up to 5 MB) using Google's `@google/genai` SDK (`gemini-2.5-flash` / `gemini-2.5-pro`).
   - Clearly labels AI outputs as **assistive estimates** with concrete evidence, psychological manipulation tactics, and an offline rule-based fallback (`src/utils/ruleBasedAnalyzer.js`).
4. **Phone Number & Website URL Checkers** (`api/verify-phone.js`, `api/verify-url.js`)
   - Validates E.164 country codes, recognizes India's `1930` helpline, and optionally queries IPQualityScore (`IPQS_API_KEY`).
   - Inspects phishing URLs statically without ever visiting or executing them, rejecting `javascript:` / `data:` schemes, and optionally checks Google Safe Browsing v4 (`GOOGLE_SAFE_BROWSING_API_KEY`).
5. **TrustCheck Caller AI, Voice Shield & CyberTrace Forensics** (`api/trustcheck.js`, `api/live-token.js`, `api/cybertrace.js`, `api/ip-lookup.js`)
   - Independent caller verification, real-time Gemini Live voice safety assistant (with browser fallback), and lawful evidence/IP region inspection.
6. **Emergency Copilot (`1930` / `cybercrime.gov.in`), 9-Guide Awareness Library & Interactive Scam Simulator** (`src/components/EmergencyAssistanceView.jsx`, `src/components/AwarenessLibraryView.jsx`, `src/components/ScamSimulator.jsx`)
   - Step-by-step "Golden Hour" incident playbooks across 10 fraud scenarios, Web Speech API Read-Aloud support, copyable/downloadable `.txt` incident reports, 10 interactive practice simulations, and 10 Indian languages (`en`, `hi`, `ur`, `ks`, `bn`, `kn`, `ta`, `te`, `ml`, `mr`) with automatic RTL layout for Urdu & Kashmiri.
7. **Operations / Admin Console** (`api/admin.js`, `src/components/AdminDashboardView.jsx`)
   - Protected by server-side `ADMIN_USERNAME` / `ADMIN_PASSWORD` and HMAC-SHA256 Bearer tokens with token revocation (`jti`) for moderating suspect reports, publishing alerts, editing awareness guides, and reviewing feedback.

---

## Technology Stack

- **Frontend:** React 19, Vite 8, Tailwind CSS v4, Lucide React
- **Backend / Serverless:** Node.js Vercel Serverless Functions (`/api/*`)
- **AI Integration:** Google `@google/genai` SDK (text, multimodal screenshot, and Gemini Live ephemeral tokens)
- **Persistence & Rate Limiting:** Supabase PostgreSQL (with Row Level Security & atomic rate-limit RPC) + Upstash Redis (optional) + local JSON fallback for development
- **Testing & Quality:** Node.js built-in test runner (`node --test`), ESLint 10

---

## Architecture Overview

- **Single-Page Application (`src/`)** communicates with **`/api/*` serverless endpoints** (mounted locally in Vite dev mode via `localApiPlugin()` in `vite.config.js` and deployed as Vercel Functions in production).
- **Zero-Secrets Frontend:** All API keys (`GEMINI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_SECRET`, `FAMILY_TOKEN_SECRET`) stay strictly server-side.
- **Graceful Degradation:** When external APIs or databases are unconfigured, BEWARE AI transparently falls back to local rule-based checks and clearly reports what could not be verified.

---

## Project Structure

```text
├── api/                     # Vercel serverless API handlers & shared helpers
│   ├── _helpers.js          # CORS, rate limiting, request parsing, system prompt
│   ├── _platformStore.js    # Store abstraction (Supabase + local JSON fallback)
│   ├── _supabase.js         # Supabase REST/RPC client & health check
│   ├── admin.js             # Operations console API (HMAC auth, moderation, alerts)
│   ├── analyze.js           # AI scam message & screenshot analysis
│   ├── chat.js              # Safety chat endpoint
│   ├── cybertrace.js        # Forensics summary endpoint
│   ├── family.js            # FamilyShield circle auth & SOS alerts
│   ├── ip-lookup.js         # Lawful IP region lookup
│   ├── live-token.js        # Ephemeral Gemini Live token issuer
│   ├── trustcheck.js        # Independent caller verification
│   ├── verify-payment.js    # UPI VPA & Bank/IFSC verification
│   ├── verify-phone.js      # Phone number validation & threat intel
│   └── verify-url.js        # Safe URL inspection & Google Safe Browsing
├── public/                  # Static assets (favicon.svg, robots.txt, sitemap.xml)
├── scripts/                 # Migration utilities
├── src/
│   ├── components/          # React UI views, modals, navigation, and primitives
│   ├── data/                # Sample scam scenarios
│   ├── utils/               # Validators, rule-based analyzer, link analyzer, i18n
│   ├── App.jsx              # Root application router & state
│   └── index.css            # Tailwind v4 & design tokens
├── supabase/migrations/     # PostgreSQL schema & RLS policies
├── tests/                   # Automated security & unit tests
├── vercel.json              # Security headers (CSP, HSTS, X-Frame-Options) & rewrites
└── vite.config.js           # Vite configuration & local API middleware
```

---

## Installation & Local Development

### Prerequisites

- **Node.js** 20+ (tested on Node 22+)
- **npm** 10+

### Setup

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd "Beware AI"
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables:
   ```bash
   cp .env.example .env
   ```
   Fill in the variables you need in `.env` (see [Environment Variables](#environment-variables)).
4. Start the local development server (includes `/api/*` middleware):
   ```bash
   npm run dev
   ```
5. Build for production and preview locally:
   ```bash
   npm run build
   npm run preview
   ```

---

## Environment Variables

See [`.env.example`](.env.example) for the complete list. Never prefix server secrets with `VITE_`.

| Variable | Required | Purpose |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | Recommended | Google Gemini API key for AI message/screenshot/voice analysis |
| `GEMINI_MODEL` | Optional | Defaults to `gemini-2.5-flash` |
| `GEMINI_LIVE_MODEL` | Optional | Defaults to `gemini-2.5-flash-native-audio-preview-12-2025` |
| `SUPABASE_URL` | Optional | Supabase project URL for persistent storage |
| `SUPABASE_SERVICE_ROLE_KEY` | Optional | Supabase service role key (server-side only) |
| `UPSTASH_REDIS_REST_URL` | Optional | Upstash Redis URL for distributed rate limiting |
| `UPSTASH_REDIS_REST_TOKEN` | Optional | Upstash Redis token |
| `GOOGLE_SAFE_BROWSING_API_KEY` | Optional | Google Safe Browsing v4 API key for URL checks |
| `IPQS_API_KEY` | Optional | IPQualityScore API key for phone reputation |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` / `ADMIN_SECRET` | For Admin | Operations console credentials & HMAC secret (>= 16 chars) |
| `FAMILY_TOKEN_SECRET` | For FamilyShield | HMAC secret for FamilyShield tokens (>= 16 chars) |
| `ALLOWED_ORIGINS` | Optional | Comma-separated extra CORS origins |

---

## Usage & Testing

Run linting, automated tests, and production build checks:

```bash
npm run lint
npm test
npm run build
```

---

## API Endpoints

| Endpoint | Methods | Purpose |
| :--- | :--- | :--- |
| `/api/health` | `GET` | Zero-secret operational status for AI, database, rate-limiting, and threat feeds |
| `/api/analyze` | `GET`, `POST` | Gemini AI scam message & screenshot analysis (returns `503` if unconfigured) |
| `/api/verify-payment` | `GET`, `POST` | UPI VPA syntax/PSP lookup & Bank Account SHA-256 + IFSC branch check |
| `/api/verify-phone` | `GET`, `POST` | E.164 phone validation, `1930` recognition, and optional IPQS threat intel |
| `/api/verify-url` | `GET`, `POST` | Static phishing URL inspection & optional Google Safe Browsing v4 check |
| `/api/chat` | `POST` | Calm digital-safety Q&A powered by Gemini |
| `/api/live-token` | `POST` | Ephemeral token issuer for Gemini Live Voice Shield |
| `/api/trustcheck` | `POST` | Independent caller/organization verification |
| `/api/cybertrace` | `POST` | Structured forensics evidence summary |
| `/api/ip-lookup` | `GET`, `POST` | Lawful approximate IP region lookup |
| `/api/family` | `GET`, `POST` | FamilyShield circle auth & SOS alert coordination |
| `/api/admin` | `GET`, `POST` | Operations console (HMAC Bearer auth, report moderation, alerts, feedback) |

---

## Deployment (Vercel)

1. Push the repository to GitHub and import it into Vercel.
2. Add the server-side environment variables from `.env.example` in Vercel Project Settings.
3. Deploy—`vercel.json` configures strict security headers (HSTS, CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`) and SPA rewrites automatically.

---

## Security & Privacy

- **Zero PIN/OTP Collection:** Input validators actively reject PIN/OTP-length bank account entries and never request passwords or CVVs.
- **Account Hashing:** Bank account numbers are masked and hashed with SHA-256 before any storage or comparison.
- **Strict Secret Enforcement:** Admin and FamilyShield endpoints fail closed (`503`) if secrets are not configured, rather than using hardcoded fallbacks.
- **CSP & CORS:** Enforced via `vercel.json` and `api/_helpers.js`.

For vulnerability reporting, see [SECURITY.md](SECURITY.md).

---

## Accessibility

BEWARE AI targets **WCAG 2.2 AA** compliance with semantic landmarks, skip-to-content navigation, keyboard-accessible dialogs and dropdowns, global `:focus-visible` indicators, `prefers-reduced-motion` support, and clear error/status announcements (`aria-live`, `role="alert"`).

---

## Known Limitations

- BEWARE AI does **not** have direct access to NPCI, RBI, I4C, or private bank databases.
- An unflagged UPI ID, phone number, or URL is **never** guaranteed safe.
- AI scam assessments are assistive estimates and may produce false positives or false negatives.
- Without `GEMINI_API_KEY`, AI endpoints return `503` and the UI offers the local rule-based fallback.

---

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) before opening a pull request.

---

## License

Licensed under the [MIT License](LICENSE).

---

## Disclaimer

BEWARE AI is an independent digital safety and awareness platform and is **not** affiliated with NPCI, RBI, I4C, or Indian Police. For active cyber fraud in India, immediately call **1930**, report at **[https://cybercrime.gov.in/](https://cybercrime.gov.in/)**, and contact your bank through official channels.
