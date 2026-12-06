/**
 * Shared input sanitization and format validators for BEWARE AI.
 * Used safely on both browser client and Node serverless APIs.
 */

export function sanitizeText(value, maxLength = 500) {
  let clean = '';
  const input = String(value ?? '');
  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i);
    clean += code < 32 || code === 127 ? ' ' : input[i];
  }
  return clean.replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

const KNOWN_UPI_HANDLES = {
  // Google Pay
  okaxis: { bank: 'Axis Bank', app: 'Google Pay', type: 'Consumer PSP Handle' },
  okhdfcbank: { bank: 'HDFC Bank', app: 'Google Pay', type: 'Consumer PSP Handle' },
  okicici: { bank: 'ICICI Bank', app: 'Google Pay', type: 'Consumer PSP Handle' },
  oksbi: { bank: 'State Bank of India (SBI)', app: 'Google Pay', type: 'Consumer PSP Handle' },
  okbizaxis: { bank: 'Axis Bank', app: 'Google Pay for Business', type: 'Merchant Handle' },
  okbizhdfcbank: { bank: 'HDFC Bank', app: 'Google Pay for Business', type: 'Merchant Handle' },
  okbizicici: { bank: 'ICICI Bank', app: 'Google Pay for Business', type: 'Merchant Handle' },
  okbizsbi: { bank: 'State Bank of India (SBI)', app: 'Google Pay for Business', type: 'Merchant Handle' },

  // PhonePe
  ybl: { bank: 'Yes Bank', app: 'PhonePe', type: 'Consumer PSP Handle' },
  ibl: { bank: 'IndusInd Bank', app: 'PhonePe', type: 'Consumer PSP Handle' },
  axl: { bank: 'Axis Bank', app: 'PhonePe', type: 'Consumer PSP Handle' },

  // Paytm
  paytm: { bank: 'Paytm / Partner PSP Banks', app: 'Paytm', type: 'Consumer / Merchant Handle' },
  ptyes: { bank: 'Yes Bank', app: 'Paytm', type: 'Consumer PSP Handle' },
  ptaxis: { bank: 'Axis Bank', app: 'Paytm', type: 'Consumer PSP Handle' },
  pthdfc: { bank: 'HDFC Bank', app: 'Paytm', type: 'Consumer PSP Handle' },
  ptsbi: { bank: 'State Bank of India (SBI)', app: 'Paytm', type: 'Consumer PSP Handle' },

  // CRED / Amazon / WhatsApp / Fintechs
  axisb: { bank: 'Axis Bank', app: 'CRED / Partner PSP', type: 'Consumer PSP Handle' },
  yescred: { bank: 'Yes Bank', app: 'CRED', type: 'Consumer PSP Handle' },
  naviaxis: { bank: 'Axis Bank', app: 'Navi UPI', type: 'Consumer PSP Handle' },
  apl: { bank: 'Axis Bank', app: 'Amazon Pay', type: 'Consumer PSP Handle' },
  rapl: { bank: 'RBL Bank', app: 'Amazon Pay', type: 'Consumer PSP Handle' },
  waaxis: { bank: 'Axis Bank', app: 'WhatsApp Pay', type: 'Consumer PSP Handle' },
  wahdfcbank: { bank: 'HDFC Bank', app: 'WhatsApp Pay', type: 'Consumer PSP Handle' },
  waicici: { bank: 'ICICI Bank', app: 'WhatsApp Pay', type: 'Consumer PSP Handle' },
  wasbi: { bank: 'State Bank of India (SBI)', app: 'WhatsApp Pay', type: 'Consumer PSP Handle' },
  superyes: { bank: 'Yes Bank', app: 'super.money', type: 'Consumer PSP Handle' },
  jupiteraxis: { bank: 'Axis Bank', app: 'Jupiter', type: 'Consumer PSP Handle' },
  fam: { bank: 'IDFC First Bank', app: 'FamPay / FamApp', type: 'Consumer PSP Handle' },
  fampay: { bank: 'IDFC First Bank', app: 'FamPay', type: 'Consumer PSP Handle' },
  sliceaxis: { bank: 'Axis Bank', app: 'Slice', type: 'Consumer PSP Handle' },
  slice: { bank: 'North East Small Finance / Partner Bank', app: 'Slice', type: 'Consumer PSP Handle' },
  fifederal: { bank: 'Federal Bank', app: 'Fi Money', type: 'Consumer PSP Handle' },
  yeskiwi: { bank: 'Yes Bank', app: 'Kiwi', type: 'Consumer PSP Handle' },
  timecosmos: { bank: 'IndusInd / Partner Bank', app: 'Samsung Pay / Partner', type: 'Consumer PSP Handle' },
  tapicici: { bank: 'ICICI Bank', app: 'Tata Neu / Partner', type: 'Consumer PSP Handle' },
  pingpay: { bank: 'Axis Bank', app: 'PingPay / Partner', type: 'Consumer PSP Handle' },
  freecharge: { bank: 'Axis Bank', app: 'Freecharge', type: 'Consumer PSP Handle' },
  ikwik: { bank: 'HDFC / Partner Bank', app: 'MobiKwik', type: 'Consumer PSP Handle' },
  mbk: { bank: 'HDFC / Partner Bank', app: 'MobiKwik', type: 'Consumer PSP Handle' },

  // Direct Bank & BHIM Handles
  upi: { bank: 'NPCI BHIM Multi-Bank', app: 'BHIM UPI', type: 'Official NPCI Handle' },
  sbi: { bank: 'State Bank of India (SBI)', app: 'SBI YONO / BHIM SBI Pay', type: 'Direct Bank Handle' },
  hdfcbank: { bank: 'HDFC Bank', app: 'HDFC MobileBanking / PayZapp', type: 'Direct Bank Handle' },
  pz: { bank: 'HDFC Bank', app: 'HDFC PayZapp', type: 'Consumer PSP Handle' },
  icici: { bank: 'ICICI Bank', app: 'iMobile Pay / Pockets', type: 'Direct Bank Handle' },
  pockets: { bank: 'ICICI Bank', app: 'ICICI Pockets', type: 'Direct Bank Handle' },
  axisbank: { bank: 'Axis Bank', app: 'Axis Mobile / BHIM Axis Pay', type: 'Direct Bank Handle' },
  kotak: { bank: 'Kotak Mahindra Bank', app: 'Kotak 811 / Mobile Banking', type: 'Direct Bank Handle' },
  idfcbank: { bank: 'IDFC First Bank', app: 'IDFC First Mobile', type: 'Direct Bank Handle' },
  indus: { bank: 'IndusInd Bank', app: 'IndusMobile', type: 'Direct Bank Handle' },
  yesbank: { bank: 'Yes Bank', app: 'IRIS / Yes Pay', type: 'Direct Bank Handle' },
  federal: { bank: 'Federal Bank', app: 'FedMobile', type: 'Direct Bank Handle' },
  fdrl: { bank: 'Federal Bank', app: 'Federal Bank Partner PSP', type: 'Direct Bank Handle' },
  rbl: { bank: 'RBL Bank', app: 'RBL MoBank', type: 'Direct Bank Handle' },
  barodampay: { bank: 'Bank of Baroda', app: 'bob World UPI', type: 'Direct Bank Handle' },
  cnrb: { bank: 'Canara Bank', app: 'Canara ai1', type: 'Direct Bank Handle' },
  pnb: { bank: 'Punjab National Bank (PNB)', app: 'PNB One', type: 'Direct Bank Handle' },
  boi: { bank: 'Bank of India', app: 'BOI Mobile', type: 'Direct Bank Handle' },
  unionbank: { bank: 'Union Bank of India', app: 'Vyom / Union Bank', type: 'Direct Bank Handle' },
  uboi: { bank: 'Union Bank of India', app: 'Union Bank UPI', type: 'Direct Bank Handle' },
  indianbank: { bank: 'Indian Bank', app: 'IndOASIS', type: 'Direct Bank Handle' },
  iob: { bank: 'Indian Overseas Bank', app: 'IOB Mobile', type: 'Direct Bank Handle' },
  uco: { bank: 'UCO Bank', app: 'UCO mBanking', type: 'Direct Bank Handle' },
  mahb: { bank: 'Bank of Maharashtra', app: 'MahaMobile', type: 'Direct Bank Handle' },
  cbin: { bank: 'Central Bank of India', app: 'Cent Mobile', type: 'Direct Bank Handle' },
  kbl: { bank: 'Karnataka Bank', app: 'KBL Mobile', type: 'Direct Bank Handle' },
  sib: { bank: 'South Indian Bank', app: 'SIB Mirror+', type: 'Direct Bank Handle' },
  kvb: { bank: 'Karur Vysya Bank', app: 'KVB DLite', type: 'Direct Bank Handle' },
  hsbc: { bank: 'HSBC India', app: 'HSBC India Mobile', type: 'Direct Bank Handle' },
  sc: { bank: 'Standard Chartered Bank', app: 'SC Mobile India', type: 'Direct Bank Handle' },
  airtel: { bank: 'Airtel Payments Bank', app: 'Airtel Thanks', type: 'Payments Bank Handle' },
  airtelpaymentsbank: { bank: 'Airtel Payments Bank', app: 'Airtel Thanks', type: 'Payments Bank Handle' },
  jio: { bank: 'Jio Payments Bank', app: 'MyJio', type: 'Payments Bank Handle' },
  postbank: { bank: 'India Post Payments Bank (IPPB)', app: 'IPPB Mobile', type: 'Payments Bank Handle' },
  ippb: { bank: 'India Post Payments Bank (IPPB)', app: 'IPPB Mobile', type: 'Payments Bank Handle' },
};

