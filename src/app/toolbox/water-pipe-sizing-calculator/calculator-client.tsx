'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, AlertTriangle } from 'lucide-react';

const G = 9.80665;
// [0]=Q (L/s), [1]=v_max (m/s), [2]=L (m), [3]=f, [4]=Optional evaluated ID D_eval (mm)
const DEFAULT_INPUTS = ['10', '1.5', '50', '0.02', ''];

export default function WaterPipeSizingCalculatorClient() {
  const [inputs, setInputs] = useState<string[]>(DEFAULT_INPUTS);

  const updateInput = (idx: number, val: string) => {
    const next = [...inputs];
    next[idx] = val;
    setInputs(next);
  };

  const result = useMemo(() => {
    const Qls = Number.parseFloat(inputs[0]);
    const vmax = Number.parseFloat(inputs[1]);
    const L = Number.parseFloat(inputs[2]);
    const f = Number.parseFloat(inputs[3]);
    const hasDeval = inputs[4].trim() !== '';
    const DevalMm = hasDeval ? Number.parseFloat(inputs[4]) : NaN;

    if (!Number.isFinite(Qls) || !Number.isFinite(vmax) || !Number.isFinite(L) || !Number.isFinite(f)) {
      return { valid: false as const, error: 'Enter valid numeric values for flow rate, velocity, length, and friction factor.' };
    }
    if (Qls <= 0 || vmax <= 0 || L <= 0 || f <= 0) {
      return { valid: false as const, error: 'Flow rate Q, max velocity v_max, length L, and friction factor f must be > 0.' };
    }
    if (hasDeval && (!Number.isFinite(DevalMm) || DevalMm <= 0)) {
      return { valid: false as const, error: 'Evaluated inside diameter D_eval must be > 0.' };
    }

    const Qm3s = Qls / 1000;
    const DminM = Math.sqrt((4 * Qm3s) / (Math.PI * vmax));
    const DminMm = DminM * 1000;

    const DuseM = hasDeval ? DevalMm / 1000 : DminM;
    const vActual = Qm3s / ((Math.PI * DuseM * DuseM) / 4);
    const hf = f * (L / DuseM) * ((vActual * vActual) / (2 * G));

    return {
      valid: true as const,
      DminMm,
      DevalUsedMm: DuseM * 1000,
      vActual,
      hf,
    };
  }, [inputs]);

  const formatNum = (n: number, decimals = 3) => {
    if (!Number.isFinite(n)) return '—';
    return n.toFixed(decimals);
  };

  const fields = [
    { label: 'Design Flow Rate Q (L/s)', ph: '10' },
    { label: 'Max Allowable Velocity v_max (m/s)', ph: '1.5' },
    { label: 'Pipe Length L (m)', ph: '50' },
    { label: 'Darcy Friction Factor f', ph: '0.02' },
    { label: 'Evaluated Inside Diameter D_eval (mm, optional)', ph: 'Leave blank to use D_min' },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-teal-50 rounded-xl flex items-center justify-center text-teal-600">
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
                data-testid={`input-wps-${idx}`}
                value={inputs[idx]}
                onChange={(e) => updateInput(idx, e.target.value)}
                placeholder={f.ph}
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-base font-bold focus:outline-none focus:ring-4 focus:ring-teal-600/10 focus:bg-white transition-all"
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
              <h2 className="text-lg font-black text-slate-900 tracking-tight">Continuity &amp; Head Loss Results</h2>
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
                  Minimum Inside Diameter (D_min)
                </div>
                <div className="text-3xl font-black text-blue-800">
                  <span data-testid="result-d-min">{result.valid ? formatNum(result.DminMm, 2) : '—'}</span>
                  <span className="text-lg text-blue-500"> mm</span>
                </div>
              </div>

              <div className="bg-orange-50 rounded-2xl p-6 border border-orange-100">
                <div className="text-xs font-black text-orange-600 uppercase tracking-wider mb-2">
                  Actual Velocity (v)
                </div>
                <div className="text-3xl font-black text-orange-800">
                  <span data-testid="result-velocity">{result.valid ? formatNum(result.vActual, 3) : '—'}</span>
                  <span className="text-lg text-orange-500"> m/s</span>
                </div>
              </div>

              <div className="bg-green-50 rounded-2xl p-6 border border-green-100">
                <div className="text-xs font-black text-green-600 uppercase tracking-wider mb-2">
                  Darcy Friction Head Loss (h_f)
                </div>
                <div className="text-3xl font-black text-green-800">
                  <span data-testid="result-hf">{result.valid ? formatNum(result.hf, 3) : '—'}</span>
                  <span className="text-lg text-green-600"> m</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-1 text-sm text-slate-600 font-medium">
              <div className="flex items-center gap-2 font-bold text-slate-700">
                <Info className="w-4 h-4 text-slate-500 shrink-0" />
                <span>D_min = √(4Q / (π·v_max)) • v = 4Q / (π·D²) • h_f = f·(L/D)·(v² / 2g)</span>
              </div>
              <p className="text-xs text-slate-500">
                Evaluated at D = {result.valid ? `${formatNum(result.DevalUsedMm, 2)} mm` : '—'} with standard gravity g = 9.80665 m/s². Select the next larger commercial schedule pipe ID and verify pressure rating locally.
              </p>
            </div>
          </div>

          <RelatedTools />
        </div>
      </div>
    </div>
  );
}
