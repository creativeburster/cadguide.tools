'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { HelpCircle, Layers, FileText, RotateCcw, ExternalLink } from 'lucide-react';

interface ThreadDef {
  id: string;
  label: string;
  nominalDiameter: number; // mm for metric, inches for imperial
  pitchOrTpi: number;      // mm pitch for metric, TPI for imperial
  system: 'metric' | 'imperial';
}

const THREAD_DATA: Record<string, ThreadDef[]> = {
  'metric-coarse': [
    { id: 'M3x0.5', label: 'M3 × 0.5 (Coarse)', nominalDiameter: 3.0, pitchOrTpi: 0.5, system: 'metric' },
    { id: 'M4x0.7', label: 'M4 × 0.7 (Coarse)', nominalDiameter: 4.0, pitchOrTpi: 0.7, system: 'metric' },
    { id: 'M5x0.8', label: 'M5 × 0.8 (Coarse)', nominalDiameter: 5.0, pitchOrTpi: 0.8, system: 'metric' },
    { id: 'M6x1.0', label: 'M6 × 1.0 (Coarse)', nominalDiameter: 6.0, pitchOrTpi: 1.0, system: 'metric' },
    { id: 'M8x1.25', label: 'M8 × 1.25 (Coarse)', nominalDiameter: 8.0, pitchOrTpi: 1.25, system: 'metric' },
    { id: 'M10x1.5', label: 'M10 × 1.5 (Coarse)', nominalDiameter: 10.0, pitchOrTpi: 1.5, system: 'metric' },
    { id: 'M12x1.75', label: 'M12 × 1.75 (Coarse)', nominalDiameter: 12.0, pitchOrTpi: 1.75, system: 'metric' },
    { id: 'M14x2.0', label: 'M14 × 2.0 (Coarse)', nominalDiameter: 14.0, pitchOrTpi: 2.0, system: 'metric' },
    { id: 'M16x2.0', label: 'M16 × 2.0 (Coarse)', nominalDiameter: 16.0, pitchOrTpi: 2.0, system: 'metric' },
    { id: 'M20x2.5', label: 'M20 × 2.5 (Coarse)', nominalDiameter: 20.0, pitchOrTpi: 2.5, system: 'metric' },
  ],
  'metric-fine': [
    { id: 'M8x1.0', label: 'M8 × 1.0 (Fine)', nominalDiameter: 8.0, pitchOrTpi: 1.0, system: 'metric' },
    { id: 'M10x1.0', label: 'M10 × 1.0 (Fine)', nominalDiameter: 10.0, pitchOrTpi: 1.0, system: 'metric' },
    { id: 'M10x1.25', label: 'M10 × 1.25 (Fine)', nominalDiameter: 10.0, pitchOrTpi: 1.25, system: 'metric' },
    { id: 'M12x1.25', label: 'M12 × 1.25 (Fine)', nominalDiameter: 12.0, pitchOrTpi: 1.25, system: 'metric' },
    { id: 'M12x1.5', label: 'M12 × 1.5 (Fine)', nominalDiameter: 12.0, pitchOrTpi: 1.5, system: 'metric' },
    { id: 'M14x1.5', label: 'M14 × 1.5 (Fine)', nominalDiameter: 14.0, pitchOrTpi: 1.5, system: 'metric' },
    { id: 'M16x1.5', label: 'M16 × 1.5 (Fine)', nominalDiameter: 16.0, pitchOrTpi: 1.5, system: 'metric' },
    { id: 'M20x1.5', label: 'M20 × 1.5 (Fine)', nominalDiameter: 20.0, pitchOrTpi: 1.5, system: 'metric' },
  ],
  unc: [
    { id: '4-40', label: '#4 - 40 UNC', nominalDiameter: 0.1120, pitchOrTpi: 40, system: 'imperial' },
    { id: '6-32', label: '#6 - 32 UNC', nominalDiameter: 0.1380, pitchOrTpi: 32, system: 'imperial' },
    { id: '8-32', label: '#8 - 32 UNC', nominalDiameter: 0.1640, pitchOrTpi: 32, system: 'imperial' },
    { id: '10-24', label: '#10 - 24 UNC', nominalDiameter: 0.1900, pitchOrTpi: 24, system: 'imperial' },
    { id: '12-24', label: '#12 - 24 UNC', nominalDiameter: 0.2160, pitchOrTpi: 24, system: 'imperial' },
    { id: '1/4-20', label: '1/4" - 20 UNC', nominalDiameter: 0.2500, pitchOrTpi: 20, system: 'imperial' },
    { id: '5/16-18', label: '5/16" - 18 UNC', nominalDiameter: 0.3125, pitchOrTpi: 18, system: 'imperial' },
    { id: '3/8-16', label: '3/8" - 16 UNC', nominalDiameter: 0.3750, pitchOrTpi: 16, system: 'imperial' },
    { id: '1/2-13', label: '1/2" - 13 UNC', nominalDiameter: 0.5000, pitchOrTpi: 13, system: 'imperial' },
    { id: '5/8-11', label: '5/8" - 11 UNC', nominalDiameter: 0.6250, pitchOrTpi: 11, system: 'imperial' },
    { id: '3/4-10', label: '3/4" - 10 UNC', nominalDiameter: 0.7500, pitchOrTpi: 10, system: 'imperial' },
  ],
  unf: [
    { id: '10-32', label: '#10 - 32 UNF', nominalDiameter: 0.1900, pitchOrTpi: 32, system: 'imperial' },
    { id: '1/4-28', label: '1/4" - 28 UNF', nominalDiameter: 0.2500, pitchOrTpi: 28, system: 'imperial' },
    { id: '5/16-24', label: '5/16" - 24 UNF', nominalDiameter: 0.3125, pitchOrTpi: 24, system: 'imperial' },
    { id: '3/8-24', label: '3/8" - 24 UNF', nominalDiameter: 0.3750, pitchOrTpi: 24, system: 'imperial' },
    { id: '1/2-20', label: '1/2" - 20 UNF', nominalDiameter: 0.5000, pitchOrTpi: 20, system: 'imperial' },
    { id: '5/8-18', label: '5/8" - 18 UNF', nominalDiameter: 0.6250, pitchOrTpi: 18, system: 'imperial' },
    { id: '3/4-16', label: '3/4" - 16 UNF', nominalDiameter: 0.7500, pitchOrTpi: 16, system: 'imperial' },
  ],
};