const SUSPICIOUS_UPI_KEYWORDS = [
  'kyc',
  'refund',
  'cashback',
  'prize',
  'lottery',
  'reward',
  'claim',
  'customs',
  'police',
  'trai',
  'cbi',
  'verify',
  'helpdesk',
  'support',
  'care',
  'rbi',
];

export function validateUpiId(raw) {
  const cleaned = sanitizeText(raw, 120).toLowerCase().replace(/\s+/g, '');
  if (!cleaned) {
    return { valid: false, normalized: '', error: 'Please enter a UPI ID (for example, name@okicici).' };
  }

  // Standard VPA regex: local@psp
  const upiRegex = /^[a-z0-9._-]{2,64}@[a-z0-9]{2,32}$/;
  if (!upiRegex.test(cleaned)) {
    return {
      valid: false,
      normalized: cleaned,
      error: 'Invalid UPI ID format. A valid UPI ID has the form username@bankhandle with no spaces.',
    };
  }

  const [localPart, handle] = cleaned.split('@');
  const handleMeta = KNOWN_UPI_HANDLES[handle] || null;
  const pspProvider = handleMeta ? `${handleMeta.bank} (${handleMeta.app})` : null;
  const matchedKeywords = SUSPICIOUS_UPI_KEYWORDS.filter((kw) => localPart.includes(kw));

  const notes = [];
  if (!handleMeta) {
    notes.push(`Handle "@${handle}" is not in our common Indian PSP handle list—confirm the payee legal banking name inside your UPI app before paying.`);
  }
  if (matchedKeywords.length > 0) {
    notes.push(`Local identifier contains high-risk impersonation terms (${matchedKeywords.join(', ')}). Official banks and support desks do not collect verification or refund fees via UPI IDs.`);
  }
  if (/^\d{10}$/.test(localPart)) {
    notes.push('This VPA uses a 10-digit mobile prefix. Verify the registered legal name displayed on your UPI confirmation screen.');
  }

  return {
    valid: true,
    normalized: cleaned,
    localPart,
    handle,
    bankName: handleMeta?.bank || `Unlisted Sponsor Bank (@${handle})`,
    upiApp: handleMeta?.app || 'Unknown / Custom UPI App',
    handleType: handleMeta?.type || 'Unrecognized Handle',
    handleRecognized: Boolean(handleMeta),
    pspProvider: pspProvider || `Custom / Unrecognized Handle (@${handle})`,
    suspiciousKeywords: matchedKeywords,
    notes,
  };
}

