'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, AlertTriangle } from 'lucide-react';

const G = 9.80665;
// [0]=Crest Length b (m), [1]=Head H (m), [2]=V-Notch Angle (deg), [3]=Discharge Coefficient Cd
const DEFAULT_INPUTS = ['1.0', '0.25', '90', '0.62'];

export default function WeirFlowCalculatorClient() {
  const [weirType, setWeirType] = useState<'rectangular' | 'v-notch'>('rectangular');
  const [inputs, setInputs] = useState<string[]>(DEFAULT_INPUTS);

  const updateInput = (idx: number, val: string) => {
    const next = [...inputs];
    next[idx] = val;
    setInputs(next);
  };

  const result = useMemo(() => {
    const b = Number.parseFloat(inputs[0]);
    const H = Number.parseFloat(inputs[1]);
    const angleDeg = Number.parseFloat(inputs[2]);
    const Cd = Number.parseFloat(inputs[3]);

    if (!Number.isFinite(H) || !Number.isFinite(Cd)) {
      return { valid: false as const, error: 'Enter valid numeric values for head H and discharge coefficient Cd.' };
    }
    if (H <= 0 || Cd <= 0) {
      return { valid: false as const, error: 'Head H and discharge coefficient Cd must be > 0.' };
    }

    if (weirType === 'rectangular') {
      if (!Number.isFinite(b) || b <= 0) {
        return { valid: false as const, error: 'Crest length b must be > 0.' };
      }
      const Qm3s = (2 / 3) * Cd * b * Math.sqrt(2 * G) * Math.pow(H, 1.5);
      return { valid: true as const, Qm3s, Qls: Qm3s * 1000 };
    } else {
      if (!Number.isFinite(angleDeg) || angleDeg <= 0 || angleDeg >= 180) {
        return { valid: false as const, error: 'V-notch angle must be > 0 and < 180 degrees.' };
      }
      const rad = (angleDeg * Math.PI) / 180;
      const Qm3s = (8 / 15) * Cd * Math.tan(rad / 2) * Math.sqrt(2 * G) * Math.pow(H, 2.5);
      return { valid: true as const, Qm3s, Qls: Qm3s * 1000 };
    }
  }, [inputs, weirType]);

  const formatNum = (n: number, decimals = 3) => {
    if (!Number.isFinite(n)) return '—';
    return n.toFixed(decimals);
  };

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

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              data-testid="btn-weir-rect"
              onClick={() => setWeirType('rectangular')}
              className={`py-2.5 px-3 rounded-xl text-xs font-black border transition-all cursor-pointer ${
                weirType === 'rectangular'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Rectangular Weir
            </button>
            <button
              type="button"
              data-testid="btn-weir-vnotch"
              onClick={() => setWeirType('v-notch')}
              className={`py-2.5 px-3 rounded-xl text-xs font-black border transition-all cursor-pointer ${
                weirType === 'v-notch'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              V-Notch Weir
            </button>
          </div>

          {[
            { label: 'Crest Length b (m)', ph: '1.0' },
            { label: 'Head over Crest H (m)', ph: '0.25' },
            { label: 'V-Notch Angle θ (deg)', ph: '90' },
            { label: 'Discharge Coefficient Cd', ph: '0.62' },
          ].map((f, idx) => (
            <div key={idx}>
              <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1.5">{f.label}</label>
              <input
                type="text"
                inputMode="decimal"
                data-testid={`input-weir-${idx}`}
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
            onClick={() => {
              setWeirType('rectangular');
              setInputs(DEFAULT_INPUTS);
            }}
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
              <h2 className="text-lg font-black text-slate-900 tracking-tight">Sharp-Crested Weir Discharge</h2>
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
                  Discharge Flow Rate (Q)
                </div>
                <div className="text-3xl font-black text-blue-800">
                  <span data-testid="result-flow-ls">{result.valid ? formatNum(result.Qls, 2) : '—'}</span>
                  <span className="text-lg text-blue-500"> L/s</span>
                </div>
              </div>

              <div className="bg-green-50 rounded-2xl p-6 border border-green-100">
                <div className="text-xs font-black text-green-600 uppercase tracking-wider mb-2">
                  Volumetric Discharge (m³/s)
                </div>
                <div className="text-3xl font-black text-green-800">
                  <span data-testid="result-flow-m3s">{result.valid ? formatNum(result.Qm3s, 5) : '—'}</span>
                  <span className="text-lg text-green-600"> m³/s</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-1 text-sm text-slate-600 font-medium">
              <div className="flex items-center gap-2 font-bold text-slate-700">
                <Info className="w-4 h-4 text-slate-500 shrink-0" />
                <span>
                  {weirType === 'rectangular'
                    ? 'Rectangular (Kindsvater–Carter / Poleni): Q = (2/3)·Cd·b·√(2g)·H^(3/2)'
                    : 'Triangular V-Notch: Q = (8/15)·Cd·tan(θ/2)·√(2g)·H^(5/2)'}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Uses standard gravity g = 9.80665 m/s² assuming free-flowing, ventilated sharp-crested nappe and negligible approach velocity head.
              </p>
            </div>
          </div>

          <RelatedTools />
        </div>
      </div>
    </div>
  );
}
