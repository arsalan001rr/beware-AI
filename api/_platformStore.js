import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  isSupabaseConfigured,
  supabaseFetch,
  checkDatabaseHealth,
} from './_supabase.js';

const LOCAL_FILE = path.join(process.cwd(), '.beware-ai-store.json');
const TMP_FILE = path.join(os.tmpdir(), '.beware-ai-store.json');

export function hashIdentifier(value) {
  return crypto
    .createHash('sha256')
    .update(`beware-ai:${String(value || '').trim().toLowerCase()}`)
    .digest('hex');
}

const DEFAULT_ALERTS = [
  {
    id: 'ALR-001',
    title: 'Fake "Digital Arrest" Video Calls Impersonating CBI / TRAI',
    severity: 'HIGH',
    category: 'Digital Arrest Scams',
    summary:
      'Fraudsters spoof official badges on Skype/WhatsApp video calls and demand "security deposit" transfers to avoid fake arrest warrants. Indian police never arrest citizens over video calls.',
    publishedAt: '2026-12-05T09:00:00.000Z',
    active: true,
  },
  {
    id: 'ALR-002',
    title: 'UPI Collect & QR Code Traps on Marketplace Refunds',
    severity: 'HIGH',
    category: 'UPI & QR Scams',
    summary:
      'Scammers send UPI Collect requests or QR codes claiming you must scan and enter your UPI PIN to receive a refund or buyer advance. Entering your PIN ALWAYS debits money.',
    publishedAt: '2026-12-04T11:30:00.000Z',
    active: true,
  },
  {
    id: 'ALR-003',
    title: 'AI Voice-Cloned Emergency Calls From "Family" or "Classmates"',
    severity: 'MEDIUM',
    category: 'AI Voice Cloning',
    summary:
      'Short social-media audio clips are being cloned to mimic relatives asking for urgent hospital or bail UPI transfers. Always hang up and call back on a saved trusted number.',
    publishedAt: '2026-12-03T15:15:00.000Z',
    active: true,
  },
  {
    id: 'ALR-004',
    title: 'Fake Customer Support Numbers Demanding Remote Screen Access',
    severity: 'HIGH',
    category: 'Fake Customer Support',
    summary:
      'Fraudsters spoof bank/courier support helplines on search engines and ask victims to install AnyDesk or TeamViewer. Dial numbers only from official banking apps.',
    publishedAt: '2026-12-02T12:00:00.000Z',
    active: true,
  },
];

