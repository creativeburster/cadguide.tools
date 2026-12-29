'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Info, Gauge, CheckCircle2, AlertTriangle, ExternalLink } from 'lucide-react';

const STARTING_PRESETS = [
  { label: 'Carbon Steel (Carbide)', vc: '180', fn: '0.15' },
  { label: 'Stainless Steel (Carbide)', vc: '120', fn: '0.12' },
  { label: 'Aluminum Alloy (Carbide)', vc: '450', fn: '0.20' },
  { label: 'Carbon Steel (HSS)', vc: '30', fn: '0.15' },
];

export default function TurningSpeedsClient() {
  const [vcStr, setVcStr] = useState('180');
  const [fnStr, setFnStr] = useState('0.15');
  const [diaStr, setDiaStr] = useState('50');
  const [docStr, setDocStr] = useState('2');
  const [lenStr, setLenStr] = useState('100');

  const result = useMemo(() => {
    const Vc = parseFloat(vcStr);
    const fn = parseFloat(fnStr);
    const D = parseFloat(diaStr);
    const ap = parseFloat(docStr);
    const L = parseFloat(lenStr);

    if ([Vc, fn, D, ap, L].some((n) => isNaN(n) || !isFinite(n))) {
      return { valid: false, error: 'Enter valid numeric parameters', rpm: NaN, feedRate: NaN, mrrCm3: NaN, mrrMm3: NaN, cuttingTime: NaN };
    }
    if (Vc <= 0 || fn <= 0 || D <= 0 || ap <= 0 || L < 0) {
      return { valid: false, error: 'Vc, fn, D, and depth of cut must be > 0; cut length >= 0', rpm: NaN, feedRate: NaN, mrrCm3: NaN, mrrMm3: NaN, cuttingTime: NaN };
    }

    const rpm = (Vc * 1000) / (Math.PI * D);
    const feedRate = rpm * fn;
    const mrrMm3 = Math.PI * D * ap * feedRate;
    const mrrCm3 = mrrMm3 / 1000;
    const cuttingTime = feedRate > 0 ? (L / feedRate) * 60 : NaN;

    return { valid: true, error: '', rpm, feedRate, mrrCm3, mrrMm3, cuttingTime };
  }, [vcStr, fnStr, diaStr, docStr, lenStr]);

  const fmt = (n: number, dec = 2) => (isNaN(n) || !isFinite(n) ? '—' : n.toFixed(dec));

  const reset = () => {
    setVcStr('180');
    setFnStr('0.15');
    setDiaStr('50');
    setDocStr('2');
    setLenStr('100');
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600">
              <Settings className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Parameters</h2>
          </div>

          <div>
            <span className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-2">
              User-Editable Starting Presets
            </span>
            <div className="grid grid-cols-2 gap-2">
              {STARTING_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setVcStr(p.vc);
                    setFnStr(p.fn);
                  }}
                  className="px-2.5 py-2 rounded-xl text-xs font-bold bg-slate-50 border border-slate-200 text-slate-700 hover:bg-amber-50 hover:border-amber-200 transition-all cursor-pointer text-left"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {[
            { label: 'Cutting Speed Vc (m/min)', val: vcStr, set: setVcStr, placeholder: '180' },
            { label: 'Feed per Revolution fn (mm/rev)', val: fnStr, set: setFnStr, placeholder: '0.15' },
            { label: 'Workpiece Diameter D (mm)', val: diaStr, set: setDiaStr, placeholder: '50' },
            { label: 'Depth of Cut ap (mm)', val: docStr, set: setDocStr, placeholder: '2' },
            { label: 'Cut Length L (mm)', val: lenStr, set: setLenStr, placeholder: '100' },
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
                  <Gauge className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-black text-slate-900 tracking-tight">Calculated Outputs</h2>
              </div>
              <div
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-black uppercase border ${
                  result.valid ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'
                }`}
              >
                {result.valid ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                <span>{result.valid ? 'LATHE KINEMATICS VALID' : result.error}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-amber-50 rounded-2xl p-5 border border-amber-100">
                <div className="text-xs font-black text-amber-600 uppercase tracking-wider mb-1">Spindle Speed</div>
                <div className="text-3xl font-black text-amber-800">
                  {fmt(result.rpm, 1)}
                  <span className="text-base text-amber-500 ml-1">RPM</span>
                </div>
              </div>
              <div className="bg-blue-50 rounded-2xl p-5 border border-blue-100">
                <div className="text-xs font-black text-blue-600 uppercase tracking-wider mb-1">Feed Rate</div>
                <div className="text-3xl font-black text-blue-800">
                  {fmt(result.feedRate, 2)}
                  <span className="text-base text-blue-500 ml-1">mm/min</span>
                </div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                <div className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">Material Removal Rate (MRR)</div>
                <div className="text-2xl font-black text-slate-800">
                  {fmt(result.mrrCm3, 2)}
                  <span className="text-sm text-slate-500 ml-1">cm³/min</span>
                </div>
                <div className="text-xs text-slate-500 mt-1">{fmt(result.mrrMm3, 0)} mm³/min</div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                <div className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">Cutting Time</div>
                <div className="text-2xl font-black text-slate-800">
                  {fmt(result.cuttingTime, 2)}
                  <span className="text-sm text-slate-500 ml-1">s</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2 text-sm text-slate-600">
              <div className="flex items-start gap-2 font-mono">
                <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>RPM = Vc·1000 / (π·D) • Feed Rate = RPM·fn • MRR = Vc·ap·fn (cm³/min) • Time = L / Feed Rate × 60</span>
              </div>
              <div>
                <a
                  href="https://en.wikipedia.org/wiki/Speeds_and_feeds"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-blue-600 hover:underline font-medium"
                >
                  Reference: Speeds and Feeds Kinematics (Wikipedia)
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
