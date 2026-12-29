'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, AlertTriangle } from 'lucide-react';

export default function WindLoadCalculatorClient() {
  const [inputs, setInputs] = useState(['40', '1.0', '1.0', '0.85', '0.85', '0.8']);

  const updateInput = (idx: number, val: string) => {
    const next = [...inputs];
    next[idx] = val;
    setInputs(next);
  };

  const result = useMemo(() => {
    const V = Number.parseFloat(inputs[0]);
    const Kz = Number.parseFloat(inputs[1]);
    const Kzt = Number.parseFloat(inputs[2]);
    const Kd = Number.parseFloat(inputs[3]);
    const G = Number.parseFloat(inputs[4]);
    const Cp = Number.parseFloat(inputs[5]);

    if (!Number.isFinite(V) || !Number.isFinite(Kz) || !Number.isFinite(Kzt) || !Number.isFinite(Kd) || !Number.isFinite(G) || !Number.isFinite(Cp)) {
      return { valid: false as const, error: 'Enter valid numeric values for wind speed and pressure coefficients.' };
    }
    if (V < 0 || Kz <= 0 || Kzt <= 0 || Kd <= 0 || G <= 0) {
      return { valid: false as const, error: 'Wind speed V must be >= 0 and factors Kz, Kzt, Kd, G must be > 0.' };
    }

    // Standard sea-level air density factor: 0.5 * 1.226 kg/m³ = 0.613 N·s²/m⁴
    const qz = 0.613 * Kz * Kzt * Kd * V * V; // Pa
    const p = qz * G * Cp; // Pa

    return { valid: true as const, qz, p, pKpa: p / 1000 };
  }, [inputs]);

  const formatNum = (n: number, decimals = 2) => {
    if (!Number.isFinite(n)) return '—';
    return n.toFixed(decimals);
  };

  const fields = [
    { label: 'Basic Wind Speed V (m/s)', ph: '40' },
    { label: 'Velocity Pressure Exposure Factor Kz', ph: '1.0' },
    { label: 'Topographic Factor Kzt', ph: '1.0' },
    { label: 'Directionality Factor Kd', ph: '0.85' },
    { label: 'Gust-Effect Factor G', ph: '0.85' },
    { label: 'External Pressure Coefficient Cp', ph: '0.8' },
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

          {fields.map((f, idx) => (
            <div key={idx}>
              <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1.5">{f.label}</label>
              <input
                type="text"
                inputMode="decimal"
                data-testid={`input-wind-${idx}`}
                value={inputs[idx]}
                onChange={(e) => updateInput(idx, e.target.value)}
                placeholder={f.ph}
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-base font-bold focus:outline-none focus:ring-4 focus:ring-orange-600/10 focus:bg-white transition-all"
              />
            </div>
          ))}

          <button
            type="button"
            data-testid="btn-reset"
            onClick={() => setInputs(['40', '1.0', '1.0', '0.85', '0.85', '0.8'])}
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
              <h2 className="text-lg font-black text-slate-900 tracking-tight">Dynamic &amp; External Wind Pressure</h2>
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
                <div className="text-xs font-black text-blue-600 uppercase tracking-wider mb-2">Velocity Pressure (q_z)</div>
                <div className="text-3xl font-black text-blue-800">
                  <span data-testid="result-qz">{result.valid ? formatNum(result.qz, 2) : '—'}</span>
                  <span className="text-base text-blue-500"> Pa</span>
                </div>
              </div>

              <div className="bg-green-50 rounded-2xl p-6 border border-green-100">
                <div className="text-xs font-black text-green-600 uppercase tracking-wider mb-2">External Pressure (p)</div>
                <div className="text-3xl font-black text-green-800">
                  <span data-testid="result-p-pa">{result.valid ? formatNum(result.p, 2) : '—'}</span>
                  <span className="text-base text-green-600"> Pa</span>
                </div>
              </div>

              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
                <div className="text-xs font-black text-slate-600 uppercase tracking-wider mb-2">External Pressure (kPa)</div>
                <div className="text-3xl font-black text-slate-800">
                  <span data-testid="result-p-kpa">{result.valid ? formatNum(result.pKpa, 4) : '—'}</span>
                  <span className="text-base text-slate-500"> kPa</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-1 text-sm text-slate-600 font-medium">
              <div className="flex items-center gap-2 font-bold text-slate-700">
                <Info className="w-4 h-4 text-slate-500 shrink-0" />
                <span>q_z = 0.613 × Kz × Kzt × Kd × V² [Pa] • p = q_z × G × Cp</span>
              </div>
              <p className="text-xs text-slate-500">
                Computes external aerodynamic wind pressure only (excludes internal pressure GC_pi and ground-elevation air-density factor K_e). Verify final design loads against your local structural wind code.
              </p>
            </div>
          </div>

          <RelatedTools />
        </div>
      </div>
    </div>
  );
}
