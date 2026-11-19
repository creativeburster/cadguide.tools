'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, CheckCircle2, AlertTriangle, Download, RotateCcw, ExternalLink } from 'lucide-react';

interface TapDrillResult {
  valid: boolean;
  errorMsg?: string;
  drillMm?: number;
  pitchDiaMm?: number;
  minorDiaMm?: number;
  quickRuleMm?: number;
}

const DEFAULT_INPUTS = ['10', '1.5', '75'];
const SQRT3 = Math.sqrt(3);

export default function TapDrillSizeCalculatorClient() {
  const [inputs, setInputs] = useState<string[]>(DEFAULT_INPUTS);

  const updateInput = (idx: number, val: string) => {
    const next = [...inputs];
    next[idx] = val;
    setInputs(next);
  };

  const result: TapDrillResult = useMemo(() => {
    if (inputs.some((v) => v.trim() === '')) {
      return { valid: false, errorMsg: 'Enter major diameter, pitch, and engagement percentage.' };
    }
    const nums = inputs.map(Number);
    if (nums.some((n) => !Number.isFinite(n))) {
      return { valid: false, errorMsg: 'All inputs must be finite numbers.' };
    }
    const [D, P, pct] = nums;
    if (D <= 0 || P <= 0 || pct <= 0 || pct > 100) {
      return { valid: false, errorMsg: 'Diameter > 0, Pitch > 0, and 0 < Engagement <= 100%.' };
    }
    // Theoretical sharp-V thread height ratio constant: 100 / (1.5 * sqrt(3)/2) ~= 76.980036
    const factor7698 = 100 / (0.75 * SQRT3);
    const drillMm = D - (pct / factor7698) * P;
    if (drillMm <= 0) {
      return { valid: false, errorMsg: 'Calculated tap drill diameter must remain > 0 (pitch too large for diameter).' };
    }
    // ISO 60 deg screw thread pitch diameter Dp = D - (3*sqrt(3)/8)*P; minor D_min = D - (5*sqrt(3)/8)*P
    const pitchDiaMm = D - ((3 * SQRT3) / 8) * P;
    const minorDiaMm = D - ((5 * SQRT3) / 8) * P;
    const quickRuleMm = D - P;
    return { valid: true, drillMm, pitchDiaMm, minorDiaMm, quickRuleMm };
  }, [inputs]);

  const handleExportCsv = () => {
    if (!result.valid || result.drillMm === undefined) return;
    const rows = [
      ['Parameter', 'Value', 'Unit'],
      ['Nominal Major Diameter D', inputs[0], 'mm'],
      ['Thread Pitch P', inputs[1], 'mm'],
      ['Target Engagement Percentage', inputs[2], '%'],
      ['Calculated Tap Drill Size', result.drillMm.toFixed(4), 'mm'],
      ['Basic Pitch Diameter Dp', result.pitchDiaMm!.toFixed(4), 'mm'],
      ['Theoretical Minor Diameter Dmin', result.minorDiaMm!.toFixed(4), 'mm'],
      ['Approx 75% Rule (D - P)', result.quickRuleMm!.toFixed(4), 'mm'],
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tap-drill-size.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const fields = [
    { idx: 0, id: 'td-major', label: 'Nominal Major Diameter D (mm)' },
    { idx: 1, id: 'td-pitch', label: 'Thread Pitch P (mm)' },
    { idx: 2, id: 'td-pct', label: 'Target Thread Engagement (%)' },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600">
              <Settings className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Inputs</h2>
          </div>

          <div className="space-y-4">
            {fields.map((f) => (
              <div key={f.idx}>
                <label htmlFor={f.id} className="text-sm font-black text-slate-500 uppercase tracking-wider block mb-2">
                  {f.label}
                </label>
                <input
                  id={f.id}
                  data-testid={f.id}
                  type="text"
                  inputMode="decimal"
                  value={inputs[f.idx]}
                  onChange={(e) => updateInput(f.idx, e.target.value)}
                  className="w-full h-12 px-4 rounded-2xl bg-slate-50 border border-slate-100 text-lg font-bold focus:outline-none focus:ring-4 focus:ring-purple-600/5 focus:bg-white transition-all"
                />
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              data-testid="td-reset-btn"
              onClick={() => setInputs(DEFAULT_INPUTS)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-3 rounded-xl text-sm font-black bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
            <button
              type="button"
              data-testid="td-export-csv-btn"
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
          <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm">
            <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center text-green-600">
                  <Zap className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-black text-slate-900 tracking-tight">60° Thread Tap Drill Geometry</h2>
              </div>
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-black tracking-wide uppercase border ${
                result.valid
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}>
                {result.valid ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />}
                <span>{result.valid ? '60-DEG GEOMETRY VALID' : result.errorMsg}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100">
                <div className="text-xs font-black text-blue-500 uppercase tracking-wider mb-1">Calculated Tap Drill (d)</div>
                <div data-testid="td-drill" className="text-3xl font-black text-blue-800">
                  {result.valid ? `${result.drillMm!.toFixed(4)} mm` : '—'}
                </div>
              </div>
              <div className="bg-green-50 rounded-2xl p-6 border border-green-100">
                <div className="text-xs font-black text-green-600 uppercase tracking-wider mb-1">Basic Pitch Dia (Dp)</div>
                <div data-testid="td-dp" className="text-3xl font-black text-green-800">
                  {result.valid ? `${result.pitchDiaMm!.toFixed(4)} mm` : '—'}
                </div>
              </div>
              <div className="bg-orange-50 rounded-2xl p-6 border border-orange-100">
                <div className="text-xs font-black text-orange-500 uppercase tracking-wider mb-1">Theoretical Minor Dia (Dmin)</div>
                <div data-testid="td-dmin" className="text-3xl font-black text-orange-800">
                  {result.valid ? `${result.minorDiaMm!.toFixed(4)} mm` : '—'}
                </div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
                <div className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">Approx. 75% Rule (D - P)</div>
                <div data-testid="td-quick" className="text-3xl font-black text-slate-900">
                  {result.valid ? `${result.quickRuleMm!.toFixed(4)} mm` : '—'}
                </div>
              </div>
            </div>

            <div className="mt-6 bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2">
              <div className="flex items-start gap-2 text-sm text-slate-600 font-mono">
                <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>
                  D_drill = D - (% / 76.98) * P • Dp = D - 0.649519 * P • Dmin = D - 1.082532 * P
                </span>
              </div>
              <div className="flex flex-wrap gap-4 text-xs font-bold text-blue-700">
                <a href="https://en.wikipedia.org/wiki/ISO_metric_screw_thread" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
                  ISO Metric Thread Geometry (Wikipedia) <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a href="https://en.wikipedia.org/wiki/Tap_and_die" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
                  Tap Drill Rule TD = MD - pitch (Wikipedia) <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          <RelatedTools />
        </div>
      </div>
    </div>
  );
}