interface StandardDrill {
  name: string;
  diameterMm: number;
}

const STANDARD_DRILLS: StandardDrill[] = [
  { name: '1.0 mm', diameterMm: 1.0 },
  { name: '1.5 mm', diameterMm: 1.5 },
  { name: '2.0 mm', diameterMm: 2.0 },
  { name: '2.1 mm', diameterMm: 2.1 },
  { name: '2.2 mm', diameterMm: 2.2 },
  { name: '2.3 mm', diameterMm: 2.3 },
  { name: '#43 (2.26mm)', diameterMm: 2.26 },
  { name: '#42 (2.38mm)', diameterMm: 2.38 },
  { name: '2.5 mm', diameterMm: 2.5 },
  { name: '#37 (2.64mm)', diameterMm: 2.64 },
  { name: '#36 (2.71mm)', diameterMm: 2.71 },
  { name: '2.8 mm', diameterMm: 2.8 },
  { name: '#33 (2.87mm)', diameterMm: 2.87 },
  { name: '#31 (3.05mm)', diameterMm: 3.05 },
  { name: '3.1 mm', diameterMm: 3.1 },
  { name: '3.2 mm', diameterMm: 3.2 },
  { name: '3.3 mm', diameterMm: 3.3 },
  { name: '3.4 mm', diameterMm: 3.4 },
  { name: '3.5 mm', diameterMm: 3.5 },
  { name: '#29 (3.45mm)', diameterMm: 3.45 },
  { name: '#28 (3.57mm)', diameterMm: 3.57 },
  { name: '3.7 mm', diameterMm: 3.7 },
  { name: '3.8 mm', diameterMm: 3.8 },
  { name: '4.0 mm', diameterMm: 4.0 },
  { name: '4.1 mm', diameterMm: 4.1 },
  { name: '4.2 mm', diameterMm: 4.2 },
  { name: '#19 (4.22mm)', diameterMm: 4.22 },
  { name: '#16 (4.50mm)', diameterMm: 4.5 },
  { name: '4.7 mm', diameterMm: 4.7 },
  { name: '3/16" (4.76mm)', diameterMm: 4.76 },
  { name: '5.0 mm', diameterMm: 5.0 },
  { name: '#7 (5.11mm)', diameterMm: 5.11 },
  { name: '5.2 mm', diameterMm: 5.2 },
  { name: '#3 (5.41mm)', diameterMm: 5.41 },
  { name: '5.5 mm', diameterMm: 5.5 },
  { name: '7/32" (5.56mm)', diameterMm: 5.56 },
  { name: '5.8 mm', diameterMm: 5.8 },
  { name: '6.0 mm', diameterMm: 6.0 },
  { name: 'Letter B (6.05mm)', diameterMm: 6.05 },
  { name: '6.2 mm', diameterMm: 6.2 },
  { name: '1/4" (6.35mm)', diameterMm: 6.35 },
  { name: '6.5 mm', diameterMm: 6.5 },
  { name: 'Letter H (6.76mm)', diameterMm: 6.76 },
  { name: '6.8 mm', diameterMm: 6.8 },
  { name: '7.0 mm', diameterMm: 7.0 },
  { name: 'Letter J (7.04mm)', diameterMm: 7.04 },
  { name: '7.2 mm', diameterMm: 7.2 },
  { name: '7.5 mm', diameterMm: 7.5 },
  { name: '5/16" (7.94mm)', diameterMm: 7.94 },
  { name: '8.0 mm', diameterMm: 8.0 },
  { name: '8.2 mm', diameterMm: 8.2 },
  { name: '21/64" (8.33mm)', diameterMm: 8.33 },
  { name: '8.5 mm', diameterMm: 8.5 },
  { name: 'Letter Q (8.43mm)', diameterMm: 8.43 },
  { name: '8.8 mm', diameterMm: 8.8 },
  { name: '9.0 mm', diameterMm: 9.0 },
  { name: 'Letter T (9.09mm)', diameterMm: 9.09 },
  { name: '9.3 mm', diameterMm: 9.3 },
  { name: '3/8" (9.53mm)', diameterMm: 9.53 },
  { name: '9.8 mm', diameterMm: 9.8 },
  { name: '10.0 mm', diameterMm: 10.0 },
  { name: '10.2 mm', diameterMm: 10.2 },
  { name: 'Letter Y (10.26mm)', diameterMm: 10.26 },
  { name: '10.5 mm', diameterMm: 10.5 },
  { name: '27/64" (10.72mm)', diameterMm: 10.72 },
  { name: '11.0 mm', diameterMm: 11.0 },
  { name: '7/16" (11.11mm)', diameterMm: 11.11 },
  { name: '11.2 mm', diameterMm: 11.2 },
  { name: '11.5 mm', diameterMm: 11.5 },
  { name: '11.8 mm', diameterMm: 11.8 },
  { name: '12.0 mm', diameterMm: 12.0 },
  { name: '12.2 mm', diameterMm: 12.2 },
  { name: '12.5 mm', diameterMm: 12.5 },
  { name: '13.0 mm', diameterMm: 13.0 },
  { name: '13.5 mm', diameterMm: 13.5 },
  { name: '14.0 mm', diameterMm: 14.0 },
  { name: '14.5 mm', diameterMm: 14.5 },
  { name: '15.0 mm', diameterMm: 15.0 },
  { name: '15.5 mm', diameterMm: 15.5 },
  { name: '16.0 mm', diameterMm: 16.0 },
  { name: '16.5 mm', diameterMm: 16.5 },
  { name: '17.0 mm', diameterMm: 17.0 },
  { name: '17.5 mm', diameterMm: 17.5 },
  { name: '18.0 mm', diameterMm: 18.0 },
  { name: '18.5 mm', diameterMm: 18.5 },
  { name: '19.0 mm', diameterMm: 19.0 },
  { name: '19.5 mm', diameterMm: 19.5 },
  { name: '20.0 mm', diameterMm: 20.0 },
];

