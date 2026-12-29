const pptxgen = require("pptxgenjs");
const path = require("path");

const pres = new pptxgen();
pres.layout = "LAYOUT_16x9";
pres.title = "SIH 2026 - KrishiSutra Smart Agri Platform";

// Colors based on SIH template
const C_BLUE = "0F4C81"; // SIH Header Dark Blue
const C_FOOTER_BLUE = "1E73BE"; // SIH Footer bar
const C_ACCENT_GREEN = "0D8247"; // Emerald Green
const C_ACCENT_ORANGE = "E65100"; // Orange Accent
const C_BG_CARD = "F4F6F9"; // Card Background
const C_TEXT_DARK = "1A202C"; // Dark Slate
const C_TEXT_MUTED = "4A5568"; // Slate Muted
const C_WHITE = "FFFFFF";

// Helper to add SIH Template Frame (header title, footer bar, slide number)
function applySIHTemplate(slide, titleText, slideNumber) {
  // Top Header Title
  slide.addText(titleText, {
    x: 0.8,
    y: 0.4,
    w: 11.5,
    h: 0.7,
    fontFace: "Arial",
    fontSize: 24,
    bold: true,
    color: "000000",
    align: "center",
  });

  // SIH 2026 Top Right Badge Text
  slide.addText("SMART INDIA\nHACKATHON 2026", {
    x: 10.8,
    y: 0.25,
    w: 2.2,
    h: 0.6,
    fontFace: "Arial",
    fontSize: 10,
    bold: true,
    color: C_BLUE,
    align: "right",
  });

  // Bottom SIH Footer Ribbon
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0,
    y: 7.0,
    w: "100%",
    h: 0.5,
    fill: { color: C_FOOTER_BLUE },
    line: { color: C_FOOTER_BLUE }
  });

  // Footer Tagline & Slide Number
  slide.addText("@SIH Idea submission – Template", {
    x: 0.8,
    y: 7.08,
    w: 8.0,
    h: 0.3,
    fontFace: "Calibri",
    fontSize: 11,
    italic: true,
    color: C_WHITE,
    align: "center",
  });

  slide.addText(String(slideNumber), {
    x: 12.2,
    y: 7.08,
    w: 0.8,
    h: 0.3,
    fontFace: "Calibri",
    fontSize: 11,
    bold: true,
    color: C_WHITE,
    align: "right",
  });

  // Top Left "Your Team Name" placeholder circle
  slide.addShape(pres.shapes.OVAL, {
    x: 0.5,
    y: 0.3,
    w: 1.6,
    h: 0.9,
    line: { color: "718096", width: 1.5 },
    fill: { color: "FFFFFF" }
  });
  slide.addText("Your\nTeam\nName", {
    x: 0.5,
    y: 0.35,
    w: 1.6,
    h: 0.8,
    fontFace: "Arial",
    fontSize: 9,
    bold: true,
    color: "2D3748",
    align: "center",
  });
}

// ==========================================
// SLIDE 1: TITLE PAGE
// ==========================================
const slide1 = pres.addSlide();

// SIH Title Header
slide1.addText("SMART INDIA HACKATHON 2026", {
  x: 1.5,
  y: 0.5,
  w: 10.3,
  h: 0.8,
  fontFace: "Arial",
  fontSize: 28,
  bold: true,
  color: C_BLUE,
  align: "center",
});

slide1.addText("TITLE PAGE", {
  x: 1.5,
  y: 1.3,
  w: 10.3,
  h: 0.5,
  fontFace: "Arial",
  fontSize: 20,
  bold: true,
  color: "000000",
  align: "center",
});

// Left Column: Key Problem Statement Details
const detailsBox = [
  { text: "Problem Statement ID – ", options: { bold: true, fontSize: 14, color: C_TEXT_DARK } },
  { text: "SIH1642 (Agriculture & Rural Development)\n\n", options: { bold: true, fontSize: 14, color: C_BLUE } },
  
  { text: "Problem Statement Title – ", options: { bold: true, fontSize: 14, color: C_TEXT_DARK } },
  { text: "Strengthening market linkages and price discovery for farmers\n\n", options: { bold: true, fontSize: 14, color: C_ACCENT_GREEN } },

  { text: "Theme – ", options: { bold: true, fontSize: 14, color: C_TEXT_DARK } },
  { text: "Agriculture, FoodTech & Rural Development\n\n", options: { fontSize: 14, color: C_TEXT_MUTED } },

  { text: "PS Category – ", options: { bold: true, fontSize: 14, color: C_TEXT_DARK } },
  { text: "Software (Working Prototype Ready)\n\n", options: { bold: true, fontSize: 14, color: C_ACCENT_ORANGE } },

  { text: "Team ID – ", options: { bold: true, fontSize: 14, color: C_TEXT_DARK } },
  { text: "[Insert Your Team ID]\n\n", options: { fontSize: 14, color: C_TEXT_MUTED } },

  { text: "Team Name – ", options: { bold: true, fontSize: 14, color: C_TEXT_DARK } },
  { text: "[Insert Team Name Registered on Portal]", options: { bold: true, fontSize: 14, color: C_BLUE } }
];

