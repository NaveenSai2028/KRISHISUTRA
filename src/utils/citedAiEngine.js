import { CROPS, MANDIS, VEHICLES, recommendVehicleForQty } from "../data/mockData.js";
import { translateCropName, translateDynamicText } from "../context/dataTranslator.js";

const CROP_KEYWORDS = {
  rice: [
    "rice", "paddy", "sona", "biryani", "biyyam",
    "బియ్యం", "వరి", "రైస్", "రైసు", "సోనా మసూరి",
    "அரிசி", "நெல்", "ரைஸ்",
    "ಅಕ್ಕಿ", "ಭತ್ತ", "ರೈಸ್",
    "चावल", "धान", "राइस",
  ],
  wheat: [
    "wheat", "sharbati", "lokwan", "atta", "flour", "godhuma",
    "గోధుమ", "గోధుమలు", "వీట్", "గోదుమ",
    "கோதுமை", "வீட்",
    "ಗೋಧಿ", "ವೀಟ್",
    "गेहूं", "गेहूँ", "व्हीट", "आटा",
  ],
  corn: [
    "corn", "maize", "sweet corn", "mokkajonna",
    "మొక్కజొన్న", "కార్న్", "స్వీట్ కార్న్", "జొన్న",
    "மக்காச்சோளம்", "கார்ன்",
    "ಮೆಕ್ಕೆಜೋಳ", "ಕಾರ್ನ್",
    "मक्का", "कॉर्न", "भुट्टा",
  ],
  flowers: [
    "flower", "flowers", "marigold", "jasmine", "rose", "garland", "poolu",
    "పూలు", "పూల", "ఫ్లవర్", "ఫ్లవర్స్", "పువ్వులు", "మల్లె", "బంతి",
    "பூ", "பூக்கள்", "ஃபிளவர்",
    "ಹೂ", "ಹೂವು", "ಫ್ಲವರ್", "ಫ್ಲವರ್ಸ್",
    "फूल", "फ्लावर", "फ्लावर्स", "गेंदा",
  ],
  coconut: [
    "coconut", "coconuts", "copra", "kobbari",
    "కొబ్బరి", "కోకోనట్", "కొబ్బరికాయ", "కొబ్బరికాయలు",
    "தேங்காய்", "கோகோநட்",
    "ತೆಂಗಿನಕಾಯಿ", "ಕೊಬ್ಬರಿ", "ಕೋಕನಟ್",
    "नारियल", "कोकोनट",
  ],
  vegetables: [
    "vegetable", "vegetables", "greens", "veggie", "veggies", "kooragayalu",
    "కూరగాయలు", "కూరగాయ", "వెజిటబుల్", "వెజిటబుల్స్",
    "காய்கறிகள்", "காய்கறி", "வெஜிடபிள்",
    "ತರಕಾರಿ", "ತರಕಾರಿಗಳು", "ವೆಜಿಟೇಬಲ್",
    "सब्जी", "सब्ज़ी", "सब्ज़ियाँ", "सब्जियां", "वेजिटेबल",
  ],
  tomato: [
    "tomato", "tomatoes", "tamata",
    "టమోటా", "టమాటా", "టమాటో", "టమోటో", "టమాటాలు", "టమోటాలు",
    "தக்காளி", "டொமேட்டோ", "டொமட்டோ",
    "ಟೊಮೆಟೊ", "ಟೊಮಾಟೊ", "ಟಮೋಟೊ",
    "टमाटर", "टोमैटो", "टमाटो",
  ],
  carrot: [
    "carrot", "carrots",
    "క్యారెట్", "క్యారెట్లు", "క్యారట్",
    "கேரட்",
    "ಕ್ಯಾರೆಟ್",
    "गाजर", "कैरट",
  ],
  onion: [
    "onion", "onions", "ullipaya",
    "ఉల్లి", "ఉల్లిపాయ", "ఉల్లిపాయలు", "ఆనియన్", "ఆనియన్స్", "ఎర్రగడ్డ",
    "வெங்காயம்", "ஆனியன்",
    "ಈರುಳ್ಳಿ", "ಆನಿಯನ್",
    "प्याज", "प्याज़", "अनियन",
  ],
  potato: [
    "potato", "potatoes", "bangaladumpa", "aloo",
    "బంగాళదుంప", "బంగాళాదుంప", "ఆలూ", "పొటాటో", "పొటేటో", "పొటాటోస్", "ఉర్లగడ్డ",
    "உருளைக்கிழங்கு", "பொடேடோ", "பொட்டேட்டோ",
    "ಆಲೂಗಡ್ಡೆ", "ಪೊಟ್ಯಾಟೊ", "ಪೊಟಾಟೊ",
    "आलू", "पोटैटो", "पोटेटो",
  ],
  chilli: [
    "chilli", "chillies", "chili", "pepper", "mirchi", "mirapa",
    "మిరప", "మిరపకాయ", "మిరపకాయలు", "మిర్చి", "చిల్లీ", "చిల్లి",
    "மிளகாய்", "சில்லி",
    "ಮೆಣಸಿನಕಾಯಿ", "ಚಿಲ್ಲಿ",
    "मिर्च", "मिर्ची", "चिली",
  ],
};

