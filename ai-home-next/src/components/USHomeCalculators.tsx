"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";

interface USHomeCalculatorsProps {
  cityName?: string;
  stateCode?: string;
  costMultiplier?: number;
  defaultTab?: "lighting" | "painting" | "flooring" | "rug";
}

type RoomLightingPreset = {
  id: string;
  label: string;
  footCandles: number;
  kelvin: string;
  dimmerTip: string;
  tipSlug: string;
};

const LIGHTING_PRESETS: RoomLightingPreset[] = [
  {
    id: "living",
    label: "Living Room / Family Hall",
    footCandles: 20,
    kelvin: "2700K (Warm Ambient)",
    dimmerTip: "Put recessed cans & sconces on separate ELV dimmers for movie vs. hosting scenes.",
    tipSlug: "living-room-lighting-ideas",
  },
  {
    id: "kitchen",
    label: "Kitchen (Prep & Island)",
    footCandles: 50,
    kelvin: "3000K (Crisp Warm White)",
    dimmerTip: "Align perimeter cans 24–26 in. from walls (over counter edge) to avoid body shadows.",
    tipSlug: "kitchen-lighting-layout",
  },
  {
    id: "bedroom",
    label: "Primary / Guest Bedroom",
    footCandles: 15,
    kelvin: "2700K (Relaxing Warm)",
    dimmerTip: "Keep cans out of direct sightline above pillows; supplement with bedside task sconces.",
    tipSlug: "bedroom-lighting-design",
  },
  {
    id: "bathroom",
    label: "Bathroom & Vanity",
    footCandles: 60,
    kelvin: "3000K (90+ CRI Required)",
    dimmerTip: "Use wet-rated shower trims plus eye-level vertical vanity sconces (65–70 in. high).",
    tipSlug: "bathroom-vanity-lighting",
  },
  {
    id: "office",
    label: "Home Office / Study",
    footCandles: 45,
    kelvin: "3000K–3500K (Focused Neutral)",
    dimmerTip: "Avoid placing recessed cans directly behind your webcam/monitor to eliminate glare.",
    tipSlug: "home-office-lighting-setup",
  },
  {
    id: "dining",
    label: "Dining Room",
    footCandles: 30,
    kelvin: "2700K (Warm Dining)",
    dimmerTip: "Hang center chandelier 30–36 in. above table; aim perimeter cans toward wall art.",
    tipSlug: "dining-room-chandelier-guide",
  },
];

const PAINT_TIERS = [
  { id: "mid", label: "Mid-Grade ($45/gal — e.g. SW SuperPaint / Behr Marquee)", pricePerGal: 45 },
  { id: "pro", label: "Pro-Grade ($75/gal — e.g. SW Emerald / BM Aura)", pricePerGal: 75 },
];

const FLOORING_TIERS = [
  { id: "lvp-budget", label: "LVP Vinyl Plank ($3.00/sq ft mat. · ~$3.00 install)", matPerSqFt: 3.0, installPerSqFt: 3.0 },
  { id: "lvp-mid", label: "Thick Rigid-Core LVP / Porcelain Tile ($5.00/sq ft · ~$4.50 install)", matPerSqFt: 5.0, installPerSqFt: 4.5 },
  { id: "hardwood", label: "Engineered / Solid White Oak Hardwood ($8.00/sq ft · ~$5.50 install)", matPerSqFt: 8.0, installPerSqFt: 5.5 },
];