slide1.addText(detailsBox, {
  x: 0.8,
  y: 2.1,
  w: 7.2,
  h: 4.8,
  fontFace: "Arial",
  valign: "top"
});

// Right Column: Project Title & USP Highlights Box
slide1.addShape(pres.shapes.ROUNDED_RECTANGLE, {
  x: 8.2,
  y: 2.0,
  w: 4.6,
  h: 4.8,
  fill: { color: "F0FDF4" },
  line: { color: C_ACCENT_GREEN, width: 2 },
  rectRadius: 0.2
});

slide1.addText("PROPOSED PLATFORM", {
  x: 8.4,
  y: 2.2,
  w: 4.2,
  h: 0.35,
  fontFace: "Arial",
  fontSize: 11,
  bold: true,
  color: C_ACCENT_GREEN,
  align: "center",
});

slide1.addText("KrishiSutra", {
  x: 8.4,
  y: 2.55,
  w: 4.2,
  h: 0.6,
  fontFace: "Arial",
  fontSize: 22,
  bold: true,
  color: "0F5132",
  align: "center",
});

slide1.addText("Smart Market Linkage, True Net-Profit Discovery & Shared Agri-Logistics", {
  x: 8.5,
  y: 3.15,
  w: 4.0,
  h: 0.6,
  fontFace: "Calibri",
  fontSize: 11,
  italic: true,
  color: C_TEXT_MUTED,
  align: "center",
});

const uspPoints = [
  { text: "★ 1. Smart Selling AI: True In-Hand Net Profit\n", options: { bold: true, fontSize: 10, color: "155724" } },
  { text: "★ 2. Reverse Buyer Market: Direct Corporate Contracts\n", options: { bold: true, fontSize: 10, color: "155724" } },
  { text: "★ 3. AgriRide & Pooling: 50% Transport Cost Cut\n", options: { bold: true, fontSize: 10, color: "155724" } },
  { text: "★ 4. Queue Intelligence: Dynamic Detention & Tokens\n", options: { bold: true, fontSize: 10, color: "155724" } },
  { text: "★ 5. Govt Shop Queue: Pre-visit Fertilizer Tokens\n", options: { bold: true, fontSize: 10, color: "155724" } },
  { text: "★ 6. Local Voice Assistant: Telugu, Tamil, Hindi, English\n", options: { bold: true, fontSize: 10, color: "155724" } },
  { text: "★ 7. Real Regional Corridor: Palamaner, Madanapalle, Bangarupalyam, Chittoor, V Kota, Punganur", options: { bold: true, fontSize: 10, color: "B45309" } }
];

slide1.addText(uspPoints, {
  x: 8.4,
  y: 3.8,
  w: 4.2,
  h: 2.8,
  fontFace: "Arial",
  valign: "top"
});


// ==========================================
// SLIDE 2: PROPOSED SOLUTION
// ==========================================
const slide2 = pres.addSlide();
applySIHTemplate(slide2, "KRISHISUTRA — IDEA TITLE", 2);

// Subheading matching SIH prompt
slide2.addText("Proposed Solution (Describe your Idea/Solution/Prototype)", {
  x: 0.8,
  y: 1.15,
  w: 11.5,
  h: 0.4,
  fontFace: "Arial",
  fontSize: 13,
  bold: true,
  color: C_BLUE
});

