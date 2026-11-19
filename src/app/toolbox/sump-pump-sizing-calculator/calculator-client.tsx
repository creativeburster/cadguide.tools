'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, CheckCircle2, AlertTriangle, Download, RotateCcw, ExternalLink } from 'lucide-react';

interface SumpResult {
  valid: boolean;
  errorMsg?: string;
  qInLmin?: number;
  qDesignLmin?: number;
  qM3h?: number;
  tdh?: number;
  pHydKw?: number;
  pShaftKw?: number;
  pHp?: number;
}

const DEFAULT_INPUTS = ['200', '30', '1.5', '6', '1.5', '65'];

export default function CalculatorClient() {
  const [inputs, setInputs] = useState<string[]>(DEFAULT_INPUTS);

  const updateInput = (idx: number, val: string) => {
    const next = [...inputs];
    next[idx] = val;
    setInputs(next);
  };

  const result: SumpResult = useMemo(() => {
    if (inputs.some((v) => v.trim() === '')) {
      return { valid: false, errorMsg: 'Enter all required pump sizing parameters.' };
    }
    const nums = inputs.map(Number);
    if (nums.some((n) => !Number.isFinite(n))) {
      return { valid: false, errorMsg: 'All inputs must be valid numbers.' };
    }
    const [areaM2, rateMmh, sf, staticHeadM, frictionLossM, effPct] = nums;
    if (areaM2 <= 0 || rateMmh < 0 || sf < 1 || staticHeadM < 0 || frictionLossM < 0) {
      return { valid: false, errorMsg: 'Area > 0, SF >= 1, and head/rate >= 0.' };
    }
    if (effPct <= 0 || effPct > 100) {
      return { valid: false, errorMsg: 'Pump efficiency must be in (0, 100]%.' };
    }
    const qInLmin = (areaM2 * rateMmh) / 60;
    const qDesignLmin = qInLmin * sf;
    const qM3s = qDesignLmin / 60000;
    const qM3h = qM3s * 3600;
    const tdh = staticHeadM + frictionLossM;
    const pHydKw = 9.80665 * qM3s * tdh;
    const pShaftKw = pHydKw / (effPct / 100);
    const pHp = pShaftKw / 0.7457;
    return { valid: true, qInLmin, qDesignLmin, qM3h, tdh, pHydKw, pShaftKw, pHp };
  }, [inputs]);

  const handleExportCsv = () => {
    if (!result.valid || result.pShaftKw === undefined) return;
    const rows = [
      ['Parameter', 'Value', 'Unit'],
      ['Drainage Area', inputs[0], 'm2'],
      ['Water Ingress Rate', inputs[1], 'mm/h'],
      ['Safety Factor', inputs[2], '-'],
      ['Static Lift Head', inputs[3], 'm'],
      ['Friction and Valve Head Loss', inputs[4], 'm'],
      ['Pump Efficiency', inputs[5], '%'],
      ['Estimated Inflow Rate', result.qInLmin!.toFixed(4), 'L/min'],
      ['Design Discharge Flow', result.qDesignLmin!.toFixed(4), 'L/min'],
      ['Design Discharge Flow', result.qM3h!.toFixed(4), 'm3/h'],
      ['Total Dynamic Head (TDH)', result.tdh!.toFixed(4), 'm'],
      ['Hydraulic Power', result.pHydKw!.toFixed(6), 'kW'],
      ['Required Shaft Power', result.pShaftKw.toFixed(6), 'kW'],
      ['Shaft Horsepower', result.pHp!.toFixed(4), 'hp'],
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sump-pump-sizing.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const fields = [
    { idx: 0, id: 'sump-area', label: 'Sub-Grade Drainage Area (m²)' },
    { idx: 1, id: 'sump-rate', label: 'Water Ingress Rate (mm/h)' },
    { idx: 2, id: 'sump-sf', label: 'Design Safety Factor (SF >= 1)' },
    { idx: 3, id: 'sump-head', label: 'Static Lift Head (m)' },
    { idx: 4, id: 'sump-loss', label: 'Friction & Valve Head Loss (m)' },
    { idx: 5, id: 'sump-eff', label: 'Pump Hydraulic Efficiency (%)' },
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
              <p className="text-xs text-slate-500 font-medium">Water density 1000 kg/m³, g = 9.80665 m/s²</p>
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
              data-testid="sump-reset-btn"
              onClick={() => setInputs(DEFAULT_INPUTS)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-3 rounded-xl text-sm font-black bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
            <button
              type="button"
              data-testid="sump-export-csv-btn"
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
                <span>{result.valid ? 'HYDRAULIC SIZING VALID' : result.errorMsg}</span>
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-indigo-50/40 rounded-2xl p-6 border border-blue-100">
              <div className="text-xs font-black text-blue-500 uppercase tracking-wider mb-2">
                Required Pump Shaft Power
              </div>
              <div className="flex items-baseline gap-3">
                <span data-testid="sump-shaft-kw" className="text-4xl sm:text-5xl font-black text-blue-900 tracking-tight">
                  {result.valid ? result.pShaftKw!.toFixed(3) : '—'}
                </span>
                <span className="text-lg font-bold text-blue-600">
                  kW {result.valid ? `(${result.pHp!.toFixed(3)} hp)` : ''}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Estimated Inflow</div>
                <div data-testid="sump-qin" className="text-xl font-black text-slate-900">
                  {result.valid ? `${result.qInLmin!.toFixed(2)} L/min` : '—'}
                </div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Design Flow</div>
                <div data-testid="sump-qdesign" className="text-xl font-black text-slate-900">
                  {result.valid ? `${result.qDesignLmin!.toFixed(2)} L/min` : '—'}
                </div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Total Dynamic Head</div>
                <div data-testid="sump-tdh" className="text-xl font-black text-slate-900">
                  {result.valid ? `${result.tdh!.toFixed(2)} m` : '—'}
                </div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Hydraulic Power</div>
                <div data-testid="sump-hyd-kw" className="text-xl font-black text-slate-900">
                  {result.valid ? `${result.pHydKw!.toFixed(4)} kW` : '—'}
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
                <h3 className="text-base font-black text-slate-900 tracking-tight">Governing Hydraulic Pump Formula</h3>
                <p className="text-xs text-slate-500 font-medium">SI hydraulic and shaft power relation</p>
              </div>
            </div>
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2">
              <p className="text-xs sm:text-sm text-slate-700 font-mono font-medium leading-relaxed break-words">
                Q_in = (A · rate)/60 • P_hyd(kW) = 9.80665 · Q(m³/s) · TDH • P_shaft = P_hyd / η
              </p>
              <a
                href="https://www.engineeringtoolbox.com/pumps-power-d_505.html"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:underline"
              >
                Pump Hydraulic &amp; Shaft Power Reference (Engineering ToolBox) <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>

      <RelatedTools />
    </div>
  );
}
