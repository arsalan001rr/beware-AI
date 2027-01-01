# Security Policy

## Reporting a Vulnerability

If you discover a security or privacy issue in BEWARE AI, please report it responsibly rather than opening a public GitHub issue with exploit details.

Please include:
- A clear description of the vulnerability and potential impact.
- Steps to reproduce or a minimal proof of concept.
- Any suggested remediation if known.

## Security Commitments

- **Zero Secrets in Frontend:** Server credentials (`GEMINI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_SECRET`, `FAMILY_TOKEN_SECRET`) must only live in server-side environment variables.
- **No Sensitive Banking Inputs:** BEWARE AI never requests or stores UPI PINs, OTPs, CVVs, or banking passwords.
- **Fail-Closed Auth:** Admin and FamilyShield endpoints refuse authentication (`503`) if signing secrets are unconfigured.
- **Safe URL Inspection:** URLs submitted to `/api/verify-url` are analyzed statically and via authorized APIs—never fetched or rendered by the server.
