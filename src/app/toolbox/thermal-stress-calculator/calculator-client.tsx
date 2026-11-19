'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, CheckCircle2, AlertTriangle, Download, RotateCcw } from 'lucide-react';

interface ThermalStressResult {
  valid: boolean;
  errorMsg?: string;
  sigmaMpa?: number;
  strain?: number;
  freeExpansionMm?: number;
  forceKn?: number;
}

const DEFAULT_INPUTS = ['200', '12', '100', '10', '500'];

export default function ThermalStressCalculatorClient() {
  const [inputs, setInputs] = useState<string[]>(DEFAULT_INPUTS);

  const updateInput = (idx: number, val: string) => {
    const next = [...inputs];
    next[idx] = val;
    setInputs(next);
  };

  const result: ThermalStressResult = useMemo(() => {
    if (inputs.some((v) => v.trim() === '')) {
      return { valid: false, errorMsg: 'Enter all required thermal and section parameters.' };
    }
    const nums = inputs.map(Number);
    if (nums.some((n) => !Number.isFinite(n))) {
      return { valid: false, errorMsg: 'All inputs must be valid numbers.' };
    }
    const [EGpa, alphaPpm, dT, Lm, areaMm2] = nums;
    if (EGpa <= 0 || Lm <= 0 || areaMm2 <= 0) {
      return { valid: false, errorMsg: 'Young modulus E, length L, and area A must be > 0.' };
    }
    const strain = alphaPpm * 1e-6 * dT;
    const sigmaMpa = Math.abs(EGpa * 1000 * strain);
    const freeExpansionMm = Lm * 1000 * strain;
    const forceKn = (sigmaMpa * areaMm2) / 1000;
    return { valid: true, sigmaMpa, strain, freeExpansionMm, forceKn };
  }, [inputs]);

  const handleExportCsv = () => {
    if (!result.valid || result.sigmaMpa === undefined) return;
    const rows = [
      ['Parameter', 'Value', 'Unit'],
      ['Young Modulus E', inputs[0], 'GPa'],
      ['CTE alpha', inputs[1], '1e-6/K'],
      ['Temperature Change dT', inputs[2], 'C'],
      ['Member Length L', inputs[3], 'm'],
      ['Cross-Sectional Area A', inputs[4], 'mm2'],
      ['Thermal Strain', result.strain!.toFixed(8), 'm/m'],
      ['Constrained Thermal Stress', result.sigmaMpa.toFixed(4), 'MPa'],
      ['Free Expansion dL', result.freeExpansionMm!.toFixed(4), 'mm'],
      ['Constrained Force F', result.forceKn!.toFixed(4), 'kN'],
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'thermal-stress.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const fields = [
    { idx: 0, id: 'ts-e', label: "Young's Modulus E (GPa)" },
    { idx: 1, id: 'ts-alpha', label: 'Thermal Expansion α (10⁻⁶ / °C)' },
    { idx: 2, id: 'ts-dt', label: 'Temp Change ΔT (°C)' },
    { idx: 3, id: 'ts-len', label: 'Member Length L (m)' },
    { idx: 4, id: 'ts-area', label: 'Cross-Sectional Area A (mm²)' },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center text-orange-600">
              <Settings className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Inputs</h2>
          </div>

          <div className="space-y-4">
            {fields.map((f) => (
              <div key={f.idx}>
                <label htmlFor={f.id} className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1.5">
                  {f.label}
                </label>
                <input
                  id={f.id}
                  data-testid={f.id}
                  type="text"
                  inputMode="decimal"
                  value={inputs[f.idx]}
                  onChange={(e) => updateInput(f.idx, e.target.value)}
                  className="w-full h-11 px-4 rounded-xl bg-slate-50 border border-slate-100 text-base font-bold focus:outline-none focus:ring-4 focus:ring-orange-600/5 focus:bg-white transition-all"
                />
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              data-testid="ts-reset-btn"
              onClick={() => setInputs(DEFAULT_INPUTS)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-3 rounded-xl text-sm font-black bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
            <button
              type="button"
              data-testid="ts-export-csv-btn"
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
                <h2 className="text-lg font-black text-slate-900 tracking-tight">Thermal Stress &amp; Force</h2>
              </div>
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-black tracking-wide uppercase border ${
                result.valid
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}>
                {result.valid ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />}
                <span>{result.valid ? 'THERMAL STRESS VALID' : result.errorMsg}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100">
                <div className="text-xs font-black text-blue-500 uppercase tracking-wider mb-1">Constrained Thermal Stress</div>
                <div data-testid="ts-sigma" className="text-3xl font-black text-blue-800">
                  {result.valid ? `${result.sigmaMpa!.toFixed(2)} MPa` : '—'}
                </div>
              </div>
              <div className="bg-green-50 rounded-2xl p-6 border border-green-100">
                <div className="text-xs font-black text-green-600 uppercase tracking-wider mb-1">Free Expansion (ΔL)</div>
                <div data-testid="ts-dl" className="text-3xl font-black text-green-800">
                  {result.valid ? `${result.freeExpansionMm!.toFixed(2)} mm` : '—'}
                </div>
              </div>
              <div className="bg-orange-50 rounded-2xl p-6 border border-orange-100">
                <div className="text-xs font-black text-orange-500 uppercase tracking-wider mb-1">Constrained Axial Force</div>
                <div data-testid="ts-force" className="text-3xl font-black text-orange-800">
                  {result.valid ? `${result.forceKn!.toFixed(2)} kN` : '—'}
                </div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
                <div className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">Thermal Strain</div>
                <div data-testid="ts-strain" className="text-3xl font-black text-slate-900">
                  {result.valid ? result.strain!.toFixed(6) : '—'}
                </div>
              </div>
            </div>

            <div className="mt-6 bg-slate-50 rounded-2xl p-4 border border-slate-100">
              <div className="flex items-center gap-2 text-sm text-slate-600 font-mono">
                <Info className="w-4 h-4 text-slate-400 shrink-0" />
                ε = α·ΔT • σ = E·α·ΔT • F = σ·A • ΔL = α·L·ΔT
              </div>
            </div>
          </div>

          <RelatedTools />
        </div>
      </div>
    </div>
  );
}
