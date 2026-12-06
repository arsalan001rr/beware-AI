# BEWARE AI — Stop. Check. Stay Safe.

Your AI-powered digital safety companion for India. Built with React 19, Vite, Tailwind CSS, Node.js serverless endpoints (`/api/*`), and Google's `@google/genai` SDK with honest offline fallbacks.

---

## Core Modules

1. **UPI ID & Bank Account Safety Checker** (`api/verify-payment.js`, `src/components/UpiBankCheckerView.jsx`)
   - Validates UPI VPA syntax, maps 70+ Indian PSP handles to Sponsor Banks & Apps, flags impersonation terms, and explicitly enforces NPCI/RBI privacy boundaries (never fabricates or exposes private account-holder details).
   - Validates 9–18 digit bank account formats (blocking PIN/OTP inputs), masks digits via SHA-256 digests, and queries authorized public IFSC branch metadata (`ifsc.razorpay.com`).
2. **Family Impersonation Shield & FamilyShield Live Circles** (`src/components/FamilyImpersonationShieldView.jsx`, `api/family.js`)
   - Protects households against scammers posing as Parents, Siblings, Friends, Relatives, College Classmates, or Bank Employees with AI voice-clone warnings, callback protocols, and offline passphrases.
3. **AI Scam Message & Screenshot Detector** (`api/analyze.js`, `src/utils/ruleBasedAnalyzer.js`)
   - Analyzes SMS, WhatsApp messages, emails, and screenshots and labels AI outputs clearly as assistive estimates.
4. **Phone Number & Website URL Checkers** (`api/verify-phone.js`, `api/verify-url.js`)
   - Validates E.164 country codes, recognizes India `1930`, inspects phishing links without ever visiting them, and optionally integrates Google Safe Browsing / IPQualityScore when configured.
5. **Emergency Assistance (`1930` / `cybercrime.gov.in`) & 9-Guide Awareness Library**
6. **Restricted Operations / Admin Console** (`api/admin.js`, `src/components/AdminDashboardView.jsx`)
   - Protected by server-side `ADMIN_USERNAME` / `ADMIN_PASSWORD` and HMAC Bearer tokens for moderating suspect reports, publishing alerts, editing awareness guides, and reviewing feedback.

---

## Disclaimer

BEWARE AI does not have direct access to NPCI, RBI, I4C, or private bank databases and never collects UPI PINs, OTPs, CVVs, or banking passwords. For active cyber fraud in India, call **1930**, report at **https://cybercrime.gov.in/**, and contact your bank immediately through official channels.