const IFSC_BANK_PREFIXES = {
  SBIN: 'State Bank of India',
  HDFC: 'HDFC Bank',
  ICIC: 'ICICI Bank',
  UTIB: 'Axis Bank',
  KKBK: 'Kotak Mahindra Bank',
  PUNB: 'Punjab National Bank',
  BARB: 'Bank of Baroda',
  CNRB: 'Canara Bank',
  UBIN: 'Union Bank of India',
  IDIB: 'Indian Bank',
  IOBA: 'Indian Overseas Bank',
  BKID: 'Bank of India',
  YESB: 'Yes Bank',
  INDB: 'IndusInd Bank',
  IDFB: 'IDFC First Bank',
  FDRL: 'Federal Bank',
  AIRP: 'Airtel Payments Bank',
  PYTM: 'Paytm Payments Bank',
  IPOS: 'India Post Payments Bank',
};

export function validateIfsc(raw) {
  const cleaned = sanitizeText(raw, 20).toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!cleaned) {
    return { valid: false, normalized: '', error: 'Please enter an 11-character IFSC code.' };
  }
  const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
  if (!ifscRegex.test(cleaned)) {
    return {
      valid: false,
      normalized: cleaned,
      error: 'Invalid IFSC format. IFSC must be 11 characters: 4 bank letters, "0" as the 5th character, and 6 branch characters (e.g. SBIN0000691).',
    };
  }

  const bankCode = cleaned.slice(0, 4);
  return {
    valid: true,
    normalized: cleaned,
    bankCode,
    branchCode: cleaned.slice(5),
    knownBankPrefix: IFSC_BANK_PREFIXES[bankCode] || null,
  };
}

