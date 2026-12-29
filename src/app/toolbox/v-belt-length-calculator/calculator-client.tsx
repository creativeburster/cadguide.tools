'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, CheckCircle2, AlertTriangle } from 'lucide-react';

const DEFAULTS = {
  centerDist: '500',
  largeDia: '200',
  smallDia: '100',
};

export default function VBeltLengthCalculatorClient() {
  const [centerDist, setCenterDist] = useState(DEFAULTS.centerDist);
  const [largeDia, setLargeDia] = useState(DEFAULTS.largeDia);
  const [smallDia, setSmallDia] = useState(DEFAULTS.smallDia);

  const result = useMemo(() => {
    const C = parseFloat(centerDist);
    const D = parseFloat(largeDia);
    const d = parseFloat(smallDia);

    if ([C, D, d].some((n) => isNaN(n) || !isFinite(n))) {
      return { valid: false, error: 'Enter valid numeric pulley dimensions', L: NaN, wrapSmall: NaN, wrapLarge: NaN };
    }
    if (C <= 0 || D <= 0 || d <= 0) {
      return { valid: false, error: 'Center distance and pulley diameters must be > 0', L: NaN, wrapSmall: NaN, wrapLarge: NaN };
    }
    const diff = Math.abs(D - d);
    if (diff >= 2 * C) {
      return { valid: false, error: 'Pulleys geometrically overlap or touch (require |D − d| < 2·C)', L: NaN, wrapSmall: NaN, wrapLarge: NaN };
    }
    if ((D + d) / 2 >= C) {
      return { valid: false, error: 'Pulleys collide physically (require (D + d) / 2 < C)', L: NaN, wrapSmall: NaN, wrapLarge: NaN };
    }

    const L = 2 * C + (Math.PI * (D + d)) / 2 + Math.pow(D - d, 2) / (4 * C);
    const halfAngleDeg = (Math.asin(diff / (2 * C)) * 180) / Math.PI;
    const wrapSmall = 180 - 2 * halfAngleDeg;
    const wrapLarge = 180 + 2 * halfAngleDeg;

    return { valid: true, error: '', L, wrapSmall, wrapLarge };
  }, [centerDist, largeDia, smallDia]);

  const fmt = (n: number, dec = 2) => (isNaN(n) || !isFinite(n) ? '—' : n.toFixed(dec));

  const reset = () => {
    setCenterDist(DEFAULTS.centerDist);
    setLargeDia(DEFAULTS.largeDia);
    setSmallDia(DEFAULTS.smallDia);
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
              <Settings className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Inputs &amp; Parameters</h2>
          </div>

          {[
            { label: 'Center Distance C (mm)', val: centerDist, set: setCenterDist, placeholder: '500' },
            { label: 'Large Pulley Pitch Dia D (mm)', val: largeDia, set: setLargeDia, placeholder: '200' },
            { label: 'Small Pulley Pitch Dia d (mm)', val: smallDia, set: setSmallDia, placeholder: '100' },
          ].map((item) => (
            <div key={item.label}>
              <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1.5">{item.label}</label>
              <input
                type="text"
                inputMode="decimal"
                value={item.val}
                onChange={(e) => item.set(e.target.value)}
                placeholder={item.placeholder}
                className="w-full h-11 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-base font-bold text-slate-800 focus:outline-none focus:ring-4 focus:ring-blue-600/10 focus:bg-white transition-all"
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
                <span>{result.valid ? 'OPEN BELT GEOMETRY VALID' : result.error}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-blue-50 rounded-2xl p-5 border border-blue-100">
                <div className="text-xs font-black text-blue-600 uppercase tracking-wider mb-1">Belt Pitch Length</div>
                <div className="text-3xl font-black text-blue-800">
                  {fmt(result.L, 2)}
                  <span className="text-base text-blue-500 ml-1">mm</span>
                </div>
              </div>
              <div className="bg-green-50 rounded-2xl p-5 border border-green-100">
                <div className="text-xs font-black text-green-600 uppercase tracking-wider mb-1">Small Pulley Wrap Angle</div>
                <div className="text-3xl font-black text-green-800">
                  {fmt(result.wrapSmall, 2)}
                  <span className="text-base text-green-500 ml-1">deg</span>
                </div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                <div className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">Large Pulley Wrap Angle</div>
                <div className="text-2xl font-black text-slate-800">
                  {fmt(result.wrapLarge, 2)}
                  <span className="text-sm text-slate-500 ml-1">deg</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 flex items-start gap-2 text-sm text-slate-600 font-mono">
              <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <span>L ≈ 2C + π·(D + d)/2 + (D − d)² / (4C) • θ_small = 180° − 2·arcsin(|D − d| / (2C))</span>
            </div>
          </div>

          <RelatedTools />
        </div>
      </div>
    </div>
  );
}
