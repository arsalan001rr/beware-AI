const RULE_GROUPS = [
  {
    id: 'digital-arrest',
    scamType: 'Digital Arrest / Fake Police Scam',
    weight: 45,
    tactics: ['Authority Impersonation', 'Fear of Arrest', 'Secrecy Demand'],
    patterns: [
      /\bdigital\s*(arrest|verification)\b/i,
      /\b(trai|cbi|ncb|enforcement directorate|crime branch|cyber\s*cell|mumbai police|delhi police)\b/i,
      /\barrest\s*warrant\b/i,
      /\bmoney\s*laundering\b/i,
      /\b(aadhaar|sim\s*card).{0,30}(fraud|illegal|disconnected|blocked)\b/i,
      /\bdo\s*not\s*tell\s*anyone\b/i,
    ],
    redFlag:
      'Pretends to be Police, CBI, or TRAI threatening arrest or SIM disconnection.',
    advice:
      'Indian police, CBI, and TRAI NEVER conduct "digital arrests" on WhatsApp or ask for security deposits.',
  },
  {
    id: 'courier-customs',
    scamType: 'Courier / Customs Threat Scam',
    weight: 42,
    tactics: ['Authority Impersonation', 'Fear & Shock'],
    patterns: [
      /\b(fedex|dhl|bluedart|india\s*post|customs|parcel|courier).{0,45}(drugs|illegal|seized|contraband|aadhaar|police)\b/i,
      /\billegal\s*parcel\b/i,
    ],
    redFlag:
      'Claims an illegal parcel or customs package is linked to your Aadhaar or phone number.',
    advice:
      'Courier companies and Customs never ask for money on video calls to clear your name.',
  },
  {
    id: 'kyc-phishing',
    scamType: 'Bank KYC / UPI Phishing Scam',
    weight: 40,
    tactics: ['Artificial Urgency', 'Account-Loss Fear'],
    patterns: [
      /\b(kyc|pan\s*card|pan\s*kyc)\b.{0,30}\b(expired|update|pending|suspend|block|freeze)\b/i,
      /\b(sbi|yono|hdfc|icici|axis|paytm|phonepe|gpay|upi)\b.{0,35}\b(block|freeze|suspend|expired)\b/i,
      /\bkeep\s*(your\s*)?(debit\s*card|atm|otp|pin|cvv)\s*ready\b/i,
      /\b(share|enter|send)\s*(your\s*)?(otp|upi\s*pin|mpin|cvv)\b/i,
      /\b(anydesk|teamviewer|quicksupport|rustdesk|\.apk)\b/i,
    ],
    redFlag:
      'Creates panic about bank/UPI blocking and asks for KYC update, OTP, card details, or remote apps.',
    advice:
      'Banks never send random links or ask for your OTP, PIN, or debit card details over SMS or phone.',
  },
  {
    id: 'task-job',
    scamType: 'Fake Job / Task Scam',
    weight: 42,
    tactics: ['Easy-Money Bait', 'Social Proof Pressure'],
    patterns: [
      /\bearn\s*(rs\.?|₹|inr)?\s*\d[\d,]*\s*(to|-)\s*(rs\.?|₹|inr)?\s*\d[\d,]*\s*(daily|per\s*day)\b/i,
      /\bliking\s*youtube\s*videos\b/i,
      /\brating\s*google\s*maps\b/i,
      /\b(telegram\s*group|vip\s*tasks?|prepaid\s*task)\b/i,
      /\b(lottery|kbc|prize\s*money|lucky\s*draw)\b/i,
    ],
    redFlag:
      'Promises easy daily money for simple tasks (YouTube likes/reviews) on WhatsApp or Telegram.',
    advice:
      'Real employers never recruit on Telegram or ask you to pay a registration fee to unlock work tasks.',
  },
  {
    id: 'investment-fraud',
    scamType: 'Investment / Crypto Fraud',
    weight: 38,
    tactics: ['Guaranteed-Return Greed', 'FOMO Urgency'],
    patterns: [
      /\b(guaranteed|double|triple)\s*(return|profit|money)\b/i,
      /\b(stock\s*tips|ipo\s*allotment|crypto\s*trading|forex\s*group)\b.{0,40}\b(whatsapp|telegram|profit)\b/i,
    ],
    redFlag:
      'Promises guaranteed or unusually high stock/crypto profits via WhatsApp or Telegram groups.',
    advice:
      'No legitimate SEBI-registered advisor guarantees fixed high returns in chat groups.',
  },
  {
    id: 'advance-fee',
    scamType: 'OTP / UPI / Advance Fee Trap',
    weight: 30,
    tactics: ['Financial Bait', 'Trust Exploitation'],
    patterns: [
      /\b(pay|send|transfer)\s*(rs\.?|₹|inr)?\s*\d[\d,]*\s*(refundable|registration|security|processing|unlock)\b/i,
      /\brefundable\s*(registration|deposit|fee)\b/i,
      /\binstant\s*(upi\s*)?payout\b/i,
      /\b(receive|claim)\s*(money|cashback|prize).{0,30}\b(upi\s*pin|scan\s*qr)\b/i,
    ],
    redFlag:
      'Asks you to pay a "refundable" fee, scan a QR code, or enter a UPI PIN to receive money.',
    advice:
      'You NEVER need to enter your UPI PIN or pay a fee to receive money.',
  },
  {
    id: 'suspicious-link',
    scamType: 'Suspicious Link / Phishing',
    weight: 22,
    tactics: ['Deceptive Link'],
    patterns: [
      /https?:\/\/[^\s]*\.(top|xyz|click|tk|ml|ga|cf|buzz|icu)\b/i,
      /https?:\/\/[^\s]*(kyc|verify|update|login|secure)[^\s]*/i,
      /\b(bit\.ly|tinyurl\.com|cutt\.ly|rb\.gy)\//i,
    ],
    redFlag:
      'Contains an unofficial or shortened web link designed to look like a trusted service.',
    advice: 'Never click links in unexpected SMS or WhatsApp messages.',
  },
  {
    id: 'urgency-pressure',
    scamType: 'High-Pressure Urgency',
    weight: 18,
    tactics: ['Artificial Urgency'],
    patterns: [
      /\b(urgent|immediately|right\s*now|within\s*\d+\s*(hour|hours|min|minutes)|today\s*at\s*\d)\b/i,
      /\b(security\s*deposit|avoid\s*arrest|legal\s*action|account\s*freeze|disconnected)\b/i,
    ],
    redFlag:
      'Uses fear and strict time limits ("within 2 hours", "today") so you panic and do not check.',
    advice: 'Whenever a message demands urgent payment or action, pause for 5 minutes and verify.',
  },
];

