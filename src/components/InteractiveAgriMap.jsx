import React, { useState } from "react";
import { 
  MapPin, Navigation, Truck, Building2, Store, 
  Clock, ShieldAlert, Sparkles, Layers, Info
} from "lucide-react";
import { MANDIS, BUYERS, NEARBY_DRIVERS } from "../data/mockData";
import { useLanguage } from "../context/LanguageContext";

export default function InteractiveAgriMap({ onSelectMandi }) {
  const { t } = useLanguage();
  const [selectedNode, setSelectedNode] = useState(null);
  const [filterLayer, setFilterLayer] = useState("all"); // all, mandis, buyers, trucks

  // Coordinates normalized to 100x100 SVG grid
  const farmerPos = { x: 50, y: 52, name: "Your Farm (Palamaner Rural)" };

  const nodes = [
    { id: "farm", type: "farm", name: "Your Farm (Palamaner)", x: 50, y: 52, icon: MapPin, color: "text-emerald-600 bg-emerald-100", details: "Tomato, Mango & Groundnut harvest ready" },
    ...MANDIS.map(m => ({
      id: m.id,
      type: "mandi",
      name: m.name,
      x: m.coordinates.x,
      y: m.coordinates.y,
      icon: Store,
      color: m.crowdLevel === "Severe Jam" ? "text-rose-600 bg-rose-100" : m.crowdLevel === "Heavy Rush" ? "text-amber-600 bg-amber-100" : "text-emerald-600 bg-emerald-100",
      details: `${m.distanceKm} km • ${m.queueHours}h wait • Tomato Rate ₹${m.ratePerQtl.tomato || m.ratePerQtl.groundnut}/qtl`,
      raw: m,
    })),
    ...BUYERS.slice(0, 3).map((b, idx) => ({
      id: b.id,
      type: "buyer",
      name: b.company,
      x: 35 + idx * 25,
      y: 40 + idx * 15,
      icon: Building2,
      color: "text-indigo-600 bg-indigo-100",
      details: `${b.cropName} • Offered ₹${b.offeredRatePerQtl}/qtl`,
      raw: b,
    })),
    ...NEARBY_DRIVERS.map((d, idx) => ({
      id: d.id,
      type: "truck",
      name: `AgriRide: ${d.name}`,
      x: 44 + idx * 6,
      y: 52 - idx * 4,
      icon: Truck,
      color: "text-amber-600 bg-amber-100",
      details: `${d.vehicleType} • ${d.distanceKmAway} km away`,
      raw: d,
    }))
  ];

  const visibleNodes = nodes.filter(n => {
    if (filterLayer === "all") return true;
    if (filterLayer === "mandis") return n.type === "mandi" || n.type === "farm";
    if (filterLayer === "buyers") return n.type === "buyer" || n.type === "farm";
    if (filterLayer === "trucks") return n.type === "truck" || n.type === "farm";
    return true;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-teal-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="inline-flex items-center gap-2 bg-teal-500/20 border border-teal-400/30 px-3 py-1 rounded-full text-xs font-semibold text-teal-300 uppercase tracking-wide">
            <Layers className="w-3.5 h-3.5 text-teal-400" />
            <span>Interactive Agriculture Logistics Map</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black mt-2">Corridor & Mandi Network Visualizer</h2>
          <p className="text-slate-300 text-xs sm:text-sm mt-1">
            Real-time visual map of regional mandis, queue density, direct buyer collection hubs, and active AgriRide trucks.
          </p>
        </div>

        {/* Layer Filters */}
        <div className="flex flex-wrap gap-2 bg-black/40 p-2 rounded-2xl border border-white/10">
          {[
            { id: "all", label: "All Pins" },
            { id: "mandis", label: "Mandis & Queues" },
            { id: "buyers", label: "Direct Buyers" },
            { id: "trucks", label: "AgriRide Trucks" }
          ].map(layer => (
            <button
              key={layer.id}
              onClick={() => setFilterLayer(layer.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                filterLayer === layer.id
                  ? "bg-teal-500 text-slate-950 shadow"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              {layer.label}
            </button>
          ))}
        </div>
      </div>

      {/* Map Canvas and Info Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* SVG Interactive Map */}
        <div className="lg:col-span-2 bg-slate-950 rounded-3xl p-4 shadow-xl border border-slate-800 relative overflow-hidden flex flex-col justify-between min-h-[480px]">
          {/* Map Legend */}
          <div className="absolute top-6 left-6 z-10 bg-black/70 backdrop-blur-md px-3.5 py-2 rounded-xl border border-white/10 text-[11px] text-slate-200 flex flex-wrap gap-3">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              <span>Low Queue (&lt;2h)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              <span>Moderate Queue</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
              <span>Severe Jam (&gt;4h)</span>
            </div>
          </div>

          {/* SVG Map Canvas */}
          <svg viewBox="0 0 100 100" className="w-full h-full min-h-[420px] select-none">
            {/* Background Grid Lines */}
            <defs>
              <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                <path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="0.3" />
              </pattern>
            </defs>
            <rect width="100" height="100" fill="url(#grid)" />

            {/* Simulated Highways / Corridors connecting farm to mandis */}
            {MANDIS.map(m => (
              <line
                key={`road-${m.id}`}
                x1={farmerPos.x}
                y1={farmerPos.y}
                x2={m.coordinates.x}
                y2={m.coordinates.y}
                stroke={m.crowdLevel === "Severe Jam" ? "#f43f5e" : "#10b981"}
                strokeWidth="0.8"
                strokeDasharray="1.5, 1.5"
                opacity="0.6"
              />
            ))}

            {/* Connect to buyers */}
            <line x1={farmerPos.x} y1={farmerPos.y} x2="35" y2="40" stroke="#6366f1" strokeWidth="0.6" opacity="0.4" />
            <line x1={farmerPos.x} y1={farmerPos.y} x2="60" y2="55" stroke="#6366f1" strokeWidth="0.6" opacity="0.4" />

            {/* Render Nodes */}
            {visibleNodes.map(node => {
              const isSelected = selectedNode?.id === node.id;
              const isFarm = node.type === "farm";

              return (
                <g
                  key={node.id}
                  className="cursor-pointer transition-transform duration-200 hover:scale-125"
                  onClick={() => setSelectedNode(node)}
                >
                  {/* Pulse ring for farm & severe congestion */}
                  {(isFarm || node.raw?.crowdLevel === "Severe Jam") && (
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="4.5"
                      fill="none"
                      stroke={isFarm ? "#10b981" : "#f43f5e"}
                      strokeWidth="0.4"
                      className="animate-ping"
                      opacity="0.5"
                    />
                  )}

                  {/* Main Node Circle */}
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={isFarm ? "3" : "2.4"}
                    fill={
                      isFarm
                        ? "#10b981"
                        : node.type === "mandi"
                        ? node.raw.crowdLevel === "Severe Jam" ? "#f43f5e" : node.raw.crowdLevel === "High" ? "#f59e0b" : "#10b981"
                        : node.type === "buyer"
                        ? "#6366f1"
                        : "#f59e0b"
                    }
                    stroke="#ffffff"
                    strokeWidth="0.6"
                  />

                  {/* Text Label */}
                  <text
                    x={node.x}
                    y={node.y + 4.5}
                    fontSize="2.4"
                    fill="#e2e8f0"
                    textAnchor="middle"
                    fontWeight="bold"
                  >
                    {node.name.split(" ")[0]}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="text-[11px] text-slate-400 text-center">
            Tip: Click any pin on the map to inspect live rates, queue status, or book transport.
          </div>
        </div>

        {/* Selected Node Details Card */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Location Inspector
              </span>
              <span className="text-xs bg-slate-100 text-slate-700 font-semibold px-2.5 py-0.5 rounded-full">
                {selectedNode ? selectedNode.type.toUpperCase() : "Select a Pin"}
              </span>
            </div>

            {selectedNode ? (
              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-black text-slate-900">{selectedNode.name}</h3>
                  <p className="text-xs text-slate-500 mt-1">{selectedNode.details}</p>
                </div>

                {selectedNode.type === "mandi" && selectedNode.raw && (
                  <div className="bg-slate-50 p-4 rounded-2xl space-y-2 border border-slate-100 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Tomato / Produce Rate:</span>
                      <strong className="text-slate-900 font-bold">₹{selectedNode.raw.ratePerQtl.tomato || selectedNode.raw.ratePerQtl.groundnut || 1850}/qtl</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Live Yard Queue:</span>
                      <strong className={selectedNode.raw.crowdLevel === "Severe Jam" ? "text-rose-600 font-bold" : "text-emerald-700 font-bold"}>
                        {selectedNode.raw.queueHours} Hours ({selectedNode.raw.crowdLevel})
                      </strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Weighbridge State:</span>
                      <span className="font-semibold text-slate-700">{selectedNode.raw.weighbridgeStatus}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Distance from Farm:</span>
                      <span className="font-bold text-slate-900">{selectedNode.raw.distanceKm} km</span>
                    </div>
                  </div>
                )}

                {selectedNode.type === "buyer" && selectedNode.raw && (
                  <div className="bg-indigo-50 p-4 rounded-2xl space-y-2 border border-indigo-100 text-xs">
                    <div className="flex justify-between">
                      <span className="text-indigo-800">Crop:</span>
                      <strong className="text-slate-900">{selectedNode.raw.cropName}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-indigo-800">Offered Price:</span>
                      <strong className="text-indigo-900 text-sm font-black">₹{selectedNode.raw.offeredRatePerQtl}/qtl</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-indigo-800">Terms:</span>
                      <span className="font-medium text-slate-700">{selectedNode.raw.paymentTerms}</span>
                    </div>
                  </div>
                )}

              </div>
            ) : (
              <div className="py-16 text-center space-y-2">
                <Navigation className="w-10 h-10 text-slate-300 mx-auto animate-bounce" />
                <h4 className="font-bold text-slate-700 text-sm">No Location Selected</h4>
                <p className="text-xs text-slate-400 max-w-xs mx-auto">
                  Click on any Mandi, Direct Buyer Hub, or AgriRide truck on the map to see real-time price & queue intelligence.
                </p>
              </div>
            )}
          </div>

          {selectedNode?.type === "mandi" && (
            <button
              onClick={() => onSelectMandi && onSelectMandi(selectedNode.raw)}
              className="w-full mt-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-3 rounded-xl transition shadow"
            >
              Analyze Net Profit for {selectedNode.name}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