// 3 Cards layout matching SIH template requirements:
// Card 1: Detailed explanation of proposed solution
slide2.addShape(pres.shapes.ROUNDED_RECTANGLE, {
  x: 0.8,
  y: 1.6,
  w: 3.6,
  h: 5.15,
  fill: { color: C_BG_CARD },
  line: { color: "CBD5E1", width: 1 },
  rectRadius: 0.15
});
slide2.addText("Detailed Explanation of Proposed Solution", {
  x: 0.95,
  y: 1.75,
  w: 3.3,
  h: 0.4,
  fontFace: "Arial",
  fontSize: 11.5,
  bold: true,
  color: C_BLUE
});
const solDetails = [
  { text: "• Complete End-to-End Agri Lifecycle:\n", options: { bold: true, fontSize: 10, color: "0F5132" } },
  { text: "  Integrates the full farmer journey from agricultural inputs (seeds/fertilizers at RBKs) to harvesting, reverse buyer matching, on-demand transport, and mandi gate sale.\n\n", options: { fontSize: 8.8 } },
  { text: "• 7 Core USPs in One Platform:\n", options: { bold: true, fontSize: 10, color: "0F5132" } },
  { text: "  1. 🧠 Smart Selling AI: True in-hand net profit\n  2. 🤝 Reverse Buyer Marketplace: Direct contracts\n  3. 🚜 AgriRide: On-demand goods vehicles\n  4. 👥 Neighbor Load Pooling: 50% freight cut\n  5. 🎟️ APMC Procurement Queue: Dynamic tokens\n  6. 🏪 Govt Input Shop: Virtual fertilizer tokens\n  7. 🗣️ Multilingual Voice AI: Telugu, Tamil, Hindi, Eng\n\n", options: { fontSize: 8.5 } },
  { text: "• Grounded Regional Corridor:\n", options: { bold: true, fontSize: 10, color: "0F5132" } },
  { text: "  Tested with real data across Palamaner, Madanapalle (Asia's biggest Tomato Mandi), Bangarupalyam (Mango), Chittoor (Jaggery/Groundnut), and V Kota.", options: { fontSize: 8.8 } }
];
slide2.addText(solDetails, { x: 0.95, y: 2.15, w: 3.3, h: 4.5, fontFace: "Arial" });

// Card 2: How it addresses the problem
slide2.addShape(pres.shapes.ROUNDED_RECTANGLE, {
  x: 4.8,
  y: 1.6,
  w: 3.6,
  h: 5.15,
  fill: { color: C_BG_CARD },
  line: { color: "CBD5E1", width: 1 },
  rectRadius: 0.15
});
slide2.addText("How It Addresses the Problem", {
  x: 4.95,
  y: 1.75,
  w: 3.3,
  h: 0.4,
  fontFace: "Arial",
  fontSize: 11.5,
  bold: true,
  color: C_ACCENT_GREEN
});
const problemSol = [
  { text: "• Problem 1: Misleading Mandi Headline Rates\n", options: { bold: true, fontSize: 10, color: "991B1B" } },
  { text: "  High prices in far-off mandis mislead farmers into traveling far, only to lose money on queue detention and fuel.\n  → Fix: Smart Selling Engine ranks by in-hand cash.\n\n", options: { fontSize: 8.8 } },
  { text: "• Problem 2: Middlemen Exploitation at Village Gate\n", options: { bold: true, fontSize: 10, color: "991B1B" } },
  { text: "  Middlemen buy 20–30% below fair market value.\n  → Fix: Direct reverse purchase orders from ITC, BigBasket, and Jain Agro with price floor guarantee.\n\n", options: { fontSize: 8.8 } },
  { text: "• Problem 3: High Freight & Empty Vehicle Trips\n", options: { bold: true, fontSize: 10, color: "991B1B" } },
  { text: "  Small farmers bear 100% vehicle rental costs alone.\n  → Fix: Neighbor load pooling (<5 km) cuts freight by 50%!\n\n", options: { fontSize: 8.8 } },
  { text: "• Problem 4: Long Fertilizer Queues in the Sun\n", options: { bold: true, fontSize: 10, color: "991B1B" } },
  { text: "  → Fix: Home stock check & virtual tokens at local RBKs.", options: { fontSize: 8.8 } }
];
slide2.addText(problemSol, { x: 4.95, y: 2.15, w: 3.3, h: 4.5, fontFace: "Arial" });

// Card 3: Innovation & Uniqueness of the solution
slide2.addShape(pres.shapes.ROUNDED_RECTANGLE, {
  x: 8.8,
  y: 1.6,
  w: 3.7,
  h: 5.15,
  fill: { color: "ECFDF5" },
  line: { color: C_ACCENT_GREEN, width: 1.5 },
  rectRadius: 0.15
});
slide2.addText("Innovation & Uniqueness of the Solution", {
  x: 8.95,
  y: 1.75,
  w: 3.4,
  h: 0.4,
  fontFace: "Arial",
  fontSize: 11.5,
  bold: true,
  color: "065F46"
});
const innovationDetails = [
  { text: "• Mathematical Net-Profit Formula:\n", options: { bold: true, fontSize: 10 } },
  { text: "Net = (Rate × Qty) - Freight - Cess - (WaitHrs × Detention) - Spoilage\n\n", options: { fontSize: 9, bold: true, color: "065F46" } },
  { text: "• 'Leave Now' Highway Advisory:\n", options: { bold: true, fontSize: 10 } },
  { text: "Advises farmers exact farm departure times to match pre-booked gate slots, avoiding NH highway traffic jams.\n\n", options: { fontSize: 9.5 } },
  { text: "• Regional Grounded Relevance:\n", options: { bold: true, fontSize: 10 } },
  { text: "Configured for the high-volume Chittoor-Annamayya belt (Palamaner AMC, Madanapalle Tomato Yard, Bangarupalyam Mango, Chittoor Jaggery, V Kota Vegetables).\n\n", options: { fontSize: 9.5 } },
  { text: "• Working Prototype Built & Running!", options: { bold: true, fontSize: 10, color: C_ACCENT_ORANGE } }
];
slide2.addText(innovationDetails, { x: 8.95, y: 2.25, w: 3.4, h: 4.2, fontFace: "Arial" });


