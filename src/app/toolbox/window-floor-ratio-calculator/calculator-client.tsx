'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, CheckCircle2, AlertTriangle } from 'lucide-react';

const DEFAULT_INPUTS = ['28.0', '4.2', '8.0'];

export default function WindowFloorRatioCalculatorClient() {
  const [inputs, setInputs] = useState<string[]>(DEFAULT_INPUTS);

  const updateInput = (idx: number, val: string) => {
    const next = [...inputs];
    next[idx] = val;
    setInputs(next);
  };

  const result = useMemo(() => {
    const floor = Number.parseFloat(inputs[0]);
    const glass = Number.parseFloat(inputs[1]);
    const targetPct = Number.parseFloat(inputs[2]);

    if (!Number.isFinite(floor) || !Number.isFinite(glass) || !Number.isFinite(targetPct)) {
      return { valid: false as const, error: 'Enter valid numeric values for floor area, glazing area, and target WFR.' };
    }
    if (floor <= 0) {
      return { valid: false as const, error: 'Room floor area must be > 0.' };
    }
    if (glass < 0 || targetPct < 0) {
      return { valid: false as const, error: 'Window glazing area and target WFR must be >= 0.' };
    }

    const wfrPct = (glass / floor) * 100;
    const targetGlazingM2 = (floor * targetPct) / 100;
    const marginM2 = glass - targetGlazingM2;
    const meetsTarget = wfrPct >= targetPct;

    return {
      valid: true as const,
      wfrPct,
      targetGlazingM2,
      marginM2,
      meetsTarget,
    };
  }, [inputs]);

  const formatNum = (n: number, decimals = 2) => {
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
            { label: 'Room Floor Area A_floor (m²)', ph: '28.0' },
            { label: 'Net Window Glazing Area A_glazing (m²)', ph: '4.2' },
            { label: 'Target Minimum WFR Threshold (%)', ph: '8.0' },
          ].map((f, idx) => (
            <div key={idx}>
              <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-2">{f.label}</label>
              <input
                type="text"
                inputMode="decimal"
                data-testid={`input-wfr-${idx}`}
                value={inputs[idx]}
                onChange={(e) => updateInput(idx, e.target.value)}
                placeholder={f.ph}
                className="w-full h-12 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-base font-bold text-slate-800 focus:outline-none focus:ring-4 focus:ring-purple-600/10 focus:bg-white transition-all"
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
                <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                  <Zap className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-black text-slate-900 tracking-tight">Window-to-Floor Ratio Results</h2>
              </div>
              {result.valid && (
                <div
                  data-testid="badge-wfr-status"
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase border ${
                    result.meetsTarget
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}
                >
                  {result.meetsTarget ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                  <span>{result.meetsTarget ? 'Meets Target WFR' : 'Below Target WFR'}</span>
                </div>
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
                <div className="text-xs font-black text-blue-600 uppercase tracking-wider mb-2">
                  Window-to-Floor Ratio (WFR)
                </div>
                <div className="text-3xl font-black text-blue-900">
                  <span data-testid="result-wfr-pct">{result.valid ? formatNum(result.wfrPct, 2) : '—'}</span>
                  <span className="text-lg text-blue-600"> %</span>
                </div>
              </div>

              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
                <div className="text-xs font-black text-slate-600 uppercase tracking-wider mb-2">
                  Target Minimum Glazing
                </div>
                <div className="text-3xl font-black text-slate-800">
                  <span data-testid="result-target-glazing">{result.valid ? formatNum(result.targetGlazingM2, 2) : '—'}</span>
                  <span className="text-base text-slate-500"> m²</span>
                </div>
              </div>

              <div className="bg-green-50 rounded-2xl p-6 border border-green-100">
                <div className="text-xs font-black text-green-600 uppercase tracking-wider mb-2">
                  Glazing Surplus / Deficit
                </div>
                <div className="text-3xl font-black text-green-800">
                  <span data-testid="result-margin-m2">
                    {result.valid ? `${result.marginM2 >= 0 ? '+' : ''}${formatNum(result.marginM2, 2)}` : '—'}
                  </span>
                  <span className="text-base text-green-600"> m²</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-1 text-sm text-slate-600 font-medium">
              <div className="flex items-center gap-2 font-bold text-slate-700">
                <Info className="w-4 h-4 text-slate-500 shrink-0" />
                <span>WFR = (A_glazing / A_floor) × 100% • Target Glazing = A_floor × (Target% / 100)</span>
              </div>
              <p className="text-xs text-slate-500">
                Geometric area ratio only. Set the target WFR threshold according to your applicable local building and daylighting code.
              </p>
            </div>
          </div>

          <RelatedTools />
        </div>
      </div>
    </div>
  );
}
