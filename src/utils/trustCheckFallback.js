export const OFFICIAL_ORG_DIRECTORY = [
  {
    id: 'sbi',
    names: ['sbi', 'state bank of india', 'yono'],
    officialName: 'State Bank of India (SBI)',
    officialDomains: ['sbi.co.in', 'onlinesbi.sbi'],
    officialPhones: ['18001234', '18002100', '1800112211', '18004253800'],
    sourceUrl: 'https://sbi.co.in/web/customer-care/contact-us',
  },
  {
    id: 'hdfc',
    names: ['hdfc', 'hdfc bank'],
    officialName: 'HDFC Bank',
    officialDomains: ['hdfcbank.com'],
    officialPhones: ['18001600', '18002600'],
    sourceUrl: 'https://www.hdfcbank.com/personal/need-help/contact-us',
  },
  {
    id: 'icici',
    names: ['icici', 'icici bank'],
    officialName: 'ICICI Bank',
    officialDomains: ['icicibank.com'],
    officialPhones: ['18001080'],
    sourceUrl: 'https://www.icicibank.com/customer-care',
  },
  {
    id: 'uidai',
    names: ['uidai', 'aadhaar', 'aadhar'],
    officialName: 'UIDAI (Aadhaar)',
    officialDomains: ['uidai.gov.in'],
    officialPhones: ['1947'],
    sourceUrl: 'https://uidai.gov.in/en/contact-support/have-any-question.html',
  },
  {
    id: 'cybercrime',
    names: ['cyber crime', 'i4c', 'national cyber crime'],
    officialName: 'National Cyber Crime Reporting Portal (India)',
    officialDomains: ['cybercrime.gov.in'],
    officialPhones: ['1930'],
    sourceUrl: 'https://cybercrime.gov.in/',
  },
];

export const TRUSTCHECK_PRESETS = [
  {
    id: 'genuine-sbi',
    label: '1. Genuine Official Helpline',
    fields: {
      callerName: 'Customer Care Desk',
      organisationName: 'State Bank of India (SBI)',
      phoneNumber: '18001234',
      department: 'Card Services',
      reason: 'Confirming a debit card replacement request I initiated in YONO',
      askedToDo: 'Asked me to check my YONO app status; no sensitive codes requested',
      websiteOrEmail: 'https://sbi.co.in',
      summary: 'I called or verified against the official toll-free number printed on the back of my SBI card.',
    },
  },
  {
    id: 'unverified-bank',
    label: '2. Real Bank, Unverified Number',
    fields: {
      callerName: 'Rajesh Sharma',
      organisationName: 'HDFC Bank',
      phoneNumber: '+91-9876543210',
      department: 'Credit Card Upgrade Team',
      reason: 'Offering a lifetime free credit card upgrade',
      askedToDo: 'Asked if I want to review the offer details',
      websiteOrEmail: '',
      summary: 'Polite caller from a personal 10-digit mobile number claiming to be from HDFC Bank.',
    },
  },
  {
    id: 'fake-police',
    label: '3. Fake Police / CBI Call',
    fields: {
      callerName: 'Inspector Vikram Singh',
      organisationName: 'CBI / Mumbai Crime Branch',
      phoneNumber: '+91-9811223344',
      department: 'Cyber Investigation Wing',
      reason: 'Claims my Aadhaar is linked to a money laundering parcel and an arrest warrant is issued',
      askedToDo: 'Stay on WhatsApp video call, do not tell anyone, and transfer Rs. 45,000 security deposit',
      websiteOrEmail: '',
      summary: 'Threatening arrest within 2 hours unless I comply on video call.',
    },
  },
  {
    id: 'otp-demand',
    label: '4. Caller Demanding OTP',
    fields: {
      callerName: 'KYC Support',
      organisationName: 'SBI YONO',
      phoneNumber: '+91-9123456789',
      department: 'KYC Verification',
      reason: 'Says my account will be blocked today unless PAN KYC is updated',
      askedToDo: 'Read out the 6-digit OTP sent to my phone and share debit card CVV',
      websiteOrEmail: 'http://sbi-kyc-verify-india.top',
      summary: 'Urgent call demanding OTP immediately.',
    },
  },
  {
    id: 'verification-fee',
    label: '5. Verification Payment Request',
    fields: {
      callerName: 'Priya HR',
      organisationName: 'Flipkart Partner Hiring',
      phoneNumber: '+91-9000112233',
      department: 'Recruitment',
      reason: 'Selected for work-from-home job',
      askedToDo: 'Pay Rs. 1,500 refundable verification fee via UPI to activate employee ID',
      websiteOrEmail: 'hr-flipkart-jobs@gmail.com',
      summary: 'Asking for refundable deposit before onboarding.',
    },
  },
  {
    id: 'insufficient-info',
    label: '6. Insufficient Information',
    fields: {
      callerName: 'Amit',
      organisationName: '',
      phoneNumber: '',
      department: '',
      reason: 'Missed call',
      askedToDo: '',
      websiteOrEmail: '',
      summary: '',
    },
  },
];