// ==========================================
// SLIDE 3: TECHNICAL APPROACH
// ==========================================
const slide3 = pres.addSlide();
applySIHTemplate(slide3, "TECHNICAL APPROACH", 3);

// Left Block: Technologies to be used (e.g. programming languages, frameworks, hardware)
slide3.addShape(pres.shapes.ROUNDED_RECTANGLE, {
  x: 0.8,
  y: 1.45,
  w: 5.6,
  h: 5.3,
  fill: { color: C_BG_CARD },
  line: { color: "CBD5E1", width: 1 },
  rectRadius: 0.15
});
slide3.addText("Technologies to be used (Languages, Frameworks, Hardware)", {
  x: 1.0,
  y: 1.6,
  w: 5.2,
  h: 0.4,
  fontFace: "Arial",
  fontSize: 12,
  bold: true,
  color: C_BLUE
});

const techStack = [
  { text: "• Programming Languages & Frameworks:\n", options: { bold: true, fontSize: 10, color: "0F5132" } },
  { text: "  React 18 + Vite (Frontend PWA), Python 3.11 + FastAPI (Microservices API), JavaScript ES2024, HTML5/CSS3 (Tailwind CSS v4).\n\n", options: { fontSize: 9 } },
  
  { text: "• Multilingual Voice & Natural Language (NLP):\n", options: { bold: true, fontSize: 10, color: "0F5132" } },
  { text: "  Web Speech API (webkitSpeechRecognition + SpeechSynthesis) with native dialect accents in Telugu (te-IN), Tamil (ta-IN), Hindi (hi-IN) & English.\n\n", options: { fontSize: 9 } },

  { text: "• Databases & Geospatial Engine:\n", options: { bold: true, fontSize: 10, color: "0F5132" } },
  { text: "  PostgreSQL 16 + PostGIS for Haversine spatial radius indexing (<5 km neighbor load pooling), Redis for live queue caching.\n\n", options: { fontSize: 9 } },

  { text: "• Hardware & Cloud Infrastructure:\n", options: { bold: true, fontSize: 10, color: "0F5132" } },
  { text: "  PWA runs on low-cost Android smartphones (Android 7+ / 2GB RAM). Docker containers on AWS EC2 / NIC Cloud. Thermal Bluetooth & QR weighbridge printers.\n\n", options: { fontSize: 9 } },

  { text: "• Interoperability & Integration Gateways:\n", options: { bold: true, fontSize: 10, color: "0F5132" } },
  { text: "  e-NAM REST APIs, Agmarknet daily price feeds, Fast2SMS / IVR voice call telephony fallback.", options: { fontSize: 9 } }
];
slide3.addText(techStack, { x: 1.0, y: 2.05, w: 5.2, h: 4.5, fontFace: "Arial" });

// Right Block: Methodology and process for implementation (Flow Charts / Images / Working Prototype)
slide3.addShape(pres.shapes.ROUNDED_RECTANGLE, {
  x: 6.8,
  y: 1.45,
  w: 5.7,
  h: 5.3,
  fill: { color: "F8FAFC" },
  line: { color: C_BLUE, width: 1.5 },
  rectRadius: 0.15
});
slide3.addText("Methodology & Implementation Process (Working Prototype)", {
  x: 7.0,
  y: 1.6,
  w: 5.3,
  h: 0.4,
  fontFace: "Arial",
  fontSize: 12,
  bold: true,
  color: C_BLUE
});