const FACTOR_7698 = 100 / (0.75 * Math.sqrt(3)); // ~76.980036

export default function ThreadDrillCalculatorClient() {
  const [threadType, setThreadType] = useState<string>('metric-coarse');
  const [selectedThreadId, setSelectedThreadId] = useState<string>('M10x1.5');
  const [engagementStr, setEngagementStr] = useState<string>('75');
  const [closeMultStr, setCloseMultStr] = useState<string>('1.04');
  const [mediumMultStr, setMediumMultStr] = useState<string>('1.08');
  const [material, setMaterial] = useState<string>('Aluminum');

  const handleApplyMaterial = (mat: string) => {
    setMaterial(mat);
    if (mat === 'Steel') setEngagementStr('65');
    if (mat === 'Stainless Steel') setEngagementStr('55');
    if (mat === 'Aluminum') setEngagementStr('75');
  };

  const handleReset = () => {
    setThreadType('metric-coarse');
    setSelectedThreadId('M10x1.5');
    setEngagementStr('75');
    setCloseMultStr('1.04');
    setMediumMultStr('1.08');
    setMaterial('Aluminum');
  };

  const activeThread = useMemo(() => {
    const list = THREAD_DATA[threadType] || [];
    return list.find((t) => t.id === selectedThreadId) || list[0] || THREAD_DATA['metric-coarse'][5];
  }, [threadType, selectedThreadId]);

  const handleTypeChange = (type: string) => {
    setThreadType(type);
    const list = THREAD_DATA[type] || [];
    if (list.length > 0) {
      setSelectedThreadId(list[0].id);
    }
  };

  const stepEngagement = (delta: number) => {
    const cur = Number(engagementStr);
    const base = Number.isFinite(cur) ? cur : 75;
    const clamped = Math.max(40, Math.min(85, Math.round(base + delta)));
    setEngagementStr(String(clamped));
  };

  const results = useMemo(() => {
    if (!activeThread || !engagementStr.trim() || !closeMultStr.trim() || !mediumMultStr.trim()) {
      return null;
    }
    const engagement = Number(engagementStr);
    const closeMult = Number(closeMultStr);
    const mediumMult = Number(mediumMultStr);
    if (!Number.isFinite(engagement) || engagement < 40 || engagement > 85) {
      return null;
    }
    if (!Number.isFinite(closeMult) || closeMult < 1 || !Number.isFinite(mediumMult) || mediumMult < 1) {
      return null;
    }

    const D = activeThread.nominalDiameter;
    const P = activeThread.pitchOrTpi;
    const nominalMm = activeThread.system === 'imperial' ? D * 25.4 : D;
    const pitchLabel = activeThread.system === 'imperial' ? `${P} TPI` : `${P} mm`;

    const calculatedDrillMm = activeThread.system === 'metric'
      ? D - (engagement / FACTOR_7698) * P
      : (D - engagement / (FACTOR_7698 * P)) * 25.4;

    const calculatedDrillIn = calculatedDrillMm / 25.4;
    const closeClearanceMm = nominalMm * closeMult;
    const mediumClearanceMm = nominalMm * mediumMult;

    let closestDrill = STANDARD_DRILLS[0];
    let minDiff = Math.abs(STANDARD_DRILLS[0].diameterMm - calculatedDrillMm);
    for (let i = 1; i < STANDARD_DRILLS.length; i++) {
      const diff = Math.abs(STANDARD_DRILLS[i].diameterMm - calculatedDrillMm);
      if (diff < minDiff) {
        minDiff = diff;
        closestDrill = STANDARD_DRILLS[i];
      }
    }

    const closestDrillValue = activeThread.system === 'metric'
      ? closestDrill.diameterMm
      : closestDrill.diameterMm / 25.4;
    const actualEngagement = activeThread.system === 'metric'
      ? ((D - closestDrillValue) / P) * FACTOR_7698
      : (D - closestDrillValue) * P * FACTOR_7698;

    return {
      engagement,
      nominalMm,
      nominalIn: activeThread.system === 'imperial' ? D : D / 25.4,
      pitchLabel,
      calculatedDrillMm,
      calculatedDrillIn,
      closestDrill,
      actualEngagement,
      closeClearanceMm,
      mediumClearanceMm,
    };
  }, [activeThread, engagementStr, closeMultStr, mediumMultStr]);

  const downloadReport = () => {
    if (!results || !activeThread) return;
    const csvContent = [
      ['Field', 'Value'],
      ['Thread Designation', activeThread.id],
      ['Nominal Diameter (mm)', results.nominalMm.toFixed(4)],
      ['Nominal Diameter (in)', results.nominalIn.toFixed(4)],
      ['Pitch / Density', results.pitchLabel],
      ['Material Context', material],
      ['Target Thread Engagement (%)', `${results.engagement}%`],
      ['Calculated Theoretical Drill Size (mm)', results.calculatedDrillMm.toFixed(4)],
      ['Calculated Theoretical Drill Size (in)', results.calculatedDrillIn.toFixed(4)],
      ['Recommended Physical Drill Bit', results.closestDrill.name.replace(/[^\x20-\x7E]/g, '')],
      ['Recommended Drill Diameter (mm)', String(results.closestDrill.diameterMm)],
      ['Actual Engagement (%)', `${results.actualEngagement.toFixed(1)}%`],
      ['Close Clearance Hole (mm)', results.closeClearanceMm.toFixed(2)],
      ['Medium Clearance Hole (mm)', results.mediumClearanceMm.toFixed(2)],
    ]
      .map((row) => row.join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `tap-drill-report-${activeThread.id.toLowerCase().replace(/[^a-z0-9-]/g, '-')}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const svgCoords = useMemo(() => {
    if (!results) return null;
    const size = 300;
    const center = size / 2;
    const nominalR = 100;
    const threadDepth = 25;
    const drillR = nominalR - (results.engagement / 100) * threadDepth;
    const teethCount = 36;
    const paths: string[] = [];

    for (let i = 0; i < teethCount; i++) {
      const angle = ((i * 360) / teethCount) * (Math.PI / 180);
      const nextAngle = (((i + 1) * 360) / teethCount) * (Math.PI / 180);
      const midAngle = (angle + nextAngle) / 2;

      const p1 = { x: center + nominalR * Math.cos(angle), y: center + nominalR * Math.sin(angle) };
      const p2 = { x: center + (nominalR - threadDepth) * Math.cos(midAngle), y: center + (nominalR - threadDepth) * Math.sin(midAngle) };
      const p3 = { x: center + nominalR * Math.cos(nextAngle), y: center + nominalR * Math.sin(nextAngle) };
      paths.push(`M ${p1.x} ${p1.y} L ${p2.x} ${p2.y} L ${p3.x} ${p3.y}`);
    }

    return { center, nominalR, drillR, teethPath: paths.join(' ') };
  }, [results]);

  return (
    <div className="space-y-12">
      <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-black text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <Layers className="w-4 h-4 text-blue-600" /> Material Engagement Presets
          </h3>
          <button
            type="button"
            data-testid="tds-reset-btn"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Defaults
          </button>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {[
            { mat: 'Steel', label: 'Mild / Carbon Steel (65%)', desc: 'Common structural steel tapping target' },
            { mat: 'Stainless Steel', label: 'Stainless Steel / Titanium (55%)', desc: 'Lower engagement reduces tapping load' },
            { mat: 'Aluminum', label: 'Aluminum / Brass / Soft Alloys (75%)', desc: 'Standard 75% engagement target' },
          ].map((item) => (
            <button
              key={item.mat}
              type="button"
              onClick={() => handleApplyMaterial(item.mat)}
              className={`px-4 py-3 rounded-xl text-base font-bold border transition-all text-left max-w-sm cursor-pointer ${
                material === item.mat
                  ? 'bg-blue-50 border-blue-200 text-blue-700 font-extrabold shadow-sm'
                  : 'bg-slate-50 border-slate-100 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <div className="font-extrabold">{item.label}</div>
              <div className="text-sm text-slate-400 font-semibold mt-0.5">{item.desc}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 bg-white border border-slate-100 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl font-black text-slate-900">Thread Parameters</h2>
            <p className="text-base text-slate-400 font-semibold">Select thread family and target engagement (40%–85%).</p>
          </div>

          <div className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-black text-slate-500 uppercase tracking-wider block">Thread Standard</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'metric-coarse', label: 'Metric Coarse' },
                  { id: 'metric-fine', label: 'Metric Fine' },
                  { id: 'unc', label: 'Imperial UNC' },
                  { id: 'unf', label: 'Imperial UNF' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    data-testid={`tds-type-${opt.id}`}
                    onClick={() => handleTypeChange(opt.id)}
                    className={`py-2 px-3 rounded-xl text-base font-black border transition-all cursor-pointer ${
                      threadType === opt.id
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'bg-slate-50 border-slate-100 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="tds-size" className="text-sm font-black text-slate-500 uppercase tracking-wider block">Thread Size</label>
              <select
                id="tds-size"
                data-testid="tds-size"
                value={selectedThreadId}
                onChange={(e) => setSelectedThreadId(e.target.value)}
                className="w-full h-12 px-3 rounded-xl bg-slate-50 border border-slate-100 font-bold text-slate-700 text-lg"
              >
                {(THREAD_DATA[threadType] || []).map((t) => (
                  <option key={t.id} value={t.id}>{t.label}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2 pt-3 border-t border-slate-100">
              <div className="flex items-center justify-between text-base font-bold text-slate-700">
                <label htmlFor="tds-engagement" className="uppercase tracking-wider text-sm">Target Engagement (%)</label>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    data-testid="tds-eng-minus"
                    onClick={() => stepEngagement(-5)}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-sm cursor-pointer"
                  >
                    −5%
                  </button>
                  <input
                    id="tds-engagement"
                    data-testid="tds-engagement"
                    type="text"
                    inputMode="numeric"
                    value={engagementStr}
                    onChange={(e) => setEngagementStr(e.target.value)}
                    className="w-16 h-9 text-center rounded-lg bg-slate-50 border border-slate-200 font-bold"
                  />
                  <button
                    type="button"
                    data-testid="tds-eng-plus"
                    onClick={() => stepEngagement(5)}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-sm cursor-pointer"
                  >
                    +5%
                  </button>
                </div>
              </div>
              <p className="text-xs text-slate-400 font-semibold">Allowed range: 40% to 85%.</p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
              <div>
                <label htmlFor="tds-close-mult" className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1">
                  Close Fit Mult.
                </label>
                <input
                  id="tds-close-mult"
                  data-testid="tds-close-mult"
                  type="text"
                  inputMode="decimal"
                  value={closeMultStr}
                  onChange={(e) => setCloseMultStr(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-100 font-bold text-sm"
                />
              </div>
              <div>
                <label htmlFor="tds-med-mult" className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1">
                  Medium Fit Mult.
                </label>
                <input
                  id="tds-med-mult"
                  data-testid="tds-med-mult"
                  type="text"
                  inputMode="decimal"
                  value={mediumMultStr}
                  onChange={(e) => setMediumMultStr(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-100 font-bold text-sm"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          {results && svgCoords ? (
            <>
              <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm flex flex-col items-center justify-center relative overflow-hidden">
                <div className="w-full flex items-center justify-between border-b border-slate-50 pb-4 mb-4">
                  <h3 className="text-lg font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-blue-600" /> Tap Drill Cross-Section Visualizer
                  </h3>
                </div>
                <div className="w-full flex items-center justify-center bg-slate-900/2 rounded-2xl border border-slate-50 p-2 relative min-h-[300px]">
                  <svg viewBox="0 0 300 300" className="w-full max-w-[280px] h-auto drop-shadow-sm font-sans">
                    <rect width="100%" height="100%" fill="#f8fafc" rx="16" />
                    <circle cx={svgCoords.center} cy={svgCoords.center} r={svgCoords.nominalR + 20} fill="#e2e8f0" />
                    <circle cx={svgCoords.center} cy={svgCoords.center} r={svgCoords.nominalR} fill="#cbd5e1" stroke="#64748b" strokeWidth="1" strokeDasharray="2,2" />
                    <path d={svgCoords.teethPath} fill="#94a3b8" stroke="#475569" strokeWidth="1.5" />
                    <circle cx={svgCoords.center} cy={svgCoords.center} r={svgCoords.drillR} fill="white" stroke="#3b82f6" strokeWidth="2.5" />
                    <text x={svgCoords.center} y={svgCoords.center - 10} fill="#64748b" textAnchor="middle" className="text-[8px] font-black tracking-wider uppercase">
                      Nominal D = {activeThread.nominalDiameter} {activeThread.system === 'metric' ? 'mm' : 'in'}
                    </text>
                    <text x={svgCoords.center} y={svgCoords.center + 25} fill="#2563eb" textAnchor="middle" className="text-[8px] font-black tracking-wider uppercase">
                      Drill Hole d = {results.calculatedDrillMm.toFixed(2)} mm
                    </text>
                  </svg>
                </div>
              </div>

              <div className="bg-slate-900 text-white rounded-3xl p-6 md:p-8 shadow-xl space-y-6">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <h3 className="text-lg font-black uppercase tracking-widest text-slate-400">Calculated Drill Selection</h3>
                  <button
                    type="button"
                    data-testid="tds-export-csv-btn"
                    onClick={downloadReport}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-base font-bold bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700 hover:text-white transition-all cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" /> CSV Report
                  </button>
                </div>

                <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-800 text-center space-y-2">
                  <div className="text-base font-bold text-slate-400 uppercase tracking-widest">Recommended Physical Drill Bit</div>
                  <div data-testid="tds-bit" className="text-4xl md:text-5xl font-black tracking-tight text-blue-400">
                    {results.closestDrill.name}
                  </div>
                  <p data-testid="tds-pilot-mm" className="text-sm text-slate-300 font-semibold leading-relaxed">
                    Theoretical pilot bore: {results.calculatedDrillMm.toFixed(4)} mm (Yields {results.actualEngagement.toFixed(1)}% thread engagement).
                  </p>
                </div>

                <div className="bg-slate-800/40 p-5 rounded-2xl border border-slate-800/40 space-y-4 text-base font-semibold leading-relaxed">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="flex justify-between border-b border-slate-800/50 pb-1.5">
                        <span className="text-slate-400">Nominal Diameter</span>
                        <span>{results.nominalMm.toFixed(2)} mm ({results.nominalIn.toFixed(4)} in)</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-800/50 pb-1.5">
                        <span className="text-slate-400">Thread Pitch / Density</span>
                        <span>{results.pitchLabel}</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between border-b border-slate-800/50 pb-1.5">
                        <span className="text-slate-400">Close Clearance Hole</span>
                        <span data-testid="tds-close">{results.closeClearanceMm.toFixed(2)} mm</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-800/50 pb-1.5">
                        <span className="text-slate-400">Medium Clearance Hole</span>
                        <span data-testid="tds-med">{results.mediumClearanceMm.toFixed(2)} mm</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div data-testid="tds-invalid-box" className="bg-amber-50 border border-amber-200 rounded-3xl p-8 text-amber-800 font-bold">
              Invalid input values. Ensure engagement is between 40% and 85% and clearance multipliers are &gt;= 1.0 (computed diameter: —).
            </div>
          )}
        </div>
      </div>

      <div className="bg-white border border-slate-100 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
        <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-600" /> Tap Drill Geometry Reference
        </h3>
        <div className="grid md:grid-cols-2 gap-8 text-base text-slate-600">
          <div className="space-y-3">
            <p>
              For a 60° V-thread profile, the fundamental triangle height is H = (√3/2)·P ≈ 0.8660·P. Subtracting the desired radial thread depth fraction from the major diameter yields the theoretical pilot bore before selecting the closest standard drill bit.
            </p>
            <div className="flex flex-wrap gap-4 text-xs font-bold text-blue-700">
              <a href="https://en.wikipedia.org/wiki/ISO_metric_screw_thread" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
                ISO Metric Thread Geometry (Wikipedia) <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a href="https://en.wikipedia.org/wiki/Tap_and_die" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
                Tap &amp; Die Reference (Wikipedia) <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
          <div className="bg-slate-50 border border-slate-100 p-5 rounded-2xl space-y-2 font-mono text-sm">
            <div>Drill (mm) = D - (Engagement% / 76.98) * P</div>
            <div>Drill (in) = D - Engagement% / (76.98 * TPI)</div>
            <div>Close / Medium Clearance = Nominal × Multiplier (adjustable)</div>
          </div>
        </div>
      </div>

      <RelatedTools />
    </div>
  );
}
