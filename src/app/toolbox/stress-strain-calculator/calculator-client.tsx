'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, CheckCircle2, AlertTriangle, Download, RotateCcw } from 'lucide-react';

interface StressStrainResult {
  valid: boolean;
  errorMsg?: string;
  sigma?: number;
  eps?: number;
  microstrain?: number;
  E?: number | null;
  stiffness?: number | null;
}

const DEFAULT_INPUTS = ['50000', '500', '1000', '0.5'];

export default function StressStrainCalculatorClient() {
  const [inputs, setInputs] = useState<string[]>(DEFAULT_INPUTS);

  const updateInput = (idx: number, val: string) => {
    const next = [...inputs];
    next[idx] = val;
    setInputs(next);
  };

  const result: StressStrainResult = useMemo(() => {
    if (inputs.some((v) => v.trim() === '')) {
      return { valid: false, errorMsg: 'Enter all required parameters.' };
    }
    const nums = inputs.map(Number);
    if (nums.some((n) => !Number.isFinite(n))) {
      return { valid: false, errorMsg: 'All inputs must be valid finite numbers.' };
    }
    const [F, A, L0, dL] = nums;
    if (A <= 0 || L0 <= 0) {
      return { valid: false, errorMsg: 'Cross-sectional area A and original length L0 must be > 0.' };
    }
    if (dL < 0) {
      return { valid: false, errorMsg: 'Elongation magnitude dL must be >= 0.' };
    }
    const sigma = F / A; // N / mm2 = MPa
    const eps = dL / L0; // dimensionless
    const microstrain = eps * 1e6;
    const E = eps > 0 ? sigma / (eps * 1000) : null; // GPa
    const stiffness = dL > 0 ? F / dL : null; // N/mm
    return { valid: true, sigma, eps, microstrain, E, stiffness };
  }, [inputs]);

  const handleExportCsv = () => {
    if (!result.valid || result.sigma === undefined) return;
    const rows = [
      ['Parameter', 'Value', 'Unit'],
      ['Axial Force F', inputs[0], 'N'],
      ['Cross-Sectional Area A', inputs[1], 'mm2'],
      ['Original Length L0', inputs[2], 'mm'],
      ['Elongation dL', inputs[3], 'mm'],
      ['Engineering Stress', result.sigma.toFixed(4), 'MPa'],
      ['Engineering Strain', result.eps!.toFixed(8), 'mm/mm'],
      ['Microstrain', result.microstrain!.toFixed(2), 'ue'],
      ['Apparent Young Modulus E', result.E !== null && result.E !== undefined ? result.E.toFixed(4) : 'N/A', 'GPa'],
      ['Axial Stiffness k', result.stiffness !== null && result.stiffness !== undefined ? result.stiffness.toFixed(4) : 'N/A', 'N/mm'],
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'stress-strain-analysis.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const fields = [
    { idx: 0, id: 'ss-force', label: 'Axial Force F (N)' },
    { idx: 1, id: 'ss-area', label: 'Cross-Sectional Area A (mm²)' },
    { idx: 2, id: 'ss-length', label: 'Original Gauge Length L0 (mm)' },
    { idx: 3, id: 'ss-elong', label: 'Measured Elongation dL (mm)' },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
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
                  className="w-full h-12 px-4 rounded-2xl bg-slate-50 border border-slate-100 text-lg font-bold focus:outline-none focus:ring-4 focus:ring-blue-600/5 focus:bg-white transition-all"
                />
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              data-testid="ss-reset-btn"
              onClick={() => setInputs(DEFAULT_INPUTS)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-3 rounded-xl text-sm font-black bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
            <button
              type="button"
              data-testid="ss-export-csv-btn"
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
                <h2 className="text-lg font-black text-slate-900 tracking-tight">Results</h2>
              </div>
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-black tracking-wide uppercase border ${
                result.valid
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}>
                {result.valid ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />}
                <span>{result.valid ? 'VALID AXIAL MECHANICS' : result.errorMsg}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100">
                <div className="text-sm font-black text-blue-500 uppercase tracking-wider mb-2">Engineering Stress</div>
                <div data-testid="ss-stress" className="text-3xl font-black text-blue-800">
                  {result.valid ? `${result.sigma!.toFixed(2)} MPa` : '—'}
                </div>
              </div>
              <div className="bg-green-50 rounded-2xl p-6 border border-green-100">
                <div className="text-sm font-black text-green-600 uppercase tracking-wider mb-2">Engineering Strain</div>
                <div data-testid="ss-strain" className="text-3xl font-black text-green-800">
                  {result.valid ? result.eps!.toFixed(6) : '—'}
                </div>
                <div className="text-xs font-bold text-green-700 mt-1">
                  {result.valid ? `${result.microstrain!.toFixed(1)} microstrain` : ''}
                </div>
              </div>
              <div className="bg-orange-50 rounded-2xl p-6 border border-orange-100">
                <div className="text-sm font-black text-orange-500 uppercase tracking-wider mb-2">Young&apos;s Modulus E</div>
                <div data-testid="ss-modulus" className="text-3xl font-black text-orange-800">
                  {result.valid && result.E !== null && result.E !== undefined ? `${result.E.toFixed(2)} GPa` : '—'}
                </div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
                <div className="text-sm font-black text-slate-500 uppercase tracking-wider mb-2">Axial Stiffness k</div>
                <div data-testid="ss-stiffness" className="text-3xl font-black text-slate-900">
                  {result.valid && result.stiffness !== null && result.stiffness !== undefined ? `${result.stiffness.toFixed(1)} N/mm` : '—'}
                </div>
              </div>
            </div>

            <div className="mt-6 bg-slate-50 rounded-2xl p-4 border border-slate-100">
              <div className="flex items-center gap-2 text-base text-slate-500 font-mono">
                <Info className="w-4 h-4 text-slate-400" />
                sigma = F / A (MPa) • epsilon = dL / L0 • E = sigma / (epsilon * 1000) (GPa)
              </div>
            </div>
          </div>

          <RelatedTools />
        </div>
      </div>
    </div>
  );
}