const DEFAULT_AWARENESS_GUIDES = [
  {
    id: 'EDU-UPI',
    slug: 'upi-scams',
    title: 'UPI Scams',
    riskTag: 'CRITICAL',
    summary: 'How fake collect requests, screen-share apps, and deceptive VPA handles trick users into authorizing debits.',
    redFlags: [
      'Caller claims you need to enter your UPI PIN to receive money or cashback.',
      'UPI ID contains keywords like "refund", "kyc", "care", or "verify".',
      'Pressure to act within minutes before an account is blocked.',
    ],
    prevention: [
      'Never enter your UPI PIN or approve a collect request to receive funds.',
      'Check the verified banking name shown inside your UPI app before tapping Pay.',
    ],
    ifTargeted: 'Freeze your bank account via your official banking app, call 1930, and file a complaint at cybercrime.gov.in.',
    updatedAt: '2026-12-05T10:00:00.000Z',
  },
  {
    id: 'EDU-QR',
    slug: 'qr-code-scams',
    title: 'QR Code Scams',
    riskTag: 'HIGH',
    summary: 'Malicious QR codes disguised as payment receipts on OLX, Quikr, or fake merchant portals.',
    redFlags: [
      'Buyer asks you to scan a QR code on WhatsApp to "accept" payment.',
      'Stickers pasted over legitimate shop QR standees.',
    ],
    prevention: [
      'QR codes only send money—they can never credit money into your account.',
      'Verify the recipient name displayed on screen after scanning.',
    ],
    ifTargeted: 'Capture a screenshot of the transaction UTR, call 1930 immediately, and alert your bank.',
    updatedAt: '2026-12-05T10:00:00.000Z',
  },
  {
    id: 'EDU-SUPPORT',
    slug: 'fake-customer-support',
    title: 'Fake Customer Support',
    riskTag: 'HIGH',
    summary: 'Poisoned Google search results and fake helpline numbers pretending to be banks, airlines, or couriers.',
    redFlags: [
      'Support agent asks you to install AnyDesk, TeamViewer, or RustDesk.',
      'Number was picked from a random web search or social media comment rather than an official app.',
    ],
    prevention: [
      'Only dial numbers listed inside your official banking app or on the back of your debit/credit card.',
      'Never grant remote screen control to any caller.',
    ],
    ifTargeted: 'Disconnect Wi-Fi/mobile data immediately, uninstall any remote-access app, and notify your bank.',
    updatedAt: '2026-12-05T10:00:00.000Z',
  },
  {
    id: 'EDU-ARREST',
    slug: 'digital-arrest-scams',
    title: 'Digital Arrest Scams',
    riskTag: 'CRITICAL',
    summary: 'Coercive video-call extortion claiming your Aadhaar or parcel is linked to money laundering or narcotics.',
    redFlags: [
      'Uniformed caller on WhatsApp/Skype forbids you from hanging up or telling family.',
      'Demands money transfer to an "RBI verification account" to clear your name.',
    ],
    prevention: [
      'Indian law enforcement and courts NEVER conduct arrests or interrogation over video calls.',
      'Hang up immediately and verify with your family or local police station.',
    ],
    ifTargeted: 'Do not transfer money. Save call logs/screenshots, call 1930, and report at cybercrime.gov.in.',
    updatedAt: '2026-12-05T10:00:00.000Z',
  },
  {
    id: 'EDU-JOB',
    slug: 'job-scams',
    title: 'Job & Task Scams',
    riskTag: 'HIGH',
    summary: 'Telegram/WhatsApp "like and subscribe" prepaid tasks and fake offer letters demanding registration or laptop fees.',
    redFlags: [
      'Small initial payouts followed by "VIP prepaid tasks" requiring your own money.',
      'Interviewless offers from Gmail/Yahoo addresses requesting refundable security deposits.',
    ],
    prevention: [
      'Legitimate employers never ask candidates to deposit money to unlock salaries or tasks.',
      'Verify openings on the company’s official careers domain.',
    ],
    ifTargeted: 'Stop sending further "recovery" deposits—every extra top-up is lost—and report UTRs to 1930.',
    updatedAt: '2026-12-05T10:00:00.000Z',
  },
  {
    id: 'EDU-INVEST',
    slug: 'investment-scams',
    title: 'Investment & Trading Scams',
    riskTag: 'HIGH',
    summary: 'Fake institutional IPO/crypto WhatsApp groups showing fabricated dashboard profits before blocking withdrawals.',
    redFlags: [
      'Guaranteed daily returns or "SEBI-approved" screenshots shared inside WhatsApp/Telegram groups.',
      'Downloads an `.apk` trading app outside Google Play Store / Apple App Store.',
    ],
    prevention: [
      'Verify brokers directly on SEBI’s official registered intermediary list.',
      'Never transfer investment capital to unrelated third-party current accounts or UPI IDs.',
    ],
    ifTargeted: 'Preserve bank statements and group chat exports, then file immediately via 1930 and cybercrime.gov.in.',
    updatedAt: '2026-12-05T10:00:00.000Z',
  },
  {
    id: 'EDU-VOICE',
    slug: 'ai-voice-cloning-scams',
    title: 'AI Voice Cloning Scams',
    riskTag: 'MEDIUM',
    summary: 'Synthetic audio mimicking parents, siblings, classmates, or executives during manufactured emergencies.',
    redFlags: [
      'Call claims a sudden accident, arrest, or lost wallet from an unfamiliar phone number.',
      'Urgent refusal to verify via a family passphrase or video check.',
    ],
    prevention: [
      'Agree on a private offline Family Passphrase with parents, siblings, and close relatives.',
      'Always hang up and call back using the saved number in your phonebook.',
    ],
    ifTargeted: 'Verify directly with the real family member and warn your family group immediately.',
    updatedAt: '2026-12-05T10:00:00.000Z',
  },
  {
    id: 'EDU-PHISH',
    slug: 'phishing-and-fake-links',
    title: 'Phishing & Fake Links',
    riskTag: 'HIGH',
    summary: 'Lookalike bank KYC, electricity disconnection, e-Challan, and courier URLs designed to steal credentials.',
    redFlags: [
      'Domains ending in `.top`, `.xyz`, `.click`, `.icu` or containing extra hyphens like `sbi-kyc-verify.top`.',
      'Shortened URLs (`bit.ly`, `tinyurl`) in urgent bank or government SMS messages.',
    ],
    prevention: [
      'Remember: a padlock (HTTPS) only encrypts traffic—scam sites also have HTTPS.',
      'Check links with BEWARE AI’s URL Checker without opening them.',
    ],
    ifTargeted: 'Change your netbanking passwords from a clean device, block affected cards, and call 1930 if debited.',
    updatedAt: '2026-12-05T10:00:00.000Z',
  },
  {
    id: 'EDU-SOCIAL',
    slug: 'social-media-impersonation',
    title: 'Social Media Impersonation',
    riskTag: 'MEDIUM',
    summary: 'Cloned Instagram/WhatsApp profiles of friends, college classmates, or seniors asking for quick UPI loans.',
    redFlags: [
      'Friend texts from a "new number" or duplicate social account asking for urgent GPay/PhonePe help.',
      'Account refuses a quick voice/video confirmation or requests payment to a stranger’s UPI ID.',
    ],
    prevention: [
      'Confirm via an offline call to their original saved number before sending any money.',
      'Enable two-factor authentication (2FA) on WhatsApp and social accounts.',
    ],
    ifTargeted: 'Report the cloned account on the platform and warn mutual friends/classmates.',
    updatedAt: '2026-12-05T10:00:00.000Z',
  },
];

