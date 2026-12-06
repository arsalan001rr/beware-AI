import {
  sendJson,
  setCorsHeaders,
  readRequestBody,
  enforceRateLimit,
} from './_helpers.js';
import {
  validateUpiId,
  validateIfsc,
  validateBankAccount,
} from '../src/utils/validators.js';
import {
  getStore,
  hashIdentifier,
  incrementMetric,
  findReportedMatches,
} from './_platformStore.js';

export default async function handler(req, res) {
  setCorsHeaders(res, req);

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method === 'GET') {
    const store = getStore();
    return sendJson(res, 200, {
      service: 'BEWARE AI UPI & Bank Safety Checker',
      lastUpdated: store.lastUpdated,
      sources: [
        {
          name: 'BEWARE AI Reported Suspect Registry',
          type: 'Community / Admin Moderated Reports',
          note: 'Distinguishes user-reported identifiers from officially confirmed fraud.',
        },
        {
          name: 'Razorpay Public IFSC Directory (ifsc.razorpay.com)',
          type: 'Authorized Public Bank Branch Metadata',
          note: 'Provides branch and bank routing metadata only; never exposes private account-holder data.',
        },
      ],
      limitations:
        'BEWARE AI does not have direct access to NPCI, RBI, I4C, or private bank databases. Never assume an unflagged UPI ID or account is safe.',
    });
  }

  if (req.method !== 'POST') {
    return sendJson(res, 405, {
      error: 'Method not allowed. Use GET or POST.',
      code: 'METHOD_NOT_ALLOWED',
    });
  }

  if (!(await enforceRateLimit(req, res, 'verify-payment', 40, 60_000))) {
    return;
  }

  let body;
  try {
    body = await readRequestBody(req);
  } catch (err) {
    return sendJson(res, err.statusCode || 400, {
      error: err.message,
      code: err.code || 'BAD_REQUEST',
    });
  }

  const checkType = body.checkType === 'bank' ? 'bank' : 'upi';
  const store = getStore();
  const checkedAt = new Date().toISOString();

  if (checkType === 'upi') {
    const validation = validateUpiId(body.upiId);
    if (!validation.valid) {
      return sendJson(res, 400, {
        error: validation.error,
        code: 'INVALID_UPI_ID',
        validation,
      });
    }

    incrementMetric('upiChecks');
    const matches = await findReportedMatches({
      type: 'upi',
      normalizedValue: validation.normalized,
    });

    const hasConfirmed = matches.some((m) => m.status === 'CONFIRMED_SCAM');
    const hasReported = matches.length > 0;

    const verificationOutcome = hasConfirmed
      ? 'REPORTED_MATCH'
      : hasReported
        ? 'REPORTED_MATCH'
        : validation.suspiciousKeywords.length > 0
          ? 'SUSPICIOUS_PATTERN_UNVERIFIED'
          : 'NO_LOCAL_MATCH_UNABLE_TO_VERIFY';

    return sendJson(res, 200, {
      checkType: 'upi',
      checkedAt,
      lastUpdated: store.lastUpdated,
      identifier: validation.normalized,
      formatValid: true,
      pspProvider: validation.pspProvider,
      bankName: validation.bankName,
      upiApp: validation.upiApp,
      handleType: validation.handleType,
      handleRecognized: validation.handleRecognized,
      handle: `@${validation.handle}`,
      linkedAccountDetails: {
        sponsorPspBank: validation.bankName,
        upiApp: validation.upiApp,
        accountHolderName: 'Unavailable (Protected by NPCI Privacy)',
        linkedBankAccountNumber: 'Unavailable (Private Bank Data Never Exposed)',
        ifscAndBranch: 'Unavailable via public VPA lookup',
        note: 'A UPI handle identifies the Sponsor PSP Bank routing the VPA—not necessarily the holder’s underlying savings/current bank account. Under NPCI/RBI rules, no public website can retrieve a user’s private bank account number, IFSC, or account-holder name from a UPI ID alone.',
        howToVerifyInApp:
          'Open your official UPI app (BHIM, Google Pay, PhonePe, or Paytm), paste the UPI ID to view the NPCI-verified Legal Banking Name on screen—and do NOT enter your UPI PIN or press Pay.',
      },
      suspiciousKeywords: validation.suspiciousKeywords,
      validationNotes: validation.notes,
      verificationOutcome,
      matchCount: matches.length,
      reportedMatches: matches.map((m) => ({
        id: m.id,
        status: m.status,
        category: m.category,
        summary: m.summary,
        reportedAt: m.createdAt,
      })),
      sourceAttribution: [
        {
          source: 'BEWARE AI Local Format & PSP Bank Directory',
          status: validation.handleRecognized
            ? `Resolved Sponsor Bank: ${validation.bankName}`
            : 'Syntax valid (unlisted PSP handle)',
          detail: `Validated VPA syntax and mapped @${validation.handle} (${validation.upiApp}).`,
        },
        {
          source: 'BEWARE AI Moderated Suspect Reports',
          status: hasReported ? `${matches.length} report match(es)` : 'No matching reports',
          detail: hasReported
            ? 'Reported identifiers are distinct from official law-enforcement convictions unless marked confirmed.'
            : 'No local user/admin reports found for this VPA.',
        },
        {
          source: 'NPCI / Bank Account-Holder Lookup',
          status: 'Unavailable (Restricted / No Public API)',
          detail: 'Underlying bank account numbers, IFSCs, and holder names are restricted to authorized NPCI member banks/apps.',
        },
      ],
      safetyWarning:
        'A "No Match" result does NOT mean this UPI ID is safe. Always verify the registered legal name displayed in your UPI app before authorizing payment, and never enter your UPI PIN to receive money.',
    });
  }

  // Bank Account + IFSC Checker
  const accountValidation = validateBankAccount(body.accountNumber);
  if (!accountValidation.valid) {
    return sendJson(res, 400, {
      error: accountValidation.error,
      code: 'INVALID_ACCOUNT_NUMBER',
    });
  }

  const hasIfscInput = Boolean(String(body.ifsc || '').trim());
  let ifscValidation = null;
  if (hasIfscInput) {
    ifscValidation = validateIfsc(body.ifsc);
    if (!ifscValidation.valid) {
      return sendJson(res, 400, {
        error: ifscValidation.error,
        code: 'INVALID_IFSC',
      });
    }
  }

  incrementMetric('bankChecks');

  // Hash account number immediately so plaintext account digits are never persisted or echoed back
  const accountHash = hashIdentifier(`bank:${accountValidation.digits}`);
  const matches = await findReportedMatches({
    type: 'bank',
    hashedValue: accountHash,
  });

  let ifscDetails = null;
  let ifscSourceStatus = 'Not queried (IFSC omitted)';
  if (ifscValidation?.valid) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      const ifscRes = await fetch(
        `https://ifsc.razorpay.com/${encodeURIComponent(ifscValidation.normalized)}`,
        { signal: controller.signal }
      );
      clearTimeout(timer);
      if (ifscRes.ok) {
        const data = await ifscRes.json();
        ifscDetails = {
          ifsc: data.IFSC || ifscValidation.normalized,
          bank: data.BANK || ifscValidation.knownBankPrefix || 'Unknown Bank',
          branch: data.BRANCH || 'Unavailable',
          city: data.CITY || '',
          state: data.STATE || '',
          address: data.ADDRESS || '',
          neft: Boolean(data.NEFT),
          imps: Boolean(data.IMPS),
          rtgs: Boolean(data.RTGS),
          upi: Boolean(data.UPI),
        };
        ifscSourceStatus = 'Verified branch metadata via public Razorpay IFSC API';
      } else if (ifscRes.status === 404) {
        ifscSourceStatus = 'IFSC code format is valid, but code was not found in public IFSC directory';
      } else {
        ifscSourceStatus = 'Public IFSC directory temporarily unavailable';
      }
    } catch {
      ifscSourceStatus = 'Public IFSC lookup unreachable; validated format locally';
    }
  }

  const hasReported = matches.length > 0;
  return sendJson(res, 200, {
    checkType: 'bank',
    checkedAt,
    lastUpdated: store.lastUpdated,
    maskedAccount: accountValidation.masked,
    accountLength: accountValidation.length,
    accountFormatValid: true,
    ifsc: ifscValidation?.normalized || null,
    ifscValid: ifscValidation ? ifscValidation.valid : null,
    ifscDetails,
    knownBankPrefix: ifscValidation?.knownBankPrefix || null,
    verificationOutcome: hasReported
      ? 'REPORTED_MATCH'
      : 'NO_LOCAL_MATCH_UNABLE_TO_VERIFY',
    matchCount: matches.length,
    reportedMatches: matches.map((m) => ({
      id: m.id,
      status: m.status,
      category: m.category,
      summary: m.summary,
      reportedAt: m.createdAt,
    })),
    sourceAttribution: [
      {
        source: 'BEWARE AI Privacy-Preserving Format Validator',
        status: 'Completed',
        detail: `Account number masked (${accountValidation.masked}) and checked using SHA-256 digest only.`,
      },
      {
        source: 'Razorpay Public IFSC Directory (ifsc.razorpay.com)',
        status: ifscSourceStatus,
        detail: ifscDetails
          ? `${ifscDetails.bank} — ${ifscDetails.branch} (${ifscDetails.city || 'India'})`
          : 'No private account-holder details are ever retrieved.',
      },
      {
        source: 'RBI / Bank Private Account & I4C Fraud Database',
        status: 'Unavailable (Restricted / No Public Access)',
        detail:
          'BEWARE AI cannot access RBI, NPCI, or bank core databases and never exposes private account-holder names.',
      },
    ],
    limitations:
      'IFSC verification confirms only bank branch routing metadata, NOT account ownership or legitimacy. A lack of reported matches does not guarantee an account is safe.',
  });
}
