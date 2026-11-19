'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, CheckCircle2, AlertTriangle, Download, RotateCcw, ExternalLink } from 'lucide-react';

interface PipeThermalResult {
  valid: boolean;
  errorMsg?: string;
  areaMm2?: number;
  dLmm?: number;
  sigmaMpa?: number;
  forceKn?: number;
}

const DEFAULT_INPUTS = ['30', '80', '114.3', '6.02', '12', '200'];

const PIPE_PRESETS = [
  { id: 'steel', label: 'Carbon Steel (12 / 200)', alpha: '12', E: '200' },
  { id: 'ss304', label: 'SS 304 (17.3 / 193)', alpha: '17.3', E: '193' },
  { id: 'copper', label: 'Copper (16.5 / 117)', alpha: '16.5', E: '117' },
  { id: 'pvc', label: 'PVC (60 / 2.9)', alpha: '60', E: '2.9' },
  { id: 'pe', label: 'PE-HMW (108 / 1.0)', alpha: '108', E: '1.0' },
];

export default function ThermalExpansionPipeCalculatorClient() {
  const [inputs, setInputs] = useState<string[]>(DEFAULT_INPUTS);

  const updateInput = (idx: number, val: string) => {
    const next = [...inputs];
    next[idx] = val;
    setInputs(next);
  };

  const result: PipeThermalResult = useMemo(() => {
    if (inputs.some((v) => v.trim() === '')) {
      return { valid: false, errorMsg: 'Enter all pipe geometry, thermal, and material parameters.' };
    }
    const nums = inputs.map(Number);
    if (nums.some((n) => !Number.isFinite(n))) {
      return { valid: false, errorMsg: 'All inputs must be valid numbers.' };
    }
    const [Lm, dT, odMm, wallMm, alphaPpm, EGpa] = nums;
    if (Lm <= 0 || odMm <= 0 || wallMm <= 0 || EGpa <= 0 || alphaPpm < 0) {
      return { valid: false, errorMsg: 'Length, OD, wall thickness, and E must be > 0.' };
    }
    if (2 * wallMm >= odMm) {
      return { valid: false, errorMsg: 'Pipe wall thickness must satisfy 2*t < OD.' };
    }
    const idMm = odMm - 2 * wallMm;
    const areaMm2 = (Math.PI / 4) * (odMm * odMm - idMm * idMm);
    const strain = alphaPpm * 1e-6 * dT;
    const dLmm = Lm * 1000 * strain;
    const sigmaMpa = Math.abs(EGpa * 1000 * strain);
    const forceKn = (sigmaMpa * areaMm2) / 1000;
    return { valid: true, areaMm2, dLmm, sigmaMpa, forceKn };
  }, [inputs]);

  const handleExportCsv = () => {
    if (!result.valid || result.dLmm === undefined) return;
    const rows = [
      ['Parameter', 'Value', 'Unit'],
      ['Pipe Length L', inputs[0], 'm'],
      ['Temperature Change dT', inputs[1], 'C'],
      ['Pipe Outer Diameter OD', inputs[2], 'mm'],
      ['Pipe Wall Thickness t', inputs[3], 'mm'],
      ['Linear CTE alpha', inputs[4], '1e-6/K'],
      ['Young Modulus E', inputs[5], 'GPa'],
      ['Pipe Wall Cross-Section Area', result.areaMm2!.toFixed(4), 'mm2'],
      ['Axial Thermal Expansion dL', result.dLmm.toFixed(4), 'mm'],
      ['Constrained Thermal Stress', result.sigmaMpa!.toFixed(4), 'MPa'],
      ['Anchor Thrust Force (if fixed)', result.forceKn!.toFixed(4), 'kN'],
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pipe-thermal-expansion.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const fields = [
    { idx: 0, id: 'tep-len', label: 'Pipe Run Length L (m)' },
    { idx: 1, id: 'tep-dt', label: 'Temp Change ΔT (°C / K)' },
    { idx: 2, id: 'tep-od', label: 'Pipe Outer Diameter OD (mm)' },
    { idx: 3, id: 'tep-wall', label: 'Wall Thickness t (mm)' },
    { idx: 4, id: 'tep-alpha', label: 'Linear CTE α (10⁻⁶ / K)' },
    { idx: 5, id: 'tep-e', label: "Young's Modulus E (GPa)" },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center text-orange-600">
              <Settings className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Pipe Inputs &amp; Material Presets</h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {PIPE_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                data-testid={`tep-preset-${p.id}`}
                onClick={() => {
                  const next = [...inputs];
                  next[4] = p.alpha;
                  next[5] = p.E;
                  setInputs(next);
                }}
                className="px-2.5 py-1 rounded-lg text-xs font-bold bg-orange-50 hover:bg-orange-100 text-orange-800 border border-orange-200 transition cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="space-y-3.5">
            {fields.map((f) => (
              <div key={f.idx}>
                <label htmlFor={f.id} className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1">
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
              data-testid="tep-reset-btn"
              onClick={() => setInputs(DEFAULT_INPUTS)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-3 rounded-xl text-sm font-black bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
            <button
              type="button"
              data-testid="tep-export-csv-btn"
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
                <h2 className="text-lg font-black text-slate-900 tracking-tight">Pipe Expansion &amp; Anchor Thrust</h2>
              </div>
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-black tracking-wide uppercase border ${
                result.valid
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}>
                {result.valid ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />}
                <span>{result.valid ? 'PIPE ANNULAR SECTION VALID' : result.errorMsg}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100">
                <div className="text-xs font-black text-blue-500 uppercase tracking-wider mb-1">Axial Expansion (ΔL)</div>
                <div data-testid="tep-dl" className="text-3xl font-black text-blue-800">
                  {result.valid ? `${result.dLmm!.toFixed(2)} mm` : '—'}
                </div>
              </div>
              <div className="bg-green-50 rounded-2xl p-6 border border-green-100">
                <div className="text-xs font-black text-green-600 uppercase tracking-wider mb-1">Constrained Stress</div>
                <div data-testid="tep-sigma" className="text-3xl font-black text-green-800">
                  {result.valid ? `${result.sigmaMpa!.toFixed(2)} MPa` : '—'}
                </div>
              </div>
              <div className="bg-orange-50 rounded-2xl p-6 border border-orange-100">
                <div className="text-xs font-black text-orange-500 uppercase tracking-wider mb-1">Anchor Force if Fixed</div>
                <div data-testid="tep-force" className="text-3xl font-black text-orange-800">
                  {result.valid ? `${result.forceKn!.toFixed(2)} kN` : '—'}
                </div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
                <div className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">Annular Wall Area</div>
                <div data-testid="tep-area" className="text-3xl font-black text-slate-900">
                  {result.valid ? `${result.areaMm2!.toFixed(2)} mm²` : '—'}
                </div>
              </div>
            </div>

            <div className="mt-6 bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2">
              <div className="flex items-center gap-2 text-sm text-slate-600 font-mono">
                <Info className="w-4 h-4 text-slate-400 shrink-0" />
                A = (π/4)·(OD² - (OD-2t)²) • ΔL = α·L·ΔT • σ = E·α·ΔT • F = σ·A
              </div>
              <div className="flex flex-wrap gap-4 text-xs font-bold text-blue-700">
                <a href="https://www.engineeringtoolbox.com/linear-expansion-coefficients-d_95.html" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
                  Material CTE Table (PVC 54–110 / Steel 10.8–12.5) <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a href="https://www.engineeringtoolbox.com/thermal-expansion-pipes-d_283.html" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
                  Thermal Expansion of Pipes (Engineering ToolBox) <ExternalLink className="w-3.5 h-3.5" />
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