function createInitialStore() {
  return {
    lastUpdated: new Date().toISOString(),
    alerts: DEFAULT_ALERTS,
    awarenessGuides: DEFAULT_AWARENESS_GUIDES,
    reports: [],
    feedback: [],
    auditLogs: [],
    revokedJtis: {},
    analytics: {
      upiChecks: 0,
      bankChecks: 0,
      phoneChecks: 0,
      urlChecks: 0,
      messageChecks: 0,
    },
  };
}

function mergeDefaultAlerts(existing) {
  const list = Array.isArray(existing) ? [...existing] : [];
  for (const def of DEFAULT_ALERTS) {
    if (!list.some((a) => a.id === def.id)) {
      list.push(def);
    }
  }
  return list;
}

function loadStoreFromDisk() {
  for (const file of [LOCAL_FILE, TMP_FILE]) {
    try {
      if (fs.existsSync(file)) {
        const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
        return {
          ...createInitialStore(),
          ...parsed,
          alerts: mergeDefaultAlerts(parsed.alerts),
          awarenessGuides:
            Array.isArray(parsed.awarenessGuides) && parsed.awarenessGuides.length > 0
              ? parsed.awarenessGuides
              : DEFAULT_AWARENESS_GUIDES,
          reports: Array.isArray(parsed.reports) ? parsed.reports : [],
          feedback: Array.isArray(parsed.feedback) ? parsed.feedback : [],
          auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
          revokedJtis: parsed.revokedJtis && typeof parsed.revokedJtis === 'object' ? parsed.revokedJtis : {},
          analytics: {
            ...createInitialStore().analytics,
            ...(parsed.analytics || {}),
          },
        };
      }
    } catch {
      // Try next fallback location
    }
  }
  return createInitialStore();
}

let store = loadStoreFromDisk();

export function getStore() {
  return store;
}

export function saveStore() {
  store.lastUpdated = new Date().toISOString();
  // Prune expired revoked JTIs
  const now = Date.now();
  for (const [jti, exp] of Object.entries(store.revokedJtis || {})) {
    if (!exp || now > exp) delete store.revokedJtis[jti];
  }

  for (const file of [LOCAL_FILE, TMP_FILE]) {
    try {
      fs.writeFileSync(file, JSON.stringify(store, null, 2), 'utf8');
      return;
    } catch {
      // Fall back to /tmp if project root is read-only
    }
  }
}

