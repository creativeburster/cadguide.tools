'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, AlertTriangle } from 'lucide-react';

export default function VibrationIsolationCalculatorClient() {
  const [inputs, setInputs] = useState(['30', '5', '0.05']);

  const updateInput = (idx: number, val: string) => {
    const next = [...inputs];
    next[idx] = val;
    setInputs(next);
  };

  const result = useMemo(() => {
    const f = Number.parseFloat(inputs[0]);
    const fn = Number.parseFloat(inputs[1]);
    const zeta = Number.parseFloat(inputs[2]);

    if (!Number.isFinite(f) || !Number.isFinite(fn) || !Number.isFinite(zeta)) {
      return { valid: false as const, error: 'Enter valid numeric values for f, fn, and ζ.' };
    }
    if (f < 0) {
      return { valid: false as const, error: 'Disturbing frequency f must be >= 0.' };
    }
    if (fn <= 0) {
      return { valid: false as const, error: 'Natural frequency fn must be > 0.' };
    }
    if (zeta < 0) {
      return { valid: false as const, error: 'Damping ratio ζ must be >= 0.' };
    }

    const r = f / fn;
    const dampTerm = 2 * zeta * r;
    const denom = Math.sqrt(Math.pow(1 - r * r, 2) + dampTerm * dampTerm);
    if (denom === 0) {
      return {
        valid: false as const,
        error: 'Undamped resonance (r = 1, ζ = 0): theoretical transmissibility diverges.',
      };
    }

    // SDOF harmonic force / base-motion transmissibility (with viscous damping numerator)
    const T = Math.sqrt(1 + dampTerm * dampTerm) / denom;
    const iso = (1 - T) * 100;
    const isAmplifying = T >= 1;

    return { valid: true as const, T, iso, r, isAmplifying };
  }, [inputs]);

  const formatNum = (n: number, decimals = 4) => {
    if (!Number.isFinite(n)) return '—';
    return n.toFixed(decimals);
  };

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

          <div>
            <label htmlFor="vib-f" className="text-base font-black text-slate-500 uppercase tracking-wider block mb-2">
              Disturbing Frequency f (Hz)
            </label>
            <input
              id="vib-f"
              data-testid="input-disturbing-freq"
              type="text"
              inputMode="decimal"
              value={inputs[0]}
              onChange={(e) => updateInput(0, e.target.value)}
              placeholder="30"
              className="w-full h-12 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-lg font-bold focus:outline-none focus:ring-4 focus:ring-blue-600/10 focus:bg-white transition-all"
            />
          </div>

          <div>
            <label htmlFor="vib-fn" className="text-base font-black text-slate-500 uppercase tracking-wider block mb-2">
              Natural Frequency fn (Hz)
            </label>
            <input
              id="vib-fn"
              data-testid="input-natural-freq"
              type="text"
              inputMode="decimal"
              value={inputs[1]}
              onChange={(e) => updateInput(1, e.target.value)}
              placeholder="5"
              className="w-full h-12 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-lg font-bold focus:outline-none focus:ring-4 focus:ring-blue-600/10 focus:bg-white transition-all"
            />
          </div>

          <div>
            <label htmlFor="vib-zeta" className="text-base font-black text-slate-500 uppercase tracking-wider block mb-2">
              Damping Ratio ζ
            </label>
            <input
              id="vib-zeta"
              data-testid="input-damping-ratio"
              type="text"
              inputMode="decimal"
              value={inputs[2]}
              onChange={(e) => updateInput(2, e.target.value)}
              placeholder="0.05"
              className="w-full h-12 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-lg font-bold focus:outline-none focus:ring-4 focus:ring-blue-600/10 focus:bg-white transition-all"
            />
          </div>

          <button
            type="button"
            data-testid="btn-reset"
            onClick={() => setInputs(['30', '5', '0.05'])}
            className="w-full py-3 rounded-xl text-base font-black bg-slate-100 text-slate-700 hover:bg-slate-200 transition-all cursor-pointer"
          >
            Reset Defaults
          </button>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center text-green-600">
                  <Zap className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-black text-slate-900 tracking-tight">SDOF Isolation Results</h2>
              </div>
              {result.valid && (
                <span
                  data-testid="badge-regime"
                  className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${
                    result.isAmplifying
                      ? 'bg-rose-100 text-rose-700 border border-rose-200'
                      : 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                  }`}
                >
                  {result.isAmplifying ? 'AMPLIFICATION REGIME (r <= √2)' : 'ISOLATION REGIME (r > √2)'}
                </span>
              )}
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

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100">
                <div className="text-xs font-black text-blue-600 uppercase tracking-wider mb-2">Transmissibility (T)</div>
                <div className="text-3xl font-black text-blue-800">
                  <span data-testid="result-transmissibility">{result.valid ? formatNum(result.T, 6) : '—'}</span>
                </div>
              </div>

              <div className="bg-green-50 rounded-2xl p-6 border border-green-100">
                <div className="text-xs font-black text-green-600 uppercase tracking-wider mb-2">Isolation Efficiency</div>
                <div className="text-3xl font-black text-green-800">
                  <span data-testid="result-isolation-eff">{result.valid ? formatNum(result.iso, 3) : '—'}</span>
                  <span className="text-lg text-green-600"> %</span>
                </div>
              </div>

              <div className="bg-orange-50 rounded-2xl p-6 border border-orange-100">
                <div className="text-xs font-black text-orange-600 uppercase tracking-wider mb-2">Frequency Ratio (r)</div>
                <div className="text-3xl font-black text-orange-800">
                  <span data-testid="result-freq-ratio">{result.valid ? formatNum(result.r, 3) : '—'}</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-1.5 text-sm text-slate-600 font-medium">
              <div className="flex items-center gap-2 font-bold text-slate-700">
                <Info className="w-4 h-4 text-slate-500 shrink-0" />
                <span>T = √(1 + (2ζr)²) / √((1 − r²)² + (2ζr)²), Isolation% = (1 − T) × 100</span>
              </div>
              <p className="text-xs text-slate-500">
                Linear single-degree-of-freedom (SDOF) viscous-damped model. Isolation occurs only when r = f / fn &gt; √2 (≈ 1.414); for r ≤ √2, vibration is amplified (negative isolation efficiency).
              </p>
            </div>
          </div>

          <RelatedTools />
        </div>
      </div>
    </div>
  );
}
