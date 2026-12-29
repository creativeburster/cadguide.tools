'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, CheckCircle2, AlertTriangle } from 'lucide-react';

const DEFAULTS = {
  g1: '3.0',
  g2: '-2.0',
  kVal: '26',
};

export default function VerticalCurveCalculatorClient() {
  const [g1Str, setG1Str] = useState(DEFAULTS.g1);
  const [g2Str, setG2Str] = useState(DEFAULTS.g2);
  const [kStr, setKStr] = useState(DEFAULTS.kVal);

  const result = useMemo(() => {
    const g1 = parseFloat(g1Str);
    const g2 = parseFloat(g2Str);
    const K = parseFloat(kStr);

    if ([g1, g2, K].some((n) => isNaN(n) || !isFinite(n))) {
      return { valid: false, error: 'Enter valid numeric grades and K-value', A: NaN, L: NaN, E: NaN, xTurn: NaN, hasTurn: false, curveType: '—' };
    }
    if (K <= 0) {
      return { valid: false, error: 'Rate of curvature K must be > 0', A: NaN, L: NaN, E: NaN, xTurn: NaN, hasTurn: false, curveType: '—' };
    }

    const A = Math.abs(g1 - g2);
    const curveType = g1 > g2 ? 'Crest Vertical Curve' : g1 < g2 ? 'Sag Vertical Curve' : 'Tangent (Zero Grade Change)';
    const L = K * A;
    const E = (A * L) / 800;
    const hasTurn = A > 0 && g1 * g2 < 0;
    const xTurn = hasTurn ? (Math.abs(g1) / A) * L : NaN;

    return { valid: true, error: '', A, L, E, xTurn, hasTurn, curveType };
  }, [g1Str, g2Str, kStr]);

  const fmt = (n: number, dec = 2) => (isNaN(n) || !isFinite(n) ? '—' : n.toFixed(dec));

  const reset = () => {
    setG1Str(DEFAULTS.g1);
    setG2Str(DEFAULTS.g2);
    setKStr(DEFAULTS.kVal);
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600">
              <Settings className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Inputs &amp; Parameters</h2>
          </div>

          {[
            { label: 'Entry Tangent Grade g₁ (%)', val: g1Str, set: setG1Str, placeholder: '3.0' },
            { label: 'Exit Tangent Grade g₂ (%)', val: g2Str, set: setG2Str, placeholder: '-2.0' },
            { label: 'Rate of Vertical Curvature K (m/%)', val: kStr, set: setKStr, placeholder: '26' },
          ].map((item) => (
            <div key={item.label}>
              <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1.5">{item.label}</label>
              <input
                type="text"
                inputMode="decimal"
                value={item.val}
                onChange={(e) => item.set(e.target.value)}
                placeholder={item.placeholder}
                className="w-full h-11 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-base font-bold text-slate-800 focus:outline-none focus:ring-4 focus:ring-purple-600/10 focus:bg-white transition-all"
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
                <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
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
                <span>{result.valid ? result.curveType : result.error}</span>
              </div>
            </div>

            <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100">
              <div className="text-xs font-black text-blue-600 uppercase tracking-wider mb-1">Parabolic Curve Length (L = K·A)</div>
              <div className="text-4xl font-black text-blue-900">
                {fmt(result.L, 2)}
                <span className="text-lg text-blue-600 ml-2">m</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                <div className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">Algebraic Grade Diff (A)</div>
                <div className="text-2xl font-black text-slate-800">{fmt(result.A, 2)}%</div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                <div className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">Midpoint Vertical Offset (E)</div>
                <div className="text-2xl font-black text-slate-800">
                  {fmt(result.E, 4)}
                  <span className="text-xs text-slate-500 ml-1">m</span>
                </div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                <div className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">Turning Point Distance (x_turn)</div>
                <div className="text-2xl font-black text-slate-800">
                  {result.hasTurn ? fmt(result.xTurn, 2) : 'None'}
                  {result.hasTurn && <span className="text-xs text-slate-500 ml-1">m</span>}
                </div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 flex items-start gap-2 text-sm text-slate-600 font-mono">
              <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <span>A = |g₁ − g₂| • L = K·A • E = A·L / 800 • x_turn = |g₁|·L / A (parabolic station geometry)</span>
            </div>
          </div>

          <RelatedTools />
        </div>
      </div>
    </div>
  );
}
