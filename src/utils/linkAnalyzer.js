const BRAND_KEYWORDS = [
  { brand: 'SBI / YONO', tokens: ['sbi', 'yono', 'onlinesbi'], official: ['sbi.co.in', 'onlinesbi.sbi'] },
  { brand: 'HDFC Bank', tokens: ['hdfc'], official: ['hdfcbank.com'] },
  { brand: 'ICICI Bank', tokens: ['icici'], official: ['icicibank.com'] },
  { brand: 'Axis Bank', tokens: ['axisbank'], official: ['axisbank.com'] },
  { brand: 'Paytm', tokens: ['paytm'], official: ['paytm.com'] },
  { brand: 'PhonePe', tokens: ['phonepe'], official: ['phonepe.com'] },
  { brand: 'Google Pay / UPI', tokens: ['gpay', 'npci', 'bhim'], official: ['pay.google.com', 'npci.org.in'] },
  { brand: 'UIDAI / Aadhaar', tokens: ['uidai', 'aadhaar', 'aadhar'], official: ['uidai.gov.in'] },
  { brand: 'Income Tax / e-Filing', tokens: ['incometax', 'itr', 'efiling'], official: ['incometax.gov.in'] },
  { brand: 'India Post / Courier', tokens: ['indiapost', 'bluedart', 'fedex', 'delhivery'], official: ['indiapost.gov.in', 'bluedart.com', 'fedex.com', 'delhivery.com'] },
  { brand: 'Flipkart / Amazon', tokens: ['flipkart', 'amazon'], official: ['flipkart.com', 'amazon.in', 'amazon.com'] },
  { brand: 'IRCTC', tokens: ['irctc'], official: ['irctc.co.in'] },
];

const SUSPICIOUS_TLDS = [
  'top', 'xyz', 'click', 'tk', 'ml', 'ga', 'cf', 'buzz', 'icu', 'vip', 'work', 'gq', 'loan', 'win',
];

const SHORTENERS = ['bit.ly', 'tinyurl.com', 'cutt.ly', 'rb.gy', 't.co', 'is.gd', 'ow.ly', 'shorturl.at'];

export const SAMPLE_LINKS = [
  {
    id: 'fake-sbi',
    label: 'Fake Bank KYC Link',
    url: 'http://sbi-kyc-verify-india.top/login',
  },
  {
    id: 'ip-link',
    label: 'IP-Based UPI Link',
    url: 'http://103.45.12.88:8080/upi-refund-claim',
  },
  {
    id: 'subdomain-trick',
    label: 'Misleading Subdomain',
    url: 'https://uidai.gov.in.aadhaar-update-verify.xyz/portal',
  },
];