function extractEvidencePhrases(text, matchedGroups) {
  const evidence = [];
  for (const group of matchedGroups) {
    for (const regex of group.patterns) {
      const match = text.match(regex);
      if (match && match[0]) {
        const phrase = match[0].trim();
        if (phrase && !evidence.includes(phrase)) {
          evidence.push(phrase);
        }
      }
    }
  }
  const urlMatches = text.match(/https?:\/\/[^\s]+/gi) || [];
  for (const url of urlMatches) {
    if (!evidence.includes(url)) {
      evidence.push(url);
    }
  }
  return evidence.slice(0, 6);
}

export function analyzeWithRules({ message = '', hasImage = false }) {
  const text = message.trim();

  if (!text && hasImage) {
    return {
      engine: 'rule-based',
      analyzedAt: new Date().toISOString(),
      riskLevel: 'MEDIUM',
      riskScore: 50,
      riskCategory: 'Medium Risk — Screenshot Needs Review',
      scamType: 'Screenshot Check (Offline Mode)',
      verdictHeadline: 'Screenshot attached — paste text or enable Gemini AI for full scan.',
      evidence: ['Screenshot image attached (no pasted text provided)'],
      manipulationTactics: ['Visual / Screenshot Inspection Required'],
      whySuspicious:
        'Offline Rule-Based Shield cannot read text inside images automatically. If you paste any text from the screenshot or configure Gemini AI on the server, we can scan it in detail.',
      calmAdvice:
        'Take a breath and do not scan any QR code, click any link, or call any number shown on the screenshot yet.',
      immediateSafetyInstructions: [
        'Do NOT scan QR codes or click links shown in the screenshot.',
        'Paste key text from the screenshot into the box above and re-run.',
      ],
      redFlags: [
        'Image-only input cannot be OCR-scanned in offline rule-based mode.',
        'Watch out for fake bank logos, urgent countdowns, QR codes, or unknown phone numbers.',
      ],
      whatToDoNext: [
        'Copy or type the text shown in the screenshot into the message box above and check again.',
        'Call the official customer care number from the back of your bank card or official app.',
      ],
      safeReply: 'Do not reply until you have verified the sender through an official number.',
      uncertaintyIndicator:
        'Uncertainty: High — Offline mode cannot read text inside images without Gemini AI configured.',
      officialHelplines: [
        '1930 — National Cyber Crime Helpline (India)',
        'cybercrime.gov.in — Official Cyber Crime Portal',
      ],
    };
  }

  let totalScore = 0;
  const matchedGroups = [];

  for (const group of RULE_GROUPS) {
    const matched = group.patterns.some((regex) => regex.test(text));
    if (matched) {
      totalScore += group.weight;
      matchedGroups.push(group);
    }
  }

  const riskScore = Math.min(98, Math.max(text.length > 0 ? 14 : 0, totalScore));

  let riskLevel = 'LOW';
  if (riskScore >= 60) {
    riskLevel = 'HIGH';
  } else if (riskScore >= 25) {
    riskLevel = 'MEDIUM';
  }

  const riskCategory =
    riskLevel === 'HIGH'
      ? 'High Risk — Likely Scam'
      : riskLevel === 'MEDIUM'
        ? 'Medium Risk — Suspicious'
        : 'Low Risk — Verify Carefully';

  const primaryGroup = matchedGroups[0];
  const scamType = primaryGroup
    ? primaryGroup.scamType
    : riskLevel === 'LOW'
      ? 'Low Risk / No Common Pattern'
      : 'Suspicious Message';

  const evidence = extractEvidencePhrases(text, matchedGroups);
  const tacticsSet = new Set();
  for (const g of matchedGroups) {
    for (const t of g.tactics) tacticsSet.add(t);
  }
  const manipulationTactics =
    tacticsSet.size > 0
      ? Array.from(tacticsSet)
      : ['No obvious manipulation tactic matched — still verify unknown senders'];

  const redFlags =
    matchedGroups.length > 0
      ? matchedGroups.map((g) => g.redFlag)
      : ['No common Indian scam keywords matched, but always double-check unknown senders.'];

  const verdictHeadline =
    riskLevel === 'HIGH'
      ? 'High Scam Risk! Stop and do NOT pay or share details.'
      : riskLevel === 'MEDIUM'
        ? 'Be Careful! This message has warning signs.'
        : 'No common scam keywords found — still verify before trusting.';

  const whySuspicious =
    matchedGroups.length > 0
      ? matchedGroups.map((g) => g.redFlag).join(' ')
      : 'Offline rule checks did not match known scam phrases, but new or custom scams may not use standard keywords.';

  const calmAdvice =
    riskLevel === 'HIGH'
      ? primaryGroup?.advice ||
        'Take a deep breath. Scammers use fear and urgency to make you act before you think.'
      : riskLevel === 'MEDIUM'
        ? 'Pause before clicking or replying. Verify directly with the real company or a family member.'
        : 'Remember: a low offline score never guarantees a message is safe. Never share OTPs, PINs, or money with strangers.';

  const immediateSafetyInstructions =
    riskLevel === 'HIGH'
      ? [
          'STOP talking to the sender or caller immediately.',
          'Do NOT send money, scan QR codes, or share OTP, PIN, or Aadhaar details.',
        ]
      : riskLevel === 'MEDIUM'
        ? [
            'Do NOT click any link or call phone numbers written inside this message.',
            'Check your official bank or service app directly.',
          ]
        : [
            'Confirm the sender identity independently before replying or clicking.',
            'Never share OTPs, passwords, or UPI PINs with anyone.',
          ];

  const whatToDoNext =
    riskLevel === 'HIGH'
      ? [
          'Hang up or stop chatting immediately—even if they threaten arrest or account closure.',
          'Block and report the sender, and alert a trusted family member using Alert Family.',
          'If you already shared money or details, call 1930 immediately or visit cybercrime.gov.in.',
        ]
      : riskLevel === 'MEDIUM'
        ? [
            'Open your official bank or service app directly to check if there is any real notice.',
            'Ask a trusted family member to double-check before taking action.',
          ]
        : [
            'Verify the sender through a known, trusted phone number if the message asks for any action.',
            'Enable Gemini AI on the server for deeper context and screenshot analysis.',
          ];

  const safeReply =
    riskLevel === 'HIGH'
      ? 'Do not reply at all. Block the number/account and report it immediately.'
      : riskLevel === 'MEDIUM'
        ? 'Do not reply to this message. Contact the official helpline directly if needed.'
        : 'Only reply if you personally know and verified the sender.';

  const uncertaintyIndicator =
    'Offline Rule-Based Check: Keyword rules cannot guarantee safety or catch every new scam. Verify independently.';

  return {
    engine: 'rule-based',
    analyzedAt: new Date().toISOString(),
    riskLevel,
    riskScore,
    riskCategory,
    scamType,
    verdictHeadline,
    evidence: evidence.length > 0 ? evidence : ['No specific keywords extracted'],
    manipulationTactics,
    whySuspicious,
    calmAdvice,
    immediateSafetyInstructions,
    redFlags,
    whatToDoNext,
    safeReply,
    uncertaintyIndicator,
    officialHelplines: [
      '1930 — National Cyber Crime Helpline (India)',
      'cybercrime.gov.in — Official Cyber Crime Portal',
    ],
  };
}
