'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, CheckCircle2, AlertTriangle } from 'lucide-react';

const DEFAULTS = {
  volume: '3200',
  phf: '0.92',
  lanes: '2',
  ffs: '100',
  fHv: '0.95',
  capacity: '2200',
};

export default function TrafficFlowCalculatorClient() {
  const [volume, setVolume] = useState(DEFAULTS.volume);
  const [phf, setPhf] = useState(DEFAULTS.phf);
  const [lanes, setLanes] = useState(DEFAULTS.lanes);
  const [ffs, setFfs] = useState(DEFAULTS.ffs);
  const [fHv, setFHv] = useState(DEFAULTS.fHv);
  const [capacity, setCapacity] = useState(DEFAULTS.capacity);

  const result = useMemo(() => {
    const V = parseFloat(volume);
    const P = parseFloat(phf);
    const N = parseFloat(lanes);
    const S = parseFloat(ffs);
    const hv = parseFloat(fHv);
    const C = parseFloat(capacity);

    if ([V, P, N, S, hv, C].some((n) => isNaN(n) || !isFinite(n))) {
      return { valid: false, error: 'Enter valid numeric parameters', vPerLane: NaN, density: NaN, vcRatio: NaN, band: '—', stable: false };
    }
    if (V < 0 || P <= 0 || P > 1 || N <= 0 || S <= 0 || hv <= 0 || hv > 1 || C <= 0) {
      return { valid: false, error: 'Require V >= 0, 0 < PHF <= 1, 0 < f_HV <= 1, and N, FFS, c > 0', vPerLane: NaN, density: NaN, vcRatio: NaN, band: '—', stable: false };
    }

    const vPerLane = V / (P * N * hv);
    const density = vPerLane / S;
    const vcRatio = vPerLane / C;

    let band = 'Low Density (< 7 pc/km/ln)';
    if (density > 28) band = 'Oversaturated / Congested (> 28 pc/km/ln)';
    else if (density > 22) band = 'Near Capacity (22–28 pc/km/ln)';
    else if (density > 16) band = 'Moderate–High Density (16–22 pc/km/ln)';
    else if (density > 11) band = 'Moderate Flow (11–16 pc/km/ln)';
    else if (density > 7) band = 'Stable Free–Moderate Flow (7–11 pc/km/ln)';

    return {
      valid: true,
      error: '',
      vPerLane,
      density,
      vcRatio,
      band,
      stable: vcRatio <= 1 && density <= 28,
    };
  }, [volume, phf, lanes, ffs, fHv, capacity]);

  const fmt = (n: number, dec = 2) => (isNaN(n) || !isFinite(n) ? '—' : n.toFixed(dec));

  const reset = () => {
    setVolume(DEFAULTS.volume);
    setPhf(DEFAULTS.phf);
    setLanes(DEFAULTS.lanes);
    setFfs(DEFAULTS.ffs);
    setFHv(DEFAULTS.fHv);
    setCapacity(DEFAULTS.capacity);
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
            { label: 'Hourly Directional Volume V (veh/h)', val: volume, set: setVolume, placeholder: '3200' },
            { label: 'Peak Hour Factor (PHF)', val: phf, set: setPhf, placeholder: '0.92' },
            { label: 'Number of Travel Lanes (N)', val: lanes, set: setLanes, placeholder: '2' },
            { label: 'Free-Flow Speed FFS (km/h)', val: ffs, set: setFfs, placeholder: '100' },
            { label: 'Heavy Vehicle Factor (f_HV)', val: fHv, set: setFHv, placeholder: '0.95' },
            { label: 'Reference Lane Capacity c (pc/h/ln)', val: capacity, set: setCapacity, placeholder: '2200' },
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
                  !result.valid || !result.stable
                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                }`}
              >
                {result.valid && result.stable ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                <span>
                  {!result.valid ? result.error : result.stable ? 'WITHIN REFERENCE LANE CAPACITY' : 'EXCEEDS REFERENCE CAPACITY / DENSITY BAND'}
                </span>
              </div>
            </div>

            <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100">
              <div className="text-xs font-black text-blue-600 uppercase tracking-wider mb-1">Equivalent Passenger-Car Flow Rate (v_p)</div>
              <div className="text-4xl font-black text-blue-900">
                {fmt(result.vPerLane, 1)}
                <span className="text-lg text-blue-600 ml-2">pc/h/ln</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                <div className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">Traffic Density (k = v_p / FFS)</div>
                <div className="text-2xl font-black text-slate-800">
                  {fmt(result.density, 2)}
                  <span className="text-xs text-slate-500 ml-1">pc/km/ln</span>
                </div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                <div className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">Volume-to-Capacity (v/c)</div>
                <div className="text-2xl font-black text-slate-800">{fmt(result.vcRatio, 4)}</div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                <div className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">Density Band</div>
                <div className="text-sm font-black text-slate-800">{result.band}</div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 flex items-start gap-2 text-sm text-slate-600 font-mono">
              <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <span>v_p = V / (PHF · N · f_HV) • k = v_p / FFS • v/c = v_p / c (All adjustment factors are user-editable inputs)</span>
            </div>
          </div>

          <RelatedTools />
        </div>
      </div>
    </div>
  );
}