export function analyzeLink(rawInput) {
  const trimmed = (rawInput || '').trim();
  if (!trimmed) {
    return null;
  }

  const normalizedInput = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `http://${trimmed}`;

  let parsed;
  try {
    parsed = new URL(normalizedInput);
  } catch {
    return {
      url: trimmed,
      hostname: 'Invalid URL',
      hasHttps: false,
      riskScore: 75,
      riskLevel: 'HIGH',
      riskCategory: 'Invalid or Malformed URL',
      warningSigns: ['The pasted text is not a valid web address structure.'],
      explanation:
        'Scammers sometimes send broken or obfuscated links. Do not try to fix or open this link.',
      recommendedAction:
        'Do not open this link. Delete the message and verify directly in your official app.',
    };
  }

  const hostname = parsed.hostname.toLowerCase();
  const fullLower = parsed.href.toLowerCase();
  const hasHttps = parsed.protocol === 'https:';
  const warningSigns = [];
  let score = 10;

  if (!hasHttps) {
    score += 18;
    warningSigns.push('Uses unencrypted HTTP (no HTTPS padlock).');
  }

  // IP address check
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(hostname) || hostname.includes(':')) {
    score += 45;
    warningSigns.push(
      `Uses a raw IP address (${hostname}) instead of a real company domain name.`
    );
  }

  // Punycode check
  if (hostname.includes('xn--')) {
    score += 35;
    warningSigns.push(
      'Contains Punycode ("xn--") characters, often used to imitate trusted domains.'
    );
  }

  // @ credential trick
  if (parsed.username || parsed.password || trimmed.includes('@')) {
    score += 35;
    warningSigns.push(
      'Contains an "@" symbol in the URL, which can hide the real destination website.'
    );
  }

  // Non-standard port
  if (parsed.port && !['80', '443'].includes(parsed.port)) {
    score += 20;
    warningSigns.push(`Uses an unusual port number (:${parsed.port}).`);
  }

  // Shortener check
  if (SHORTENERS.some((s) => hostname === s || hostname.endsWith(`.${s}`))) {
    score += 25;
    warningSigns.push(
      'Uses a URL shortener that hides the true destination website.'
    );
  }

  // Suspicious TLD
  const tld = hostname.split('.').pop();
  if (tld && SUSPICIOUS_TLDS.includes(tld)) {
    score += 28;
    warningSigns.push(
      `Uses a high-risk or cheap top-level domain (.${tld}) commonly abused by scammers.`
    );
  }

  // Excessive subdomains or hyphens
  const dotCount = (hostname.match(/\./g) || []).length;
  const hyphenCount = (hostname.match(/-/g) || []).length;
  if (dotCount >= 3) {
    score += 22;
    warningSigns.push(
      'Has many subdomains—a common trick to put a trusted name on the left while the real site is on the right.'
    );
  }
  if (hyphenCount >= 2) {
    score += 15;
    warningSigns.push('Contains multiple hyphens in the domain name.');
  }

  // Brand lookalike check
  for (const item of BRAND_KEYWORDS) {
    const mentionsBrand = item.tokens.some((tok) => fullLower.includes(tok));
    const isOfficial = item.official.some(
      (off) => hostname === off || hostname.endsWith(`.${off}`)
    );
    if (mentionsBrand && !isOfficial) {
      score += 42;
      warningSigns.push(
        `Impersonates ${item.brand} without using its official domain (${item.official.join(' or ')}).`
      );
      break;
    }
  }

  // Phishing path keywords & APK
  if (/\b(kyc|verify|update|login|pan|refund|claim|otp|reward)\b/i.test(parsed.pathname + parsed.search)) {
    score += 15;
    warningSigns.push(
      'URL path asks for KYC, login, verification, or refund claims.'
    );
  }
  if (/\.apk(\?|$)/i.test(parsed.pathname)) {
    score += 40;
    warningSigns.push(
      'Links directly to an Android .apk app file—NEVER install apps from SMS or WhatsApp links.'
    );
  }

  const riskScore = Math.min(99, Math.max(10, score));
  const riskLevel =
    riskScore >= 60 ? 'HIGH' : riskScore >= 30 ? 'MEDIUM' : 'LOW';
  const riskCategory =
    riskLevel === 'HIGH'
      ? 'High Risk — Do Not Open'
      : riskLevel === 'MEDIUM'
        ? 'Medium Risk — Suspicious Structure'
        : 'Low Structural Risk — Still Verify';

  const explanation =
    warningSigns.length > 0
      ? `This link points to "${hostname}". It shows ${warningSigns.length} warning sign(s) commonly seen in phishing or fake-app scams.`
      : `No obvious structural tricks were spotted in "${hostname}", but local link checks cannot inspect live page content. Remember: HTTPS only encrypts the connection—scammers also use HTTPS.`;

  const recommendedAction =
    riskLevel === 'HIGH'
      ? 'Do NOT tap or open this link. Delete the message and open your official bank/service app directly.'
      : riskLevel === 'MEDIUM'
        ? 'Avoid clicking this link. Type the official website address yourself or use the official mobile app.'
        : 'Still verify who sent this link before opening it, and never enter passwords, OTPs, or UPI PINs after clicking links.';

  return {
    url: trimmed,
    hostname,
    hasHttps,
    riskScore,
    riskLevel,
    riskCategory,
    warningSigns:
      warningSigns.length > 0
        ? warningSigns
        : ['No obvious lookalike or IP-address tricks detected in the URL text itself.'],
    explanation,
    recommendedAction,
  };
}