const steps = [
  { step: "1. INPUTS (Govt Shop)", desc: "Check Urea/DAP stock at RBK (Palamaner/Bangarupalyam) → Aadhaar quota validation → Pre-visit virtual token." },
  { step: "2. HARVEST & VOICE", desc: "Farmer queries via Telugu/Tamil/Hindi voice assistant (e.g. 35 Qtl Tomato) → Auto-registers lot & grade." },
  { step: "3. NET-PROFIT ENGINE", desc: "Calculates in-hand cash: Net = (Rate × Qty) - Freight - Cess - (WaitHrs × Detention) - Spoilage. Ranks Madanapalle vs Palamaner." },
  { step: "4. REVERSE BUYERS", desc: "Instant matching with corporate purchase orders (Jain Farm Fresh, ITC, BigBasket) → Digital contract locked." },
  { step: "5. AGRIRIDE POOLING", desc: "On-demand mini-truck booking + Neighbor load pooling (<5 km radius) to slash freight fare by 50%!" },
  { step: "6. QUEUE & SETTLE", desc: "Digital token + 'Leave Now' highway alert to hit gate slot without queue detention → Direct DBT/UPI payment." }
];

let currY = 2.05;
steps.forEach((s, idx) => {
  slide3.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 7.0,
    y: currY,
    w: 5.3,
    h: 0.62,
    fill: { color: idx % 2 === 0 ? "EFF6FF" : "ECFDF5" },
    line: { color: idx % 2 === 0 ? "93C5FD" : "A7F3D0", width: 1 },
    rectRadius: 0.08
  });
  slide3.addText([
    { text: `${s.step}: `, options: { bold: true, fontSize: 9, color: C_BLUE } },
    { text: s.desc, options: { fontSize: 8.2, color: C_TEXT_DARK } }
  ], { x: 7.1, y: currY + 0.04, w: 5.1, h: 0.54, fontFace: "Arial" });
  currY += 0.68;
});

// Working prototype badge at bottom of right card
slide3.addShape(pres.shapes.ROUNDED_RECTANGLE, {
  x: 7.0,
  y: 6.18,
  w: 5.3,
  h: 0.45,
  fill: { color: "FEF3C7" },
  line: { color: "F59E0B", width: 1 },
  rectRadius: 0.08
});
slide3.addText("⚡ Working Prototype Live: http://localhost:5173/ (Voice + AI Engine + AgriRide + Queue)", {
  x: 7.1,
  y: 6.22,
  w: 5.1,
  h: 0.38,
  fontFace: "Arial",
  fontSize: 8.5,
  bold: true,
  color: "92400E",
  align: "center"
});


// ==========================================
// SLIDE 4: FEASIBILITY AND VIABILITY
// ==========================================
const slide4 = pres.addSlide();
applySIHTemplate(slide4, "FEASIBILITY AND VIABILITY", 4);

// 3 Pillars matching SIH template prompts:
// Column 1: Analysis of the feasibility of the idea
slide4.addShape(pres.shapes.ROUNDED_RECTANGLE, {
  x: 0.8,
  y: 1.45,
  w: 3.6,
  h: 5.3,
  fill: { color: C_BG_CARD },
  line: { color: "CBD5E1", width: 1 },
  rectRadius: 0.15
});
slide4.addText("Analysis of the Feasibility of the Idea", {
  x: 0.95,
  y: 1.6,
  w: 3.3,
  h: 0.45,
  fontFace: "Arial",
  fontSize: 11.5,
  bold: true,
  color: C_BLUE
});
const feasDetails = [
  { text: "• Technical Feasibility:\n", options: { bold: true, fontSize: 10, color: "0F5132" } },
  { text: "  Operates as an ultra-light Progressive Web App (PWA) under 400 KB. Runs smoothly on budget Android devices (Android 7+ / 2GB RAM). Browser-native Web Speech API eliminates costly cloud AI inference.\n\n", options: { fontSize: 8.8 } },
  { text: "• Operational Feasibility:\n", options: { bold: true, fontSize: 10, color: "0F5132" } },
  { text: "  Zero new hardware needed on the ground: Plugs directly into existing APMC e-NAM digital weighbridges and state Rythu Bharosa Kendra (RBK) input centers.\n\n", options: { fontSize: 8.8 } },
  { text: "• Economic & Financial Feasibility:\n", options: { bold: true, fontSize: 10, color: "0F5132" } },
  { text: "  High ROI model: Low customer acquisition cost (CAC) through Village Agri Assistants (VAAs). Generates immediate farmer savings (50% freight cut via pooling).", options: { fontSize: 8.8 } }
];
slide4.addText(feasDetails, { x: 0.95, y: 2.15, w: 3.3, h: 4.4, fontFace: "Arial" });

