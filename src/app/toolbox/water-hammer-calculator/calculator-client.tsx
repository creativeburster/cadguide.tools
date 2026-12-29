'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, AlertTriangle } from 'lucide-react';

const G = 9.80665;
// [0]=v (m/s), [1]=L (m), [2]=tc (s), [3]=Pipe ID D (mm), [4]=Wall thickness e (mm), [5]=Pipe E (GPa), [6]=Bulk modulus K (GPa), [7]=Density rho (kg/m3)
const DEFAULT_INPUTS = ['2', '500', '0.5', '200', '8', '200', '2.15', '1000'];

export default function WaterHammerCalculatorClient() {
  const [inputs, setInputs] = useState<string[]>(DEFAULT_INPUTS);

  const updateInput = (idx: number, val: string) => {
    const next = [...inputs];
    next[idx] = val;
    setInputs(next);
  };

  const result = useMemo(() => {
    const v = Number.parseFloat(inputs[0]);
    const L = Number.parseFloat(inputs[1]);
    const tc = Number.parseFloat(inputs[2]);
    const Dmm = Number.parseFloat(inputs[3]);
    const emm = Number.parseFloat(inputs[4]);
    const EGpa = Number.parseFloat(inputs[5]);
    const KGpa = Number.parseFloat(inputs[6]);
    const rho = Number.parseFloat(inputs[7]);

    if (
      !Number.isFinite(v) ||
      !Number.isFinite(L) ||
      !Number.isFinite(tc) ||
      !Number.isFinite(Dmm) ||
      !Number.isFinite(emm) ||
      !Number.isFinite(EGpa) ||
      !Number.isFinite(KGpa) ||
      !Number.isFinite(rho)
    ) {
      return { valid: false as const, error: 'Enter valid numeric values for all hydraulic and pipe wall parameters.' };
    }
    if (v < 0 || L <= 0 || tc <= 0 || Dmm <= 0 || emm <= 0 || EGpa <= 0 || KGpa <= 0 || rho <= 0) {
      return {
        valid: false as const,
        error: 'Length L, closure time tc, diameter D, wall thickness e, moduli E/K, and density ρ must be > 0 (velocity v >= 0).',
      };
    }

    const K = KGpa * 1e9;
    const E = EGpa * 1e9;
    const D = Dmm / 1000;
    const e = emm / 1000;

    // Korteweg elastic-pipe acoustic wave speed
    const a = Math.sqrt(K / rho) / Math.sqrt(1 + (K * D) / (E * e));
    const tcrit = (2 * L) / a;

    // Full Joukowsky peak surge (kPa)
    const dPDirect = (rho * a * v) / 1000;
    const isDirectHammer = tc <= tcrit;
    // Michaud slow-closure formula when tc > tcrit: dP = 2 * rho * L * v / tc
    const dPEffective = isDirectHammer ? dPDirect : (2 * rho * L * v) / (tc * 1000);
    const headSurgeM = (dPEffective * 1000) / (rho * G);

    return {
      valid: true as const,
      a,
      tcrit,
      dPDirect,
      dPEffective,
      headSurgeM,
      isDirectHammer,
    };
  }, [inputs]);

  const formatNum = (n: number, decimals = 2) => {
    if (!Number.isFinite(n)) return '—';
    return n.toFixed(decimals);
  };

  const fields = [
    'Flow Velocity v (m/s)',
    'Pipe Length L (m)',
    'Valve Closure Time tc (s)',
    'Pipe Inside Diameter D (mm)',
    'Pipe Wall Thickness e (mm)',
    'Pipe Young’s Modulus E (GPa)',
    'Fluid Bulk Modulus K (GPa)',
    'Fluid Density ρ (kg/m³)',
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-3 pb-1">
            <div className="w-10 h-10 bg-teal-50 rounded-xl flex items-center justify-center text-teal-600">
              <Settings className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Inputs</h2>
          </div>

          {fields.map((lbl, idx) => (
            <div key={idx}>
              <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1">{lbl}</label>
              <input
                type="text"
                inputMode="decimal"
                data-testid={`input-wh-${idx}`}
                value={inputs[idx]}
                onChange={(e) => updateInput(idx, e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-base font-bold focus:outline-none focus:ring-4 focus:ring-teal-600/10 focus:bg-white transition-all"
              />
            </div>
          ))}

          <button
            type="button"
            data-testid="btn-reset"
            onClick={() => setInputs(DEFAULT_INPUTS)}
            className="w-full py-3 rounded-xl text-sm font-black bg-slate-100 text-slate-700 hover:bg-slate-200 transition-all cursor-pointer"
          >
            Reset Defaults
          </button>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center text-green-600">
                <Zap className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-black text-slate-900 tracking-tight">Joukowsky &amp; Michaud Surge Results</h2>
            </div>

            {!result.valid && (
              <div
                data-testid="validation-error"
                className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-center gap-2.5 text-sm font-bold text-amber-900"
              >
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{result.error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100">
                <div className="text-xs font-black text-blue-600 uppercase tracking-wider mb-2">
                  Effective Surge Pressure (ΔP)
                </div>
                <div className="text-3xl font-black text-blue-800">
                  <span data-testid="result-surge-dp">{result.valid ? formatNum(result.dPEffective, 2) : '—'}</span>
                  <span className="text-lg text-blue-500"> kPa</span>
                </div>
              </div>

              <div className="bg-green-50 rounded-2xl p-6 border border-green-100">
                <div className="text-xs font-black text-green-600 uppercase tracking-wider mb-2">
                  Equivalent Surge Head (ΔH)
                </div>
                <div className="text-3xl font-black text-green-800">
                  <span data-testid="result-surge-dh">{result.valid ? formatNum(result.headSurgeM, 2) : '—'}</span>
                  <span className="text-lg text-green-600"> m</span>
                </div>
              </div>

              <div className="bg-purple-50 rounded-2xl p-5 border border-purple-100">
                <div className="text-xs font-black text-purple-600 uppercase tracking-wider mb-1">
                  Acoustic Wave Speed (a)
                </div>
                <div className="text-2xl font-black text-purple-800">
                  <span data-testid="result-wave-speed">{result.valid ? formatNum(result.a, 2) : '—'}</span>
                  <span className="text-sm text-purple-500"> m/s</span>
                </div>
              </div>

              <div className="bg-orange-50 rounded-2xl p-5 border border-orange-100">
                <div className="text-xs font-black text-orange-600 uppercase tracking-wider mb-1">
                  Critical Closure Time (2L/a)
                </div>
                <div className="text-2xl font-black text-orange-800">
                  <span data-testid="result-tcrit">{result.valid ? formatNum(result.tcrit, 3) : '—'}</span>
                  <span className="text-sm text-orange-500"> s</span>
                </div>
              </div>
            </div>

            {result.valid && (
              <div
                className={`rounded-2xl p-4 border text-sm font-bold ${
                  result.isDirectHammer
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                }`}
              >
                {result.isDirectHammer
                  ? `Rapid / Direct Closure (tc <= t_crit = ${formatNum(result.tcrit, 3)} s): Full Joukowsky peak pressure applies.`
                  : `Slow / Indirect Closure (tc > t_crit = ${formatNum(result.tcrit, 3)} s): Michaud attenuated surge applies (Joukowsky peak would be ${formatNum(result.dPDirect, 1)} kPa).`}
              </div>
            )}

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-1 text-sm text-slate-600 font-medium">
              <div className="flex items-center gap-2 font-bold text-slate-700">
                <Info className="w-4 h-4 text-slate-500 shrink-0" />
                <span>a = √(K/ρ) / √(1 + K·D/(E·e)) • Rapid: ΔP = ρ·a·v • Slow: ΔP = 2·ρ·L·v / tc</span>
              </div>
              <p className="text-xs text-slate-500">
                Assumes thin-walled elastic circular conduit without pipe-restraint correction factor (c₁ = 1) and linear valve closure without column separation.
              </p>
            </div>
          </div>

          <RelatedTools />
        </div>
      </div>
    </div>
  );
}
