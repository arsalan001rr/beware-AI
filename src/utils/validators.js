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
  okaxis: 'Axis Bank (Google Pay)',
  okhdfcbank: 'HDFC Bank (Google Pay)',
  okicici: 'ICICI Bank (Google Pay)',
  oksbi: 'State Bank of India (Google Pay)',
  ybl: 'Yes Bank (PhonePe)',
  ibl: 'IndusInd Bank (PhonePe)',
  axl: 'Axis Bank (PhonePe)',
  paytm: 'Paytm Payments Bank / Partner',
  ptyes: 'Yes Bank (Paytm)',
  ptaxis: 'Axis Bank (Paytm)',
  pthdfc: 'HDFC Bank (Paytm)',
  ptsbi: 'SBI (Paytm)',
  apl: 'Axis Bank (Amazon Pay)',
  rapl: 'RBL Bank (Amazon Pay)',
  upi: 'NPCI BHIM UPI',
  sbi: 'State Bank of India',
  hdfcbank: 'HDFC Bank',
  icici: 'ICICI Bank',
  axisbank: 'Axis Bank',
  kotak: 'Kotak Mahindra Bank',
  barodampay: 'Bank of Baroda',
  cnrb: 'Canara Bank',
  pingpay: 'Axis Bank',
  freecharge: 'Axis Bank (Freecharge)',
  ikwik: 'MobiKwik',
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
  const pspProvider = KNOWN_UPI_HANDLES[handle] || null;
  const matchedKeywords = SUSPICIOUS_UPI_KEYWORDS.filter((kw) => localPart.includes(kw));

  const notes = [];
  if (!pspProvider) {
    notes.push(`Handle "@${handle}" is not in our common Indian PSP handle list—confirm the payee bank name inside your UPI app before paying.`);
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