export function validateBankAccount(raw) {
  const digits = String(raw ?? '').replace(/[\s-]/g, '').trim();
  if (!digits) {
    return { valid: false, normalized: '', error: 'Please enter a bank account number to check.' };
  }
  if (!/^\d+$/.test(digits)) {
    return {
      valid: false,
      normalized: '',
      error: 'Bank account identifiers should contain digits only (never enter ATM PIN, CVV, or OTP).',
    };
  }
  if (digits.length === 4 || digits.length === 6) {
    return {
      valid: false,
      normalized: '',
      error: 'Safety block: 4-digit or 6-digit numbers look like a PIN or OTP. Never enter UPI PINs, ATM PINs, CVVs, or OTPs.',
    };
  }
  if (digits.length < 9 || digits.length > 18) {
    return {
      valid: false,
      normalized: '',
      error: 'Indian bank account numbers are typically 9 to 18 digits long.',
    };
  }

  const masked = `${'•'.repeat(Math.max(4, digits.length - 4))}${digits.slice(-4)}`;
  return {
    valid: true,
    digits,
    masked,
    length: digits.length,
  };
}

const OFFICIAL_INDIA_HELPLINES = {
  '1930': 'National Cyber Crime Helpline (India)',
  '112': 'National Emergency Number (India)',
  '100': 'Police Emergency (India)',
  '1915': 'National Consumer Helpline (India)',
  '155260': 'Legacy Cyber Fraud Helpline (Migrated to 1930)',
  '14440': 'RBI Sachet / Financial Awareness Helpline',
};

export function validatePhoneNumber(raw, defaultCountryCode = '+91') {
  const trimmed = sanitizeText(raw, 40);
  if (!trimmed) {
    return { valid: false, normalized: '', error: 'Please enter a phone number with country code.' };
  }

  const compact = trimmed.replace(/[\s()-]/g, '');
  if (OFFICIAL_INDIA_HELPLINES[compact]) {
    return {
      valid: true,
      normalized: compact,
      isShortHelpline: true,
      officialHelpline: OFFICIAL_INDIA_HELPLINES[compact],
      countryCode: '+91',
      nationalNumber: compact,
      notes: [`Matches official public helpline ${compact}: ${OFFICIAL_INDIA_HELPLINES[compact]}. Note that scammers can spoof caller IDs—if someone calls claiming to be 1930 demanding money, hang up and dial 1930 yourself.`],
    };
  }

  let normalized = compact;
  if (normalized.startsWith('00')) {
    normalized = `+${normalized.slice(2)}`;
  } else if (!normalized.startsWith('+')) {
    const bare = normalized.replace(/^0+/, '');
    if (/^\d{10}$/.test(bare) && defaultCountryCode === '+91') {
      normalized = `+91${bare}`;
    } else if (/^\d{7,15}$/.test(bare)) {
      normalized = `${defaultCountryCode}${bare}`;
    }
  }

  if (!/^\+[1-9]\d{6,14}$/.test(normalized)) {
    return {
      valid: false,
      normalized,
      error: 'Invalid phone number format. Include a valid country code (e.g. +91 98765 43210 or +1 415 555 0100).',
    };
  }

  const isIndia = normalized.startsWith('+91');
  const nationalNumber = isIndia ? normalized.slice(3) : normalized;
  const notes = [];

  if (isIndia) {
    if (nationalNumber.length !== 10) {
      return {
        valid: false,
        normalized,
        error: 'Indian numbers (+91) must have 10 digits after +91.',
      };
    }
    if (!/^[6-9]/.test(nationalNumber)) {
      notes.push('Indian mobile numbers begin with 6, 7, 8, or 9. Numbers starting with 0–5 after +91 may be landline, virtual/VoIP, or misformatted.');
    }
  }

  notes.push('Caller ID and WhatsApp display names can be spoofed or registered with stolen SIMs. Never treat an unflagged number as verified proof of identity.');

  return {
    valid: true,
    normalized,
    isIndia,
    countryCode: isIndia ? '+91' : normalized.slice(0, normalized.length > 11 ? 3 : 2),
    nationalNumber,
    isShortHelpline: false,
    officialHelpline: null,
    notes,
  };
}

export function validateSafeUrl(raw) {
  const trimmed = sanitizeText(raw, 1024);
  if (!trimmed) {
    return { valid: false, normalized: '', error: 'Please enter a website URL or link to inspect.' };
  }
  if (/^(javascript|data|vbscript|file):/i.test(trimmed)) {
    return {
      valid: false,
      normalized: trimmed,
      dangerousScheme: true,
      error: 'Blocked unsafe URI scheme (javascript/data/vbscript/file). Do not open or execute this link.',
    };
  }
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withScheme);
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return {
        valid: false,
        normalized: trimmed,
        error: 'Please enter a valid domain or full URL (for example, https://example.com).',
      };
    }
    return {
      valid: true,
      normalized: parsed.toString(),
      hostname: parsed.hostname.toLowerCase(),
      protocol: parsed.protocol,
    };
  } catch {
    return {
      valid: false,
      normalized: trimmed,
      error: 'Could not parse URL format. Check for typos or extra spaces.',
    };
  }
}
