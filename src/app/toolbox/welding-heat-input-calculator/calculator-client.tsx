'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, AlertTriangle } from 'lucide-react';

export default function WeldingHeatInputCalculatorClient() {
  const [inputs, setInputs] = useState(['25', '200', '300', '0.8']);

  const updateInput = (idx: number, val: string) => {
    const next = [...inputs];
    next[idx] = val;
    setInputs(next);
  };

  const result = useMemo(() => {
    const V = Number.parseFloat(inputs[0]);
    const I = Number.parseFloat(inputs[1]);
    const v = Number.parseFloat(inputs[2]);
    const eff = Number.parseFloat(inputs[3]);

    if (!Number.isFinite(V) || !Number.isFinite(I) || !Number.isFinite(v) || !Number.isFinite(eff)) {
      return { valid: false as const, error: 'Enter valid numeric values for voltage, current, travel speed, and thermal efficiency.' };
    }
    if (V <= 0 || I <= 0 || v <= 0) {
      return { valid: false as const, error: 'Voltage V, current I, and travel speed v must be > 0.' };
    }
    if (eff <= 0 || eff > 1) {
      return { valid: false as const, error: 'Thermal efficiency factor k must be > 0 and <= 1.0.' };
    }

    // Gross arc energy E = (V * I * 60) / (v * 1000) [kJ/mm]
    const grossKjPerMm = (V * I * 60) / (v * 1000);
    // Net heat input Q = k * E [kJ/mm]
    const netKjPerMm = grossKjPerMm * eff;
    const grossJPerMm = grossKjPerMm * 1000;

    return { valid: true as const, netKjPerMm, grossKjPerMm, grossJPerMm };
  }, [inputs]);

  const formatNum = (n: number, decimals = 3) => {
    if (!Number.isFinite(n)) return '—';
    return n.toFixed(decimals);
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600">
              <Settings className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Inputs</h2>
          </div>

          {[
            { label: 'Arc Voltage V (V)', ph: '25' },
            { label: 'Welding Current I (A)', ph: '200' },
            { label: 'Travel Speed v (mm/min)', ph: '300' },
            { label: 'Thermal Efficiency Factor k (0–1)', ph: '0.8' },
          ].map((f, idx) => (
            <div key={idx}>
              <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-2">{f.label}</label>
              <input
                type="text"
                inputMode="decimal"
                data-testid={`input-whi-${idx}`}
                value={inputs[idx]}
                onChange={(e) => updateInput(idx, e.target.value)}
                placeholder={f.ph}
                className="w-full h-12 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-lg font-bold focus:outline-none focus:ring-4 focus:ring-purple-600/10 focus:bg-white transition-all"
              />
            </div>
          ))}

          <button
            type="button"
            data-testid="btn-reset"
            onClick={() => setInputs(['25', '200', '300', '0.8'])}
            className="w-full py-3 rounded-xl text-base font-black bg-slate-100 text-slate-700 hover:bg-slate-200 transition-all cursor-pointer"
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
              <h2 className="text-lg font-black text-slate-900 tracking-tight">Arc Energy &amp; Net Heat Input</h2>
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
                <div className="text-xs font-black text-blue-600 uppercase tracking-wider mb-2">Net Heat Input (Q)</div>
                <div className="text-3xl font-black text-blue-800">
                  <span data-testid="result-net-heat">{result.valid ? formatNum(result.netKjPerMm, 3) : '—'}</span>
                  <span className="text-base text-blue-500"> kJ/mm</span>
                </div>
              </div>

              <div className="bg-green-50 rounded-2xl p-6 border border-green-100">
                <div className="text-xs font-black text-green-600 uppercase tracking-wider mb-2">Gross Arc Energy (E)</div>
                <div className="text-3xl font-black text-green-800">
                  <span data-testid="result-gross-kj">{result.valid ? formatNum(result.grossKjPerMm, 3) : '—'}</span>
                  <span className="text-base text-green-600"> kJ/mm</span>
                </div>
              </div>

              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
                <div className="text-xs font-black text-slate-600 uppercase tracking-wider mb-2">Gross Arc Energy (J/mm)</div>
                <div className="text-3xl font-black text-slate-800">
                  <span data-testid="result-gross-j">{result.valid ? formatNum(result.grossJPerMm, 1) : '—'}</span>
                  <span className="text-base text-slate-500"> J/mm</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-1 text-sm text-slate-600 font-medium">
              <div className="flex items-center gap-2 font-bold text-slate-700">
                <Info className="w-4 h-4 text-slate-500 shrink-0" />
                <span>Gross Arc Energy E = (60 × V × I) / (1000 × v) [kJ/mm] • Net Heat Input Q = k × E</span>
              </div>
              <p className="text-xs text-slate-500">
                Typical nominal efficiency factors k: SAW ≈ 1.0, GMAW/SMAW ≈ 0.8, GTAW ≈ 0.6. Confirm allowable heat input limits on your qualified WPS.
              </p>
            </div>
          </div>

          <RelatedTools />
        </div>
      </div>
    </div>
  );
}