function normalizeDigits(str) {
  return (str || '').replace(/\D/g, '');
}

function extractDomain(input) {
  const val = (input || '').trim().toLowerCase();
  if (!val) return '';
  if (val.includes('@') && !val.startsWith('http')) {
    return val.split('@').pop() || '';
  }
  try {
    const url = new URL(val.startsWith('http') ? val : `https://${val}`);
    return url.hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

export function evaluateTrustCheckFallback(fields) {
  const combined = [
    fields.callerName,
    fields.organisationName,
    fields.department,
    fields.reason,
    fields.askedToDo,
    fields.websiteOrEmail,
    fields.summary,
  ]
    .filter(Boolean)
    .join(' ');

  const populatedCount = Object.values(fields).filter((v) => String(v || '').trim().length > 0).length;

  const suspiciousIndicators = [];
  let riskScore = 15;

  // 1. Check high-risk impersonation & credential/payment demands
  const hasNegatedOtp = /\b(no|not|never|didn'?t|did not)\s+(ask|asked|request|requested)\s+(for\s+)?(otp|pin|password)\b/i.test(combined);
  if (!hasNegatedOtp && /\b(otp|upi\s*pin|mpin|cvv|password|atm\s*pin|anydesk|teamviewer)\b/i.test(combined)) {
    riskScore += 55;
    suspiciousIndicators.push('Caller is asking for OTP, PIN, password, or remote screen access.');
  }

  if (/\b(cbi|police|crime\s*branch|trai|enforcement\s*directorate|arrest\s*warrant|digital\s*arrest|money\s*laundering)\b/i.test(combined)) {
    riskScore += 55;
    suspiciousIndicators.push('Claims to be Police/CBI/TRAI or threatens arrest on a call.');
  }

  if (/\b(verification\s*fee|security\s*deposit|refundable|processing\s*fee|pay\s*rs|transfer\s*rs|upi\s*to\s*verify)\b/i.test(combined)) {
    riskScore += 50;
    suspiciousIndicators.push('Requests a payment, deposit, or verification fee.');
  }

  if (/\b(do\s*not\s*tell|secret|confidential|within\s*\d+\s*hour|blocked\s*today|urgent)\b/i.test(combined)) {
    riskScore += 22;
    suspiciousIndicators.push('Uses artificial urgency or demands secrecy.');
  }

  const providedDomain = extractDomain(fields.websiteOrEmail);
  if (providedDomain && /\.(top|xyz|click|tk|ml|ga|cf)$/i.test(providedDomain)) {
    riskScore += 35;
    suspiciousIndicators.push(`Uses a suspicious website/email domain (${providedDomain}).`);
  }

  // Free webmail claiming to be a major org
  if (
    fields.organisationName &&
    providedDomain &&
    ['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com'].includes(providedDomain)
  ) {
    riskScore += 30;
    suspiciousIndicators.push(
      `Claims to represent "${fields.organisationName}" but uses a free personal email domain (${providedDomain}).`
    );
  }

  riskScore = Math.min(98, riskScore);

  // 2. If high-risk indicators found => RED
  if (suspiciousIndicators.length > 0 && riskScore >= 55) {
    return {
      engine: 'rule-based',
      status: 'RED',
      statusCode: 'HIGH_RISK',
      statusLabel: 'RED — HIGH RISK',
      statusHeadline:
        'Potential impersonation or scam detected. Do not share money, OTPs or sensitive information.',
      riskScore,
      organisationClaimed: fields.organisationName || 'Unspecified',
      assessmentSummary:
        'Strong scam or impersonation indicators were detected in the caller’s demands or contact details.',
      detailsIndependentlyVerified: ['Not independently verified.'],
      detailsNotVerified: [
        'Caller identity and authority could not be verified.',
        ...(fields.phoneNumber ? [`Phone number (${fields.phoneNumber}) is not confirmed as official.`] : []),
      ],
      evidenceSupportingAssessment: [
        ...suspiciousIndicators,
        'Caller claims alone are never proof of identity.',
      ],
      suspiciousIndicators,
      recommendedActions: [
        'End the call immediately.',
        'Do not share OTPs, passwords, or payment PINs, and do not send any money.',
        'Block the number and alert a trusted family member.',
        'Call 1930 or report at https://cybercrime.gov.in/ if you shared any sensitive info or money.',
      ],
      officialSources: [],
      verificationDate: new Date().toISOString(),
    };
  }

  // 3. Check insufficient information => GREY
  if (populatedCount < 2 || (!fields.organisationName && !fields.phoneNumber && !fields.websiteOrEmail)) {
    return {
      engine: 'rule-based',
      status: 'GREY',
      statusCode: 'INSUFFICIENT_INFORMATION',
      statusLabel: 'GREY — INSUFFICIENT INFORMATION',
      statusHeadline: 'Not enough information to assess this contact.',
      riskScore: 30,
      organisationClaimed: fields.organisationName || 'Not provided',
      assessmentSummary:
        'Please provide the claimed organisation name, phone number, website/email, and what the caller asked you to do.',
      detailsIndependentlyVerified: ['Not independently verified.'],
      detailsNotVerified: ['Insufficient details provided to verify any claim.'],
      evidenceSupportingAssessment: ['Only minimal contact details were entered.'],
      suspiciousIndicators: [],
      recommendedActions: [
        'Do not call back unknown missed calls without checking who it is.',
        'If they call again, ask for their organisation and verify via official channels.',
      ],
      officialSources: [],
      verificationDate: new Date().toISOString(),
    };
  }

  // 4. Match against curated Official Indian Organisation Directory
  const orgLower = (fields.organisationName || '').toLowerCase();
  const matchedOrg = OFFICIAL_ORG_DIRECTORY.find((org) =>
    org.names.some((n) => orgLower.includes(n))
  );

  const cleanPhone = normalizeDigits(fields.phoneNumber);
  const phoneMatchesOfficial =
    matchedOrg &&
    cleanPhone &&
    matchedOrg.officialPhones.some((p) => cleanPhone === p || cleanPhone.endsWith(p));

  const domainMatchesOfficial =
    matchedOrg &&
    providedDomain &&
    matchedOrg.officialDomains.some(
      (d) => providedDomain === d || providedDomain.endsWith(`.${d}`)
    );

  if (matchedOrg && (phoneMatchesOfficial || domainMatchesOfficial) && !fields.phoneNumber.startsWith('+91-9')) {
    const verifiedItems = [];
    if (phoneMatchesOfficial) {
      verifiedItems.push(
        `Phone number (${fields.phoneNumber}) matches ${matchedOrg.officialName}'s published official helpline.`
      );
    }
    if (domainMatchesOfficial) {
      verifiedItems.push(
        `Website/email domain (${providedDomain}) matches ${matchedOrg.officialName}'s official domain.`
      );
    }

    const notVerified = [];
    if (!phoneMatchesOfficial && fields.phoneNumber) {
      notVerified.push(`Phone number (${fields.phoneNumber}) was not matched.`);
    }
    if (fields.callerName) {
      notVerified.push(`Individual caller name ("${fields.callerName}") cannot be verified by public directory.`);
    }

    return {
      engine: 'rule-based',
      status: 'GREEN',
      statusCode: 'VERIFIED_INDICATORS',
      statusLabel: 'GREEN — VERIFIED INDICATORS',
      statusHeadline: "Available evidence supports this contact's claimed identity.",
      riskScore: 12,
      organisationClaimed: matchedOrg.officialName,
      assessmentSummary:
        'The phone number or domain matches our official Indian organisation directory, and no suspicious demands were detected. Note: Caller IDs can still be spoofed—always stay cautious with OTPs and PINs.',
      detailsIndependentlyVerified: verifiedItems,
      detailsNotVerified:
        notVerified.length > 0 ? notVerified : ['Caller voice/person cannot be verified remotely.'],
      evidenceSupportingAssessment: [
        ...verifiedItems,
        'No OTP, password, or fee demands were reported.',
      ],
      suspiciousIndicators: [],
      recommendedActions: [
        'Never share OTPs, passwords, or UPI PINs even on official calls.',
        'If unsure, hang up and dial the official number yourself.',
      ],
      officialSources: [
        {
          title: `${matchedOrg.officialName} Official Contact Directory`,
          url: matchedOrg.sourceUrl,
          verifiedDetail: verifiedItems.join(' '),
        },
      ],
      verificationDate: new Date().toISOString(),
    };
  }

  // 5. Default when org is real or unknown, but phone/domain is NOT independently verified => AMBER
  return {
    engine: 'rule-based',
    status: 'AMBER',
    statusCode: 'NOT_FULLY_VERIFIED',
    statusLabel: 'AMBER — NOT FULLY VERIFIED',
    statusHeadline:
      "We couldn't fully verify this contact. Proceed only after independently contacting the organisation through its official channels.",
    riskScore: 45,
    organisationClaimed: fields.organisationName || 'Unspecified',
    assessmentSummary:
      'No obvious scam keywords were found, but the caller’s phone number or identity could not be independently confirmed as an official channel.',
    detailsIndependentlyVerified: ['Not independently verified.'],
    detailsNotVerified: [
      fields.phoneNumber
        ? `Phone number (${fields.phoneNumber}) is not confirmed as an official published number for ${fields.organisationName || 'this organisation'}.`
        : 'No official phone number verified.',
      'Caller name and department are unverified claims.',
    ],
    evidenceSupportingAssessment: [
      'A polite conversation or real organisation name does NOT prove the caller works there.',
      matchedOrg
        ? `Official ${matchedOrg.officialName} website is ${matchedOrg.officialDomains[0]}.`
        : 'No independent official directory match was found offline.',
    ],
    suspiciousIndicators: [],
    recommendedActions: [
      'End the call politely.',
      'Do not share OTPs, passwords, or payment PINs.',
      "Find the organisation's contact information independently.",
      'Call the official number published on its website, card, or official documents.',
      'Ask the organisation to confirm whether the contact is genuine.',
    ],
    officialSources: matchedOrg
      ? [
          {
            title: `${matchedOrg.officialName} Official Website`,
            url: matchedOrg.sourceUrl,
            verifiedDetail: `Official helpline(s): ${matchedOrg.officialPhones.join(', ')}`,
          },
        ]
      : [],
    verificationDate: new Date().toISOString(),
  };
}
