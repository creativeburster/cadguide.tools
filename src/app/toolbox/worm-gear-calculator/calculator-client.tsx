'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, AlertTriangle } from 'lucide-react';

const DEFAULT_INPUTS = ['2', '40', '1500', '10', '10', '0.05', '20'];

export default function WormGearCalculatorClient() {
  // [0]=z1, [1]=z2, [2]=n1 (RPM), [3]=T1 (N·m), [4]=lead angle gamma (deg), [5]=friction mu, [6]=normal pressure angle alpha_n (deg)
  const [inputs, setInputs] = useState<string[]>(DEFAULT_INPUTS);

  const updateInput = (idx: number, val: string) => {
    const next = [...inputs];
    next[idx] = val;
    setInputs(next);
  };

  const result = useMemo(() => {
    const z1 = Number.parseFloat(inputs[0]);
    const z2 = Number.parseFloat(inputs[1]);
    const n1 = Number.parseFloat(inputs[2]);
    const T1 = Number.parseFloat(inputs[3]);
    const gammaDeg = Number.parseFloat(inputs[4]);
    const mu = Number.parseFloat(inputs[5]);
    const alphaDeg = Number.parseFloat(inputs[6]);

    if (
      !Number.isFinite(z1) ||
      !Number.isFinite(z2) ||
      !Number.isFinite(n1) ||
      !Number.isFinite(T1) ||
      !Number.isFinite(gammaDeg) ||
      !Number.isFinite(mu) ||
      !Number.isFinite(alphaDeg)
    ) {
      return { valid: false as const, error: 'Enter valid numeric values for all worm gear parameters.' };
    }
    if (z1 <= 0 || z2 <= 0 || n1 < 0 || T1 < 0) {
      return { valid: false as const, error: 'Worm starts z1 and wheel teeth z2 must be > 0 (speed and torque >= 0).' };
    }
    if (gammaDeg <= 0 || gammaDeg >= 85) {
      return { valid: false as const, error: 'Lead angle γ must be between 0° and 85°.' };
    }
    if (mu < 0) {
      return { valid: false as const, error: 'Coefficient of friction μ must be >= 0.' };
    }
    if (alphaDeg <= 0 || alphaDeg >= 45) {
      return { valid: false as const, error: 'Normal pressure angle α_n must be between 0° and 45°.' };
    }

    const ratio = z2 / z1;
    const n2 = n1 / ratio;
    const gammaRad = (gammaDeg * Math.PI) / 180;
    const alphaRad = (alphaDeg * Math.PI) / 180;

    const tanG = Math.tan(gammaRad);
    const cosA = Math.cos(alphaRad);

    // Exact worm-driving mesh efficiency: eta = tan(gamma) * (cos(alpha_n) - mu * tan(gamma)) / (cos(alpha_n) * tan(gamma) + mu)
    const num = tanG * (cosA - mu * tanG);
    const den = cosA * tanG + mu;
    if (den <= 0 || num < 0) {
      return {
        valid: false as const,
        error: 'Friction μ is too high for the entered lead angle γ (zero or negative mesh efficiency).',
      };
    }

    const eta = num / den;
    const T2 = T1 * ratio * eta;
    const selfLocking = tanG <= mu / cosA;

    return {
      valid: true as const,
      ratio,
      n2,
      T2,
      etaPct: eta * 100,
      selfLocking,
    };
  }, [inputs]);

  const formatNum = (n: number, decimals = 2) => {
    if (!Number.isFinite(n)) return '—';
    return n.toFixed(decimals);
  };

  const fields = [
    { label: 'Worm Starts / Threads (z₁)', ph: '2' },
    { label: 'Worm Wheel Teeth (z₂)', ph: '40' },
    { label: 'Worm Input Speed n₁ (RPM)', ph: '1500' },
    { label: 'Worm Input Torque T₁ (N·m)', ph: '10' },
    { label: 'Worm Lead Angle γ (deg)', ph: '10' },
    { label: 'Sliding Friction Coefficient μ', ph: '0.05' },
    { label: 'Normal Pressure Angle α_n (deg)', ph: '20' },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-3 pb-1">
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
              <Settings className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Inputs</h2>
          </div>

          {fields.map((f, idx) => (
            <div key={idx}>
              <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1">{f.label}</label>
              <input
                type="text"
                inputMode="decimal"
                data-testid={`input-wg-${idx}`}
                value={inputs[idx]}
                onChange={(e) => updateInput(idx, e.target.value)}
                placeholder={f.ph}
                className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-base font-bold focus:outline-none focus:ring-4 focus:ring-blue-600/10 focus:bg-white transition-all"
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
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center text-green-600">
                  <Zap className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-black text-slate-900 tracking-tight">Worm Drive Kinematics &amp; Mesh Efficiency</h2>
              </div>
              {result.valid && (
                <span
                  data-testid="badge-self-lock"
                  className={`px-3 py-1 rounded-full text-xs font-black uppercase border ${
                    result.selfLocking
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-blue-50 text-blue-700 border-blue-200'
                  }`}
                >
                  {result.selfLocking ? 'Static Self-Locking (tan γ <= μ/cos α_n)' : 'Back-Drivable (Not Self-Locking)'}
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100">
                <div className="text-xs font-black text-blue-600 uppercase tracking-wider mb-2">Gear Reduction Ratio (i)</div>
                <div className="text-3xl font-black text-blue-800">
                  <span data-testid="result-ratio">{result.valid ? formatNum(result.ratio, 2) : '—'}</span>
                  <span className="text-lg text-blue-500"> : 1</span>
                </div>
              </div>

              <div className="bg-green-50 rounded-2xl p-6 border border-green-100">
                <div className="text-xs font-black text-green-600 uppercase tracking-wider mb-2">Wheel Output Speed (n₂)</div>
                <div className="text-3xl font-black text-green-800">
                  <span data-testid="result-output-rpm">{result.valid ? formatNum(result.n2, 2) : '—'}</span>
                  <span className="text-lg text-green-600"> RPM</span>
                </div>
              </div>

              <div className="bg-orange-50 rounded-2xl p-6 border border-orange-100">
                <div className="text-xs font-black text-orange-600 uppercase tracking-wider mb-2">Wheel Output Torque (T₂)</div>
                <div className="text-3xl font-black text-orange-800">
                  <span data-testid="result-output-torque">{result.valid ? formatNum(result.T2, 2) : '—'}</span>
                  <span className="text-lg text-orange-500"> N·m</span>
                </div>
              </div>

              <div className="bg-purple-50 rounded-2xl p-6 border border-purple-100">
                <div className="text-xs font-black text-purple-600 uppercase tracking-wider mb-2">Mesh Efficiency (η)</div>
                <div className="text-3xl font-black text-purple-800">
                  <span data-testid="result-efficiency">{result.valid ? formatNum(result.etaPct, 2) : '—'}</span>
                  <span className="text-lg text-purple-500"> %</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-1 text-sm text-slate-600 font-medium">
              <div className="flex items-center gap-2 font-bold text-slate-700">
                <Info className="w-4 h-4 text-slate-500 shrink-0" />
                <span>i = z₂ / z₁ • η = tan(γ)·(cos α_n − μ·tan γ) / (cos α_n·tan γ + μ) • T₂ = T₁·i·η</span>
              </div>
              <p className="text-xs text-slate-500">
                Mesh sliding efficiency only (excludes bearing and oil-churning losses). Never rely solely on worm self-locking for safety-critical braking without an independent mechanical brake.
              </p>
            </div>
          </div>

          <RelatedTools />
        </div>
      </div>
    </div>
  );
}
