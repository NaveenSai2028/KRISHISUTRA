const CROP_NAMES = {
  rice: { en: "Rice", te: "బియ్యం", ta: "அரிசி", kn: "ಅಕ್ಕಿ", hi: "चावल" },
  wheat: { en: "Wheat", te: "గోధుమలు", ta: "கோதுமை", kn: "ಗೋಧಿ", hi: "गेहूँ" },
  corn: { en: "Corn", te: "మొక్కజొన్న", ta: "மக்காச்சோளம்", kn: "ಮೆಕ್ಕೆಜೋಳ", hi: "मक्का" },
  flowers: { en: "Flowers", te: "పూలు", ta: "பூக்கள்", kn: "ಹೂವು", hi: "फूल" },
  marigold: { en: "Marigold", te: "బంతి పువ్వు", ta: "சாமந்தி", kn: "ಚೆಂಡು ಹೂ", hi: "गेंदा" },
  jasmine: { en: "Jasmine", te: "మల్లెపూలు", ta: "மல்லிகை", kn: "ಮಲ್ಲಿಗೆ", hi: "चमेली" },
  rose: { en: "Rose", te: "గులాబీ", ta: "ரோஜா", kn: "ಗುಲಾಬಿ", hi: "गुलाब" },
  chrysanthemum: { en: "Chrysanthemum", te: "చామంతి", ta: "செவ்வந்தி", kn: "ಸೇವಂತಿಗೆ", hi: "गुलदाउदी" },
  lotus: { en: "Lotus", te: "తామర", ta: "தாமரை", kn: "ತಾವರೆ", hi: "कमल" },
  tuberose: { en: "Tuberose", te: "సంపంగి", ta: "சம்பங்கி", kn: "ಸುಗಂಧರಾಜ", hi: "रजनीगंधा" },
  coconut: { en: "Coconuts", te: "కొబ్బరి", ta: "தேங்காய்", kn: "ತೆಂಗಿನಕಾಯಿ", hi: "नारियल" },
  vegetables: { en: "Vegetables", te: "కూరగాయలు", ta: "காய்கறிகள்", kn: "ತರಕಾರಿ", hi: "सब्ज़ियाँ" },
  tomato: { en: "Tomato", te: "టమోటా", ta: "தக்காளி", kn: "ಟೊಮೆಟೊ", hi: "टमाटर" },
  carrot: { en: "Carrot", te: "క్యారెట్", ta: "கேரட்", kn: "ಕ್ಯಾರೆಟ್", hi: "गाजर" },
  onion: { en: "Onion", te: "ఉల్లిపాయలు", ta: "வெங்காயம்", kn: "ಈರುಳ್ಳಿ", hi: "प्याज़" },
  potato: { en: "Potato", te: "బంగాళదుంప", ta: "உருளைக்கிழங்கு", kn: "ಆಲೂಗಡ್ಡೆ", hi: "आलू" },
  chilli: { en: "Chilli", te: "మిరపకాయలు", ta: "மிளகாய்", kn: "ಮೆಣಸಿನಕಾಯಿ", hi: "मिर्च" },
};

const BUYER_CATS = {
  all: { en: "All Buyers", te: "అన్ని బయ్యర్లు", ta: "அனைத்து வாங்குபவர்", kn: "ಎಲ್ಲಾ ಖರೀದಿದಾರರು", hi: "सभी खरीदार" },
  quick_commerce: { en: "Blinkit / JioMart", te: "Blinkit / JioMart యాప్స్", ta: "Blinkit / JioMart ஆப்", kn: "Blinkit / JioMart ಆ್ಯಪ್", hi: "Blinkit / JioMart ऐप्स" },
  veg_shop: { en: "Vegetable Shops", te: "కూరగాయల షాపులు", ta: "காய்கறி கடைகள்", kn: "ತರಕಾರಿ ಅಂಗಡಿಗಳು", hi: "सब्ज़ी दुकानें" },
  hotel: { en: "Hotels & Dining", te: "హోటళ్లు & రెస్టారెంట్లు", ta: "ஹோட்டல்கள் & உணவகங்கள்", kn: "ಹೋಟೆಲ್ & ರೆಸ್ಟೋರೆಂಟ್", hi: "होटल व रेस्टोरेंट" },
  function: { en: "Functions & Events", te: "పెళ్లిళ్లు & ఫంక్షన్లు", ta: "விழாக்கள் & திருமணங்கள்", kn: "ಮದುವೆ & ಸಮಾರಂಭಗಳು", hi: "शादी व समारोह" },
};

