'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, CheckCircle2, AlertTriangle, ExternalLink } from 'lucide-react';

type SolveMode = 'ampsToPower' | 'powerToAmps';

const DEFAULTS = {
  mode: 'ampsToPower' as SolveMode,
  voltage: '400',
  currentOrPower: '25',
  pf: '0.85',
  efficiency: '90',
};

export default function ThreePhasePowerCalculatorClient() {
  const [mode, setMode] = useState<SolveMode>(DEFAULTS.mode);
  const [voltage, setVoltage] = useState(DEFAULTS.voltage);
  const [val, setVal] = useState(DEFAULTS.currentOrPower);
  const [pf, setPf] = useState(DEFAULTS.pf);
  const [efficiency, setEfficiency] = useState(DEFAULTS.efficiency);

  const handleModeSwitch = (next: SolveMode) => {
    if (next === mode) return;
    setMode(next);
    setVal(next === 'ampsToPower' ? '25' : '15');
  };

  const result = useMemo(() => {
    const V = parseFloat(voltage);
    const x = parseFloat(val);
    const pFactor = parseFloat(pf);
    const eff = parseFloat(efficiency);

    if ([V, x, pFactor, eff].some((n) => isNaN(n) || !isFinite(n))) {
      return { valid: false, error: 'Enter valid numeric parameters', kVA: NaN, pIn: NaN, kVAR: NaN, amps: NaN, pOut: NaN };
    }
    if (V <= 0 || x < 0) {
      return { valid: false, error: 'Line voltage must be > 0 and input value >= 0', kVA: NaN, pIn: NaN, kVAR: NaN, amps: NaN, pOut: NaN };
    }
    if (pFactor <= 0 || pFactor > 1) {
      return { valid: false, error: 'Power factor must be in (0, 1]', kVA: NaN, pIn: NaN, kVAR: NaN, amps: NaN, pOut: NaN };
    }
    if (eff <= 0 || eff > 100) {
      return { valid: false, error: 'Motor efficiency must be in (0, 100]%', kVA: NaN, pIn: NaN, kVAR: NaN, amps: NaN, pOut: NaN };
    }

    const sqrt3 = Math.sqrt(3);
    if (mode === 'ampsToPower') {
      const amps = x;
      const kVA = (sqrt3 * V * amps) / 1000;
      const pIn = kVA * pFactor;
      const kVAR = Math.sqrt(Math.max(0, kVA * kVA - pIn * pIn));
      const pOut = pIn * (eff / 100);
      return { valid: true, error: '', kVA, pIn, kVAR, amps, pOut };
    } else {
      const pIn = x;
      const kVA = pIn / pFactor;
      const kVAR = Math.sqrt(Math.max(0, kVA * kVA - pIn * pIn));
      const amps = (pIn * 1000) / (sqrt3 * V * pFactor);
      const pOut = pIn * (eff / 100);
      return { valid: true, error: '', kVA, pIn, kVAR, amps, pOut };
    }
  }, [mode, voltage, val, pf, efficiency]);

  const fmt = (n: number, dec = 3) => (isNaN(n) || !isFinite(n) ? '—' : n.toFixed(dec));

  const reset = () => {
    setMode(DEFAULTS.mode);
    setVoltage(DEFAULTS.voltage);
    setVal(DEFAULTS.currentOrPower);
    setPf(DEFAULTS.pf);
    setEfficiency(DEFAULTS.efficiency);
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

          <div>
            <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-2">Solve Direction</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleModeSwitch('ampsToPower')}
                className={`py-2.5 rounded-xl text-sm font-black border transition-all cursor-pointer ${
                  mode === 'ampsToPower' ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                Amps → Power
              </button>
              <button
                type="button"
                onClick={() => handleModeSwitch('powerToAmps')}
                className={`py-2.5 rounded-xl text-sm font-black border transition-all cursor-pointer ${
                  mode === 'powerToAmps' ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                Power → Amps
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1.5">Line-to-Line Voltage V_LL (V)</label>
            <input
              type="text"
              inputMode="decimal"
              value={voltage}
              onChange={(e) => setVoltage(e.target.value)}
              placeholder="400"
              className="w-full h-11 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-base font-bold text-slate-800 focus:outline-none focus:ring-4 focus:ring-blue-600/10 focus:bg-white transition-all"
            />
          </div>

          <div>
            <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1.5">
              {mode === 'ampsToPower' ? 'Line Current I_L (A)' : 'Electrical Input Power P_in (kW)'}
            </label>
            <input
              type="text"
              inputMode="decimal"
              value={val}
              onChange={(e) => setVal(e.target.value)}
              placeholder={mode === 'ampsToPower' ? '25' : '15'}
              className="w-full h-11 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-base font-bold text-slate-800 focus:outline-none focus:ring-4 focus:ring-blue-600/10 focus:bg-white transition-all"
            />
          </div>

          <div>
            <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1.5">Power Factor (PF)</label>
            <input
              type="text"
              inputMode="decimal"
              value={pf}
              onChange={(e) => setPf(e.target.value)}
              placeholder="0.85"
              className="w-full h-11 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-base font-bold text-slate-800 focus:outline-none focus:ring-4 focus:ring-blue-600/10 focus:bg-white transition-all"
            />
          </div>

          <div>
            <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1.5">Motor Efficiency η (%)</label>
            <input
              type="text"
              inputMode="decimal"
              value={efficiency}
              onChange={(e) => setEfficiency(e.target.value)}
              placeholder="90"
              className="w-full h-11 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-base font-bold text-slate-800 focus:outline-none focus:ring-4 focus:ring-blue-600/10 focus:bg-white transition-all"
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
                <span>{result.valid ? 'BALANCED 3-PHASE CIRCUIT VALID' : result.error}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-blue-50 rounded-2xl p-5 border border-blue-100">
                <div className="text-xs font-black text-blue-600 uppercase tracking-wider mb-1">Electrical Input Real Power (P_in)</div>
                <div className="text-3xl font-black text-blue-800">
                  {fmt(result.pIn, 4)}
                  <span className="text-base text-blue-500 ml-1">kW</span>
                </div>
              </div>
              <div className="bg-green-50 rounded-2xl p-5 border border-green-100">
                <div className="text-xs font-black text-green-600 uppercase tracking-wider mb-1">Line Current (I_L)</div>
                <div className="text-3xl font-black text-green-800">
                  {fmt(result.amps, 3)}
                  <span className="text-base text-green-500 ml-1">A</span>
                </div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                <div className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">Apparent Power (S)</div>
                <div className="text-2xl font-black text-slate-800">
                  {fmt(result.kVA, 4)}
                  <span className="text-sm text-slate-500 ml-1">kVA</span>
                </div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                <div className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">Reactive Power (Q)</div>
                <div className="text-2xl font-black text-slate-800">
                  {fmt(result.kVAR, 4)}
                  <span className="text-sm text-slate-500 ml-1">kVAR</span>
                </div>
              </div>
              <div className="bg-orange-50 rounded-2xl p-5 border border-orange-100 sm:col-span-2">
                <div className="text-xs font-black text-orange-600 uppercase tracking-wider mb-1">Shaft Mechanical Output Power (P_out = P_in × η)</div>
                <div className="text-2xl font-black text-orange-800">
                  {fmt(result.pOut, 4)}
                  <span className="text-sm text-orange-500 ml-1">kW</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2 text-sm text-slate-600">
              <div className="flex items-start gap-2 font-mono">
                <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>
                  P_in = √3·V_LL·I_L·PF / 1000 • S = √3·V_LL·I_L / 1000 • Q = √(S² − P_in²) • P_out = P_in·(η / 100)
                </span>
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
