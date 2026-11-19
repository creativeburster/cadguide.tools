'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, CheckCircle2, AlertTriangle, Download, RotateCcw, ExternalLink } from 'lucide-react';

interface ThermalResult {
  valid: boolean;
  errorMsg?: string;
  dL?: number;
  strain?: number;
  volPct?: number;
  volPpm?: number;
  sigmaMpa?: number;
}

const DEFAULT_INPUTS = ['1000', '50', '12', '200'];

const PRESETS = [
  { id: 'steel', label: 'Steel (12 / 200)', alpha: '12', E: '200' },
  { id: 'al', label: 'Aluminum (23 / 69)', alpha: '23', E: '69' },
  { id: 'ss304', label: 'SS 304 (17.3 / 193)', alpha: '17.3', E: '193' },
  { id: 'copper', label: 'Copper (16.5 / 117)', alpha: '16.5', E: '117' },
  { id: 'brass', label: 'Brass (18.5 / 110)', alpha: '18.5', E: '110' },
];

export default function ThermalExpansionCalculatorClient() {
  const [inputs, setInputs] = useState<string[]>(DEFAULT_INPUTS);

  const updateInput = (idx: number, val: string) => {
    const next = [...inputs];
    next[idx] = val;
    setInputs(next);
  };

  const result: ThermalResult = useMemo(() => {
    if (inputs.some((v) => v.trim() === '')) {
      return { valid: false, errorMsg: 'Enter length, dT, CTE, and Young modulus.' };
    }
    const nums = inputs.map(Number);
    if (nums.some((n) => !Number.isFinite(n))) {
      return { valid: false, errorMsg: 'All inputs must be valid numbers.' };
    }
    const [L, dT, alphaPpm, E] = nums;
    if (L <= 0 || E <= 0) {
      return { valid: false, errorMsg: 'Length L and Young modulus E must be > 0.' };
    }
    const strain = alphaPpm * 1e-6 * dT;
    const dL = L * strain; // mm
    const volPpm = 3 * strain * 1e6;
    const volPct = 3 * strain * 100;
    const sigmaMpa = Math.abs(E * 1000 * strain);
    return { valid: true, dL, strain, volPct, volPpm, sigmaMpa };
  }, [inputs]);

  const handleExportCsv = () => {
    if (!result.valid || result.dL === undefined) return;
    const rows = [
      ['Parameter', 'Value', 'Unit'],
      ['Original Length L', inputs[0], 'mm'],
      ['Temperature Change dT', inputs[1], 'K'],
      ['Linear CTE alpha', inputs[2], '1e-6/K'],
      ['Young Modulus E', inputs[3], 'GPa'],
      ['Linear Expansion dL', result.dL.toFixed(6), 'mm'],
      ['Linear Strain', result.strain!.toFixed(8), 'mm/mm'],
      ['Volumetric Strain (3*alpha*dT)', result.volPct!.toFixed(6), '%'],
      ['Constrained Stress Magnitude', result.sigmaMpa!.toFixed(4), 'MPa'],
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'thermal-expansion.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const fields = [
    { idx: 0, id: 'te-len', label: 'Member Length L (mm)' },
    { idx: 1, id: 'te-dt', label: 'Temperature Change ΔT (K / °C)' },
    { idx: 2, id: 'te-alpha', label: 'Linear CTE α (10⁻⁶ / K)' },
    { idx: 3, id: 'te-e', label: "Young's Modulus E (GPa)" },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center text-orange-600">
              <Settings className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Inputs &amp; Material Presets</h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                data-testid={`te-preset-${p.id}`}
                onClick={() => {
                  const next = [...inputs];
                  next[2] = p.alpha;
                  next[3] = p.E;
                  setInputs(next);
                }}
                className="px-2.5 py-1 rounded-lg text-xs font-bold bg-orange-50 hover:bg-orange-100 text-orange-800 border border-orange-200 transition cursor-pointer"
              >
                {p.label}
              </button>
            ))}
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
              data-testid="te-reset-btn"
              onClick={() => setInputs(DEFAULT_INPUTS)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-3 rounded-xl text-sm font-black bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
            <button
              type="button"
              data-testid="te-export-csv-btn"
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
                <h2 className="text-lg font-black text-slate-900 tracking-tight">Linear &amp; Volumetric Expansion</h2>
              </div>
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-black tracking-wide uppercase border ${
                result.valid
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}>
                {result.valid ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />}
                <span>{result.valid ? 'EXPANSION VALID' : result.errorMsg}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100">
                <div className="text-xs font-black text-blue-500 uppercase tracking-wider mb-1">Linear Expansion (ΔL)</div>
                <div data-testid="te-dl" className="text-3xl font-black text-blue-800">
                  {result.valid ? `${result.dL!.toFixed(4)} mm` : '—'}
                </div>
              </div>
              <div className="bg-green-50 rounded-2xl p-6 border border-green-100">
                <div className="text-xs font-black text-green-600 uppercase tracking-wider mb-1">Linear Thermal Strain</div>
                <div data-testid="te-strain" className="text-3xl font-black text-green-800">
                  {result.valid ? result.strain!.toFixed(6) : '—'}
                </div>
              </div>
              <div className="bg-purple-50 rounded-2xl p-6 border border-purple-100">
                <div className="text-xs font-black text-purple-500 uppercase tracking-wider mb-1">Volumetric Expansion (ΔV/V)</div>
                <div data-testid="te-vol" className="text-3xl font-black text-purple-800">
                  {result.valid ? `${result.volPct!.toFixed(4)} %` : '—'}
                </div>
                <div className="text-xs font-bold text-purple-700 mt-1">
                  {result.valid ? `${result.volPpm!.toFixed(0)} ppm (3α·ΔT)` : ''}
                </div>
              </div>
              <div className="bg-orange-50 rounded-2xl p-6 border border-orange-100">
                <div className="text-xs font-black text-orange-500 uppercase tracking-wider mb-1">Stress if Fixed</div>
                <div data-testid="te-sigma" className="text-3xl font-black text-orange-800">
                  {result.valid ? `${result.sigmaMpa!.toFixed(2)} MPa` : '—'}
                </div>
              </div>
            </div>

            <div className="mt-6 bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2">
              <div className="flex items-center gap-2 text-sm text-slate-600 font-mono">
                <Info className="w-4 h-4 text-slate-400 shrink-0" />
                ΔL = L·α·ΔT • ΔV/V ≈ 3·α·ΔT • σ_fixed = E·α·ΔT
              </div>
              <div className="flex flex-wrap gap-4 text-xs font-bold text-blue-700">
                <a href="https://www.engineeringtoolbox.com/linear-expansion-coefficients-d_95.html" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
                  Linear Expansion Coefficients (Engineering ToolBox) <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a href="https://www.engineeringtoolbox.com/young-modulus-d_417.html" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
                  Young&apos;s Modulus Table (Engineering ToolBox) <ExternalLink className="w-3.5 h-3.5" />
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