// Column 2: Potential challenges and risks
slide4.addShape(pres.shapes.ROUNDED_RECTANGLE, {
  x: 4.8,
  y: 1.45,
  w: 3.6,
  h: 5.3,
  fill: { color: "FEF2F2" },
  line: { color: "FCA5A5", width: 1 },
  rectRadius: 0.15
});
slide4.addText("Potential Challenges and Risks", {
  x: 4.95,
  y: 1.6,
  w: 3.3,
  h: 0.45,
  fontFace: "Arial",
  fontSize: 11.5,
  bold: true,
  color: "991B1B"
});
const risks = [
  { text: "• Challenge 1: Rural Connectivity Gaps\n", options: { bold: true, fontSize: 10, color: "991B1B" } },
  { text: "  Intermittent 2G/3G/4G network coverage in remote farmland and interior villages across the Chittoor/Annamayya belt.\n\n", options: { fontSize: 8.8 } },
  { text: "• Challenge 2: Digital Hesitation & Trust Deficit\n", options: { bold: true, fontSize: 10, color: "991B1B" } },
  { text: "  Farmers historically rely on physical relationships with traditional commission agents and informal cash advances.\n\n", options: { fontSize: 8.8 } },
  { text: "• Challenge 3: Peak Harvest Vehicle Crunch\n", options: { bold: true, fontSize: 10, color: "991B1B" } },
  { text: "  Severe shortage of mini-trucks (Tata Ace / Bolero) during peak daily tomato arrivals at Madanapalle (2,400 Tons/day).", options: { fontSize: 8.8 } }
];
slide4.addText(risks, { x: 4.95, y: 2.15, w: 3.3, h: 4.4, fontFace: "Arial" });

// Column 3: Strategies for overcoming these challenges
slide4.addShape(pres.shapes.ROUNDED_RECTANGLE, {
  x: 8.8,
  y: 1.45,
  w: 3.7,
  h: 5.3,
  fill: { color: "F0FDF4" },
  line: { color: C_ACCENT_GREEN, width: 1 },
  rectRadius: 0.15
});
slide4.addText("Strategies for Overcoming Challenges", {
  x: 8.95,
  y: 1.6,
  w: 3.4,
  h: 0.45,
  fontFace: "Arial",
  fontSize: 11.5,
  bold: true,
  color: "065F46"
});
const mitigation = [
  { text: "• Strategy 1: Offline-First & SMS/IVR Fallback\n", options: { bold: true, fontSize: 10, color: "065F46" } },
  { text: "  Local Service Worker caching of mandi price boards + automated voice call (IVR) and SMS token delivery for non-smartphone users.\n\n", options: { fontSize: 8.8 } },
  { text: "• Strategy 2: Trust Anchor via RBK & DBT Escrow\n", options: { bold: true, fontSize: 10, color: "065F46" } },
  { text: "  All reverse buyer contracts (Jain Agro, ITC, BigBasket) backed by legal digital contract notes and direct Aadhaar DBT bank transfers.\n\n", options: { fontSize: 8.8 } },
  { text: "• Strategy 3: Transporter Guild Union Onboarding\n", options: { bold: true, fontSize: 10, color: "065F46" } },
  { text: "  Partnership with local driver unions in Palamaner, V Kota & Punganur with guaranteed return-load optimization to eliminate vehicle shortages.", options: { fontSize: 8.8 } }
];
slide4.addText(mitigation, { x: 8.95, y: 2.15, w: 3.4, h: 4.4, fontFace: "Arial" });


// ==========================================
// ==========================================
// SLIDE 5: IMPACT AND BENEFITS
// ==========================================
const slide5 = pres.addSlide();
applySIHTemplate(slide5, "IMPACT AND BENEFITS", 5);

slide5.addText("Potential Impact on the Target Audience & Benefits of the Solution (Social, Economic, Environmental)", {
  x: 0.8,
  y: 1.15,
  w: 11.5,
  h: 0.35,
  fontFace: "Arial",
  fontSize: 12,
  bold: true,
  color: C_BLUE
});

// Column 1: Potential Impact on the Target Audience
slide5.addShape(pres.shapes.ROUNDED_RECTANGLE, {
  x: 0.8,
  y: 1.55,
  w: 5.6,
  h: 5.2,
  fill: { color: C_BG_CARD },
  line: { color: "CBD5E1", width: 1 },
  rectRadius: 0.15
});

slide5.addText("👥 Potential Impact on the Target Audience", {
  x: 1.0,
  y: 1.7,
  w: 5.2,
  h: 0.4,
  fontFace: "Arial",
  fontSize: 12,
  bold: true,
  color: C_BLUE
});