const VEHICLE_KEYWORDS = [
  "vehicle", "truck", "rent", "transport", "tractor", "bolero", "eicher", "tata", "ace", "load", "fare", "pool", "auto",
  "వాహనం", "వాహనాలు", "ట్రాక్టర్", "బొలెరో", "ఐషర్", "టాటా ఏస్", "వెహికల్", "రెంట్", "అద్దె", "రవాణా",
  "வண்டி", "வாகனம்", "டிராக்டர்", "பொலெரோ", "வாடகை",
  "ವಾಹನ", "ಟ್ರ್ಯಾಕ್ಟರ್", "ಬೊಲೆರೊ", "ಐಷರ್", "ಬಾಡಿಗೆ", "ಸಾರಿಗೆ",
  "वाहन", "गाड़ी", "ट्रैक्टर", "बोलेरो", "आयशर", "टाटा एस", "किराया", "भाड़ा",
];

const BUYER_KEYWORDS = [
  "buyer", "buyers", "quote", "quotation", "blinkit", "jiomart", "hotel", "hotels", "function", "functions", "wedding", "shop", "mart", "cater", "sell direct",
  "కొనుగోలు", "బయ్యర్", "కొటేషన్", "బ్లింకిట్", "జియోమార్ట్", "హోటల్", "ఫంక్షన్",
  "வாங்கு", "வாங்குபவர்", "ஹோட்டல்", "விழா", "கடை",
  "ಖರೀದಿದಾರ", "ಕೊಟೇಶನ್", "ಬ್ಲಿಂಕಿಟ್", "ಜಿಯೋಮಾರ್ಟ್", "ಹೋಟೆಲ್", "ಮದುವೆ", "ಅಂಗಡಿ",
  "खरीदार", "कोटेशन", "ब्लिंकिट", "जियोमार्ट", "होटल", "शादी", "दुकान",
];

const CANCEL_KEYWORDS = [
  "cancel", "refund", "withdraw", "stop order", "remove order", "delete order",
  "రద్దు", "క్యాన్సిల్", "ரத்து", "ರದ್ದು", "रद्द", "कैंसल",
];

const GREETING_KEYWORDS = [
  "hi", "hello", "hey", "namaste", "vanakkam", "namaskaram", "help", "who are you", "what can you do",
  "నమస్కారం", "హాయ్", "హలో", "வணக்கம்", "ನಮಸ್ಕಾರ", "नमस्ते",
];

const ADMIN_KEYWORDS = [
  "admin", "register", "registration", "record", "count", "how many", "farmer", "deal", "booking", "status", "total",
  "అడ్మిన్", "నమోదు", "రిజిస్ట్రేషన్", "ఎంతమంది",
  "பதிவு", "நிர்வாகம்", "எத்தனை",
  "ನೋಂದಣಿ", "ಅಡ್ಮಿನ್", "ಎಷ್ಟು",
  "एडमिन", "पंजीकरण", "कितने", "रिकॉर्ड",
];

/**
 * Safe keyword matcher:
 * - Uses strict word boundaries (\b) for ASCII/English words so:
 *   "rice" NEVER matches "price", "hi" NEVER matches "chilli"/"which".
 * - For Indic scripts, checks whole-token match for short words that appear
 *   inside "price" ("ప్రైస్" contains "రైస్", "प्राइस" contains "राइस",
 *   "ಪ್ರೈಸ್" contains "ರೈಸ್", "ப்ரைஸ்" contains "ரைஸ்")!
 */
const INDIC_EXACT_TOKENS = new Set(["రైస్", "రైసు", "ரைஸ்", "ರೈಸ್", "राइस"]);

