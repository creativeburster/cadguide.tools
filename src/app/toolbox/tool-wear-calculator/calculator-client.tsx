'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, CheckCircle2, AlertTriangle, ExternalLink } from 'lucide-react';

const DEFAULTS = {
  v: '200',
  C: '300',
  n: '0.25',
  vb0: '0.05',
  k: '0.001',
  tEval: '30',
};

export default function ToolWearCalculatorClient() {
  const [v, setV] = useState(DEFAULTS.v);
  const [C, setC] = useState(DEFAULTS.C);
  const [n, setN] = useState(DEFAULTS.n);
  const [vb0, setVb0] = useState(DEFAULTS.vb0);
  const [k, setK] = useState(DEFAULTS.k);
  const [tEval, setTEval] = useState(DEFAULTS.tEval);

  const result = useMemo(() => {
    const speed = parseFloat(v);
    const cVal = parseFloat(C);
    const exp = parseFloat(n);
    const initWear = parseFloat(vb0);
    const rate = parseFloat(k);
    const t = parseFloat(tEval);

    if ([speed, cVal, exp, initWear, rate, t].some((x) => isNaN(x) || !isFinite(x))) {
      return { valid: false, error: 'Enter valid numeric parameters', life: NaN, wearEval: NaN, wearEnd: NaN };
    }
    if (speed <= 0 || cVal <= 0 || exp <= 0) {
      return { valid: false, error: 'Cutting speed v, Taylor C, and exponent n must be > 0', life: NaN, wearEval: NaN, wearEnd: NaN };
    }
    if (initWear < 0 || rate < 0 || t < 0) {
      return { valid: false, error: 'Initial wear, wear rate, and time must be >= 0', life: NaN, wearEval: NaN, wearEnd: NaN };
    }

    const life = Math.pow(cVal / speed, 1 / exp);
    const wearEval = initWear + rate * t;
    const wearEnd = initWear + rate * life;

    return { valid: true, error: '', life, wearEval, wearEnd };
  }, [v, C, n, vb0, k, tEval]);

  const fmt = (val: number, dec = 4) => (isNaN(val) || !isFinite(val) ? '—' : val.toFixed(dec));

  const reset = () => {
    setV(DEFAULTS.v);
    setC(DEFAULTS.C);
    setN(DEFAULTS.n);
    setVb0(DEFAULTS.vb0);
    setK(DEFAULTS.k);
    setTEval(DEFAULTS.tEval);
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600">
              <Settings className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Inputs &amp; Parameters</h2>
          </div>

          {[
            { label: 'Cutting Speed v (m/min)', val: v, set: setV, placeholder: '200' },
            { label: 'Taylor Constant C (m/min at T=1 min)', val: C, set: setC, placeholder: '300' },
            { label: 'Taylor Exponent n', val: n, set: setN, placeholder: '0.25' },
            { label: 'Initial Wear VB₀ (mm)', val: vb0, set: setVb0, placeholder: '0.05' },
            { label: 'Linear Wear Rate k (mm/min)', val: k, set: setK, placeholder: '0.001' },
            { label: 'Evaluation Time t (min)', val: tEval, set: setTEval, placeholder: '30' },
          ].map((item) => (
            <div key={item.label}>
              <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1.5">{item.label}</label>
              <input
                type="text"
                inputMode="decimal"
                value={item.val}
                onChange={(e) => item.set(e.target.value)}
                placeholder={item.placeholder}
                className="w-full h-11 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-base font-bold text-slate-800 focus:outline-none focus:ring-4 focus:ring-amber-600/10 focus:bg-white transition-all"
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
                <span>{result.valid ? 'TAYLOR TOOL LIFE VALID' : result.error}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-blue-50 rounded-2xl p-5 border border-blue-100">
                <div className="text-xs font-black text-blue-600 uppercase tracking-wider mb-1">Taylor Tool Life (T)</div>
                <div className="text-3xl font-black text-blue-800">
                  {fmt(result.life, 4)}
                  <span className="text-base text-blue-500 ml-1">min</span>
                </div>
              </div>
              <div className="bg-green-50 rounded-2xl p-5 border border-green-100">
                <div className="text-xs font-black text-green-600 uppercase tracking-wider mb-1">Wear VB at t={tEval || '0'} min</div>
                <div className="text-3xl font-black text-green-800">
                  {fmt(result.wearEval, 4)}
                  <span className="text-base text-green-500 ml-1">mm</span>
                </div>
              </div>
              <div className="bg-orange-50 rounded-2xl p-5 border border-orange-100">
                <div className="text-xs font-black text-orange-600 uppercase tracking-wider mb-1">Projected Wear at T</div>
                <div className="text-3xl font-black text-orange-800">
                  {fmt(result.wearEnd, 4)}
                  <span className="text-base text-orange-500 ml-1">mm</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2 text-sm text-slate-600">
              <div className="flex items-start gap-2 font-mono">
                <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>T = (C / v)^(1 / n) (Taylor Tool Life) • VB(t) = VB₀ + k·t (Linear Flank Wear)</span>
              </div>
              <div>
                <a
                  href="https://en.wikipedia.org/wiki/Machinability"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-blue-600 hover:underline font-medium"
                >
                  Reference: Machinability &amp; Taylor Tool Life (Wikipedia)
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
