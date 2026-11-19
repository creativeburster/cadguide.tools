'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, CheckCircle2, AlertTriangle, ExternalLink } from 'lucide-react';

type PhaseType = 'three' | 'single';

const DEFAULTS = {
  v1: '11000',
  v2: '400',
  ratedKva: '250',
  phase: 'three' as PhaseType,
  loadPct: '80',
  pf: '0.85',
  p0: '0.5',
  pcu: '3.0',
};

export default function TransformerCalculatorClient() {
  const [v1, setV1] = useState(DEFAULTS.v1);
  const [v2, setV2] = useState(DEFAULTS.v2);
  const [ratedKva, setRatedKva] = useState(DEFAULTS.ratedKva);
  const [phase, setPhase] = useState<PhaseType>(DEFAULTS.phase);
  const [loadPct, setLoadPct] = useState(DEFAULTS.loadPct);
  const [pf, setPf] = useState(DEFAULTS.pf);
  const [p0, setP0] = useState(DEFAULTS.p0);
  const [pcu, setPcu] = useState(DEFAULTS.pcu);

  const result = useMemo(() => {
    const V1 = parseFloat(v1);
    const V2 = parseFloat(v2);
    const S = parseFloat(ratedKva);
    const load = parseFloat(loadPct);
    const pFactor = parseFloat(pf);
    const P0 = parseFloat(p0);
    const Pcu = parseFloat(pcu);

    if ([V1, V2, S, load, pFactor, P0, Pcu].some((n) => isNaN(n) || !isFinite(n))) {
      return { valid: false, error: 'Enter valid numeric parameters', i1Rated: NaN, i2Rated: NaN, i1Load: NaN, i2Load: NaN, ratio: NaN, pOut: NaN, pLoss: NaN, eff: NaN };
    }
    if (V1 <= 0 || V2 <= 0 || S <= 0 || load < 0 || pFactor <= 0 || pFactor > 1 || P0 < 0 || Pcu < 0) {
      return { valid: false, error: 'Require voltages & kVA > 0, 0 < PF <= 1, and losses/load >= 0', i1Rated: NaN, i2Rated: NaN, i1Load: NaN, i2Load: NaN, ratio: NaN, pOut: NaN, pLoss: NaN, eff: NaN };
    }

    const factor = phase === 'three' ? Math.sqrt(3) : 1;
    const i1Rated = (S * 1000) / (factor * V1);
    const i2Rated = (S * 1000) / (factor * V2);
    const ratio = V1 / V2;

    const x = load / 100;
    const i1Load = x * i1Rated;
    const i2Load = x * i2Rated;
    const pOut = x * S * pFactor;
    const pLoss = P0 + x * x * Pcu;
    const denom = pOut + pLoss;
    const eff = denom > 0 ? (pOut / denom) * 100 : 0;

    return { valid: true, error: '', i1Rated, i2Rated, i1Load, i2Load, ratio, pOut, pLoss, eff };
  }, [v1, v2, ratedKva, phase, loadPct, pf, p0, pcu]);

  const fmt = (n: number, dec = 3) => (isNaN(n) || !isFinite(n) ? '—' : n.toFixed(dec));

  const reset = () => {
    setV1(DEFAULTS.v1);
    setV2(DEFAULTS.v2);
    setRatedKva(DEFAULTS.ratedKva);
    setPhase(DEFAULTS.phase);
    setLoadPct(DEFAULTS.loadPct);
    setPf(DEFAULTS.pf);
    setP0(DEFAULTS.p0);
    setPcu(DEFAULTS.pcu);
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-50 rounded-xl flex items-center justify-center text-yellow-600">
              <Settings className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Inputs &amp; Parameters</h2>
          </div>

          <div>
            <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-2">Winding Phase</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPhase('three')}
                className={`py-2.5 rounded-xl text-sm font-black border transition-all cursor-pointer ${
                  phase === 'three' ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                3-Phase (√3)
              </button>
              <button
                type="button"
                onClick={() => setPhase('single')}
                className={`py-2.5 rounded-xl text-sm font-black border transition-all cursor-pointer ${
                  phase === 'single' ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                1-Phase
              </button>
            </div>
          </div>

          {[
            { label: 'Primary Voltage V₁ (V)', val: v1, set: setV1, placeholder: '11000' },
            { label: 'Secondary Voltage V₂ (V)', val: v2, set: setV2, placeholder: '400' },
            { label: 'Rated Apparent Power S (kVA)', val: ratedKva, set: setRatedKva, placeholder: '250' },
            { label: 'Load Fraction (%)', val: loadPct, set: setLoadPct, placeholder: '80' },
            { label: 'Load Power Factor (PF)', val: pf, set: setPf, placeholder: '0.85' },
            { label: 'No-Load Core Loss P₀ (kW)', val: p0, set: setP0, placeholder: '0.5' },
            { label: 'Full-Load Copper Loss P_cu (kW)', val: pcu, set: setPcu, placeholder: '3.0' },
          ].map((item) => (
            <div key={item.label}>
              <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1">{item.label}</label>
              <input
                type="text"
                inputMode="decimal"
                value={item.val}
                onChange={(e) => item.set(e.target.value)}
                placeholder={item.placeholder}
                className="w-full h-10 px-4 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-800 focus:outline-none focus:ring-4 focus:ring-blue-600/10 focus:bg-white transition-all"
              />
            </div>
          ))}

          <button
            type="button"
            onClick={reset}
            className="w-full py-2.5 rounded-xl text-sm font-black bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all cursor-pointer"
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
                <span>{result.valid ? 'TRANSFORMER CIRCUIT VALID' : result.error}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-blue-50 rounded-2xl p-5 border border-blue-100">
                <div className="text-xs font-black text-blue-600 uppercase tracking-wider mb-1">Rated Primary Current (I₁)</div>
                <div className="text-3xl font-black text-blue-800">
                  {fmt(result.i1Rated, 3)}
                  <span className="text-base text-blue-500 ml-1">A</span>
                </div>
                <div className="text-xs text-blue-600 mt-1">At {loadPct || '0'}% load: {fmt(result.i1Load, 3)} A</div>
              </div>
              <div className="bg-green-50 rounded-2xl p-5 border border-green-100">
                <div className="text-xs font-black text-green-600 uppercase tracking-wider mb-1">Rated Secondary Current (I₂)</div>
                <div className="text-3xl font-black text-green-800">
                  {fmt(result.i2Rated, 2)}
                  <span className="text-base text-green-500 ml-1">A</span>
                </div>
                <div className="text-xs text-green-600 mt-1">At {loadPct || '0'}% load: {fmt(result.i2Load, 2)} A</div>
              </div>
              <div className="bg-orange-50 rounded-2xl p-5 border border-orange-100">
                <div className="text-xs font-black text-orange-600 uppercase tracking-wider mb-1">Efficiency at Load Fraction (η)</div>
                <div className="text-3xl font-black text-orange-800">
                  {fmt(result.eff, 4)}
                  <span className="text-base text-orange-500 ml-1">%</span>
                </div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                <div className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">Active Output / Total Loss</div>
                <div className="text-xl font-black text-slate-800">
                  {fmt(result.pOut, 2)} kW / {fmt(result.pLoss, 3)} kW
                </div>
                <div className="text-xs text-slate-500 mt-1">Voltage ratio V₁/V₂ = {fmt(result.ratio, 3)}</div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2 text-sm text-slate-600">
              <div className="flex items-start gap-2 font-mono">
                <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>I_rated = S·1000 / (k·V) • P_out = x·S·PF • P_loss = P₀ + x²·P_cu • η = P_out / (P_out + P_loss)</span>
              </div>
              <div>
                <a
                  href="https://www.engineeringtoolbox.com/three-phase-electrical-d_888.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-blue-600 hover:underline font-medium"
                >
                  Reference: Three-Phase Electrical Systems (Engineering ToolBox)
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
