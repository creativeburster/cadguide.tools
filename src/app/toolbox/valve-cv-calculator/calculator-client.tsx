'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Info, Gauge, CheckCircle2, AlertTriangle, ExternalLink } from 'lucide-react';

type FlowUnit = 'gpm' | 'lpm' | 'm3h';
type PressUnit = 'bar' | 'psi' | 'kpa';

const PSI_PER_BAR = 14.503773773020923;
const PSI_PER_KPA = 1000 / 6894.757293168361;
const GPM_PER_M3H = 1000 / 3.785411784 / 60;
const GPM_PER_LPM = 1 / 3.785411784;

export default function ValveCvClient() {
  const [flowUnit, setFlowUnit] = useState<FlowUnit>('gpm');
  const [pressUnit, setPressUnit] = useState<PressUnit>('bar');
  const [flowRate, setFlowRate] = useState('100');
  const [sg, setSg] = useState('1.0');
  const [p1, setP1] = useState('6');
  const [p2, setP2] = useState('4');

  const result = useMemo(() => {
    const Q = parseFloat(flowRate);
    const G = parseFloat(sg);
    const P1 = parseFloat(p1);
    const P2 = parseFloat(p2);

    if ([Q, G, P1, P2].some((n) => isNaN(n) || !isFinite(n))) {
      return { valid: false, error: 'Enter valid numeric parameters', cv: NaN, kv: NaN, dpPsi: NaN, dpBar: NaN, qGpm: NaN, qM3h: NaN };
    }
    if (Q < 0 || G <= 0) {
      return { valid: false, error: 'Flow rate Q must be >= 0 and Specific Gravity > 0', cv: NaN, kv: NaN, dpPsi: NaN, dpBar: NaN, qGpm: NaN, qM3h: NaN };
    }
    const dP = P1 - P2;
    if (dP <= 0) {
      return { valid: false, error: 'Inlet pressure P₁ must be strictly greater than outlet pressure P₂', cv: NaN, kv: NaN, dpPsi: NaN, dpBar: NaN, qGpm: NaN, qM3h: NaN };
    }

    const qGpm = flowUnit === 'gpm' ? Q : flowUnit === 'lpm' ? Q * GPM_PER_LPM : Q * GPM_PER_M3H;
    const qM3h = qGpm / GPM_PER_M3H;

    const dpPsi = pressUnit === 'psi' ? dP : pressUnit === 'bar' ? dP * PSI_PER_BAR : dP * PSI_PER_KPA;
    const dpBar = dpPsi / PSI_PER_BAR;

    const cv = qGpm * Math.sqrt(G / dpPsi);
    const kv = qM3h * Math.sqrt(G / dpBar);

    return { valid: true, error: '', cv, kv, dpPsi, dpBar, qGpm, qM3h };
  }, [flowUnit, pressUnit, flowRate, sg, p1, p2]);

  const fmt = (n: number, dec = 3) => (isNaN(n) || !isFinite(n) ? '—' : n.toFixed(dec));

  const reset = () => {
    setFlowUnit('gpm');
    setPressUnit('bar');
    setFlowRate('100');
    setSg('1.0');
    setP1('6');
    setP2('4');
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-teal-50 rounded-xl flex items-center justify-center text-teal-600">
              <Settings className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Liquid Valve Parameters</h2>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1.5">Flow Unit</label>
              <select
                value={flowUnit}
                onChange={(e) => setFlowUnit(e.target.value as FlowUnit)}
                aria-label="Flow rate unit"
                className="w-full h-11 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-800"
              >
                <option value="gpm">US GPM</option>
                <option value="lpm">L/min</option>
                <option value="m3h">m³/h</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1.5">Pressure Unit</label>
              <select
                value={pressUnit}
                onChange={(e) => setPressUnit(e.target.value as PressUnit)}
                aria-label="Pressure unit"
                className="w-full h-11 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-800"
              >
                <option value="bar">bar</option>
                <option value="psi">psi</option>
                <option value="kpa">kPa</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1.5">
              Volumetric Flow Rate Q ({flowUnit === 'gpm' ? 'US GPM' : flowUnit === 'lpm' ? 'L/min' : 'm³/h'})
            </label>
            <input
              type="text"
              inputMode="decimal"
              value={flowRate}
              onChange={(e) => setFlowRate(e.target.value)}
              placeholder="100"
              className="w-full h-11 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-base font-bold text-slate-800"
            />
          </div>

          <div>
            <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1.5">Liquid Specific Gravity (SG, Water=1.0)</label>
            <input
              type="text"
              inputMode="decimal"
              value={sg}
              onChange={(e) => setSg(e.target.value)}
              placeholder="1.0"
              className="w-full h-11 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-base font-bold text-slate-800"
            />
          </div>

          <div>
            <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1.5">Inlet Pressure P₁ ({pressUnit})</label>
            <input
              type="text"
              inputMode="decimal"
              value={p1}
              onChange={(e) => setP1(e.target.value)}
              placeholder="6"
              className="w-full h-11 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-base font-bold text-slate-800"
            />
          </div>

          <div>
            <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1.5">Outlet Pressure P₂ ({pressUnit})</label>
            <input
              type="text"
              inputMode="decimal"
              value={p2}
              onChange={(e) => setP2(e.target.value)}
              placeholder="4"
              className="w-full h-11 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-base font-bold text-slate-800"
            />
          </div>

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
                <span>{result.valid ? 'INCOMPRESSIBLE LIQUID CV VALID' : result.error}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-teal-50 rounded-2xl p-6 border border-teal-100">
                <div className="text-xs font-black text-teal-600 uppercase tracking-wider mb-1">Required Flow Coefficient (Cv)</div>
                <div className="text-4xl font-black text-teal-800">{fmt(result.cv, 4)}</div>
              </div>
              <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100">
                <div className="text-xs font-black text-blue-600 uppercase tracking-wider mb-1">Metric Flow Factor (Kv)</div>
                <div className="text-4xl font-black text-blue-800">{fmt(result.kv, 4)}</div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                <div className="text-xs font-black text-slate-500 uppercase mb-1">Converted Differential Pressure (ΔP)</div>
                <div className="text-lg font-black text-slate-800">
                  {fmt(result.dpPsi, 3)} psi ({fmt(result.dpBar, 3)} bar)
                </div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                <div className="text-xs font-black text-slate-500 uppercase mb-1">Converted Flow Rate</div>
                <div className="text-lg font-black text-slate-800">
                  {fmt(result.qGpm, 2)} US GPM ({fmt(result.qM3h, 2)} m³/h)
                </div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2 text-sm text-slate-600">
              <div className="flex items-start gap-2 font-mono">
                <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>
                  Cv = Q_GPM · √(SG / ΔP_psi) • Kv = Q_m³/h · √(SG / ΔP_bar) (Non-choked liquid flow; compressible gas sizing requires absolute pressure psia and expansion factor correction)
                </span>
              </div>
              <div>
                <a
                  href="https://en.wikipedia.org/wiki/Flow_coefficient"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-blue-600 hover:underline font-medium"
                >
                  Reference: Valve Flow Coefficient Cv &amp; Kv (Wikipedia)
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
