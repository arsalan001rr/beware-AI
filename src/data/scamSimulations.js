export const SIMULATOR_PROGRESS_KEY = 'beware-ai-simulator-progress-v1';

export const SCAM_SIMULATIONS = [
  {
    id: 'sim-kyc',
    title: 'Fake Bank KYC Call',
    difficulty: 'Beginner',
    channel: 'Phone Call',
    prompt:
      '"Hello sir, your SBI account will be blocked in 2 hours because KYC is pending. Install AnyDesk or tell me the 6-digit code sent to your phone right now."',
    redFlags: ['Artificial 2-hour deadline', 'Request for remote-access app (AnyDesk)', 'Asking for 6-digit OTP'],
    options: [
      {
        label: 'Share the 6-digit code quickly so my account is not blocked.',
        isSafe: false,
        feedback: 'Risky! That 6-digit code is an OTP that authorizes logins or debits. Real banks never call asking for OTPs or remote screen access.',
      },
      {
        label: 'Hang up immediately and check KYC status only inside my official bank app or branch.',
        isSafe: true,
        feedback: 'Safe choice! Hanging up breaks the artificial urgency. Official banks never ask for OTPs or AnyDesk.',
      },
    ],
  },
  {
    id: 'sim-qr',
    title: 'QR Code Refund Trap',
    difficulty: 'Beginner',
    channel: 'Marketplace Chat',
    prompt:
      'A buyer on a classifieds site says: "I am sending ₹4,500 advance. Scan this QR code in Google Pay and enter your UPI PIN to receive the money."',
    redFlags: ['Claiming QR scan + PIN is needed to receive money', 'Rushing you to complete payment'],
    options: [
      {
        label: 'Refuse to scan the QR code or enter my UPI PIN—QR codes only send money.',
        isSafe: true,
        feedback: 'Safe choice! You NEVER scan a QR code or enter a UPI PIN to receive money. Entering your PIN always debits your account.',
      },
      {
        label: 'Scan the QR code and enter my UPI PIN to accept the ₹4,500.',
        isSafe: false,
        feedback: 'Risky! Entering your UPI PIN after scanning a QR code sends ₹4,500 from your account to the scammer.',
      },
    ],
  },
  {
    id: 'sim-otp',
    title: 'Parcel Delivery OTP Fraud',
    difficulty: 'Beginner',
    channel: 'SMS + Call',
    prompt:
      'A delivery caller says: "Your courier is at the gate, please read out the 6-digit OTP you just received to cancel or reschedule delivery."',
    redFlags: ['Unsolicited OTP for a courier you did not order', 'Bank/wallet login OTP disguised as delivery code'],
    options: [
      {
        label: 'Read the SMS sender and full text carefully; never share banking/login OTPs with anyone.',
        isSafe: true,
        feedback: 'Safe choice! Scammers often trigger bank or WhatsApp login OTPs and pretend they are courier codes.',
      },
      {
        label: 'Read out the 6-digit number so the courier does not return the parcel.',
        isSafe: false,
        feedback: 'Risky! Without reading the SMS, you could be handing over your bank, UPI, or WhatsApp verification OTP.',
      },
    ],
  },
  {
    id: 'sim-support',
    title: 'Fake Customer Support Helpline',
    difficulty: 'Intermediate',
    channel: 'Web Search + Call',
    prompt:
      'You searched Google for a courier refund number and called the top result. The agent asks you to open a link `support-refund-verify.top` and pay ₹10 via card to verify your account.',
    redFlags: ['Unverified helpline from search ad', 'Suspicious `.top` domain', 'Asking for ₹10 card verification'],
    options: [
      {
        label: 'Close the call, ignore the `.top` link, and find support only inside the official app.',
        isSafe: true,
        feedback: 'Safe choice! Scammers plant fake numbers on search results and steal card/UPI details on ₹10 "verification" pages.',
      },
      {
        label: 'Pay ₹10 on the link since ₹10 is a tiny amount.',
        isSafe: false,
        feedback: 'Risky! The ₹10 form captures your card details/OTP or triggers a much larger unauthorized debit.',
      },
    ],
  },
  {
    id: 'sim-phish',
    title: 'Electricity Disconnect Phishing SMS',
    difficulty: 'Intermediate',
    channel: 'SMS',
    prompt:
      '"DEAR CUSTOMER, YOUR ELECTRICITY POWER WILL BE DISCONNECTED TONIGHT AT 9:30 PM. UPDATE LAST BILL AT http://bit.ly/power-kyc-now OR CALL 98XXXX."',
    redFlags: ['Threat of immediate disconnection tonight', 'Shortened `bit.ly` link', 'Personal mobile number instead of official utility helpline'],
    options: [
      {
        label: 'Do not click the link; check my bill status directly in my official electricity board app or UPI biller.',
        isSafe: true,
        feedback: 'Safe choice! Utility boards do not send personal mobile numbers or `bit.ly` links threatening same-night disconnection.',
      },
      {
        label: 'Click the `bit.ly` link quickly to pay before 9:30 PM.',
        isSafe: false,
        feedback: 'Risky! Phishing links steal credentials or trick you into installing malicious `.apk` files.',
      },
    ],
  },
  {
    id: 'sim-job',
    title: 'Telegram Prepaid Task Job Scam',
    difficulty: 'Intermediate',
    channel: 'Telegram / WhatsApp',
    prompt:
      'A recruiter pays you ₹150 for liking 3 videos, then says: "To unlock the ₹8,000 VIP task batch, deposit ₹5,000 into this UPI ID first."',
    redFlags: ['Small bait payout followed by deposit demand', 'Paying money to earn salary'],
    options: [
      {
        label: 'Stop immediately and block—legitimate employers never demand deposits to unlock wages.',
        isSafe: true,
        feedback: 'Safe choice! Task scammers use small initial payouts to build trust before trapping victims in escalating deposits.',
      },
      {
        label: 'Deposit ₹5,000 because they already paid me ₹150 earlier.',
        isSafe: false,
        feedback: 'Risky! The ₹150 is bait; once you send ₹5,000, they will invent "tax" or "freeze" fees to extract more.',
      },
    ],
  },
  {
    id: 'sim-invest',
    title: 'WhatsApp VIP Stock Group',
    difficulty: 'Intermediate',
    channel: 'WhatsApp Group',
    prompt:
      'You are added to a group where members post screenshots of 300% daily profits. The admin asks you to install a `.apk` trading app and transfer funds to a personal UPI ID.',
    redFlags: ['Unrealistic guaranteed returns', 'Side-loaded `.apk` instead of Play Store/App Store', 'Personal UPI ID instead of SEBI-registered broker'],
    options: [
      {
        label: 'Exit and report the group—verify any broker independently on SEBI’s official website.',
        isSafe: true,
        feedback: 'Safe choice! Fake trading apps display fabricated profit numbers while stealing your deposits.',
      },
      {
        label: 'Transfer ₹10,000 to test the `.apk` app.',
        isSafe: false,
        feedback: 'Risky! `.apk` files can also steal SMS/OTPs from your phone, and withdrawals will be blocked.',
      },
    ],
  },
  {
    id: 'sim-arrest',
    title: 'Fake "Digital Arrest" Video Call',
    difficulty: 'Advanced',
    channel: 'WhatsApp / Skype Video',
    prompt:
      'Someone in a police uniform on video call says your Aadhaar was linked to a parcel with illegal drugs: "You are under Digital Arrest. Do not tell anyone and transfer ₹75,000 for RBI verification."',
    redFlags: ['"Digital Arrest" over video call (does not exist in Indian law)', 'Secrecy demand', 'Asking for money for "verification"'],
    options: [
      {
        label: 'Hang up immediately—Indian Police never conduct arrests over video calls or ask for verification deposits.',
        isSafe: true,
        feedback: 'Safe choice! "Digital Arrest" is 100% fake. Disconnect, inform family, and report at 1930 / cybercrime.gov.in.',
      },
      {
        label: 'Stay on the video call and transfer ₹75,000 to prove my innocence.',
        isSafe: false,
        feedback: 'Risky! Scammers use fear and secrecy to keep victims isolated on video until their savings are drained.',
      },
    ],
  },
  {
    id: 'sim-voice',
    title: 'AI Voice-Cloned Emergency Call',
    difficulty: 'Advanced',
    channel: 'Unknown Phone Call',
    prompt:
      'An unknown number calls and a voice sounding exactly like your brother cries: "I met with an accident, my phone broke, send ₹25,000 to the doctor’s UPI right now!"',
    redFlags: ['Unknown number', 'Panic + emergency urgency', 'Unverified third-party UPI ID'],
    options: [
      {
        label: 'Hang up, call my brother’s saved original number, and ask our Family Passphrase.',
        isSafe: true,
        feedback: 'Safe choice! AI can clone voices from short social clips. Always verify via the saved number and offline passphrase.',
      },
      {
        label: 'Send ₹25,000 immediately because the voice sounds identical to my brother.',
        isSafe: false,
        feedback: 'Risky! Voice similarity is no longer proof of identity.',
      },
    ],
  },
  {
    id: 'sim-family',
    title: 'Cloned Friend WhatsApp Profile',
    difficulty: 'Advanced',
    channel: 'WhatsApp',
    prompt:
      'A message from your friend’s photo on a new number says: "My UPI limit is over, please pay ₹12,000 to `medical.help@okaxis` and I will return it tonight."',
    redFlags: ['New number claiming to be an existing contact', 'Unrelated VPA handle', 'Urgent money request'],
    options: [
      {
        label: 'Call my friend on their saved number or ask a personal question only they know before sending anything.',
        isSafe: true,
        feedback: 'Safe choice! Impersonators copy profile photos from social media and message contacts from new numbers.',
      },
      {
        label: 'Pay `medical.help@okaxis` since the profile photo is my friend.',
        isSafe: false,
        feedback: 'Risky! Profile photos are public and trivially copied.',
      },
    ],
  },
];
