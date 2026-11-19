'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, CheckCircle2, AlertTriangle, Download, RotateCcw } from 'lucide-react';

interface DetentionResult {
  valid: boolean;
  errorMsg?: string;
  qPre?: number;
  qPost?: number;
  deltaQ?: number;
  volM3?: number;
}

const DEFAULT_INPUTS = ['2.5', '0.25', '0.75', '60', '30', '1.0'];

export default function CalculatorClient() {
  const [inputs, setInputs] = useState<string[]>(DEFAULT_INPUTS);

  const updateInput = (idx: number, val: string) => {
    const next = [...inputs];
    next[idx] = val;
    setInputs(next);
  };

  const result: DetentionResult = useMemo(() => {
    if (inputs.some((v) => v.trim() === '')) {
      return { valid: false, errorMsg: 'Enter all required site hydrology parameters.' };
    }
    const nums = inputs.map(Number);
    if (nums.some((n) => !Number.isFinite(n))) {
      return { valid: false, errorMsg: 'All inputs must be valid numbers.' };
    }
    const [a, cPre, cPost, i, durMin, ks] = nums;
    if (a <= 0 || i <= 0 || durMin <= 0 || ks <= 0) {
      return { valid: false, errorMsg: 'Area, intensity, duration, and shape factor must be > 0.' };
    }
    if (cPre <= 0 || cPre > 1 || cPost <= 0 || cPost > 1) {
      return { valid: false, errorMsg: 'Runoff coefficients must satisfy 0 < C <= 1.' };
    }
    if (cPost < cPre) {
      return { valid: false, errorMsg: 'Post-development C_post must be >= pre-development C_pre.' };
    }
    const qPre = (cPre * i * a) / 360;
    const qPost = (cPost * i * a) / 360;
    const deltaQ = qPost - qPre;
    const volM3 = ks * deltaQ * (durMin * 60);
    return { valid: true, qPre, qPost, deltaQ, volM3 };
  }, [inputs]);

  const handleExportCsv = () => {
    if (!result.valid || result.volM3 === undefined) return;
    const rows = [
      ['Parameter', 'Value', 'Unit'],
      ['Site Area A', inputs[0], 'ha'],
      ['C_pre', inputs[1], '-'],
      ['C_post', inputs[2], '-'],
      ['Rainfall Intensity i', inputs[3], 'mm/h'],
      ['Storm Duration t', inputs[4], 'min'],
      ['Shape Factor k_s', inputs[5], '-'],
      ['Pre-Development Peak Q_pre', result.qPre!.toFixed(6), 'm3/s'],
      ['Post-Development Peak Q_post', result.qPost!.toFixed(6), 'm3/s'],
      ['Attenuation Flow Delta Q', result.deltaQ!.toFixed(6), 'm3/s'],
      ['Required Detention Volume', result.volM3.toFixed(4), 'm3'],
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'stormwater-detention-volume.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const fields = [
    { idx: 0, id: 'det-area', label: 'Tributary Site Area A (hectares)' },
    { idx: 1, id: 'det-cpre', label: 'Pre-Development Runoff Coeff C_pre' },
    { idx: 2, id: 'det-cpost', label: 'Post-Development Runoff Coeff C_post' },
    { idx: 3, id: 'det-intensity', label: 'Design Rainfall Intensity i (mm/h)' },
    { idx: 4, id: 'det-duration', label: 'Storm Duration t (minutes)' },
    { idx: 5, id: 'det-ks', label: 'Hydrograph Shape Factor k_s' },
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
              <p className="text-xs text-slate-500 font-medium">SI Rational Method Q = C·i·A / 360</p>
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
              data-testid="det-reset-btn"
              onClick={() => setInputs(DEFAULT_INPUTS)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-3 rounded-xl text-sm font-black bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
            <button
              type="button"
              data-testid="det-export-csv-btn"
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
                <span>{result.valid ? 'DETENTION VOLUME VALIDATED' : result.errorMsg}</span>
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-indigo-50/40 rounded-2xl p-6 border border-blue-100">
              <div className="text-xs font-black text-blue-500 uppercase tracking-wider mb-2">
                Required Detention Storage Volume
              </div>
              <div className="flex items-baseline gap-2">
                <span data-testid="det-volume" className="text-4xl sm:text-5xl font-black text-blue-900 tracking-tight">
                  {result.valid ? result.volM3!.toFixed(2) : '—'}
                </span>
                <span className="text-lg font-bold text-blue-600">m³</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Pre-Dev Peak (Q_pre)</div>
                <div data-testid="det-qpre" className="text-xl font-black text-slate-900">
                  {result.valid ? `${result.qPre!.toFixed(4)} m³/s` : '—'}
                </div>
                <div className="text-xs font-semibold text-slate-400 mt-0.5">
                  {result.valid ? `${(result.qPre! * 1000).toFixed(2)} L/s` : ''}
                </div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Post-Dev Peak (Q_post)</div>
                <div data-testid="det-qpost" className="text-xl font-black text-slate-900">
                  {result.valid ? `${result.qPost!.toFixed(4)} m³/s` : '—'}
                </div>
                <div className="text-xs font-semibold text-slate-400 mt-0.5">
                  {result.valid ? `${(result.qPost! * 1000).toFixed(2)} L/s` : ''}
                </div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Delta Flow (dQ)</div>
                <div data-testid="det-dq" className="text-xl font-black text-slate-900">
                  {result.valid ? `${result.deltaQ!.toFixed(4)} m³/s` : '—'}
                </div>
                <div className="text-xs font-semibold text-slate-400 mt-0.5">
                  {result.valid ? `${(result.deltaQ! * 1000).toFixed(2)} L/s` : ''}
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
                <h3 className="text-base font-black text-slate-900 tracking-tight">Governing Detention Formula</h3>
                <p className="text-xs text-slate-500 font-medium">User-adjustable hydrograph shape factor k_s (1.0 = rectangular volume balance)</p>
              </div>
            </div>
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
              <p className="text-xs sm:text-sm text-slate-700 font-mono font-medium leading-relaxed break-words">
                Q = C · i · A / 360 (m³/s) • V_det = k_s · (Q_post - Q_pre) · t · 60 (m³)
              </p>
            </div>
          </div>
        </div>
      </div>

      <RelatedTools />
    </div>
  );
}
