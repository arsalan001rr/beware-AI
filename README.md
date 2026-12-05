# Pause & Check — AI Scam & Panic Shield

A full-width dark-navy cybersecurity SaaS platform designed for Indian internet users, elderly parents, students, and job seekers. Powered by Google's official `@google/genai` SDK (Gemini API + Gemini Live real-time voice) with an honest offline Rule-Based Shield fallback.

---

## Key Features

1. **AI Scam Intelligence Engine** (`api/analyze.js`, `src/utils/ruleBasedAnalyzer.js`)
   - Analyzes SMS, WhatsApp messages, emails, job offers, bank KYC notices, Digital Arrest threats, fake police/CBI calls, courier/customs threats, investment fraud, and OTP/UPI payment requests.
   - Returns: Risk Score (`0–100`), Risk Category, Scam Category, 3-Second Verdict, Extracted Evidence, Psychological Manipulation Tactics, Plain-English Explanation, Immediate Safety Instructions, Recommended Next Actions, Suggested Safe Reply, and an honest Uncertainty Indicator.
   - Falls back cleanly to the local Rule-Based Shield when no server API key is configured.

2. **Pause AI — Real-Time Voice Assistant (Gemini Live)** (`api/live-token.js`, `api/chat.js`, `src/utils/geminiLiveClient.js`, `src/components/PauseAiVoiceView.jsx`)
   - Real-time speech-to-speech interaction powered by **Gemini Live** using short-lived, single-use ephemeral tokens minted on the server (`ai.authTokens.create`).
   - Includes animated microphone button, live audio waveform visualizer, Listening / Thinking / Speaking indicators, Mute/Unmute, Interrupt, End Conversation, live transcripts, 7 suggested scam-safety questions, and Google Search grounding toggle in text mode.
   - Gracefully falls back to Browser Speech Recognition/Synthesis + `/api/chat` (or offline rule-based guidance) if Gemini Live or microphone access is unavailable—clearly labeled as **Fallback Mode**.

3. **Link Shield — Safe URL Analyzer** (`src/utils/linkAnalyzer.js`, `src/components/LinkShieldView.jsx`)
   - Inspects suspicious URLs locally in the browser without opening them or sending private URLs externally.
   - Detects lookalike Indian bank/UPI/govt domains, raw IP URLs, misleading subdomains, Punycode (`xn--`), `.apk` links, URL shorteners, and suspicious TLDs, while warning that HTTPS alone does not guarantee safety.

4. **Screenshot Scam Detection** (`src/components/ScamInputCard.jsx`)
   - Upload WhatsApp, SMS, bank alert, fake government notice, job offer, or payment screenshots (PNG, JPG, WEBP up to 5 MB) with preview, validation, and removal.

5. **Panic Mode — "I THINK I'VE BEEN SCAMMED"** (`src/components/PanicModeModal.jsx`)
   - Prominent emergency button in the header and sidebar with a 6-step interactive checklist, direct **1930** and **cybercrime.gov.in** links, and a copyable Incident Summary builder.

6. **Digital Arrest Protection** (`src/components/DigitalArrestView.jsx`)
   - Interactive video-call threat guide explaining fake Police/CBI impersonation, secrecy demands, and verification-payment traps, with a safety checklist, copyable hang-up script, and family alert trigger.

7. **My Safety Dashboard & Family Safety** (`src/components/SafetyDashboardView.jsx`, `src/components/FamilyAlertModal.jsx`)
   - Local privacy-first history (never stores uploaded screenshots or voice recordings) with delete/clear options, category breakdown, safety tips, and WhatsApp/SMS/Copy family alerts.

---

## Architecture

- **Frontend**: React 19, Vite, JavaScript, Tailwind CSS v4, Lucide React
- **Serverless API (`api/`)**:
  - `api/analyze.js`: Structured JSON scam & screenshot analysis via `@google/genai`
  - `api/chat.js`: Conversational safety Q&A with session history & optional Google Search grounding
  - `api/live-token.js`: Mints single-use ephemeral tokens (`v1alpha`) for client-side Gemini Live WebSocket sessions without exposing `GEMINI_API_KEY`
- **Local Dev Middleware**: `vite.config.js` loads `.env.local` server-side and mounts `/api/analyze`, `/api/chat`, and `/api/live-token`.

---

## Google AI Studio & Environment Setup

1. Get a Gemini API key from [Google AI Studio](https://aistudio.google.com/).
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
4. Add your server-side variables in `.env.local`:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_MODEL=gemini-2.5-flash
   GEMINI_LIVE_MODEL=gemini-2.5-flash-native-audio-preview-12-2025
   ```
   > **Security:** Never prefix secret keys with `VITE_`. `GEMINI_API_KEY` is only read on the server.

---

## Local Development & Deployment

### Local Development
```bash
npm run dev
```

### Production Build
```bash
npm run build
```

### Deploy to Vercel
1. Push your repository to GitHub/GitLab/Bitbucket and import it in **Vercel** (Framework: **Vite**).
2. Add `GEMINI_API_KEY`, `GEMINI_MODEL`, and `GEMINI_LIVE_MODEL` in **Project Settings → Environment Variables**.
3. Deploy — `vercel.json` routes `/api/*` to serverless functions and all other routes to `index.html`.

---

## Privacy, Security & Known Limitations

- **No Secret Key Exposure**: `GEMINI_API_KEY` stays strictly on the server; Gemini Live uses short-lived ephemeral tokens (`uses: 1`).
- **Privacy-First**: Voice sessions are not recorded or persisted; uploaded screenshots are not stored in `localStorage` history; suspicious URLs in Link Shield are analyzed locally without opening them.
- **Known Limitations**:
  - Automated AI and rule-based checks assist user judgment and cannot guarantee a message or link is safe.
  - Gemini Live real-time audio requires a valid `GEMINI_API_KEY` on the server, microphone permission, and a browser supporting `AudioContext` + `WebSocket`. Without a server key, the app uses its Browser Speech / Text Chat and Offline Rule-Based fallback modes.
  - Pause & Check does not file police complaints or block bank transactions directly; in emergencies, call **1930** or visit **https://cybercrime.gov.in/**.