function matchesKeyword(textLower, word) {
  const w = word.toLowerCase();
  if (/^[\x00-\x7F]+$/.test(w)) {
    const escaped = w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`\\b${escaped}\\b`, "i").test(textLower);
  }
  if (INDIC_EXACT_TOKENS.has(w)) {
    const tokens = textLower.split(/[\s,.;:!?'"()/-]+/).filter(Boolean);
    return tokens.includes(w);
  }
  return textLower.includes(w);
}

function matchesAny(textLower, words) {
  return words.some((w) => matchesKeyword(textLower, w));
}

function detectCrop(textLower) {
  for (const [cropId, words] of Object.entries(CROP_KEYWORDS)) {
    if (matchesAny(textLower, words)) {
      return CROPS.find((c) => c.id === cropId) || null;
    }
  }
  return null;
}

function detectQty(text) {
  const match = text.match(/\b(\d{1,3})\b/);
  if (match) {
    const n = Number(match[1]);
    if (n >= 1 && n <= 500) return n;
  }
  return null;
}

function detectBuyerCategory(textLower) {
  if (matchesAny(textLower, ["blinkit", "jiomart", "quick commerce", "darkstore"])) {
    return "quick_commerce";
  }
  if (matchesAny(textLower, ["hotel", "hotels", "restaurant", "bakery"])) {
    return "hotel";
  }
  if (matchesAny(textLower, ["function", "functions", "wedding", "event", "cater", "caterer", "catering"])) {
    return "function";
  }
  if (matchesAny(textLower, ["shop", "veg shop", "vegetable shop", "vegetable mart"])) {
    return "veg_shop";
  }
  return null;
}

function localizeText(lang, map) {
  return map[lang] || map.en;
}

export function getQuickPrompts(lang = "en") {
  const prompts = {
    en: [
      { label: "Best Rice & Wheat rates?", query: "What is the best price and buyer quote for Rice?", icon: "🍚" },
      { label: "Best Tomato buyer quote?", query: "Which buyer gives the best quotation for Tomato?", icon: "⚡" },
      { label: "Vehicle for 25 quintals?", query: "Which vehicle should I rent for 25 quintals?", icon: "🚜" },
      { label: "How to cancel an order?", query: "How can buyer or seller cancel an order?", icon: "↩️" },
    ],
    te: [
      { label: "బియ్యం ఉత్తమ ధర?", query: "బియ్యం కోసం ఉత్తమ మార్కెట్ ధర మరియు బయ్యర్ కొటేషన్ ఏది?", icon: "🍚" },
      { label: "టమోటా బెస్ట్ బయ్యర్ ధర?", query: "టమోటా కోసం ఏ బయ్యర్ అత్యధిక కొటేషన్ ఇస్తున్నారు?", icon: "⚡" },
      { label: "25 క్వింటాళ్లకు ఏ వాహనం?", query: "25 క్వింటాళ్లకు ఏ వాహనం అద్దెకు తీసుకోవాలి?", icon: "🚜" },
      { label: "ఆర్డర్ రద్దు ఎలా చేయాలి?", query: "ఆర్డర్ రద్దు చేయడం ఎలా?", icon: "↩️" },
    ],
    ta: [
      { label: "அரிசி சிறந்த விலை?", query: "அரிசிக்கு சிறந்த சந்தை விலை எங்கே?", icon: "🍚" },
      { label: "தக்காளி சிறந்த விலை?", query: "தக்காளிக்கு எந்த வாங்குபவர் சிறந்த கொட்டேஷன் தருகிறார்?", icon: "⚡" },
      { label: "25 குவிண்டாலுக்கு வண்டி?", query: "25 குவிண்டாலுக்கு எந்த வாகனம் வாடகைக்கு எடுக்கலாம்?", icon: "🚜" },
      { label: "ஆர்டர் ரத்து செய்வது எப்படி?", query: "ஆர்டரை ரத்து செய்வது எப்படி?", icon: "↩️" },
    ],
    kn: [
      { label: "ಅಕ್ಕಿ ಉತ್ತಮ ದರ?", query: "ಅಕ್ಕಿಗೆ ಉತ್ತಮ ಮಾರುಕಟ್ಟೆ ದರ ಯಾವುದು?", icon: "🍚" },
      { label: "ಟೊಮೆಟೊ ಉತ್ತಮ ದರ?", query: "ಟೊಮೆಟೊಗೆ ಯಾವ ಖರೀದಿದಾರ ಉತ್ತಮ ಕೊಟೇಶನ್ ನೀಡುತ್ತಾರೆ?", icon: "⚡" },
      { label: "25 ಕ್ವಿಂಟಲ್‌ಗೆ ಯಾವ ವಾಹನ?", query: "25 ಕ್ವಿಂಟಲ್‌ಗೆ ಯಾವ ವಾಹನ ಬಾಡಿಗೆಗೆ ಪಡೆಯಬೇಕು?", icon: "🚜" },
      { label: "ಆರ್ಡರ್ ರದ್ದು ಹೇಗೆ?", query: "ಆರ್ಡರ್ ರದ್ದು ಮಾಡುವುದು ಹೇಗೆ?", icon: "↩️" },
    ],
    hi: [
      { label: "चावल का सबसे अच्छा भाव?", query: "चावल के लिए सबसे अच्छा खरीदार और भाव क्या है?", icon: "🍚" },
      { label: "टमाटर के लिए बेस्ट खरीदार?", query: "टमाटर के लिए कौन सा खरीदार सबसे अच्छा कोटेशन दे रहा है?", icon: "⚡" },
      { label: "25 क्विंटल के लिए वाहन?", query: "25 क्विंटल के लिए कौन सा वाहन किराए पर लें?", icon: "🚜" },
      { label: "ऑर्डर रद्द कैसे करें?", query: "ऑर्डर रद्द कैसे करें?", icon: "↩️" },
    ],
  };
  return prompts[lang] || prompts.en;
}

/**
 * Generates a strictly site-grounded answer citing live KrishiSutra records.
 * ALWAYS returns BOTH `answer` (localized display words) AND `englishSpeech`
 * (complete spoken English words fallback so TTS never reads only digits!).
 */
export function generateCitedAnswer(question, lang = "en", appData = {}) {
  const {
    buyers = [],
    farmers = [],
    reverseListings = [],
    vehicleOwners = [],
    deals = [],
    vehicleBookings = [],
  } = appData;

  const qText = (question || "").trim();
  const lower = qText.toLowerCase();
  const crop = detectCrop(lower);
  const qty = detectQty(qText);
  const buyerCat = detectBuyerCategory(lower);

  const wantsCancel = matchesAny(lower, CANCEL_KEYWORDS);
  const wantsVehicle = matchesAny(lower, VEHICLE_KEYWORDS);
  const wantsBuyer = matchesAny(lower, BUYER_KEYWORDS);
  const wantsAdmin = matchesAny(lower, ADMIN_KEYWORDS);
  const isGreeting =
    matchesAny(lower, GREETING_KEYWORDS) &&
    !crop && !wantsVehicle && !wantsBuyer && !wantsAdmin && !wantsCancel;

  const wantsLangOnly =
    matchesAny(lower, ["telugu", "tamil", "kannada", "hindi", "english", "తెలుగు", "தமிழ்", "ಕನ್ನಡ", "हिंदी", "తెలుగులో", "தமிழில்", "ಕನ್ನಡದಲ್ಲಿ", "हिंदी में"]) &&
    !crop && !wantsVehicle && !wantsBuyer && !wantsAdmin && !wantsCancel;

  // 0a. LANGUAGE SWITCH / SPEAK IN LANGUAGE REQUEST
  if (wantsLangOnly) {
    const enText =
      "I am ready to help you! Ask me about the price of any crop like Rice, Wheat, Corn, Flowers, Coconuts, Tomato, Onion, Potato, Carrot, or Chilli, direct buyer quotes from Blinkit, JioMart, Hotels, Functions, and Vegetable Shops, or vehicle rentals like Tractor, Bolero, Eicher, and Tata Ace.";
    const answer = localizeText(lang, {
      en: enText,
      te: "నేను తెలుగులో సహాయం చేయడానికి సిద్ధంగా ఉన్నాను! బియ్యం, గోధుమలు, మొక్కజొన్న, టమోటా, ఉల్లిపాయలు, బంగాళదుంప, పూలు, కొబ్బరి ధరలు లేదా బయ్యర్ కొటేషన్లు, వాహన అద్దెల గురించి అడగండి.",
      ta: "நான் தமிழில் உதவ தயாராக உள்ளேன்! அரிசி, கோதுமை, தக்காளி, வெங்காயம், உருளைக்கிழங்கு, பூக்கள் விலை அல்லது வாகன வாடகை பற்றி கேளுங்கள்.",
      kn: "ನಾನು ಕನ್ನಡದಲ್ಲಿ ಸಹಾಯ ಮಾಡಲು ಸಿದ್ಧನಿದ್ದೇನೆ! ಅಕ್ಕಿ, ಗೋಧಿ, ಟೊಮೆಟೊ, ಈರುಳ್ಳಿ, ಆಲೂಗಡ್ಡೆ, ಹೂವು ಬೆಲೆ ಅಥವಾ ವಾಹನ ಬಾಡಿಗೆ ಬಗ್ಗೆ ಕೇಳಿ.",
      hi: "मैं हिंदी में मदद करने के लिए तैयार हूँ! चावल, गेहूँ, टमाटर, प्याज़, आलू, फूलों के भाव या वाहन किराए के बारे में पूछें।",
    });
    return {
      answer,
      englishSpeech: enText,
      targetTab: "overview",
      citations: [{ label: "Farmer Hub (11 Crops)", refId: "ASK ANY CROP", targetTab: "overview" }],
    };
  }

  // 0. GREETING / HELP
  if (isGreeting) {
    const enText =
      "Hello! I am the KrishiSutra Cited Answer Assistant. Ask me about live rates for Rice, Wheat, Corn, Flowers, Coconuts, or Vegetables, direct buyer quotations from Blinkit, JioMart, Hotels, Functions, and Vegetable Shops, vehicle rentals like Tractor, Bolero, Eicher, and Tata Ace, or how to cancel an order.";
    const answer = localizeText(lang, {
      en: enText,
      te: "నమస్కారం! నేను కృషిసూత్ర AI సహాయకుడిని. బియ్యం, గోధుమలు, మొక్కజొన్న, పూలు, కొబ్బరి మరియు కూరగాయల ధరలు, బ్లింకిట్/జియోమార్ట్/హోటల్ బయ్యర్ కొటేషన్లు, ట్రాక్టర్/బొలెరో/టాటా ఏస్ వాహన అద్దెలు, లేదా ఆర్డర్ రద్దు గురించి అడగండి.",
      ta: "வணக்கம்! நான் கிருஷிசூத்ரா AI உதவியாளர். அரிசி, கோதுமை, மக்காச்சோளம், பூக்கள், தேங்காய் மற்றும் காய்கறி விலைகள், நேரடி வாங்குபவர் கொட்டேஷன்கள், அல்லது வாகன வாடகை பற்றி கேளுங்கள்.",
      kn: "ನಮಸ್ಕಾರ! ನಾನು ಕೃಷಿಸೂತ್ರ AI ಸಹಾಯಕ. ಅಕ್ಕಿ, ಗೋಧಿ, ಮೆಕ್ಕೆಜೋಳ, ಹೂವು, ತೆಂಗಿನಕಾಯಿ ಮತ್ತು ತರಕಾರಿ ಬೆಲೆಗಳು, ನೇರ ಖರೀದಿದಾರರ ಕೊಟೇಶನ್‌ಗಳು ಅಥವಾ ವಾಹನ ಬಾಡಿಗೆ ಬಗ್ಗೆ ಕೇಳಿ.",
      hi: "नमस्ते! मैं कृषिसूत्र AI सहायक हूँ। मुझसे चावल, गेहूँ, मक्का, फूल, नारियल और सब्ज़ियों के भाव, ब्लिंकिट/जियोमार्ट/होटल खरीदार कोटेशन, वाहन किराया, या ऑर्डर रद्द करने के बारे में पूछें।",
    });
    return {
      answer,
      englishSpeech: enText,
      targetTab: "overview",
      citations: [{ label: "Farmer Hub (11 Crops)", refId: "LIVE RATES", targetTab: "overview" }],
    };
  }

  // 1. CANCEL ORDER GUIDANCE
  if (wantsCancel) {
    const enText =
      "Both buyer and seller can cancel any order, counter bid, shared pool, reverse marketing lot, or vehicle booking anytime before it is marked received. Open Reverse Buyer Market and tap Cancel Order on an accepted quotation card, or tap Seller Cancel or Buyer Cancel under Orders and Deal Status. Once an order is marked received, cancellation is locked.";
    const answer = localizeText(lang, {
      en: enText,
      te: "ఆర్డర్ అందుకున్నట్లు మార్క్ చేయకముందే బయ్యర్ మరియు సెల్లర్ ఇద్దరూ ఆర్డర్‌ను రద్దు చేసుకోవచ్చు. రివర్స్ బయ్యర్ మార్కెట్‌లో అంగీకరించిన కార్డుపై ఉన్న 'Cancel Order' బటన్ లేదా కింద ఉన్న 'Seller Cancel' / 'Buyer Cancel' బటన్ నొక్కండి. వాహన బుకింగ్‌ను కూడా డెలివరీ కాకముందే రద్దు చేయవచ్చు.",
      ta: "ஆர்டர் பெறப்பட்டதாக குறிப்பதற்கு முன்பாக வாங்குபவர் மற்றும் விற்பனையாளர் இருவரும் ஆர்டரை ரத்து செய்யலாம். Reverse Buyer Market பக்கத்தில் உள்ள 'Cancel Order' பொத்தானை அழுத்தவும். வாகன முன்பதிவையும் டெலிவரிக்கு முன் ரத்து செய்யலாம்.",
      kn: "ಆರ್ಡರ್ ಸ್ವೀಕರಿಸಿದಂತೆ ಗುರುತಿಸುವ ಮೊದಲು ಖರೀದಿದಾರರು ಮತ್ತು ಮಾರಾಟಗಾರರು ಇಬ್ಬರೂ ಆರ್ಡರ್ ರದ್ದು ಮಾಡಬಹುದು. Reverse Buyer Market ಪುಟದಲ್ಲಿ 'Cancel Order' ಬಟನ್ ಒತ್ತಿರಿ. ವಾಹನ ಬುಕಿಂಗ್ ಸಹ ಡೆಲಿವರಿಗೆ ಮುಂಚೆ ರದ್ದು ಮಾಡಬಹುದು.",
      hi: "ऑर्डर प्राप्त होने से पहले खरीदार और विक्रेता दोनों किसी भी ऑर्डर, काउंटर बिड, लॉट या वाहन बुकिंग को रद्द कर सकते हैं। Reverse Buyer Market में स्वीकार किए गए कार्ड पर 'Cancel Order' या नीचे 'Seller Cancel' / 'Buyer Cancel' बटन दबाएं।",
    });
    return {
      answer,
      englishSpeech: enText,
      targetTab: "buyer_market",
      citations: [
        { label: "Reverse Buyer Market", refId: "CANCEL ORDER", targetTab: "buyer_market" },
        { label: "Vehicle Rentals", refId: "CANCEL TRIP", targetTab: "agri_ride" },
      ],
    };
  }

  // 2. SPECIFIC BUYER SEGMENT QUERY (Blinkit, JioMart, Hotel, Function, Veg Shop)
  if (buyerCat && !crop && !wantsVehicle) {
    const segBuyers = buyers.filter((b) => b.category === buyerCat);
    const top = [...segBuyers].sort((a, b) => b.offeredRatePerQtl - a.offeredRatePerQtl)[0];
    const names = segBuyers.slice(0, 3).map((b) => b.company).join(", ");
    const enText = top
      ? `There are ${segBuyers.length} active buyers in ${top.categoryLabel}, including ${names}. The highest quotation right now is ${top.offeredRatePerQtl} rupees per quintal from ${top.company} for ${top.cropName}, with ${top.paymentTerms}.`
      : `There are currently ${buyers.length} active buyer quotations available in Reverse Buyer Market.`;
    const answer = localizeText(lang, {
      en: top
        ? `There are **${segBuyers.length} active buyers** in **${top.categoryLabel}** (${names}). Highest quotation right now: **₹${top.offeredRatePerQtl.toLocaleString()}/qtl** from **${top.company}** for ${top.cropName} (${top.paymentTerms}).`
        : enText,
      te: top
        ? `**${top.categoryLabel}** విభాగంలో **${segBuyers.length} యాక్టివ్ బయ్యర్లు** ఉన్నారు (${names}). అత్యధిక కొటేషన్: **${top.company}** నుండి ${top.cropName} కోసం **₹${top.offeredRatePerQtl.toLocaleString()}/క్వింటాల్**.`
        : enText,
      ta: top
        ? `**${top.categoryLabel}** பிரிவில் **${segBuyers.length} வாங்குபவர்கள்** உள்ளனர். அதிகபட்ச விலை: **${top.company}** — **₹${top.offeredRatePerQtl.toLocaleString()}/குவிண்டால்**.`
        : enText,
      kn: top
        ? `**${top.categoryLabel}** ವಿಭಾಗದಲ್ಲಿ **${segBuyers.length} ಸಕ್ರಿಯ ಖರೀದಿದಾರರು** ಇದ್ದಾರೆ. ಅತ್ಯಧಿಕ ಕೊಟೇಶನ್: **${top.company}** — **₹${top.offeredRatePerQtl.toLocaleString()}/ಕ್ವಿಂಟಲ್**.`
        : enText,
      hi: top
        ? `**${top.categoryLabel}** श्रेणी में **${segBuyers.length} सक्रिय खरीदार** हैं। सबसे ऊंचा कोटेशन: **${top.company}** से **₹${top.offeredRatePerQtl.toLocaleString()}/क्विंटल**।`
        : enText,
    });
    return {
      answer,
      englishSpeech: enText,
      targetTab: "buyer_market",
      citations: segBuyers.slice(0, 2).map((b) => ({
        label: b.company,
        refId: b.quoteRef || "QUOTE",
        targetTab: "buyer_market",
      })),
    };
  }

  // 3. VEHICLE RECOMMENDATION
  if (wantsVehicle || (qty && !crop && !wantsBuyer)) {
    const loadQty = qty || 20;
    const rec = recommendVehicleForQty(loadQty);
    const matchingDrivers = vehicleOwners.filter((v) => v.vehicleType === rec.name);
    const exampleMandi = MANDIS.find((m) => m.id === "madanapalle") || MANDIS[1];
    const estFare = Math.round(rec.baseFare + exampleMandi.distanceKm * rec.perKmRate);

    const enText = `For ${loadQty} quintals, KrishiSutra recommends ${rec.name}, which is a ${rec.subtitle} with a maximum capacity of ${rec.capacityQtl} quintals. The rate is ${rec.baseFare} rupees base plus ${rec.perKmRate} rupees per kilometer, which is about ${estFare} rupees to Madanapalle. Currently ${matchingDrivers.length} verified ${rec.name} driver is ready.`;
    const answer = localizeText(lang, {
      en: `For ${loadQty} quintals, KrishiSutra recommends **${rec.name} (${rec.subtitle})** with max capacity **${rec.capacityQtl} Qtl**. Rate: ₹${rec.baseFare} base + ₹${rec.perKmRate}/km (~₹${estFare.toLocaleString()} for ${exampleMandi.distanceKm} km to Madanapalle). ${matchingDrivers.length} verified ${rec.name} owner(s) are currently ready.`,
      te: `${loadQty} క్వింటాళ్లకు KrishiSutra **${rec.name}** (${rec.capacityQtl} క్వింటాళ్ల సామర్థ్యం) సిఫార్సు చేస్తోంది. అద్దె: ₹${rec.baseFare} బేస్ + ₹${rec.perKmRate}/కి.మీ (మదనపల్లె కు సుమారు ₹${estFare.toLocaleString()}). ప్రస్తుతం ${matchingDrivers.length} ${rec.name} డ్రైవర్లు సిద్ధంగా ఉన్నారు.`,
      ta: `${loadQty} குவிண்டாலுக்கு KrishiSutra **${rec.name}** (${rec.capacityQtl} குவிண்டால் திறன்) பரிந்துரைக்கிறது. வாடகை: ₹${rec.baseFare} அடிப்படை + ₹${rec.perKmRate}/கி.மீ (சுமார் ₹${estFare.toLocaleString()}). ${matchingDrivers.length} ஓட்டுநர்கள் தயாராக உள்ளனர்.`,
      kn: `${loadQty} ಕ್ವಿಂಟಲ್‌ಗೆ KrishiSutra **${rec.name}** (${rec.capacityQtl} ಕ್ವಿಂಟಲ್ ಸಾಮರ್ಥ್ಯ) ಶಿಫಾರಸು ಮಾಡುತ್ತದೆ. ಬಾಡಿಗೆ: ₹${rec.baseFare} ಮೂಲ + ₹${rec.perKmRate}/ಕಿ.ಮೀ (ಸುಮಾರು ₹${estFare.toLocaleString()}). ಪ್ರಸ್ತುತ ${matchingDrivers.length} ${rec.name} ಚಾಲಕರು ಲಭ್ಯವಿದ್ದಾರೆ.`,
      hi: `${loadQty} क्विंटल के लिए KrishiSutra **${rec.name}** (${rec.capacityQtl} क्विंटल क्षमता) की सिफ़ारिश करता है। किराया: ₹${rec.baseFare} बेस + ₹${rec.perKmRate}/कि.मी (लगभग ₹${estFare.toLocaleString()})। अभी ${matchingDrivers.length} ${rec.name} ड्राइवर उपलब्ध हैं।`,
    });

    return {
      answer,
      englishSpeech: enText,
      targetTab: "agri_ride",
      citations: [
        { label: `${rec.name} (${rec.minQtl}–${rec.maxQtl} Qtl)`, refId: `FLEET • ₹${rec.baseFare}+₹${rec.perKmRate}/km`, targetTab: "agri_ride" },
        ...(matchingDrivers[0]
          ? [{ label: `Driver: ${matchingDrivers[0].ownerName}`, refId: matchingDrivers[0].vehiclePlate, targetTab: "agri_ride" }]
          : []),
      ],
    };
  }

  // 4. ADMIN / REGISTRATIONS LIVE COUNTS
  if (wantsAdmin) {
    const enText = `Live KrishiSutra records currently show ${farmers.length} registered farmers, ${buyers.length} active buyers and quotations, ${reverseListings.length} open reverse marketing lots, ${vehicleOwners.length} rental vehicles, ${deals.length} confirmed or updated deals, and ${vehicleBookings.length} vehicle bookings.`;
    const answer = localizeText(lang, {
      en: `Live KrishiSutra records show **${farmers.length} registered farmers**, **${buyers.length} active buyers & quotations** (Vegetable Shops, Hotels, Functions, Blinkit & JioMart), **${reverseListings.length} open reverse-marketing lots**, **${vehicleOwners.length} rental vehicles**, **${deals.length} deals**, and **${vehicleBookings.length} vehicle bookings**.`,
      te: `KrishiSutra లైవ్ రికార్డుల ప్రకారం: **${farmers.length} రైతులు**, **${buyers.length} బయ్యర్లు & కొటేషన్లు**, **${reverseListings.length} రివర్స్ మార్కెటింగ్ లాట్‌లు**, **${vehicleOwners.length} అద్దె వాహనాలు**, **${deals.length} డీల్స్**, మరియు **${vehicleBookings.length} వాహన బుకింగ్‌లు** ఉన్నాయి.`,
      ta: `KrishiSutra நேரலை பதிவுகள்: **${farmers.length} விவசாயிகள்**, **${buyers.length} வாங்குபவர்கள்**, **${reverseListings.length} நேரடி லாட்கள்**, **${vehicleOwners.length} வாடகை வாகனங்கள்**, **${deals.length} ஒப்பந்தங்கள்**, **${vehicleBookings.length} பயண பதிவுகள்**.`,
      kn: `KrishiSutra ಲೈವ್ ದಾಖಲೆಗಳ ಪ್ರಕಾರ: **${farmers.length} ರೈತರು**, **${buyers.length} ಖರೀದಿದಾರರು ಮತ್ತು ಕೊಟೇಶನ್‌ಗಳು**, **${reverseListings.length} ರಿವರ್ಸ್ ಮಾರ್ಕೆಟಿಂಗ್ ಲಾಟ್‌ಗಳು**, **${vehicleOwners.length} ಬಾಡಿಗೆ ವಾಹನಗಳು**, **${deals.length} ಡೀಲ್‌ಗಳು**, ಮತ್ತು **${vehicleBookings.length} ವಾಹನ ಬುಕಿಂಗ್‌ಗಳು** ಇವೆ.`,
      hi: `KrishiSutra के लाइव रिकॉर्ड में **${farmers.length} पंजीकृत किसान**, **${buyers.length} खरीदार व कोटेशन**, **${reverseListings.length} रिवर्स मार्केटिंग लॉट**, **${vehicleOwners.length} किराए के वाहन**, **${deals.length} सौदे**, और **${vehicleBookings.length} वाहन बुकिंग** हैं।`,
    });

    return {
      answer,
      englishSpeech: enText,
      targetTab: "admin",
      citations: [
        { label: "Admin Console Counts", refId: `LIVE • ${farmers.length}F / ${buyers.length}B / ${vehicleOwners.length}V`, targetTab: "admin" },
        { label: "Registrations Hub", refId: `${reverseListings.length} Open Lots`, targetTab: "registrations" },
      ],
    };
  }

  // 5. CROP-SPECIFIC PRICE + DIRECT BUYER QUOTATION (ALL 11 CROPS)
  if (!crop && !wantsBuyer) {
    const enText =
      "Please mention a crop name like Rice, Wheat, Corn, Flowers, Coconuts, Vegetables, Tomato, Carrot, Onion, Potato, or Chilli, a buyer like Blinkit, JioMart, Hotel, or Function, or a quantity in quintals for a vehicle recommendation.";
    const answer = localizeText(lang, {
      en: enText,
      te: "దయచేసి ఏ పంట లేదా కూరగాయ పేరు చెప్పండి — బియ్యం, గోధుమలు, మొక్కజొన్న, పూలు, కొబ్బరి, టమోటా, క్యారెట్, ఉల్లిపాయలు, బంగాళదుంప, లేదా మిరపకాయలు — లేదంటే వాహన అద్దె కోసం క్వింటాళ్లు చెప్పండి.",
      ta: "தயவுசெய்து பயிர் பெயரைச் சொல்லுங்கள் — அரிசி, கோதுமை, மக்காச்சோளம், பூக்கள், தேங்காய், தக்காளி, கேரட், வெங்காயம், உருளைக்கிழங்கு, அல்லது மிளகாய்.",
      kn: "ದಯವಿಟ್ಟು ಬೆಳೆ ಹೆಸರು ಹೇಳಿ — ಅಕ್ಕಿ, ಗೋಧಿ, ಮೆಕ್ಕೆಜೋಳ, ಹೂವು, ತೆಂಗಿನಕಾಯಿ, ಟೊಮೆಟೊ, ಕ್ಯಾರೆಟ್, ಈರುಳ್ಳಿ, ಆಲೂಗಡ್ಡೆ, ಅಥವಾ ಮೆಣಸಿನಕಾಯಿ.",
      hi: "कृपया फसल का नाम बताएं — चावल, गेहूँ, मक्का, फूल, नारियल, टमाटर, गाजर, प्याज़, आलू, या मिर्च — या वाहन सुझाव के लिए क्विंटल बताएं।",
    });
    return {
      answer,
      englishSpeech: enText,
      targetTab: "overview",
      citations: [{ label: "All 11 Crops & Rates", refId: "FARMER HUB", targetTab: "overview" }],
    };
  }

  const activeCrop = crop || CROPS.find((c) => c.id === "tomato") || CROPS[0];
  const localCropName = translateCropName(activeCrop.id, lang);
  const activeMandis = MANDIS.filter((m) => m.distanceKm > 0);
  const topMandi = [...activeMandis].sort(
    (a, b) => (b.ratePerQtl[activeCrop.id] || 0) - (a.ratePerQtl[activeCrop.id] || 0)
  )[0];
  const localTrader = MANDIS.find((m) => m.id === "local_trader");
  const mandiRate = topMandi.ratePerQtl[activeCrop.id] || activeCrop.avgPrice;
  const traderRate = localTrader?.ratePerQtl[activeCrop.id] || Math.round(mandiRate * 0.8);

  const cropBuyers = buyers
    .filter((b) => b.targetCrop === activeCrop.id)
    .sort((a, b) => b.offeredRatePerQtl - a.offeredRatePerQtl);
  const bestBuyer = cropBuyers[0];
  const localPayTerms = bestBuyer ? translateDynamicText(bestBuyer.paymentTerms, lang) : "";

  const extraVsTrader = (bestBuyer ? bestBuyer.offeredRatePerQtl : mandiRate) - traderRate;
  const citations = [];

  if (bestBuyer) {
    citations.push({
      label: `${bestBuyer.company}`,
      refId: bestBuyer.quoteRef || "LIVE QUOTE",
      targetTab: "buyer_market",
    });
  }
  citations.push({
    label: topMandi.name,
    refId: `MANDI • ₹${mandiRate.toLocaleString()}/qtl`,
    targetTab: "sell_engine",
  });

  if (bestBuyer && (wantsBuyer || bestBuyer.offeredRatePerQtl >= mandiRate)) {
    const enText = `For ${activeCrop.name}, the best live direct quotation is ${bestBuyer.offeredRatePerQtl} rupees per quintal from ${bestBuyer.company}, paying via ${bestBuyer.paymentTerms}. That is ${extraVsTrader} rupees per quintal higher than the local farm gate trader at ${traderRate} rupees. The top mandi rate is ${mandiRate} rupees per quintal at ${topMandi.name}.`;
    const answer = localizeText(lang, {
      en: `For **${activeCrop.name}** ${activeCrop.emoji}, the best live direct quotation is **₹${bestBuyer.offeredRatePerQtl.toLocaleString()}/qtl** from **${bestBuyer.company}** (${bestBuyer.categoryLabel}, ${bestBuyer.paymentTerms}) — **+₹${extraVsTrader.toLocaleString()}/qtl higher** than local farm-gate trader (₹${traderRate.toLocaleString()}/qtl). Top mandi comparison: ${topMandi.name} at ₹${mandiRate.toLocaleString()}/qtl.`,
      te: `**${localCropName}** ${activeCrop.emoji} కోసం అత్యధిక డైరెక్ట్ కొటేషన్ **₹${bestBuyer.offeredRatePerQtl.toLocaleString()}/క్వింటాల్** — **${bestBuyer.company}** (${localPayTerms}). ఇది స్థానిక వ్యాపారి ధర (₹${traderRate.toLocaleString()}) కంటే **+₹${extraVsTrader.toLocaleString()} ఎక్కువ**! మండి పోలిక: ${topMandi.name} లో ₹${mandiRate.toLocaleString()}/క్వింటాల్.`,
      ta: `**${localCropName}** ${activeCrop.emoji} பயிருக்கு சிறந்த நேரடி விலை **₹${bestBuyer.offeredRatePerQtl.toLocaleString()}/குவிண்டால்** — **${bestBuyer.company}** (${localPayTerms}). உள்ளூர் வியாபாரியை விட (₹${traderRate.toLocaleString()}) **+₹${extraVsTrader.toLocaleString()} அதிகம்**! சிறந்த சந்தை: ${topMandi.name} (₹${mandiRate.toLocaleString()}).`,
      kn: `**${localCropName}** ${activeCrop.emoji} ಬೆಳೆಗೆ ಅತ್ಯುತ್ತಮ ನೇರ ಕೊಟೇಶನ್ **₹${bestBuyer.offeredRatePerQtl.toLocaleString()}/ಕ್ವಿಂಟಲ್** — **${bestBuyer.company}** (${localPayTerms}). ಸ್ಥಳೀಯ ವ್ಯಾಪಾರಿಗಿಂತ (₹${traderRate.toLocaleString()}) **+₹${extraVsTrader.toLocaleString()} ಹೆಚ್ಚು**! ಉತ್ತಮ ಮಾರುಕಟ್ಟೆ: ${topMandi.name} (₹${mandiRate.toLocaleString()}).`,
      hi: `**${localCropName}** ${activeCrop.emoji} के लिए सबसे अच्छा सीधा कोटेशन **₹${bestBuyer.offeredRatePerQtl.toLocaleString()}/क्विंटल** है — **${bestBuyer.company}** (${localPayTerms}) से। यह स्थानीय व्यापारी (₹${traderRate.toLocaleString()}) से **+₹${extraVsTrader.toLocaleString()} अधिक** है! मंडी तुलना: ${topMandi.name} में ₹${mandiRate.toLocaleString()}/क्विंटल।`,
    });

    return { answer, englishSpeech: enText, targetTab: "buyer_market", citations };
  }

  const enText = `For ${activeCrop.name}, the highest regional market rate is ${mandiRate} rupees per quintal at ${topMandi.name}, which is ${topMandi.distanceKm} kilometers away with ${topMandi.queueHours} hours waiting time. That is ${mandiRate - traderRate} rupees per quintal above the local farm gate rate of ${traderRate} rupees.`;
  const answer = localizeText(lang, {
    en: `For **${activeCrop.name}** ${activeCrop.emoji}, the highest regional market rate is **₹${mandiRate.toLocaleString()}/qtl** at **${topMandi.name}** (${topMandi.distanceKm} km, ${topMandi.queueHours}h wait) — **+₹${(mandiRate - traderRate).toLocaleString()}/qtl above** the local farm-gate rate (₹${traderRate.toLocaleString()}/qtl).`,
    te: `**${localCropName}** ${activeCrop.emoji} కోసం అత్యధిక మార్కెట్ ధర **₹${mandiRate.toLocaleString()}/క్వింటాల్** — **${topMandi.name}** (${topMandi.distanceKm} కి.మీ). ఇది స్థానిక వ్యాపారి ధర కంటే **+₹${(mandiRate - traderRate).toLocaleString()} ఎక్కువ**.`,
    ta: `**${localCropName}** ${activeCrop.emoji} பயிருக்கு அதிகபட்ச சந்தை விலை **₹${mandiRate.toLocaleString()}/குவிண்டால்** — **${topMandi.name}** (${topMandi.distanceKm} கி.மீ).`,
    kn: `**${localCropName}** ${activeCrop.emoji} ಬೆಳೆಗೆ ಅತ್ಯಧಿಕ ಮಾರುಕಟ್ಟೆ ದರ **₹${mandiRate.toLocaleString()}/ಕ್ವಿಂಟಲ್** — **${topMandi.name}** (${topMandi.distanceKm} ಕಿ.ಮೀ).`,
    hi: `**${localCropName}** ${activeCrop.emoji} के लिए सबसे ऊंचा मंडी भाव **₹${mandiRate.toLocaleString()}/क्विंटल** — **${topMandi.name}** (${topMandi.distanceKm} कि.मी) पर है।`,
  });

  return { answer, englishSpeech: enText, targetTab: "sell_engine", citations };
}
