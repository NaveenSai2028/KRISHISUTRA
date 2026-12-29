const fs = require("fs");
const path = require("path");

const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900" style="background:#ffffff; font-family: 'Segoe UI', Arial, sans-serif;">
  <defs>
    <!-- Drop Shadow Filters -->
    <filter id="shadow" x="-5%" y="-5%" width="110%" height="115%" filterUnits="userSpaceOnUse">
      <feDropShadow dx="0" dy="3" stdDeviation="3" flood-opacity="0.12"/>
    </filter>
    <filter id="glow-orange" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="#ea580c" flood-opacity="0.2"/>
    </filter>
    
    <!-- Arrow Markers -->
    <marker id="arrow-orange" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 8 5 L 0 9 z" fill="#ea580c"/>
    </marker>
    <marker id="arrow-blue" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 8 5 L 0 9 z" fill="#0284c7"/>
    </marker>
    <marker id="arrow-green" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 8 5 L 0 9 z" fill="#16a34a"/>
    </marker>
    <marker id="arrow-gray" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 8 5 L 0 9 z" fill="#64748b"/>
    </marker>
  </defs>

  <!-- ================= TOP HEADER ================= -->
  <!-- Left Team / Project Logo -->
  <g transform="translate(45, 25)">
    <rect width="170" height="54" rx="12" fill="#0f172a" filter="url(#shadow)"/>
    <text x="24" y="32" fill="#ffffff" font-size="16" font-weight="900" letter-spacing="1">🌾 RYTHU-SEVA</text>
    <text x="24" y="46" fill="#38bdf8" font-size="9" font-weight="700">KISANSETU SMART AI</text>
  </g>

  <!-- Center Title -->
  <text x="800" y="60" text-anchor="middle" font-size="34" font-weight="900" fill="#0f172a" letter-spacing="3">TECHNICAL APPROACH</text>

  <!-- Right SIH 2026 Logo Badge -->
  <g transform="translate(1380, 20)">
    <!-- Brain / SIH Logo Mockup -->
    <circle cx="28" cy="28" r="24" fill="#ffedd5" stroke="#ea580c" stroke-width="2"/>
    <text x="28" y="34" text-anchor="middle" font-size="18">💡</text>
    <text x="62" y="24" font-size="13" font-weight="900" fill="#0369a1">SMART INDIA</text>
    <text x="62" y="40" font-size="13" font-weight="900" fill="#0369a1">HACKATHON 2026</text>
  </g>

  <!-- Divider Line -->
  <line x1="45" y1="88" x2="1555" y2="88" stroke="#e2e8f0" stroke-width="1.5"/>

  <!-- ================= TOP DECISION FORK ================= -->
  <!-- Start Here Badge -->
  <g transform="translate(440, 105)" filter="url(#shadow)">
    <path d="M 0 0 L 120 0 L 140 22 L 120 44 L 0 44 L 15 22 Z" fill="#334155"/>
    <text x="65" y="28" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="800">🚀 Start Here</text>
  </g>

  <!-- Decision Main Box -->
  <g transform="translate(595, 105)" filter="url(#shadow)">
    <rect width="410" height="44" rx="22" fill="#0f172a"/>
    <text x="205" y="27" text-anchor="middle" fill="#f8fafc" font-size="15" font-weight="700">
      Farmer Intent: Input Requirement OR Produce Ready to Sell?
    </text>
  </g>

  <!-- Branching Connector Lines from Decision Box -->
  <!-- Branch 1: Left to Orange (Input / RBK Mode) -->
  <path d="M 640 149 L 640 185 L 290 185 L 290 215" fill="none" stroke="#ea580c" stroke-width="2.5" stroke-dasharray="4,4" marker-end="url(#arrow-orange)"/>
  <rect x="360" y="168" width="170" height="24" rx="12" fill="#ffedd5" stroke="#fdba74" stroke-width="1"/>
  <text x="445" y="184" text-anchor="middle" fill="#9a3412" font-size="11" font-weight="800">🏪 Need Urea / Seeds / Inputs</text>

  <!-- Branch 2: Center to Blue (Produce & AI Selling Mode) -->
  <path d="M 800 149 L 800 215" fill="none" stroke="#0284c7" stroke-width="2.5" stroke-dasharray="4,4" marker-end="url(#arrow-blue)"/>
  <rect x="710" y="168" width="180" height="24" rx="12" fill="#e0f2fe" stroke="#7dd3fc" stroke-width="1"/>
  <text x="800" y="184" text-anchor="middle" fill="#0369a1" font-size="11" font-weight="800">🌾 Produce Ready (Sell Engine)</text>

  <!-- Branch 3: Right to Green (AgriRide & Queue Mode) -->
  <path d="M 960 149 L 960 185 L 1310 185 L 1310 215" fill="none" stroke="#16a34a" stroke-width="2.5" stroke-dasharray="4,4" marker-end="url(#arrow-green)"/>
  <rect x="1070" y="168" width="190" height="24" rx="12" fill="#dcfce7" stroke="#86efac" stroke-width="1"/>
  <text x="1165" y="184" text-anchor="middle" fill="#14532d" font-size="11" font-weight="800">🚜 Need Transport & Load Pool</text>


  <!-- ================= LANE 1: INPUT & GOVT SHOP QUEUE (ORANGE LANE) ================= -->
  <!-- Outer Dotted Container -->
  <rect x="45" y="225" width="490" height="425" rx="18" fill="#fffaf5" stroke="#ea580c" stroke-width="2" stroke-dasharray="6,6"/>
  <rect x="65" y="212" width="220" height="26" rx="13" fill="#ea580c"/>
  <text x="175" y="229" text-anchor="middle" fill="#ffffff" font-size="12" font-weight="800">1. INPUT PROCUREMENT MODE</text>

  <!-- Step 1.1: Live Stock Check -->
  <g transform="translate(65, 250)" filter="url(#shadow)">
    <rect width="210" height="52" rx="12" fill="#ea580c"/>
    <text x="24" y="24" font-size="16">📲</text>
    <text x="50" y="25" fill="#ffffff" font-size="12" font-weight="800">Check Stock at Home</text>
    <text x="50" y="40" fill="#ffedd5" font-size="10">Palamaner/Bangarupalyam RBK</text>
  </g>

  <!-- Arrow Right -->
  <line x1="280" y1="276" x2="310" y2="276" stroke="#ea580c" stroke-width="2" marker-end="url(#arrow-orange)"/>

  <!-- Step 1.2: Select Bags -->
  <g transform="translate(315, 250)" filter="url(#shadow)">
    <rect width="200" height="52" rx="12" fill="#ea580c"/>
    <text x="20" y="24" font-size="16">📦</text>
    <text x="48" y="25" fill="#ffffff" font-size="12" font-weight="800">Select Input & Qty</text>
    <text x="48" y="40" fill="#ffedd5" font-size="10">Urea (45kg) / DAP (50kg) / Seeds</text>
  </g>

  <!-- Arrow Down -->
  <line x1="415" y1="305" x2="415" y2="335" stroke="#ea580c" stroke-width="2" marker-end="url(#arrow-orange)"/>

  <!-- Step 1.3: Aadhaar Verification -->
  <g transform="translate(295, 340)" filter="url(#shadow)">
    <rect width="220" height="52" rx="12" fill="#ea580c"/>
    <text x="20" y="24" font-size="16">🪪</text>
    <text x="48" y="25" fill="#ffffff" font-size="12" font-weight="800">Aadhaar Subsidy Quota</text>
    <text x="48" y="40" fill="#ffedd5" font-size="10">Max 5 Bags / Farmer Validation</text>
  </g>

  <!-- Arrow Left -->
  <line x1="290" y1="366" x2="260" y2="366" stroke="#ea580c" stroke-width="2" marker-end="url(#arrow-orange)"/>

  <!-- Step 1.4: Pre-Visit Digital Token -->
  <g transform="translate(65, 340)" filter="url(#shadow)">
    <rect width="190" height="52" rx="12" fill="#ea580c"/>
    <text x="18" y="24" font-size="16">🎟️</text>
    <text x="44" y="25" fill="#ffffff" font-size="12" font-weight="800">Pre-Visit Token</text>
    <text x="44" y="40" fill="#ffedd5" font-size="10">Token #RBK-PLM-042</text>
  </g>

  <!-- Arrow Down -->
  <line x1="160" y1="395" x2="160" y2="425" stroke="#ea580c" stroke-width="2" marker-end="url(#arrow-orange)"/>

  <!-- Step 1.5: Dynamic Wait & Time Slot -->
  <g transform="translate(65, 430)" filter="url(#shadow)">
    <rect width="210" height="52" rx="12" fill="#ea580c"/>
    <text x="20" y="24" font-size="16">⏱️</text>
    <text x="48" y="25" fill="#ffffff" font-size="12" font-weight="800">Dynamic Wait Time</text>
    <text x="48" y="40" fill="#ffedd5" font-size="10">Live: 4 Farmers Ahead (~12m)</text>
  </g>

  <!-- Arrow Right -->
  <line x1="280" y1="456" x2="310" y2="456" stroke="#ea580c" stroke-width="2" marker-end="url(#arrow-orange)"/>

  <!-- Step 1.6: Show QR at Counter -->
  <g transform="translate(315, 430)" filter="url(#shadow)">
    <rect width="200" height="52" rx="12" fill="#ea580c"/>
    <text x="20" y="24" font-size="16">🏁</text>
    <text x="48" y="25" fill="#ffffff" font-size="12" font-weight="800">Counter Clearance</text>
    <text x="48" y="40" fill="#ffedd5" font-size="10">Direct Pickup • No Sun Queue</text>
  </g>

  <!-- Arrow Down to Completion -->
  <line x1="415" y1="485" x2="415" y2="525" stroke="#ea580c" stroke-width="2" marker-end="url(#arrow-orange)"/>

  <!-- Lane 1 Completed Badge -->
  <g transform="translate(295, 530)" filter="url(#shadow)">
    <rect width="220" height="42" rx="21" fill="#ea580c"/>
    <text x="110" y="26" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="800">🌱 Input Mode Completed</text>
  </g>


  <!-- ================= LANE 2: PRODUCE SELLING & PRICE DISCOVERY (BLUE LANE) ================= -->
  <!-- Outer Dotted Container -->
  <rect x="555" y="225" width="490" height="635" rx="18" fill="#f8fbff" stroke="#0284c7" stroke-width="2" stroke-dasharray="6,6"/>
  <rect x="575" y="212" width="240" height="26" rx="13" fill="#0284c7"/>
  <text x="695" y="229" text-anchor="middle" fill="#ffffff" font-size="12" font-weight="800">2. SMART SELLING & PRICE DISCOVERY</text>

  <!-- Step 2.1: Multilingual Voice Input -->
  <g transform="translate(575, 250)" filter="url(#shadow)">
    <rect width="450" height="54" rx="12" fill="#0284c7"/>
    <text x="24" y="26" font-size="18">🗣️</text>
    <text x="56" y="25" fill="#ffffff" font-size="13" font-weight="800">Multilingual Voice Query (Telugu / Tamil / Hindi / English)</text>
    <text x="56" y="42" fill="#e0f2fe" font-size="11">"నా దగ్గర 35 క్వింటాళ్ల టమోటాలు ఉన్నాయి, ఎక్కడ అమ్మితే ఎక్కువ లాభం?"</text>
  </g>

  <!-- Arrow Down -->
  <line x1="800" y1="306" x2="800" y2="330" stroke="#0284c7" stroke-width="2" marker-end="url(#arrow-blue)"/>

  <!-- Step 2.2: AI Net-Profit Engine Formula Box -->
  <g transform="translate(575, 335)" filter="url(#shadow)">
    <rect width="450" height="70" rx="12" fill="#0369a1"/>
    <text x="24" y="28" font-size="18">🧠</text>
    <text x="56" y="25" fill="#ffffff" font-size="13" font-weight="800">AI Net-Profit Engine (True Take-Home Cash)</text>
    <rect x="56" y="32" width="400" height="28" rx="6" fill="#082f49"/>
    <text x="64" y="50" fill="#38bdf8" font-size="10" font-weight="700">Net = (Rate × Qty) - Freight - Cess - (WaitHrs × Detention) - Spoilage</text>
  </g>

  <!-- Arrow Down -->
  <line x1="800" y1="407" x2="800" y2="430" stroke="#0284c7" stroke-width="2" marker-end="url(#arrow-blue)"/>

  <!-- Step 2.3: Market Ranking Comparison -->
  <g transform="translate(575, 435)" filter="url(#shadow)">
    <rect width="450" height="66" rx="12" fill="#0284c7"/>
    <text x="20" y="26" font-size="18">📊</text>
    <text x="52" y="24" fill="#ffffff" font-size="13" font-weight="800">Regional Mandi Ranking by Realized Net Profit</text>
    <text x="52" y="41" fill="#fef08a" font-size="11" font-weight="700">★ #1 Madanapalle APMC (₹2,150/qtl) vs Palamaner AMC (₹1,820/qtl)</text>
    <text x="52" y="56" fill="#e0f2fe" font-size="10">Bangarupalyam (Mango) • Chittoor (Jaggery) • V Kota (Beans)</text>
  </g>

  <!-- Arrow Down -->
  <line x1="800" y1="503" x2="800" y2="528" stroke="#0284c7" stroke-width="2" marker-end="url(#arrow-blue)"/>

  <!-- Step 2.4: Reverse Buyer Matching -->
  <g transform="translate(575, 532)" filter="url(#shadow)">
    <rect width="450" height="54" rx="12" fill="#0284c7"/>
    <text x="20" y="26" font-size="18">🤝</text>
    <text x="52" y="24" fill="#ffffff" font-size="13" font-weight="800">Reverse Institutional Buyer Matching</text>
    <text x="52" y="41" fill="#e0f2fe" font-size="11">Direct Purchase Orders: Jain Farm Fresh • ITC • BigBasket Hub</text>
  </g>

  <!-- Arrow Down -->
  <line x1="800" y1="588" x2="800" y2="612" stroke="#0284c7" stroke-width="2" marker-end="url(#arrow-blue)"/>

  <!-- Step 2.5: Deal Locked & DBT Settlement -->
  <g transform="translate(575, 616)" filter="url(#shadow)">
    <rect width="450" height="54" rx="12" fill="#0284c7"/>
    <text x="20" y="26" font-size="18">💰</text>
    <text x="52" y="24" fill="#ffffff" font-size="13" font-weight="800">Digital Contract Note & Escrow Settlement</text>
    <text x="52" y="41" fill="#e0f2fe" font-size="11">Guaranteed UPI / DBT Bank Transfer within 4 Hours</text>
  </g>

  <!-- Arrow Down to Completion -->
  <line x1="800" y1="672" x2="800" y2="702" stroke="#0284c7" stroke-width="2" marker-end="url(#arrow-blue)"/>

  <!-- Lane 2 Completed Badge -->
  <g transform="translate(685, 706)" filter="url(#shadow)">
    <rect width="230" height="42" rx="21" fill="#0284c7"/>
    <text x="115" y="26" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="800">🌾 Selling Mode Completed</text>
  </g>


  <!-- ================= LANE 3: AGRIRIDE & SHARED LOGISTICS (GREEN LANE) ================= -->
  <!-- Outer Dotted Container -->
  <rect x="1065" y="225" width="490" height="635" rx="18" fill="#f6fef9" stroke="#16a34a" stroke-width="2" stroke-dasharray="6,6"/>
  <rect x="1085" y="212" width="230" height="26" rx="13" fill="#16a34a"/>
  <text x="1200" y="229" text-anchor="middle" fill="#ffffff" font-size="12" font-weight="800">3. AGRIRIDE & LOAD POOLING</text>

  <!-- Step 3.1: Vehicle Selection -->
  <g transform="translate(1085, 250)" filter="url(#shadow)">
    <rect width="450" height="54" rx="12" fill="#16a34a"/>
    <text x="20" y="26" font-size="18">🚚</text>
    <text x="52" y="24" fill="#ffffff" font-size="13" font-weight="800">On-Demand Capacity Matching</text>
    <text x="52" y="41" fill="#dcfce7" font-size="11">Goods Auto (6 Qtl) • Tata Ace (13 Qtl) • Bolero (22 Qtl) • Eicher 14ft</text>
  </g>

  <!-- Arrow Down -->
  <line x1="1310" y1="306" x2="1310" y2="330" stroke="#16a34a" stroke-width="2" marker-end="url(#arrow-green)"/>

  <!-- Step 3.2: Collective Load Pooling (50% Split) -->
  <g transform="translate(1085, 335)" filter="url(#shadow)">
    <rect width="450" height="60" rx="12" fill="#15803d"/>
    <text x="20" y="28" font-size="18">👥</text>
    <text x="52" y="24" fill="#ffffff" font-size="13" font-weight="800">Collective Load Pooling (50% Freight Cut)</text>
    <text x="52" y="41" fill="#fef08a" font-size="11" font-weight="700">Matched with Suresh Naidu (2.1 km) → Split fare ₹1,220 to ₹610!</text>
  </g>

  <!-- Arrow Down -->
  <line x1="1310" y1="397" x2="1310" y2="420" stroke="#16a34a" stroke-width="2" marker-end="url(#arrow-green)"/>

  <!-- Step 3.3: Live Vehicle Tracking & OTP -->
  <g transform="translate(1085, 425)" filter="url(#shadow)">
    <rect width="450" height="54" rx="12" fill="#16a34a"/>
    <text x="20" y="26" font-size="18">📍</text>
    <text x="52" y="24" fill="#ffffff" font-size="13" font-weight="800">Live GPS Vehicle Dispatch & Security OTP</text>
    <text x="52" y="41" fill="#dcfce7" font-size="11">Driver: Venkatesh Naidu (Tata Ace AP 39 TK 2214) • ETA 6 mins</text>
  </g>

  <!-- Arrow Down -->
  <line x1="1310" y1="481" x2="1310" y2="505" stroke="#16a34a" stroke-width="2" marker-end="url(#arrow-green)"/>

  <!-- Step 3.4: Procurement Gate Slot Token -->
  <g transform="translate(1085, 510)" filter="url(#shadow)">
    <rect width="450" height="54" rx="12" fill="#16a34a"/>
    <text x="20" y="26" font-size="18">🎟️</text>
    <text x="52" y="24" fill="#ffffff" font-size="13" font-weight="800">APMC Digital Procurement Gate Pass</text>
    <text x="52" y="41" fill="#dcfce7" font-size="11">Token #AP-PLM-042 • Gate #2 Fast-Track Weighbridge</text>
  </g>

  <!-- Arrow Down -->
  <line x1="1310" y1="566" x2="1310" y2="590" stroke="#16a34a" stroke-width="2" marker-end="url(#arrow-green)"/>

  <!-- Step 3.5: "Leave Now" Highway Advisory -->
  <g transform="translate(1085, 595)" filter="url(#shadow)">
    <rect width="450" height="58" rx="12" fill="#15803d"/>
    <text x="20" y="26" font-size="18">🔔</text>
    <text x="52" y="24" fill="#ffffff" font-size="13" font-weight="800">"Leave Now" Highway Traffic Advisory</text>
    <text x="52" y="41" fill="#fef08a" font-size="10.5" font-weight="700">"Leave farm by 05:15 AM to avoid NH-42 Madanapalle rush!"</text>
  </g>

  <!-- Arrow Down to Completion -->
  <line x1="1310" y1="655" x2="1310" y2="702" stroke="#16a34a" stroke-width="2" marker-end="url(#arrow-green)"/>

  <!-- Lane 3 Completed Badge -->
  <g transform="translate(1195, 706)" filter="url(#shadow)">
    <rect width="230" height="42" rx="21" fill="#16a34a"/>
    <text x="115" y="26" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="800">🚜 Logistics Mode Completed</text>
  </g>


  <!-- ================= BOTTOM LEFT: TECH STACK BOX ================= -->
  <g transform="translate(45, 665)" filter="url(#shadow)">
    <!-- Container -->
    <rect width="490" height="195" rx="16" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
    
    <!-- Title Tag -->
    <rect x="0" y="0" width="130" height="28" rx="8" fill="#0f172a"/>
    <text x="16" y="19" fill="#ffffff" font-size="11" font-weight="900" letter-spacing="1">TECH STACK</text>

    <!-- Row 1 Tech Badges -->
    <g transform="translate(20, 42)">
      <!-- React -->
      <rect width="95" height="34" rx="8" fill="#0284c7" opacity="0.1"/>
      <rect width="95" height="34" rx="8" fill="none" stroke="#0284c7" stroke-width="1"/>
      <text x="47" y="22" text-anchor="middle" fill="#0369a1" font-size="11" font-weight="800">⚛️ React 18</text>

      <!-- Vite -->
      <rect x="110" width="85" height="34" rx="8" fill="#7c3aed" opacity="0.1"/>
      <rect x="110" width="85" height="34" rx="8" fill="none" stroke="#7c3aed" stroke-width="1"/>
      <text x="152" y="22" text-anchor="middle" fill="#6d28d9" font-size="11" font-weight="800">⚡ Vite PWA</text>

      <!-- Tailwind -->
      <rect x="210" width="105" height="34" rx="8" fill="#06b6d4" opacity="0.1"/>
      <rect x="210" width="105" height="34" rx="8" fill="none" stroke="#06b6d4" stroke-width="1"/>
      <text x="262" y="22" text-anchor="middle" fill="#0891b2" font-size="11" font-weight="800">🎨 Tailwind CSS</text>

      <!-- Python -->
      <rect x="330" width="120" height="34" rx="8" fill="#f59e0b" opacity="0.1"/>
      <rect x="330" width="120" height="34" rx="8" fill="none" stroke="#f59e0b" stroke-width="1"/>
      <text x="390" y="22" text-anchor="middle" fill="#b45309" font-size="11" font-weight="800">🐍 Python FastAPI</text>
    </g>

    <!-- Row 2 Tech Badges -->
    <g transform="translate(20, 88)">
      <!-- Web Speech API -->
      <rect width="135" height="34" rx="8" fill="#ea580c" opacity="0.1"/>
      <rect width="135" height="34" rx="8" fill="none" stroke="#ea580c" stroke-width="1"/>
      <text x="67" y="22" text-anchor="middle" fill="#c2410c" font-size="11" font-weight="800">🎙️ Web Speech AI</text>

      <!-- Leaflet GPS -->
      <rect x="150" width="115" height="34" rx="8" fill="#16a34a" opacity="0.1"/>
      <rect x="150" width="115" height="34" rx="8" fill="none" stroke="#16a34a" stroke-width="1"/>
      <text x="207" y="22" text-anchor="middle" fill="#15803d" font-size="11" font-weight="800">🗺️ Leaflet / GPS</text>

      <!-- PostgreSQL -->
      <rect x="280" width="170" height="34" rx="8" fill="#1e40af" opacity="0.1"/>
      <rect x="280" width="170" height="34" rx="8" fill="none" stroke="#1e40af" stroke-width="1"/>
      <text x="365" y="22" text-anchor="middle" fill="#1d4ed8" font-size="11" font-weight="800">🐘 PostgreSQL + PostGIS</text>
    </g>

    <!-- Row 3 Tech Badges -->
    <g transform="translate(20, 134)">
      <!-- e-NAM API -->
      <rect width="150" height="34" rx="8" fill="#047857" opacity="0.1"/>
      <rect width="150" height="34" rx="8" fill="none" stroke="#047857" stroke-width="1"/>
      <text x="75" y="22" text-anchor="middle" fill="#047857" font-size="11" font-weight="800">🏛️ e-NAM REST APIs</text>

      <!-- QR & SMS Gateways -->
      <rect x="165" width="130" height="34" rx="8" fill="#475569" opacity="0.1"/>
      <rect x="165" width="130" height="34" rx="8" fill="none" stroke="#475569" stroke-width="1"/>
      <text x="230" y="22" text-anchor="middle" fill="#334155" font-size="11" font-weight="800">📱 Fast2SMS / QR</text>

      <!-- Docker / Cloud -->
      <rect x="310" width="140" height="34" rx="8" fill="#0284c7" opacity="0.1"/>
      <rect x="310" width="140" height="34" rx="8" fill="none" stroke="#0284c7" stroke-width="1"/>
      <text x="380" y="22" text-anchor="middle" fill="#0369a1" font-size="11" font-weight="800">🐳 Docker / AWS</text>
    </g>
  </g>

  <!-- Footer SIH Banner -->
  <rect x="0" y="872" width="1600" height="28" fill="#1e73be"/>
  <text x="800" y="891" text-anchor="middle" fill="#ffffff" font-size="12" font-style="italic">
    @SIH Idea submission – Template  |  Technical Approach Flowchart  |  RythuSeva Smart Platform
  </text>
  <text x="1560" y="891" text-anchor="end" fill="#ffffff" font-size="12" font-weight="700">Slide 3</text>
