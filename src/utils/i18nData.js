import { createContext, useContext } from 'react';

export const LANG_STORAGE_KEY = 'beware-ai-lang-v1';

export const SUPPORTED_LANGUAGES = [
  { code: 'en', short: 'EN', label: 'English' },
  { code: 'hi', short: 'हिं', label: 'हिन्दी' },
  { code: 'kn', short: 'ಕ', label: 'ಕನ್ನಡ' },
];

export const DICTIONARY = {
  en: {
    navPhilosophy: 'Our philosophy',
    navTools: 'Security tools',
    navAwareness: 'Awareness',
    navEmergency: 'Emergency 1930',
    navAbout: 'About',
    navCheckNow: 'Check Now',
    heroEyebrow: 'STOP. CHECK. STAY SAFE. • YOUR AI SAFETY COMPANION',
    heroTitleTop: 'Think Before You Trust.',
    heroTitleAccent: 'Verify Before You Pay.',
    heroSubtitle:
      'Calm, transparent digital fraud verification built for India. Inspect UPI IDs, bank IFSC branches, phone numbers, phishing links, panic messages, and family impersonation attempts before sending a rupee.',
    ctaEmergency: 'Emergency 1930',
    tileUpiTitle: 'UPI & Bank Check',
    tileUpiSub: 'VPA handle & IFSC lookup',
    tileFamilyTitle: 'Family Shield',
    tileFamilySub: 'Impersonation & voice defense',
    tileMsgTitle: 'Message & URL AI',
    tileMsgSub: 'SMS, phone & phishing check',
  },
  hi: {
    navPhilosophy: 'हमारा उद्देश्य',
    navTools: 'सुरक्षा टूल्स',
    navAwareness: 'जागरूकता',
    navEmergency: 'हेल्पलाइन 1930',
    navAbout: 'परिचय',
    navCheckNow: 'अभी जांचें',
    heroEyebrow: 'रुकें. जांचें. सुरक्षित रहें. • आपका AI डिजिटल सुरक्षा साथी',
    heroTitleTop: 'भरोसा करने से पहले सोचें.',
    heroTitleAccent: 'भुगतान से पहले जांचें.',
    heroSubtitle:
      'भारत के लिए शांत और पारदर्शी डिजिटल धोखाधड़ी जांच। पैसे भेजने से पहले UPI ID, बैंक IFSC, फोन नंबर, संदिग्ध लिंक, संदेश और परिवार के नाम पर ठगी की जांच करें।',
    ctaEmergency: 'आपातकालीन 1930',
    tileUpiTitle: 'UPI और बैंक जांच',
    tileUpiSub: 'VPA हैंडल और IFSC जानकारी',
    tileFamilyTitle: 'परिवार सुरक्षा शील्ड',
    tileFamilySub: 'वॉइस क्लोन और कॉल जांच',
    tileMsgTitle: 'संदेश और लिंक AI',
    tileMsgSub: 'SMS, कॉल और फ़िशिंग जांच',
  },
  kn: {
    navPhilosophy: 'ನಮ್ಮ ತತ್ವ',
    navTools: 'ಭದ್ರತಾ ಸಾಧನಗಳು',
    navAwareness: 'ಜಾಗೃತಿ',
    navEmergency: 'ತುರ್ತು 1930',
    navAbout: 'ಬಗ್ಗೆ',
    navCheckNow: 'ಈಗ ಪರಿಶೀಲಿಸಿ',
    heroEyebrow: 'ನಿಲ್ಲಿಸಿ. ಪರಿಶೀಲಿಸಿ. ಸುರಕ್ಷಿತವಾಗಿರಿ. • ನಿಮ್ಮ AI ಡಿಜಿಟಲ್ ಸುರಕ್ಷತಾ ಸಂಗಾತಿ',
    heroTitleTop: 'ನಂಬುವ ಮೊದಲು ಯೋಚಿಸಿ.',
    heroTitleAccent: 'ಪಾವತಿಸುವ ಮೊದಲು ಪರಿಶೀಲಿಸಿ.',
    heroSubtitle:
      'ಭಾರತಕ್ಕಾಗಿ ಶಾಂತ ಮತ್ತು ಪಾರದರ್ಶಕ ಡಿಜಿಟಲ್ ವಂಚನೆ ತಪಾಸಣೆ. ಹಣ ಕಳುಹಿಸುವ ಮೊದಲು UPI ID, ಬ್ಯಾಂಕ್ IFSC, ಫೋನ್ ಸಂಖ್ಯೆ, ಲಿಂಕ್‌ಗಳು ಮತ್ತು ಕುಟುಂಬದ ವಂಚನೆ ಕರೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.',
    ctaEmergency: 'ತುರ್ತು ಸಹಾಯ 1930',
    tileUpiTitle: 'UPI ಮತ್ತು ಬ್ಯಾಂಕ್ ತಪಾಸಣೆ',
    tileUpiSub: 'VPA ಹ್ಯಾಂಡಲ್ ಮತ್ತು IFSC ವಿವರ',
    tileFamilyTitle: 'ಕುಟುಂಬ ಸುರಕ್ಷತಾ ಕವಚ',
    tileFamilySub: 'ಧ್ವನಿ ನಕಲು ಮತ್ತು ಕರೆ ರಕ್ಷಣೆ',
    tileMsgTitle: 'ಸಂದೇಶ ಮತ್ತು ಲಿಂಕ್ AI',
    tileMsgSub: 'SMS, ಫೋನ್ ಮತ್ತು ಫಿಶಿಂಗ್ ತಪಾಸಣೆ',
  },
};

export const LanguageContext = createContext({
  lang: 'en',
  setLang: () => {},
  t: (key) => DICTIONARY.en[key] || key,
});

export function useI18n() {
  return useContext(LanguageContext);
}