const PHRASE_MAP = {
  // Category Labels
  "Retail & App Procurement": { te: "రిటైల్ & యాప్ కొనుగోలు", ta: "சில்லறை & செயலி கொள்முதல்", kn: "ರಿಟೇಲ್ & ಆ್ಯಪ್ ಖರೀದಿ", hi: "रिटेल व ऐप खरीद" },
  "Quick Commerce App": { te: "క్విక్ కామర్స్ యాప్", ta: "விரைவு வர்த்தக செயலி", kn: "ಕ್ವಿಕ್ ಕಾಮರ್ಸ್ ಆ್ಯಪ್", hi: "क्विक कॉमर्स ऐप" },
  "Vegetable Shop": { te: "కూరగాయల షాపు", ta: "காய்கறி கடை", kn: "ತರಕಾರಿ ಅಂಗಡಿ", hi: "सब्ज़ी दुकान" },
  "Hotel & Restaurant": { te: "హోటల్ & రెస్టారెంట్", ta: "ஹோட்டல் & உணவகம்", kn: "ಹೋಟೆಲ್ & ರೆಸ್ಟೋರೆಂಟ್", hi: "होटल व रेस्टोरेंट" },
  "Functions & Events": { te: "ఫంక్షన్లు & ఈవెంట్లు", ta: "விழாக்கள் & நிகழ்வுகள்", kn: "ಸಮಾರಂಭಗಳು & ಕಾರ್ಯಕ್ರಮ", hi: "समारोह व इवेंट" },

  // Statuses
  "Confirmed": { te: "ఖరారైంది", ta: "உறுதியானது", kn: "ದೃಢೀಕರಣ", hi: "पक्का हुआ" },
  "Received": { te: "అందింది", ta: "பெறப்பட்டது", kn: "ಸ್ವೀಕರಿಸಲಾಗಿದೆ", hi: "प्राप्त हुआ" },
  "Cancelled": { te: "రద్దయింది", ta: "ரத்து செய்யப்பட்டது", kn: "ರದ್ದಾಗಿದೆ", hi: "रद्द हुआ" },
  "Open for Quotes": { te: "కొటేషన్లకు ఓపెన్", ta: "விலைக்கு திறந்துள்ளது", kn: "ಕೊಟೇಶನ್‌ಗೆ ತೆರೆದಿದೆ", hi: "कोटेशन के लिए खुला" },
  "Closed": { te: "మూసివేయబడింది", ta: "மூடப்பட்டது", kn: "ಮುಚ್ಚಲಾಗಿದೆ", hi: "बंद" },
  "Verified": { te: "ధృవీకరించబడింది", ta: "சரிபார்க்கப்பட்டது", kn: "ಪರಿಶೀಲಿಸಲಾಗಿದೆ", hi: "सत्यापित" },
  "Pending": { te: "పెండింగ్", ta: "நிலுவையில்", kn: "ಬಾಕಿ ಇದೆ", hi: "लंबित" },
  "Driver Assigned": { te: "డ్రైవర్ కేటాయించబడ్డారు", ta: "ஓட்டுநர் ஒதுக்கப்பட்டார்", kn: "ಚಾಲಕ ನಿಯೋಜಿಸಲಾಗಿದೆ", hi: "ड्राइवर असाइन हुआ" },
  "Available": { te: "అందుబాటులో", ta: "கிடைக்கும்", kn: "ಲಭ್ಯವಿದೆ", hi: "उपलब्ध" },
  "1 Slot Open": { te: "1 సీటు ఖాళీ", ta: "1 இடம் காலி", kn: "1 ಸ್ಥಳ ಖಾಲಿ", hi: "1 सीट खाली" },
  "50% Off": { te: "50% తగ్గింపు", ta: "50% தள்ளುபடி", kn: "50% ರಿಯಾಯಿತಿ", hi: "50% छूट" },

  // Payment Terms
  "Same-Day NEFT Transfer": { te: "అదే రోజు NEFT చెల్లింపు", ta: "அதே நாள் NEFT பரிமாற்றம்", kn: "ಅದೇ ದಿನ NEFT ಪಾವತಿ", hi: "उसी दिन NEFT भुगतान" },
  "Same-Day NEFT / DBT Transfer": { te: "అదే రోజు NEFT / DBT చెల్లింపు", ta: "அதே நாள் NEFT / DBT", kn: "ಅದೇ ದಿನ NEFT / DBT", hi: "उसी दिन NEFT / DBT भुगतान" },
  "Bank Transfer within 24 hrs": { te: "24 గంటల్లో బ్యాంక్ బదిలీ", ta: "24 மணி நேரத்தில் வங்கி பரிமாற்றம்", kn: "24 ಗಂಟೆಯಲ್ಲಿ ಬ್ಯಾಂಕ್ ವರ್ಗಾವಣೆ", hi: "24 घंटे में बैंक ट्रांसफर" },
  "Instant UPI on QC": { te: "QC వద్ద తక్షణ UPI", ta: "உடனடி UPI பணம்", kn: "QC ನಲ್ಲಿ ತಕ್ಷಣ UPI", hi: "QC पर तुरंत UPI" },
  "Instant UPI within 2 hrs of QC": { te: "QC తర్వాత 2 గంటల్లో తక్షణ UPI", ta: "2 மணி நேரத்தில் உடனடி UPI", kn: "2 ಗಂಟೆಯಲ್ಲಿ ತಕ್ಷಣ UPI", hi: "QC के 2 घंटे में तुरंत UPI" },
  "UPI on Digital Weighment Slip": { te: "తూకం స్లిప్‌పై తక్షణ UPI", ta: "எடை சீட்டில் உடனடி UPI", kn: "ತೂಕದ ಸ್ಲಿಪ್‌ನಲ್ಲಿ UPI", hi: "तौल स्लिप पर तुरंत UPI" },
  "Cash / UPI Immediately on Unload": { te: "అన్‌లోడ్ వెంటనే నగదు / UPI", ta: "இறக்கியவுடன் ரொக்கம் / UPI", kn: "ಇಳಿಸಿದ ತಕ್ಷಣ ನಗದು / UPI", hi: "उतारते ही नकद / UPI" },
  "Instant PhonePe / GPay": { te: "తక్షణ PhonePe / GPay", ta: "உடனடி PhonePe / GPay", kn: "ತಕ್ಷಣ PhonePe / GPay", hi: "तुरंत PhonePe / GPay" },
  "Immediate UPI / Cash Receipt": { te: "తక్షణ UPI / నగదు రసీదు", ta: "உடனடி UPI / ரொக்க ரசீது", kn: "ತಕ್ಷಣ UPI / ನಗದು ರಸೀದಿ", hi: "तुरंत UPI / नकद रसीद" },
  "50% Advance UPI + 50% on Delivery": { te: "50% అడ్వాన్స్ UPI + 50% డెలివరీ వద్ద", ta: "50% முன்பணம் + 50% டெலிவரி", kn: "50% ಮುಂಗಡ + 50% ಡೆಲಿವರಿ", hi: "50% अग्रिम UPI + 50% डिलीवरी पर" },
  "Instant NEFT on Loading": { te: "లోడింగ్ వెంటనే NEFT", ta: "ஏற்றும்போது உடனடி NEFT", kn: "ಲೋಡಿಂಗ್ ಸಮಯದಲ್ಲಿ NEFT", hi: "लोडिंग पर तुरंत NEFT" },
  "Instant UPI on Delivery": { te: "డెలివరీ వద్ద తక్షణ UPI", ta: "டெலிவரியில் உடனடி UPI", kn: "ಡೆಲಿವರಿಯಲ್ಲಿ ತಕ್ಷಣ UPI", hi: "डिलीवरी पर तुरंत UPI" },

  // Delivery Windows
  "Within 72 Hours": { te: "72 గంటల్లోపు", ta: "72 மணி நேரத்திற்குள்", kn: "72 ಗಂಟೆಗಳ ಒಳಗೆ", hi: "72 घंटे के भीतर" },
  "Within 48 Hours": { te: "48 గంటల్లోపు", ta: "48 மணி நேரத்திற்குள்", kn: "48 ಗಂಟೆಗಳ ಒಳಗೆ", hi: "48 घंटे के भीतर" },
  "Within 2 Days": { te: "2 రోజుల్లోపు", ta: "2 நாட்களுக்குள்", kn: "2 ದಿನಗಳಲ್ಲಿ", hi: "2 दिनों के भीतर" },
  "Within 3 Days": { te: "3 రోజుల్లోపు", ta: "3 நாட்களுக்குள்", kn: "3 ದಿನಗಳಲ್ಲಿ", hi: "3 दिनों के भीतर" },
  "Every Wednesday": { te: "ప్రతి బుధవారం", ta: "ஒவ்வொரு புதன்கிழமை", kn: "ಪ್ರತಿ ಬುಧವಾರ", hi: "हर बुधवार" },
  "Every Monday & Thursday": { te: "ప్రతి సోమ & గురువారం", ta: "ஒவ்வொரு திங்கள் & வியாழன்", kn: "ಪ್ರತಿ ಸೋಮ & ಗುರುವಾರ", hi: "हर सोमवार व गुरुवार" },
  "Tomorrow, 06:00 AM": { te: "రేపు, ఉదయం 06:00", ta: "நாளை, காலை 06:00", kn: "ನಾಳೆ, ಬೆಳಿಗ್ಗೆ 06:00", hi: "कल, सुबह 06:00" },
  "Tomorrow, 05:30 AM": { te: "రేపు, ఉదయం 05:30", ta: "நாளை, காலை 05:30", kn: "ನಾಳೆ, ಬೆಳಿಗ್ಗೆ 05:30", hi: "कल, सुबह 05:30" },
  "Tomorrow, 04:30 AM": { te: "రేపు, ఉదయం 04:30", ta: "நாளை, காலை 04:30", kn: "ನಾಳೆ, ಬೆಳಿಗ್ಗೆ 04:30", hi: "कल, सुबह 04:30" },
  "Daily, 06:00 AM": { te: "ప్రతిరోజూ, ఉదయం 06:00", ta: "தினமும், காலை 06:00", kn: "ಪ್ರತಿದಿನ, ಬೆಳಿಗ್ಗೆ 06:00", hi: "रोज़ाना, सुबह 06:00" },
  "This Friday, 05:00 AM": { te: "ఈ శుక్రవారం, ఉదయం 05:00", ta: "இந்த வெள்ளி, காலை 05:00", kn: "ಈ ಶುಕ್ರವಾರ, ಬೆಳಿಗ್ಗೆ 05:00", hi: "इस शुक्रवार, सुबह 05:00" },
  "Next Sunday, 06:00 AM": { te: "వచ్చే ఆదివారం, ఉదయం 06:00", ta: "அடுத்த ஞாயிறு, காலை 06:00", kn: "ಮುಂದಿನ ಭಾನುವಾರ, ಬೆಳಿಗ್ಗೆ 06:00", hi: "अगले रविवार, सुबह 06:00" },

  // Urgency Badges
  "Monthly Stock-Up": { te: "నెలవారీ స్టాక్ కొనుగోలు", ta: "மாதாந்திர கொள்முதல்", kn: "ಮಾಸಿಕ ಸಂಗ್ರಹಣೆ", hi: "मासिक स्टॉक खरीद" },
  "Weekly Flour Supply": { te: "వారపు పిండి సరఫరా", ta: "வாராந்திர மாவு தேவை", kn: "ವಾರದ ಹಿಟ್ಟು ಪೂರೈಕೆ", hi: "साप्ताहिक आटा सप्लाई" },
  "Fast Moving Demand": { te: "వేగవంతమైన డిమాండ్", ta: "விரைவான தேவை", kn: "ತ್ವರಿತ ಬೇಡಿಕೆ", hi: "तेज़ मांग" },
  "High Morning Replenishment": { te: "ఉదయం అధిక డిమాండ్", ta: "காலை அதிக தேவை", kn: "ಬೆಳಗಿನ ಹೆಚ್ಚು ಬೇಡಿಕೆ", hi: "सुबह की भारी मांग" },
  "Weekly DC Stock-Up": { te: "వారపు DC స్టాక్", ta: "வாராந்திர DC இருப்பு", kn: "ವಾರದ DC ಸಂಗ್ರಹ", hi: "साप्ताहिक DC स्टॉक" },
  "Daily Standing Quote": { te: "రోజువారీ స్థిర కొటేషన్", ta: "தினசரி நிலையான விலை", kn: "ದೈನಂದಿನ ಸ್ಥಿರ ದರ", hi: "दैनिक तय कोटेशन" },
  "Restocking Tomorrow": { te: "రేపు రీస్టాక్ అవసరం", ta: "நாளை மறு இருப்பு", kn: "ನಾಳೆ ಮರು ಸಂಗ್ರಹ", hi: "कल रीस्टॉक ज़रूरत" },
  "Weekend Demand Spike": { te: "వీకెండ్ అధిక డిమాండ్", ta: "வார இறுதி தேவை", kn: "ವಾರಾಂತ್ಯದ ಬೇಡಿಕೆ", hi: "वीकेंड की भारी मांग" },
  "Standing Weekly Quotation": { te: "వారపు స్థిర కొటేషన్", ta: "வாராந்திர நிலையான விலை", kn: "ವಾರದ ಸ್ಥಿರ ಕೊಟೇಶನ್", hi: "साप्ताहिक तय कोटेशन" },
  "Kitchen Supply": { te: "వంటశాల సరఫరా", ta: "சமையலறை தேவை", kn: "ಅಡುಗೆಮನೆ ಪೂರೈಕೆ", hi: "रसोई सप्लाई" },
  "1,200-Guest Wedding Order": { te: "1,200 మంది పెళ్లి ఆర్డర్", ta: "1,200 விருந்தினர் திருமணம்", kn: "1,200 ಜನರ ಮದುವೆ ಆರ್ಡರ್", hi: "1,200 मेहमान शादी ऑर्डर" },
  "Festival & Marriage Season": { te: "పండుగ & పెళ్లిళ్ల సీజన్", ta: "திருவிழா & திருமண காலம்", kn: "ಹಬ್ಬ ಮತ್ತು ಮದುವೆ ಸೀಸನ್", hi: "त्योहार व शादी सीज़न" },
  "Live Quotation": { te: "లైవ్ కొటేషన్", ta: "நேரலை விலை", kn: "ಲೈವ್ ಕೊಟೇಶನ್", hi: "लाइव कोटेशन" },

  // Vehicles & Roles
  "Tata Ace": { te: "టాటా ఏస్", ta: "டாடா ஏஸ்", kn: "ಟಾಟಾ ಏಸ್", hi: "टाटा एस" },
  "Bolero": { te: "బొలెరో", ta: "பொலெரோ", kn: "ಬೊಲೆರೊ", hi: "बोलेरो" },
  "Tractor": { te: "ట్రాక్టర్", ta: "டிராக்டர்", kn: "ಟ್ರ್ಯಾಕ್ಟರ್", hi: "ट्रैक्टर" },
  "Eicher": { te: "ఐషర్", ta: "ஐஷர்", kn: "ಐಷರ್", hi: "आयशर" },
  "Chhota Hathi Mini-Truck": { te: "ఛోటా హాథీ మినీ-ట్రక్", ta: "சோட்டா ஹாத்தி மினி-டிரக்", kn: "ಛೋಟಾ ಹಾಥಿ ಮಿನಿ-ಟ್ರಕ್", hi: "छोटा हाथी मिनी-ट्रक" },
  "Bolero Maxi Truck / Pickup": { te: "బొలెరో మ్యాక్సీ ట్రక్ / పికప్", ta: "பொலெரோ பிக்கப்", kn: "ಬೊಲೆರೊ ಮ್ಯಾಕ್ಸಿ ಟ್ರಕ್", hi: "बोलेरो मैक्सी ट्रक / पिकअप" },
  "Tractor with Hydraulic Trolley": { te: "ట్రాలీతో కూడిన ట్రాక్టర్", ta: "டிராலியுடன் டிராக்டர்", kn: "ಟ್ರಾಲಿಯೊಂದಿಗೆ ಟ್ರ್ಯಾಕ್ಟರ್", hi: "ट्रॉली वाला ट्रैक्टर" },
  "Eicher 14-Foot Heavy Truck": { te: "ఐషర్ 14-అడుగుల భారీ ట్రక్", ta: "ஐஷர் 14-அடி லாரி", kn: "ಐಷರ್ 14-ಅಡಿ ಟ್ರಕ್", hi: "आयशर 14-फ़ुट भारी ट्रक" },
  "Farmer": { te: "రైతు", ta: "விவசாயி", kn: "ರೈತ", hi: "किसान" },
  "Buyer": { te: "బయ్యర్", ta: "வாங்குபவர்", kn: "ಖರೀದಿದಾರ", hi: "खरीदार" },
  "Vehicle": { te: "వాహనం", ta: "வாகனம்", kn: "ವಾಹನ", hi: "वाहन" },
  "Reverse Mkt": { te: "రివర్స్ మార్కెట్", ta: "நேரடி சந்தை", kn: "ರಿವರ್ಸ್ ಮಾರ್ಕೆಟ್", hi: "रिवर्स मार्केट" },
  "Admin": { te: "అడ్మిన్", ta: "நிர்வாகி", kn: "ಅಡ್ಮಿನ್", hi: "एडमिन" },
};

export function translateCropName(idOrName, lang = "en") {
  if (!idOrName) return "";
  const lower = String(idOrName).toLowerCase().trim();
  const entry =
    CROP_NAMES[lower] ||
    Object.values(CROP_NAMES).find((v) => v.en.toLowerCase() === lower);
  if (entry) return entry[lang] || entry.en;
  return idOrName;
}

export function translateCategory(catId, lang = "en") {
  const entry = BUYER_CATS[catId];
  return entry ? entry[lang] || entry.en : catId;
}

export function translateDynamicText(text, lang = "en") {
  if (!text || lang === "en") return text;
  if (PHRASE_MAP[text]?.[lang]) return PHRASE_MAP[text][lang];

  // Replace crop names at the start of strings like "Rice (Sona Masuri BPT 5204)"
  let out = String(text);
  for (const map of Object.values(CROP_NAMES)) {
    const regex = new RegExp(`\\b${map.en}\\b`, "i");
    if (regex.test(out) && map[lang]) {
      out = out.replace(regex, map[lang]);
      break;
    }
  }
  return out;
}