</svg>`;

const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Technical Approach Slide - SIH 2026 (RythuSeva)</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      background: #0f172a;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      padding: 20px;
      font-family: system-ui, sans-serif;
    }
    .action-bar {
      margin-bottom: 16px;
      display: flex;
      gap: 12px;
    }
    .btn {
      background: #10b981;
      color: #042f2e;
      border: none;
      padding: 10px 20px;
      border-radius: 10px;
      font-weight: 800;
      font-size: 14px;
      cursor: pointer;
      text-decoration: none;
      box-shadow: 0 4px 6px -1px rgba(0,0,0,0.3);
      transition: all 0.2s;
    }
    .btn:hover {
      background: #34d399;
      transform: translateY(-1px);
    }
    .container {
      width: 100%;
      max-width: 1400px;
      aspect-ratio: 16 / 9;
      background: #ffffff;
      border-radius: 16px;
      box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5);
      overflow: hidden;
      border: 1px solid rgba(255,255,255,0.1);
    }
    svg {
      width: 100%;
      height: 100%;
      display: block;
    }
  </style>
</head>
<body>
  <div class="action-bar">
    <button class="btn" onclick="window.print()">🖨️ Print / Save as PDF</button>
    <a class="btn" href="technical_approach_diagram.svg" download="technical_approach_diagram.svg">📥 Download SVG Vector</a>
    <a class="btn" href="SIH2026_RythuSeva_Presentation.pptx" download="SIH2026_RythuSeva_Presentation.pptx">📊 Download PowerPoint (.pptx)</a>
  </div>
  <div class="container">
    ${svgContent}
  </div>
</body>
</html>`;

fs.writeFileSync(path.join(__dirname, "technical_approach_diagram.svg"), svgContent, "utf8");
fs.writeFileSync(path.join(__dirname, "technical_approach.html"), htmlContent, "utf8");
console.log("Successfully generated technical_approach_diagram.svg and technical_approach.html!");
