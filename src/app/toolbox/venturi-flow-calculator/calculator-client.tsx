'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, CheckCircle2, AlertTriangle, ExternalLink } from 'lucide-react';

const DEFAULTS = {
  d1: '100',
  d2: '50',
  dp: '20',
  rho: '1000',
  cd: '0.98',
};

export default function VenturiFlowCalculatorClient() {
  const [d1, setD1] = useState(DEFAULTS.d1);
  const [d2, setD2] = useState(DEFAULTS.d2);
  const [dp, setDp] = useState(DEFAULTS.dp);
  const [rho, setRho] = useState(DEFAULTS.rho);
  const [cd, setCd] = useState(DEFAULTS.cd);

  const result = useMemo(() => {
    const D1m = parseFloat(d1) / 1000;
    const D2m = parseFloat(d2) / 1000;
    const dPpa = parseFloat(dp) * 1000;
    const dens = parseFloat(rho);
    const Cd = parseFloat(cd);

    if ([D1m, D2m, dPpa, dens, Cd].some((n) => isNaN(n) || !isFinite(n))) {
      return { valid: false, error: 'Enter valid numeric parameters', qLs: NaN, v2: NaN, v1: NaN, beta: NaN };
    }
    if (D1m <= 0 || D2m <= 0 || dens <= 0 || dPpa < 0 || Cd <= 0 || Cd > 1) {
      return { valid: false, error: 'Require D₁, D₂, ρ > 0, ΔP >= 0, and 0 < Cd <= 1', qLs: NaN, v2: NaN, v1: NaN, beta: NaN };
    }
    if (D2m >= D1m) {
      return { valid: false, error: 'Throat diameter D₂ must be strictly smaller than D₁', qLs: NaN, v2: NaN, v1: NaN, beta: NaN };
    }

    const beta = D2m / D1m;
    const A1 = (Math.PI * D1m * D1m) / 4;
    const A2 = (Math.PI * D2m * D2m) / 4;
    const Qm3s = Cd * A2 * Math.sqrt((2 * dPpa) / (dens * (1 - Math.pow(beta, 4))));
    const v2 = Qm3s / A2;
    const v1 = Qm3s / A1;

    return { valid: true, error: '', qLs: Qm3s * 1000, v2, v1, beta };
  }, [d1, d2, dp, rho, cd]);

  const fmt = (n: number, dec = 3) => (isNaN(n) || !isFinite(n) ? '—' : n.toFixed(dec));

  const reset = () => {
    setD1(DEFAULTS.d1);
    setD2(DEFAULTS.d2);
    setDp(DEFAULTS.dp);
    setRho(DEFAULTS.rho);
    setCd(DEFAULTS.cd);
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-teal-50 rounded-xl flex items-center justify-center text-teal-600">
              <Settings className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Inputs &amp; Parameters</h2>
          </div>

          {[
            { label: 'Pipe Diameter D₁ (mm)', val: d1, set: setD1, placeholder: '100' },
            { label: 'Throat Diameter D₂ (mm)', val: d2, set: setD2, placeholder: '50' },
            { label: 'Differential Pressure ΔP (kPa)', val: dp, set: setDp, placeholder: '20' },
            { label: 'Fluid Density ρ (kg/m³)', val: rho, set: setRho, placeholder: '1000' },
            { label: 'Discharge Coefficient Cd', val: cd, set: setCd, placeholder: '0.98' },
          ].map((item) => (
            <div key={item.label}>
              <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1.5">{item.label}</label>
              <input
                type="text"
                inputMode="decimal"
                value={item.val}
                onChange={(e) => item.set(e.target.value)}
                placeholder={item.placeholder}
                className="w-full h-11 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-base font-bold text-slate-800 focus:outline-none focus:ring-4 focus:ring-teal-600/10 focus:bg-white transition-all"
              />
            </div>
          ))}

          <button
            type="button"
            onClick={reset}
            className="w-full py-3 rounded-xl text-sm font-black bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all cursor-pointer"
          >
            Reset Defaults
          </button>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center text-green-600">
                  <Zap className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-black text-slate-900 tracking-tight">Calculated Outputs</h2>
              </div>
              <div
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-black uppercase border ${
                  result.valid ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'
                }`}
              >
                {result.valid ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                <span>{result.valid ? 'VENTURI CONTINUITY VALID' : result.error}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-blue-50 rounded-2xl p-5 border border-blue-100">
                <div className="text-xs font-black text-blue-600 uppercase tracking-wider mb-1">Volumetric Flow Rate (Q)</div>
                <div className="text-3xl font-black text-blue-800">
                  {fmt(result.qLs, 3)}
                  <span className="text-base text-blue-500 ml-1">L/s</span>
                </div>
              </div>
              <div className="bg-green-50 rounded-2xl p-5 border border-green-100">
                <div className="text-xs font-black text-green-600 uppercase tracking-wider mb-1">Throat Velocity (v₂)</div>
                <div className="text-3xl font-black text-green-800">
                  {fmt(result.v2, 3)}
                  <span className="text-base text-green-500 ml-1">m/s</span>
                </div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                <div className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">Beta Ratio (β = D₂/D₁)</div>
                <div className="text-2xl font-black text-slate-800">{fmt(result.beta, 4)}</div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                <div className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">Upstream Pipe Velocity (v₁)</div>
                <div className="text-2xl font-black text-slate-800">
                  {fmt(result.v1, 3)}
                  <span className="text-sm text-slate-500 ml-1">m/s</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2 text-sm text-slate-600">
              <div className="flex items-start gap-2 font-mono">
                <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>Q = Cd·A₂·√(2·ΔP / (ρ·(1 − β⁴))) • β = D₂ / D₁</span>
              </div>
              <div>
                <a
                  href="https://en.wikipedia.org/wiki/Venturi_effect"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-blue-600 hover:underline font-medium"
                >
                  Reference: Venturi Effect &amp; Bernoulli Continuity (Wikipedia)
                  <ExternalLink className="w-3.5 h-3.5" />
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