export default function USHomeCalculators({
  cityName,
  stateCode,
  costMultiplier = 1.0,
  defaultTab = "lighting",
}: USHomeCalculatorsProps) {
  const [activeTab, setActiveTab] = useState<"lighting" | "painting" | "flooring" | "rug">(defaultTab);

  // Flooring Calculator State
  const [floorLength, setFloorLength] = useState<number>(16);
  const [floorWidth, setFloorWidth] = useState<number>(14);
  const [wastePct, setWastePct] = useState<number>(10);
  const [sqFtPerBox, setSqFtPerBox] = useState<number>(20);
  const [floorTierId, setFloorTierId] = useState<string>("lvp-mid");

  // Rug Size Calculator State
  const [rugRoomType, setRugRoomType] = useState<"living" | "bedroom" | "dining">("living");
  const [rugRoomLength, setRugRoomLength] = useState<number>(16);
  const [rugRoomWidth, setRugRoomWidth] = useState<number>(12);
  const [bedOrTable, setBedOrTable] = useState<string>("queen");

  // Lighting Calculator State
  const [roomType, setRoomType] = useState<string>("kitchen");
  const [lightLength, setLightLength] = useState<number>(14);
  const [lightWidth, setLightWidth] = useState<number>(12);
  const [ceilingHeight, setCeilingHeight] = useState<number>(9);

  // Painting Calculator State
  const [paintLength, setPaintLength] = useState<number>(14);
  const [paintWidth, setPaintWidth] = useState<number>(12);
  const [paintHeight, setPaintHeight] = useState<number>(9);
  const [doors, setDoors] = useState<number>(2);
  const [windows, setWindows] = useState<number>(2);
  const [coats, setCoats] = useState<number>(2);
  const [includeCeiling, setIncludeCeiling] = useState<boolean>(false);
  const [paintTierId, setPaintTierId] = useState<string>("mid");

  const lightingResult = useMemo(() => {
    const L = Math.max(4, Math.min(60, Number(lightLength) || 12));
    const W = Math.max(4, Math.min(60, Number(lightWidth) || 10));
    const H = Math.max(7, Math.min(20, Number(ceilingHeight) || 8));
    const preset = LIGHTING_PRESETS.find((p) => p.id === roomType) || LIGHTING_PRESETS[0];

    const area = L * W;
    // Higher ceilings lose ~15% illumination at 10ft and ~30% at 12ft+
    const heightFactor = H >= 12 ? 1.3 : H >= 10 ? 1.15 : 1.0;
    const totalLumens = Math.round((area * preset.footCandles * heightFactor) / 50) * 50;

    // Classic US recessed spacing formula: spacing = ceilingHeight / 2
    const idealSpacingFt = Number((H / 2).toFixed(1));
    const wallOffsetFt = Number((idealSpacingFt / 2).toFixed(1));

    const cols = Math.max(1, Math.round(L / idealSpacingFt));
    const rows = Math.max(1, Math.round(W / idealSpacingFt));
    const totalCans = cols * rows;
    const lumensPerCan = Math.round(totalLumens / totalCans);

    const estLow = Math.round((totalCans * 145 * costMultiplier) / 25) * 25;
    const estHigh = Math.round((totalCans * 265 * costMultiplier) / 25) * 25;

    return {
      area,
      preset,
      totalLumens,
      idealSpacingFt,
      wallOffsetFt,
      cols,
      rows,
      totalCans,
      lumensPerCan,
      estLow,
      estHigh,
    };
  }, [roomType, lightLength, lightWidth, ceilingHeight, costMultiplier]);

  const paintingResult = useMemo(() => {
    const L = Math.max(4, Math.min(60, Number(paintLength) || 12));
    const W = Math.max(4, Math.min(60, Number(paintWidth) || 10));
    const H = Math.max(7, Math.min(20, Number(paintHeight) || 8));
    const d = Math.max(0, Math.min(10, Number(doors) || 0));
    const win = Math.max(0, Math.min(16, Number(windows) || 0));
    const c = coats === 1 ? 1 : 2;

    const grossWallSqFt = 2 * (L + W) * H;
    const deductions = d * 21 + win * 15;
    const netWallSqFt = Math.max(40, grossWallSqFt - deductions);
    const ceilingSqFt = includeCeiling ? L * W : 0;

    // US average coverage: 350 sq ft per gallon per coat
    const exactWallGallons = (netWallSqFt * c) / 350;
    const wallGallonsToBuy = Math.max(1, Math.ceil(exactWallGallons));
    const ceilingGallonsToBuy = includeCeiling ? Math.max(1, Math.ceil(ceilingSqFt / 350)) : 0;
    const primerGallons = Math.max(1, Math.ceil(netWallSqFt / 350));

    const tier = PAINT_TIERS.find((t) => t.id === paintTierId) || PAINT_TIERS[0];
    const totalPaintGallons = wallGallonsToBuy + ceilingGallonsToBuy;
    const diyPaintCost = totalPaintGallons * tier.pricePerGal + 55; // + rollers, tape, tray

    // US Pro interior labor + paint: ~$2.25 - $3.85 per paintable sq ft (2 coats)
    const proBase = netWallSqFt + ceilingSqFt;
    const proLow = Math.round((proBase * 2.1 * costMultiplier) / 25) * 25;
    const proHigh = Math.round((proBase * 3.6 * costMultiplier) / 25) * 25;

    return {
      netWallSqFt,
      ceilingSqFt,
      exactWallGallons: exactWallGallons.toFixed(1),
      wallGallonsToBuy,
      ceilingGallonsToBuy,
      primerGallons,
      diyPaintCost,
      proLow,
      proHigh,
      tier,
    };
  }, [paintLength, paintWidth, paintHeight, doors, windows, coats, includeCeiling, paintTierId, costMultiplier]);

  const flooringResult = useMemo(() => {
    const L = Math.max(2, Math.min(100, Number(floorLength) || 12));
    const W = Math.max(2, Math.min(100, Number(floorWidth) || 10));
    const boxSize = Math.max(5, Math.min(60, Number(sqFtPerBox) || 20));
    const netSqFt = L * W;
    const totalSqFtWithWaste = Math.ceil(netSqFt * (1 + wastePct / 100));
    const boxesNeeded = Math.ceil(totalSqFtWithWaste / boxSize);
    const orderedSqFt = boxesNeeded * boxSize;
    const tier = FLOORING_TIERS.find((t) => t.id === floorTierId) || FLOORING_TIERS[1];
    const materialCost = Math.round(orderedSqFt * tier.matPerSqFt);
    const proInstallLow = Math.round((materialCost + netSqFt * tier.installPerSqFt * 0.85 * costMultiplier) / 25) * 25;
    const proInstallHigh = Math.round((materialCost + netSqFt * tier.installPerSqFt * 1.25 * costMultiplier) / 25) * 25;
    return { netSqFt, totalSqFtWithWaste, boxesNeeded, orderedSqFt, materialCost, proInstallLow, proInstallHigh };
  }, [floorLength, floorWidth, wastePct, sqFtPerBox, floorTierId, costMultiplier]);

  const rugResult = useMemo(() => {
    const L = Math.max(6, Math.min(40, Number(rugRoomLength) || 14));
    const W = Math.max(6, Math.min(40, Number(rugRoomWidth) || 12));
    const maxRugL = Math.max(5, L - 3); // 18 in. bare floor border per side
    const maxRugW = Math.max(4, W - 3);

    let size = "8' × 10'";
    let placementRule = "Place at least the front legs of sofas and accent chairs on the rug with ~18 inches of bare floor around walls.";
    let minDimNote = `Room leaves up to ${maxRugW}' × ${maxRugL}' with an 18" border.`;

    if (rugRoomType === "living") {
      if (maxRugL >= 12 && maxRugW >= 9) size = "9' × 12'";
      else if (maxRugL >= 10 && maxRugW >= 8) size = "8' × 10'";
      else if (maxRugL >= 8 && maxRugW >= 5) size = "5' × 8'";
      else size = "4' × 6'";
    } else if (rugRoomType === "bedroom") {
      if (bedOrTable === "king") {
        size = maxRugL >= 11 && maxRugW >= 9 ? "9' × 12'" : "8' × 10'";
        placementRule = "Slide rug horizontally beneath the lower two-thirds of a King bed (76\"×80\") so 24–30 in. extends past each side.";
      } else {
        size = maxRugL >= 10 && maxRugW >= 8 ? "8' × 10'" : "6' × 9'";
        placementRule = "Position horizontally under the lower two-thirds of a Queen bed (60\"×80\") leaving nightstands on bare floor.";
      }
    } else {
      if (bedOrTable === "6-8-seats") {
        size = "9' × 12'";
        placementRule = "Add 24–30 in. beyond every edge of a 6–8 seat table so chair legs stay on the rug when pulled back.";
      } else {
        size = maxRugL >= 10 && maxRugW >= 8 ? "8' × 10'" : "6' × 9'";
        placementRule = "Add at least 24 in. past all four sides of a 4–6 seat dining table for snag-free chair movement.";
      }
    }

    return { size, placementRule, minDimNote };
  }, [rugRoomType, rugRoomLength, rugRoomWidth, bedOrTable]);

  const locationSuffix = cityName && stateCode ? `${cityName}, ${stateCode.toUpperCase()}` : "US National Average";

  return (
    <section className="rounded-3xl border border-[#F1E4D5] bg-white p-6 sm:p-8 shadow-sm">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#F1E4D5]">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEEDDF] border border-[#F8B98B] text-[#8D3D10] text-xs font-bold mb-2">
            <span>🇺🇸</span>
            <span>Interactive USA Remodel Calculators</span>
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-[#4A2508] font-heading">
            Plan Lumens, Paint Gallons, Flooring &amp; Rug Sizes
          </h2>
          <p className="text-xs sm:text-sm text-[#7A5C3A] mt-1">
            Imperial measurements (ft / sq ft / gal) calibrated to{" "}
            <strong className="text-[#4A2508]">{locationSuffix}</strong> labor &amp; material rates.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex flex-wrap rounded-2xl bg-[#FFFBF7] p-1.5 border border-[#F1E4D5] gap-1 self-start">
          <button
            type="button"
            onClick={() => setActiveTab("lighting")}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "lighting"
                ? "bg-[#E87A1E] text-white shadow-sm"
                : "text-[#5C3314] hover:text-[#E87A1E]"
            }`}
          >
            💡 Lighting
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("painting")}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "painting"
                ? "bg-[#E87A1E] text-white shadow-sm"
                : "text-[#5C3314] hover:text-[#E87A1E]"
            }`}
          >
            🎨 Paint
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("flooring")}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "flooring"
                ? "bg-[#E87A1E] text-white shadow-sm"
                : "text-[#5C3314] hover:text-[#E87A1E]"
            }`}
          >
            🪵 Flooring &amp; Tile
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("rug")}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "rug"
                ? "bg-[#E87A1E] text-white shadow-sm"
                : "text-[#5C3314] hover:text-[#E87A1E]"
            }`}
          >
            📐 Rug Size
          </button>
        </div>
      </div>

      {/* ============================================================ */}
      {/* TAB 1: LIGHTING & RECESSED CAN CALCULATOR                     */}
      {/* ============================================================ */}
      {activeTab === "lighting" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 items-start">
          {/* Inputs */}
          <div className="lg:col-span-5 space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#4A2508] mb-1.5">
                Room Type (Sets Target Foot-Candles &amp; Kelvin)
              </label>
              <select
                value={roomType}
                onChange={(e) => setRoomType(e.target.value)}
                className="w-full rounded-xl border border-[#E5D5C3] bg-[#FFFBF7] px-3.5 py-2.5 text-sm font-medium text-[#4A2508] focus:border-[#E87A1E] focus:outline-none"
              >
                {LIGHTING_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label} ({p.footCandles} fc)
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#4A2508] mb-1">
                  Length (ft)
                </label>
                <input
                  type="number"
                  min={4}
                  max={60}
                  value={lightLength}
                  onChange={(e) => setLightLength(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#E5D5C3] bg-[#FFFBF7] px-3 py-2 text-sm font-semibold text-[#4A2508] focus:border-[#E87A1E] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#4A2508] mb-1">
                  Width (ft)
                </label>
                <input
                  type="number"
                  min={4}
                  max={60}
                  value={lightWidth}
                  onChange={(e) => setLightWidth(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#E5D5C3] bg-[#FFFBF7] px-3 py-2 text-sm font-semibold text-[#4A2508] focus:border-[#E87A1E] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#4A2508] mb-1">
                  Ceiling (ft)
                </label>
                <select
                  value={ceilingHeight}
                  onChange={(e) => setCeilingHeight(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#E5D5C3] bg-[#FFFBF7] px-3 py-2 text-sm font-semibold text-[#4A2508] focus:border-[#E87A1E] focus:outline-none"
                >
                  <option value={8}>8 ft</option>
                  <option value={9}>9 ft</option>
                  <option value={10}>10 ft</option>
                  <option value={12}>12 ft</option>
                </select>
              </div>
            </div>

            <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-4 text-xs text-amber-950 leading-relaxed">
              <strong>Pro Placement Rule:</strong> {lightingResult.preset.dimmerTip}
            </div>
          </div>

          {/* Outputs */}
          <div className="lg:col-span-7 rounded-2xl bg-[#FFFBF7] border border-[#F0E8D8] p-5 sm:p-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
              <div className="rounded-xl bg-white p-3.5 border border-[#F0E8D8]">
                <div className="text-[11px] font-semibold text-[#7A5C3A]">Total Lumens</div>
                <div className="text-lg sm:text-xl font-black text-[#E87A1E] mt-0.5">
                  {lightingResult.totalLumens.toLocaleString()} lm
                </div>
                <div className="text-[10px] text-[#7A5C3A]">{lightingResult.area} sq ft</div>
              </div>

              <div className="rounded-xl bg-white p-3.5 border border-[#F0E8D8]">
                <div className="text-[11px] font-semibold text-[#7A5C3A]">LED Can Grid</div>
                <div className="text-lg sm:text-xl font-black text-[#4A2508] mt-0.5">
                  {lightingResult.totalCans} Cans
                </div>
                <div className="text-[10px] text-[#7A5C3A]">
                  {lightingResult.rows} × {lightingResult.cols} layout (~{lightingResult.lumensPerCan} lm ea)
                </div>
              </div>

              <div className="rounded-xl bg-white p-3.5 border border-[#F0E8D8]">
                <div className="text-[11px] font-semibold text-[#7A5C3A]">Grid Spacing</div>
                <div className="text-lg sm:text-xl font-black text-[#4A2508] mt-0.5">
                  {lightingResult.idealSpacingFt} ft
                </div>
                <div className="text-[10px] text-[#7A5C3A]">
                  {lightingResult.wallOffsetFt} ft off walls
                </div>
              </div>

              <div className="rounded-xl bg-white p-3.5 border border-[#F0E8D8]">
                <div className="text-[11px] font-semibold text-[#7A5C3A]">Pro Retrofit Est.</div>
                <div className="text-base sm:text-lg font-black text-[#4A2508] mt-0.5">
                  ${lightingResult.estLow.toLocaleString()}–${lightingResult.estHigh.toLocaleString()}
                </div>
                <div className="text-[10px] text-[#7A5C3A]">{locationSuffix}</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#F0E8D8] text-xs">
              <div className="text-[#5C3314]">
                <strong>Recommended Bulb Spec:</strong> {lightingResult.preset.kelvin} · 90+ CRI · ELV Smart Dimmer
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  href={`/tips/${lightingResult.preset.tipSlug}`}
                  className="font-bold text-[#E87A1E] hover:underline"
                >
                  Read Room Guide →
                </Link>
                <Link
                  href="/store/home-lighting-design-guide-usa"
                  className="font-bold text-[#4A2508] hover:text-[#E87A1E] hover:underline"
                >
                  Full Lighting PDF Guide →
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 2: PAINT GALLON & COST CALCULATOR                        */}
      {/* ============================================================ */}
      {activeTab === "painting" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 items-start">
          {/* Inputs */}
          <div className="lg:col-span-5 space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#4A2508] mb-1">Length (ft)</label>
                <input
                  type="number"
                  min={4}
                  max={60}
                  value={paintLength}
                  onChange={(e) => setPaintLength(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#E5D5C3] bg-[#FFFBF7] px-3 py-2 text-sm font-semibold text-[#4A2508] focus:border-[#E87A1E] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#4A2508] mb-1">Width (ft)</label>
                <input
                  type="number"
                  min={4}
                  max={60}
                  value={paintWidth}
                  onChange={(e) => setPaintWidth(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#E5D5C3] bg-[#FFFBF7] px-3 py-2 text-sm font-semibold text-[#4A2508] focus:border-[#E87A1E] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#4A2508] mb-1">Ceiling (ft)</label>
                <select
                  value={paintHeight}
                  onChange={(e) => setPaintHeight(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#E5D5C3] bg-[#FFFBF7] px-3 py-2 text-sm font-semibold text-[#4A2508] focus:border-[#E87A1E] focus:outline-none"
                >
                  <option value={8}>8 ft</option>
                  <option value={9}>9 ft</option>
                  <option value={10}>10 ft</option>
                  <option value={12}>12 ft</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#4A2508] mb-1">Doors</label>
                <input
                  type="number"
                  min={0}
                  max={10}
                  value={doors}
                  onChange={(e) => setDoors(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#E5D5C3] bg-[#FFFBF7] px-3 py-2 text-sm font-semibold text-[#4A2508] focus:border-[#E87A1E] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#4A2508] mb-1">Windows</label>
                <input
                  type="number"
                  min={0}
                  max={16}
                  value={windows}
                  onChange={(e) => setWindows(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#E5D5C3] bg-[#FFFBF7] px-3 py-2 text-sm font-semibold text-[#4A2508] focus:border-[#E87A1E] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#4A2508] mb-1">Coats</label>
                <select
                  value={coats}
                  onChange={(e) => setCoats(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#E5D5C3] bg-[#FFFBF7] px-3 py-2 text-sm font-semibold text-[#4A2508] focus:border-[#E87A1E] focus:outline-none"
                >
                  <option value={2}>2 Coats (Recommended)</option>
                  <option value={1}>1 Coat (Refresh)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#4A2508] mb-1.5">
                US Paint Quality Tier
              </label>
              <select
                value={paintTierId}
                onChange={(e) => setPaintTierId(e.target.value)}
                className="w-full rounded-xl border border-[#E5D5C3] bg-[#FFFBF7] px-3.5 py-2.5 text-xs sm:text-sm font-medium text-[#4A2508] focus:border-[#E87A1E] focus:outline-none"
              >
                {PAINT_TIERS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex items-center gap-2.5 text-xs font-bold text-[#4A2508] cursor-pointer">
              <input
                type="checkbox"
                checked={includeCeiling}
                onChange={(e) => setIncludeCeiling(e.target.checked)}
                className="h-4 w-4 accent-[#E87A1E]"
              />
              <span>Include flat white ceiling paint ({paintLength * paintWidth} sq ft)</span>
            </label>
          </div>

          {/* Outputs */}
          <div className="lg:col-span-7 rounded-2xl bg-[#FFFBF7] border border-[#F0E8D8] p-5 sm:p-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
              <div className="rounded-xl bg-white p-3.5 border border-[#F0E8D8]">
                <div className="text-[11px] font-semibold text-[#7A5C3A]">Wall Paint Needed</div>
                <div className="text-lg sm:text-xl font-black text-[#E87A1E] mt-0.5">
                  {paintingResult.wallGallonsToBuy} Gal
                </div>
                <div className="text-[10px] text-[#7A5C3A]">
                  ({paintingResult.exactWallGallons} gal exact · {paintingResult.netWallSqFt} sq ft)
                </div>
              </div>

              <div className="rounded-xl bg-white p-3.5 border border-[#F0E8D8]">
                <div className="text-[11px] font-semibold text-[#7A5C3A]">Primer / Ceiling</div>
                <div className="text-lg sm:text-xl font-black text-[#4A2508] mt-0.5">
                  {paintingResult.primerGallons} Gal
                </div>
                <div className="text-[10px] text-[#7A5C3A]">
                  {includeCeiling
                    ? `+ ${paintingResult.ceilingGallonsToBuy} gal ceiling`
                    : "If color shifting"}
                </div>
              </div>

              <div className="rounded-xl bg-white p-3.5 border border-[#F0E8D8]">
                <div className="text-[11px] font-semibold text-[#7A5C3A]">DIY Materials Est.</div>
                <div className="text-lg sm:text-xl font-black text-[#4A2508] mt-0.5">
                  ${paintingResult.diyPaintCost}
                </div>
                <div className="text-[10px] text-[#7A5C3A]">Paint + tape/rollers</div>
              </div>

              <div className="rounded-xl bg-white p-3.5 border border-[#F0E8D8]">
                <div className="text-[11px] font-semibold text-[#7A5C3A]">Pro Painter Est.</div>
                <div className="text-base sm:text-lg font-black text-[#4A2508] mt-0.5">
                  ${paintingResult.proLow.toLocaleString()}–${paintingResult.proHigh.toLocaleString()}
                </div>
                <div className="text-[10px] text-[#7A5C3A]">{locationSuffix}</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#F0E8D8] text-xs">
              <div className="text-[#5C3314]">
                <strong>Coverage Formula:</strong> 350 sq ft/gal minus 21 sq ft per door &amp; 15 sq ft per window.
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/tips/paint-sheen-finish-guide"
                  className="font-bold text-[#E87A1E] hover:underline"
                >
                  Choose Paint Sheen →
                </Link>
                <Link
                  href="/store/home-painting-guide-usa"
                  className="font-bold text-[#4A2508] hover:text-[#E87A1E] hover:underline"
                >
                  Full Painting PDF Guide →
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 3: FLOORING & TILE SQ FT + WASTE CALCULATOR              */}
      {/* ============================================================ */}
      {activeTab === "flooring" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#4A2508] mb-1">Length (ft)</label>
                <input
                  type="number"
                  min={2}
                  max={100}
                  value={floorLength}
                  onChange={(e) => setFloorLength(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#E5D5C3] bg-[#FFFBF7] px-3 py-2 text-sm font-semibold text-[#4A2508] focus:border-[#E87A1E] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#4A2508] mb-1">Width (ft)</label>
                <input
                  type="number"
                  min={2}
                  max={100}
                  value={floorWidth}
                  onChange={(e) => setFloorWidth(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#E5D5C3] bg-[#FFFBF7] px-3 py-2 text-sm font-semibold text-[#4A2508] focus:border-[#E87A1E] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#4A2508] mb-1">Waste Factor</label>
                <select
                  value={wastePct}
                  onChange={(e) => setWastePct(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#E5D5C3] bg-[#FFFBF7] px-3 py-2 text-sm font-semibold text-[#4A2508] focus:border-[#E87A1E] focus:outline-none"
                >
                  <option value={10}>10% (Straight Lay)</option>
                  <option value={15}>15% (Diagonal / Herringbone)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#4A2508] mb-1">Sq Ft / Box</label>
                <input
                  type="number"
                  min={5}
                  max={60}
                  value={sqFtPerBox}
                  onChange={(e) => setSqFtPerBox(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#E5D5C3] bg-[#FFFBF7] px-3 py-2 text-sm font-semibold text-[#4A2508] focus:border-[#E87A1E] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#4A2508] mb-1.5">Flooring Material Tier</label>
              <select
                value={floorTierId}
                onChange={(e) => setFloorTierId(e.target.value)}
                className="w-full rounded-xl border border-[#E5D5C3] bg-[#FFFBF7] px-3.5 py-2.5 text-xs sm:text-sm font-medium text-[#4A2508] focus:border-[#E87A1E] focus:outline-none"
              >
                {FLOORING_TIERS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl bg-[#FFFBF7] border border-[#F0E8D8] p-5 sm:p-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
              <div className="rounded-xl bg-white p-3.5 border border-[#F0E8D8]">
                <div className="text-[11px] font-semibold text-[#7A5C3A]">Net Floor Area</div>
                <div className="text-lg sm:text-xl font-black text-[#4A2508] mt-0.5">{flooringResult.netSqFt} sq ft</div>
                <div className="text-[10px] text-[#7A5C3A]">+{wastePct}% = {flooringResult.totalSqFtWithWaste} sq ft</div>
              </div>
              <div className="rounded-xl bg-white p-3.5 border border-[#F0E8D8]">
                <div className="text-[11px] font-semibold text-[#7A5C3A]">Boxes to Order</div>
                <div className="text-lg sm:text-xl font-black text-[#E87A1E] mt-0.5">{flooringResult.boxesNeeded} Boxes</div>
                <div className="text-[10px] text-[#7A5C3A]">{flooringResult.orderedSqFt} sq ft total</div>
              </div>
              <div className="rounded-xl bg-white p-3.5 border border-[#F0E8D8]">
                <div className="text-[11px] font-semibold text-[#7A5C3A]">Materials (DIY)</div>
                <div className="text-lg sm:text-xl font-black text-[#4A2508] mt-0.5">${flooringResult.materialCost.toLocaleString()}</div>
                <div className="text-[10px] text-[#7A5C3A]">Excl. underlayment/trim</div>
              </div>
              <div className="rounded-xl bg-white p-3.5 border border-[#F0E8D8]">
                <div className="text-[11px] font-semibold text-[#7A5C3A]">Pro Installed Est.</div>
                <div className="text-base sm:text-lg font-black text-[#4A2508] mt-0.5">
                  ${flooringResult.proInstallLow.toLocaleString()}–${flooringResult.proInstallHigh.toLocaleString()}
                </div>
                <div className="text-[10px] text-[#7A5C3A]">{locationSuffix}</div>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#F0E8D8] text-xs">
              <span className="text-[#5C3314]"><strong>Pro Tip:</strong> Order 1 extra unopened box for future plank repairs from the same dye lot.</span>
              <Link href="/tips/lvp-vs-hardwood-flooring-guide" className="font-bold text-[#E87A1E] hover:underline">
                LVP vs. Hardwood Guide →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 4: RUG SIZE & CLEARANCE CALCULATOR                       */}
      {/* ============================================================ */}
      {activeTab === "rug" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#4A2508] mb-1.5">Room Type</label>
              <select
                value={rugRoomType}
                onChange={(e) => setRugRoomType(e.target.value as "living" | "bedroom" | "dining")}
                className="w-full rounded-xl border border-[#E5D5C3] bg-[#FFFBF7] px-3.5 py-2.5 text-sm font-medium text-[#4A2508] focus:border-[#E87A1E] focus:outline-none"
              >
                <option value="living">Living Room / Family Room</option>
                <option value="bedroom">Bedroom</option>
                <option value="dining">Dining Room</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#4A2508] mb-1">Room Length (ft)</label>
                <input
                  type="number"
                  min={6}
                  max={40}
                  value={rugRoomLength}
                  onChange={(e) => setRugRoomLength(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#E5D5C3] bg-[#FFFBF7] px-3 py-2 text-sm font-semibold text-[#4A2508] focus:border-[#E87A1E] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#4A2508] mb-1">Room Width (ft)</label>
                <input
                  type="number"
                  min={6}
                  max={40}
                  value={rugRoomWidth}
                  onChange={(e) => setRugRoomWidth(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#E5D5C3] bg-[#FFFBF7] px-3 py-2 text-sm font-semibold text-[#4A2508] focus:border-[#E87A1E] focus:outline-none"
                />
              </div>
            </div>

            {rugRoomType === "bedroom" && (
              <div>
                <label className="block text-xs font-bold text-[#4A2508] mb-1.5">Bed Size</label>
                <select
                  value={bedOrTable}
                  onChange={(e) => setBedOrTable(e.target.value)}
                  className="w-full rounded-xl border border-[#E5D5C3] bg-[#FFFBF7] px-3.5 py-2.5 text-sm font-medium text-[#4A2508] focus:border-[#E87A1E] focus:outline-none"
                >
                  <option value="queen">Queen Bed (60&quot; × 80&quot;)</option>
                  <option value="king">King Bed (76&quot; × 80&quot;)</option>
                </select>
              </div>
            )}

            {rugRoomType === "dining" && (
              <div>
                <label className="block text-xs font-bold text-[#4A2508] mb-1.5">Dining Table Size</label>
                <select
                  value={bedOrTable}
                  onChange={(e) => setBedOrTable(e.target.value)}
                  className="w-full rounded-xl border border-[#E5D5C3] bg-[#FFFBF7] px-3.5 py-2.5 text-sm font-medium text-[#4A2508] focus:border-[#E87A1E] focus:outline-none"
                >
                  <option value="4-6-seats">4–6 Seat Table (~60&quot;–72&quot;)</option>
                  <option value="6-8-seats">6–8 Seat Table (~84&quot;–96&quot;)</option>
                </select>
              </div>
            )}
          </div>

          <div className="lg:col-span-7 rounded-2xl bg-[#FFFBF7] border border-[#F0E8D8] p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#7A5C3A]">Recommended Standard US Rug Size</div>
                <div className="text-4xl font-black text-[#E87A1E] mt-1">{rugResult.size}</div>
                <div className="text-xs text-[#7A5C3A] mt-1">{rugResult.minDimNote}</div>
              </div>
              <Link href="/ideas" className="btn-brand-secondary px-4 py-2 text-xs font-bold self-start">
                Browse Room Layouts →
              </Link>
            </div>
            <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-4 text-xs text-amber-950 leading-relaxed">
              <strong>Designer Placement Rule:</strong> {rugResult.placementRule}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
