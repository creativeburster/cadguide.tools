'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, CheckCircle2, AlertTriangle, Download, RotateCcw, ExternalLink } from 'lucide-react';

interface SuperelevationResult {
  valid: boolean;
  errorMsg?: string;
  ePlusF?: number;
  eReqPct?: number;
  eDesignPct?: number;
  dhM?: number;
  runoffLengthM?: number;
}

const DEFAULT_INPUTS = ['80', '250', '0.12', '3.6', '0.5'];

export default function CalculatorClient() {
  const [inputs, setInputs] = useState<string[]>(DEFAULT_INPUTS);

  const updateInput = (idx: number, val: string) => {
    const next = [...inputs];
    next[idx] = val;
    setInputs(next);
  };

  const result: SuperelevationResult = useMemo(() => {
    if (inputs.some((v) => v.trim() === '')) {
      return { valid: false, errorMsg: 'Enter all required curve geometry inputs.' };
    }
    const nums = inputs.map(Number);
    if (nums.some((n) => !Number.isFinite(n))) {
      return { valid: false, errorMsg: 'All inputs must be valid numbers.' };
    }
    const [vKmh, radiusM, frictionF, laneWidthM, deltaPct] = nums;
    if (vKmh <= 0 || radiusM <= 0 || frictionF < 0 || laneWidthM <= 0 || deltaPct <= 0) {
      return { valid: false, errorMsg: 'Speed, radius, width, and slope must be > 0; f >= 0.' };
    }
    const vMs = vKmh / 3.6;
    const ePlusF = (vMs * vMs) / (9.80665 * radiusM);
    const eReq = ePlusF - frictionF;
    const eDesign = Math.max(0, eReq);
    const dhM = laneWidthM * eDesign;
    const runoffLengthM = (laneWidthM * eDesign) / (deltaPct / 100);
    return {
      valid: true,
      ePlusF,
      eReqPct: eReq * 100,
      eDesignPct: eDesign * 100,
      dhM,
      runoffLengthM,
    };
  }, [inputs]);

  const handleExportCsv = () => {
    if (!result.valid || result.eReqPct === undefined) return;
    const rows = [
      ['Parameter', 'Value', 'Unit'],
      ['Design Speed V', inputs[0], 'km/h'],
      ['Curve Radius R', inputs[1], 'm'],
      ['Side Friction Factor f', inputs[2], '-'],
      ['Rotating Lane Width W', inputs[3], 'm'],
      ['Relative Edge Slope Delta', inputs[4], '%'],
      ['Total Lateral Demand (e + f)', result.ePlusF!.toFixed(6), '-'],
      ['Required Superelevation e', result.eReqPct.toFixed(4), '%'],
      ['Design Superelevation (non-negative)', result.eDesignPct!.toFixed(4), '%'],
      ['Edge Elevation Raise dH', result.dhM!.toFixed(4), 'm'],
      ['Runoff Transition Length Lr', result.runoffLengthM!.toFixed(4), 'm'],
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'superelevation-calculation.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const fields = [
    { idx: 0, id: 'sup-speed', label: 'Design Speed V (km/h)' },
    { idx: 1, id: 'sup-radius', label: 'Horizontal Curve Radius R (m)' },
    { idx: 2, id: 'sup-friction', label: 'Assumed Side Friction f (-)' },
    { idx: 3, id: 'sup-width', label: 'Rotating Pavement Width W (m)' },
    { idx: 4, id: 'sup-slope', label: 'Relative Edge Slope Delta (%)' },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900 tracking-tight">Inputs &amp; Parameters</h2>
              <p className="text-xs text-slate-500 font-medium">Centripetal force balance (g = 9.80665 m/s²)</p>
            </div>
          </div>

          <div className="space-y-4">
            {fields.map((f) => (
              <div key={f.idx}>
                <label htmlFor={f.id} className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-2">
                  {f.label}
                </label>
                <input
                  id={f.id}
                  data-testid={f.id}
                  type="text"
                  inputMode="decimal"
                  value={inputs[f.idx]}
                  onChange={(e) => updateInput(f.idx, e.target.value)}
                  className="w-full h-12 px-4 rounded-2xl bg-slate-50 border border-slate-100 text-base font-bold text-slate-800 focus:outline-none focus:ring-4 focus:ring-purple-600/5 focus:bg-white transition-all"
                />
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              data-testid="sup-reset-btn"
              onClick={() => setInputs(DEFAULT_INPUTS)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-3 rounded-xl text-sm font-black bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
            <button
              type="button"
              data-testid="sup-export-csv-btn"
              onClick={handleExportCsv}
              disabled={!result.valid}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-3 rounded-xl text-sm font-black bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-40 transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              CSV
            </button>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                  <Zap className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-black text-slate-900 tracking-tight">Calculated Outputs</h2>
              </div>
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-black tracking-wide uppercase border ${
                result.valid
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}>
                {result.valid ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />}
                <span>{result.valid ? 'EQUILIBRIUM SOLUTION VALID' : result.errorMsg}</span>
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-indigo-50/40 rounded-2xl p-6 border border-blue-100">
              <div className="text-xs font-black text-blue-500 uppercase tracking-wider mb-2">
                Required Superelevation Rate (e)
              </div>
              <div className="flex items-baseline gap-2">
                <span data-testid="sup-rate" className="text-4xl sm:text-5xl font-black text-blue-900 tracking-tight">
                  {result.valid ? result.eReqPct!.toFixed(2) : '—'}
                </span>
                <span className="text-lg font-bold text-blue-600">%</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Lateral Ratio (e + f)</div>
                <div data-testid="sup-epf" className="text-xl font-black text-slate-900">
                  {result.valid ? result.ePlusF!.toFixed(4) : '—'}
                </div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Outer Edge Raise (dH)</div>
                <div data-testid="sup-dh" className="text-xl font-black text-slate-900">
                  {result.valid ? `${result.dhM!.toFixed(3)} m` : '—'}
                </div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Runoff Length (Lr)</div>
                <div data-testid="sup-lr" className="text-xl font-black text-slate-900">
                  {result.valid ? `${result.runoffLengthM!.toFixed(2)} m` : '—'}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-600">
                <Info className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900 tracking-tight">Governing Centripetal Formula</h3>
                <p className="text-xs text-slate-500 font-medium">SI velocity v = V / 3.6, g = 9.80665 m/s²</p>
              </div>
            </div>
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2">
              <p className="text-xs sm:text-sm text-slate-700 font-mono font-medium leading-relaxed break-words">
                e + f = (V/3.6)² / (g · R) • dH = W · max(0, e) • L_r = dH / (Delta / 100)
              </p>
              <a
                href="https://en.wikipedia.org/wiki/Cant_(road_and_rail)"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:underline"
              >
                Superelevation / Cant Mechanics Reference (Wikipedia) <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>

      <RelatedTools />
    </div>
  );
}