export async function recordAuditLog({ actor = 'admin', role = 'ADMIN', action, target = '' }) {
  const entry = {
    id: `AUD-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    actor,
    role,
    action,
    target,
    createdAt: new Date().toISOString(),
  };
  store.auditLogs = [entry, ...(store.auditLogs || []).slice(0, 199)];
  saveStore();

  if (isSupabaseConfigured()) {
    await supabaseFetch('audit_logs', {
      method: 'POST',
      body: {
        id: entry.id,
        actor: entry.actor,
        role: entry.role,
        action: entry.action,
        target: entry.target,
        created_at: entry.createdAt,
      },
    });
  }
  return entry;
}

export async function revokeTokenJti(jti, expMs) {
  if (!jti) return;
  store.revokedJtis[jti] = expMs;
  saveStore();
  if (isSupabaseConfigured()) {
    await supabaseFetch('revoked_tokens?on_conflict=jti', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates' },
      body: {
        jti,
        expires_at: new Date(expMs).toISOString(),
      },
    });
  }
}

export async function isTokenJtiRevoked(jti) {
  if (!jti) return true;
  if (store.revokedJtis?.[jti]) return true;
  if (isSupabaseConfigured()) {
    const res = await supabaseFetch(`revoked_tokens?jti=eq.${encodeURIComponent(jti)}&select=jti&limit=1`);
    if (res.ok && Array.isArray(res.data) && res.data.length > 0) {
      return true;
    }
  }
  return false;
}

export function incrementMetric(metricKey) {
  if (store.analytics && typeof store.analytics[metricKey] === 'number') {
    store.analytics[metricKey] += 1;
    saveStore();
  }
}

export async function findReportedMatches({ type, normalizedValue, hashedValue }) {
  const localMatches = (store.reports || []).filter((r) => {
    if (r.status === 'DISMISSED') return false;
    if (r.identifierType !== type) return false;
    if (hashedValue && r.identifierHash) return r.identifierHash === hashedValue;
    return r.normalizedIdentifier && r.normalizedIdentifier === normalizedValue;
  });

  if (isSupabaseConfigured()) {
    const queryField = hashedValue
      ? `identifier_hash=eq.${encodeURIComponent(hashedValue)}`
      : `normalized_identifier=eq.${encodeURIComponent(normalizedValue)}`;
    const res = await supabaseFetch(
      `user_reports?identifier_type=eq.${encodeURIComponent(type)}&${queryField}&status=neq.DISMISSED&select=id,status,category,summary,report_count,created_at`
    );
    if (res.ok && Array.isArray(res.data)) {
      const dbMapped = res.data.map((r) => ({
        id: r.id,
        status: r.status,
        category: r.category,
        summary: r.summary,
        reportCount: r.report_count || 1,
        createdAt: r.created_at,
      }));
      const merged = [...dbMapped];
      for (const local of localMatches) {
        if (!merged.some((m) => m.id === local.id)) merged.push(local);
      }
      return merged;
    }
  }

  return localMatches;
}

export async function mergeOrCreateReport({
  identifierType,
  normalizedIdentifier,
  displayIdentifier,
  identifierHash,
  category,
  summary,
}) {
  const existing = (store.reports || []).find((r) => {
    if (r.status === 'DISMISSED' || r.identifierType !== identifierType) return false;
    if (identifierHash && r.identifierHash) return r.identifierHash === identifierHash;
    return r.normalizedIdentifier === normalizedIdentifier;
  });

  const nowIso = new Date().toISOString();

  if (existing) {
    existing.reportCount = (existing.reportCount || 1) + 1;
    existing.lastReportedAt = nowIso;
    if (!existing.summary.includes(summary) && existing.summary.length < 450) {
      existing.summary = `${existing.summary} | Additional report: ${summary.slice(0, 140)}`;
    }
    saveStore();

    if (isSupabaseConfigured()) {
      await supabaseFetch(`user_reports?id=eq.${encodeURIComponent(existing.id)}`, {
        method: 'PATCH',
        body: {
          report_count: existing.reportCount,
          last_reported_at: nowIso,
          summary: existing.summary,
        },
      });
    }

    return { report: existing, duplicateMerged: true };
  }

  const report = {
    id: `RPT-${Date.now()}`,
    identifierType,
    normalizedIdentifier,
    displayIdentifier,
    identifierHash,
    category,
    summary,
    status: 'REPORTED_UNCONFIRMED',
    reportCount: 1,
    createdAt: nowIso,
    lastReportedAt: nowIso,
  };

  store.reports = [report, ...(store.reports || []).slice(0, 199)];
  saveStore();

  if (isSupabaseConfigured()) {
    await supabaseFetch('user_reports', {
      method: 'POST',
      body: {
        id: report.id,
        identifier_type: report.identifierType,
        normalized_identifier: report.normalizedIdentifier,
        display_identifier: report.displayIdentifier,
        identifier_hash: report.identifierHash,
        category: report.category,
        summary: report.summary,
        status: report.status,
        report_count: 1,
        created_at: nowIso,
        last_reported_at: nowIso,
      },
    });
  }

  return { report, duplicateMerged: false };
}

export async function getIntegrationHealth() {
  const db = await checkDatabaseHealth();
  return {
    geminiAi: {
      configured: Boolean(process.env.GEMINI_API_KEY?.trim()),
      model: process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash',
    },
    database: db,
    rateLimiter: {
      mode: process.env.UPSTASH_REDIS_REST_URL?.trim()
        ? 'upstash-redis'
        : db.reachable
          ? 'supabase-postgres'
          : 'in-memory-fallback',
    },
    adminSecurity: {
      passwordConfigured: Boolean(process.env.ADMIN_PASSWORD?.trim()),
      secretConfigured: Boolean(process.env.ADMIN_SECRET?.trim()),
    },
    familySecurity: {
      tokenSecretConfigured: Boolean(process.env.FAMILY_TOKEN_SECRET?.trim()),
    },
    threatFeeds: {
      googleSafeBrowsingConfigured: Boolean(process.env.GOOGLE_SAFE_BROWSING_API_KEY?.trim()),
      ipqsPhoneConfigured: Boolean(process.env.IPQS_API_KEY?.trim()),
      ifscDirectory: 'razorpay-public-ifsc',
    },
  };
}