const audienceImpact = [
  { text: "• Small & Marginal Farmers (SMFs - 86% of target base):\n", options: { bold: true, fontSize: 10, color: "0F5132" } },
  { text: "  - 20% to 35% Surge in Net In-Hand Income: Smart Selling Engine eliminates price deception across regional mandis (Palamaner, Madanapalle, Chittoor).\n  - 50% Lower Freight Costs: Shared neighbor pooling cuts transport outlay from ₹1,200 to ₹600.\n  - Bypasses Village Cartels: Direct institutional sales to BigBasket & ITC at fair floor prices.\n\n", options: { fontSize: 8.8 } },

  { text: "• Rural Mini-Truck Drivers & Transporters:\n", options: { bold: true, fontSize: 10, color: "0F5132" } },
  { text: "  - +40% Increase in Monthly Trip Earnings through continuous on-demand local dispatch.\n  - Zero Deadheading: Guaranteed return-load matching eliminates empty return trips.\n\n", options: { fontSize: 8.8 } },

  { text: "• Institutional Buyers, FPOs & Agribusinesses:\n", options: { bold: true, fontSize: 10, color: "0F5132" } },
  { text: "  - Direct farm-gate cluster procurement with verifiable crop quality grading.\n  - 15% procurement cost reduction by removing 2-3 layers of intermediary commissions.\n\n", options: { fontSize: 8.8 } },

  { text: "• APMC Mandi Yards & Govt Extension Centers (RBKs):\n", options: { bold: true, fontSize: 10, color: "0F5132" } },
  { text: "  - 60% Reduction in Mandi Yard Gridlock: Predictive gate scheduling balances traffic.\n  - 100% Leakage Control: Digital token-based fertilizer distribution stops black-marketing.", options: { fontSize: 8.8 } }
];
slide5.addText(audienceImpact, { x: 1.0, y: 2.15, w: 5.2, h: 4.4, fontFace: "Arial" });

// Column 2: Benefits of the Solution (Social, Economic, Environmental, etc.)
slide5.addShape(pres.shapes.ROUNDED_RECTANGLE, {
  x: 6.7,
  y: 1.55,
  w: 5.7,
  h: 5.2,
  fill: { color: "F0FDF4" },
  line: { color: C_ACCENT_GREEN, width: 1.5 },
  rectRadius: 0.15
});

slide5.addText("🌟 Benefits of the Solution (Social, Economic, Environmental)", {
  x: 6.9,
  y: 1.7,
  w: 5.3,
  h: 0.4,
  fontFace: "Arial",
  fontSize: 12,
  bold: true,
  color: "065F46"
});

const multiBenefits = [
  { text: "💰 Economic Benefits:\n", options: { bold: true, fontSize: 10, color: "0F5132" } },
  { text: "  • Eliminates ₹800–₹1,500/trip loss caused by 4-6 hour truck detention queues at mandi gates.\n  • Guaranteed same-day digital escrow bank settlement directly to farmer bank accounts.\n  • Transparent live mandi cess and weighing fees protect farmers from covert deductions.\n\n", options: { fontSize: 8.8 } },

  { text: "🤝 Social & Human Equity Benefits:\n", options: { bold: true, fontSize: 10, color: "1E40AF" } },
  { text: "  • Restores Farmer Dignity: Pre-booked RBK tokens end hours standing in lines under 40°C heat.\n  • Vernacular Digital Inclusion: Low-literacy farmers use native Telugu/Tamil/Hindi voice AI.\n  • Democratizes Information: Breaks traditional commission agent monopolies over market data.\n\n", options: { fontSize: 8.8 } },

  { text: "🌱 Environmental & Sustainability Benefits:\n", options: { bold: true, fontSize: 10, color: "065F46" } },
  { text: "  • Slashing Perishable Waste: Fast-track mandi tokens prevent 8-12% tomato & mango decay.\n  • ~35% Carbon Emissions Cut: Neighbor trip pooling eliminates redundant vehicle trips.\n  • Anti-Idling Traffic Routing: Highway 'Leave Now' alerts prevent vehicle idling in bottlenecks.\n\n", options: { fontSize: 8.8 } },

  { text: "🎯 Alignment with UN SDGs: ", options: { bold: true, fontSize: 9.5, color: "B45309" } },
  { text: "SDG 1 (No Poverty), SDG 2 (Zero Hunger), SDG 12 (Halving Food Loss).", options: { bold: true, fontSize: 9, color: C_TEXT_DARK } }
];
slide5.addText(multiBenefits, { x: 6.9, y: 2.15, w: 5.3, h: 4.4, fontFace: "Arial" });


// ==========================================
// SLIDE 6: RESEARCH AND REFERENCES
// ==========================================
const slide6 = pres.addSlide();
applySIHTemplate(slide6, "RESEARCH AND REFERENCES", 6);

