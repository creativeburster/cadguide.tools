'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, AlertTriangle } from 'lucide-react';

export default function VoltageDropCalculatorClient() {
  const [inputs, setInputs] = useState(['15', '30', '5.21', '230']);
  const [phase, setPhase] = useState<'single' | 'three'>('single');

  const updateInput = (idx: number, val: string) => {
    const next = [...inputs];
    next[idx] = val;
    setInputs(next);
  };

  const result = useMemo(() => {
    const I = Number.parseFloat(inputs[0]);
    const L = Number.parseFloat(inputs[1]);
    const RperKm = Number.parseFloat(inputs[2]);
    const V = Number.parseFloat(inputs[3]);

    if (!Number.isFinite(I) || !Number.isFinite(L) || !Number.isFinite(RperKm) || !Number.isFinite(V)) {
      return { valid: false as const, error: 'Enter valid numeric values for current, length, resistance, and voltage.' };
    }
    if (I < 0 || L < 0 || RperKm < 0) {
      return { valid: false as const, error: 'Current, distance, and resistance must be >= 0.' };
    }
    if (V <= 0) {
      return { valid: false as const, error: 'System voltage V must be > 0.' };
    }

    const factor = phase === 'three' ? Math.sqrt(3) : 2;
    const Vd = (factor * I * L * RperKm) / 1000;
    const pct = (Vd / V) * 100;
    const loadVoltage = V - Vd;

    return { valid: true as const, Vd, pct, loadVoltage, factor };
  }, [inputs, phase]);

  const formatNum = (n: number, decimals = 3) => {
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
            <span className="text-base font-black text-slate-500 uppercase tracking-wider block mb-2">System Phase</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                data-testid="btn-phase-single"
                onClick={() => setPhase('single')}
                className={`py-2.5 px-3 rounded-xl text-sm font-black border transition-all cursor-pointer ${
                  phase === 'single'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                Single-Phase (2×)
              </button>
              <button
                type="button"
                data-testid="btn-phase-three"
                onClick={() => setPhase('three')}
                className={`py-2.5 px-3 rounded-xl text-sm font-black border transition-all cursor-pointer ${
                  phase === 'three'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                Three-Phase (√3×)
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="vd-i" className="text-base font-black text-slate-500 uppercase tracking-wider block mb-2">
              Current I (A)
            </label>
            <input
              id="vd-i"
              data-testid="input-current"
              type="text"
              inputMode="decimal"
              value={inputs[0]}
              onChange={(e) => updateInput(0, e.target.value)}
              placeholder="15"
              className="w-full h-12 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-lg font-bold focus:outline-none focus:ring-4 focus:ring-blue-600/10 focus:bg-white transition-all"
            />
          </div>

          <div>
            <label htmlFor="vd-l" className="text-base font-black text-slate-500 uppercase tracking-wider block mb-2">
              One-Way Distance L (m)
            </label>
            <input
              id="vd-l"
              data-testid="input-distance"
              type="text"
              inputMode="decimal"
              value={inputs[1]}
              onChange={(e) => updateInput(1, e.target.value)}
              placeholder="30"
              className="w-full h-12 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-lg font-bold focus:outline-none focus:ring-4 focus:ring-blue-600/10 focus:bg-white transition-all"
            />
          </div>

          <div>
            <label htmlFor="vd-r" className="text-base font-black text-slate-500 uppercase tracking-wider block mb-2">
              Conductor Resistance R (Ω/km)
            </label>
            <input
              id="vd-r"
              data-testid="input-resistance"
              type="text"
              inputMode="decimal"
              value={inputs[2]}
              onChange={(e) => updateInput(2, e.target.value)}
              placeholder="5.21"
              className="w-full h-12 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-lg font-bold focus:outline-none focus:ring-4 focus:ring-blue-600/10 focus:bg-white transition-all"
            />
          </div>

          <div>
            <label htmlFor="vd-v" className="text-base font-black text-slate-500 uppercase tracking-wider block mb-2">
              System Voltage V (V)
            </label>
            <input
              id="vd-v"
              data-testid="input-voltage"
              type="text"
              inputMode="decimal"
              value={inputs[3]}
              onChange={(e) => updateInput(3, e.target.value)}
              placeholder="230"
              className="w-full h-12 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-lg font-bold focus:outline-none focus:ring-4 focus:ring-blue-600/10 focus:bg-white transition-all"
            />
          </div>

          <button
            type="button"
            data-testid="btn-reset"
            onClick={() => {
              setInputs(['15', '30', '5.21', '230']);
              setPhase('single');
            }}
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
              <h2 className="text-lg font-black text-slate-900 tracking-tight">Resistive Voltage Drop Results</h2>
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
                <div className="text-xs font-black text-blue-600 uppercase tracking-wider mb-2">Voltage Drop (ΔV)</div>
                <div className="text-3xl font-black text-blue-800">
                  <span data-testid="result-voltage-drop">{result.valid ? formatNum(result.Vd, 3) : '—'}</span>
                  <span className="text-lg text-blue-500"> V</span>
                </div>
              </div>

              <div className="bg-green-50 rounded-2xl p-6 border border-green-100">
                <div className="text-xs font-black text-green-600 uppercase tracking-wider mb-2">Voltage Drop Percentage</div>
                <div className="text-3xl font-black text-green-800">
                  <span data-testid="result-drop-pct">{result.valid ? formatNum(result.pct, 3) : '—'}</span>
                  <span className="text-lg text-green-600"> %</span>
                </div>
              </div>

              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
                <div className="text-xs font-black text-slate-600 uppercase tracking-wider mb-2">Voltage at Load</div>
                <div className="text-3xl font-black text-slate-800">
                  <span data-testid="result-load-voltage">{result.valid ? formatNum(result.loadVoltage, 2) : '—'}</span>
                  <span className="text-lg text-slate-500"> V</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-1 text-sm text-slate-600 font-medium">
              <div className="flex items-center gap-2 font-bold text-slate-700">
                <Info className="w-4 h-4 text-slate-500 shrink-0" />
                <span>
                  {phase === 'three'
                    ? 'Three-Phase Resistive Model: ΔV = √3 × I × L × R / 1000'
                    : 'Single-Phase Resistive Model: ΔV = 2 × I × L × R / 1000'}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Pure resistive Ohm&apos;s-law voltage drop approximation (unity power factor, neglecting inductive reactance X_L). Verify final cable sizing against applicable local electrical codes.
              </p>
            </div>
          </div>

          <RelatedTools />
        </div>
      </div>
    </div>
  );
}