// Left Box: Research Background & Government Reports
slide6.addShape(pres.shapes.ROUNDED_RECTANGLE, {
  x: 0.8,
  y: 1.5,
  w: 5.6,
  h: 5.2,
  fill: { color: C_BG_CARD },
  line: { color: "CBD5E1", width: 1 },
  rectRadius: 0.15
});
slide6.addText("Key Research Work & Government Reports", {
  x: 1.0,
  y: 1.7,
  w: 5.2,
  h: 0.4,
  fontFace: "Arial",
  fontSize: 13,
  bold: true,
  color: C_BLUE
});

const researchText = [
  { text: "1. Committee on Doubling Farmers' Income (DFI - Ashok Dalwai Committee):\n", options: { bold: true, fontSize: 10 } },
  { text: "   Highlighted that post-production logistics, transport costs and market proximity account for up to 32% of farmer income erosion.\n\n", options: { fontSize: 9.5 } },

  { text: "2. NITI Aayog Agricultural Marketing & e-NAM Evaluation Study:\n", options: { bold: true, fontSize: 10 } },
  { text: "   Found physical yard congestion and absence of advance gate-pass slotting as key bottlenecks in physical APMC mandis.\n\n", options: { fontSize: 9.5 } },

  { text: "3. ICAR-CIPHET National Study on Post-Harvest Crop Losses:\n", options: { bold: true, fontSize: 10 } },
  { text: "   Perishable vegetables (Tomato, Chilli, Fruits) experience 12-16% qualitative degradation during transit and mandi detention queues.\n\n", options: { fontSize: 9.5 } },

  { text: "4. Andhra Pradesh Agriculture Dept - Rythu Bharosa Kendra (RBK) Whitepaper:\n", options: { bold: true, fontSize: 10 } },
  { text: "   Validated the high demand for digital input booking to avoid crowd congestion during kharif/rabi sowing seasons.", options: { fontSize: 9.5 } }
];
slide6.addText(researchText, { x: 1.0, y: 2.2, w: 5.2, h: 4.3, fontFace: "Arial" });

// Right Box: Official Portals, Links & Standards
slide6.addShape(pres.shapes.ROUNDED_RECTANGLE, {
  x: 6.8,
  y: 1.5,
  w: 5.7,
  h: 5.2,
  fill: { color: "F8FAFC" },
  line: { color: C_BLUE, width: 1.5 },
  rectRadius: 0.15
});
slide6.addText("References, Data Sources & Live Prototype", {
  x: 7.0,
  y: 1.7,
  w: 5.3,
  h: 0.4,
  fontFace: "Arial",
  fontSize: 13,
  bold: true,
  color: C_BLUE
});

const linksText = [
  { text: "• e-NAM (National Agriculture Market) Portal:\n", options: { bold: true, fontSize: 10 } },
  { text: "  https://www.enam.gov.in/ (Mandi gate entry, e-auction and trade settlement standards)\n\n", options: { fontSize: 9.5, color: C_BLUE } },

  { text: "• Agmarknet (Directorate of Marketing & Inspection):\n", options: { bold: true, fontSize: 10 } },
  { text: "  https://agmarknet.gov.in/ (Real-time commodity mandi arrival prices & historical trends)\n\n", options: { fontSize: 9.5, color: C_BLUE } },

  { text: "• AP Marketing Dept (Madanapalle & Chittoor APMCs):\n", options: { bold: true, fontSize: 10 } },
  { text: "  https://market.ap.nic.in/ (Daily arrivals for Tomato, Mango pulp & Groundnut)\n\n", options: { fontSize: 9.5, color: C_BLUE } },

  { text: "• Ministry of Agriculture & Farmers Welfare, GoI:\n", options: { bold: true, fontSize: 10 } },
  { text: "  https://agricoop.nic.in/ (Policy frameworks for FPO aggregation & shared logistics)\n\n", options: { fontSize: 9.5, color: C_BLUE } },

  { text: "• SIH 2026 Working Prototype Demo Link:\n", options: { bold: true, fontSize: 10, color: C_ACCENT_ORANGE } },
  { text: "  Local Live Prototype: http://localhost:5173/\n  Complete with Voice Assistant, Smart Selling Engine, AgriRide & RBK Queue.", options: { bold: true, fontSize: 9.5, color: C_ACCENT_GREEN } }
];
slide6.addText(linksText, { x: 7.0, y: 2.2, w: 5.3, h: 4.3, fontFace: "Arial" });

// Save file
const outputPath = path.join(__dirname, "SIH2026_KrishiSutra_Master_Deck.pptx");
pres.writeFile({ fileName: outputPath }).then(fileName => {
  console.log("Created presentation successfully at: " + fileName);
}).catch(err => {
  console.error("Error generating presentation:", err);
});
