'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, ArrowLeftRight } from 'lucide-react';

const UNITS = [
  { id: 'nm', label: 'N·m (Newton-meter)', short: 'N·m', toNm: 1 },
  { id: 'knm', label: 'kN·m (Kilonewton-meter)', short: 'kN·m', toNm: 1000 },
  { id: 'lbfft', label: 'lbf·ft (Pound-force foot)', short: 'lbf·ft', toNm: 1.3558179483314004 },
  { id: 'lbfin', label: 'lbf·in (Pound-force inch)', short: 'lbf·in', toNm: 0.1129848290276167 },
  { id: 'kgfm', label: 'kgf·m (Kilogram-force meter)', short: 'kgf·m', toNm: 9.80665 },
] as const;

type TorqueUnitId = (typeof UNITS)[number]['id'];

const UNIT_MAP: Record<TorqueUnitId, number> = {
  nm: 1,
  knm: 1000,
  lbfft: 1.3558179483314004,
  lbfin: 0.1129848290276167,
  kgfm: 9.80665,
};

export default function TorqueUnitConverterClient() {
  const [valStr, setValStr] = useState('100');
  const [fromUnit, setFromUnit] = useState<TorqueUnitId>('nm');
  const [toUnit, setToUnit] = useState<TorqueUnitId>('lbfft');

  const computed = useMemo(() => {
    const v = parseFloat(valStr);
    if (isNaN(v) || !isFinite(v)) {
      return { valid: false, value: NaN, nm: NaN, all: [] as Array<{ id: TorqueUnitId; short: string; label: string; val: number }> };
    }
    const nm = v * UNIT_MAP[fromUnit];
    const value = nm / UNIT_MAP[toUnit];
    const all = UNITS.map((u) => ({
      id: u.id,
      short: u.short,
      label: u.label,
      val: nm / u.toNm,
    }));
    return { valid: true, value, nm, all };
  }, [valStr, fromUnit, toUnit]);

  const fmt = (n: number) => {
    if (isNaN(n) || !isFinite(n)) return '—';
    if (Math.abs(n) >= 10000) return n.toFixed(1);
    if (Math.abs(n) >= 100) return n.toFixed(3);
    if (Math.abs(n) >= 1) return n.toFixed(4);
    return n.toFixed(6);
  };

  const swapUnits = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  };

  const reset = () => {
    setValStr('100');
    setFromUnit('nm');
    setToUnit('lbfft');
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600">
              <Settings className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Inputs</h2>
          </div>

          <div>
            <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1.5">Value</label>
            <input
              type="text"
              inputMode="decimal"
              value={valStr}
              onChange={(e) => setValStr(e.target.value)}
              placeholder="100"
              className="w-full h-11 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-base font-bold text-slate-800 focus:outline-none focus:ring-4 focus:ring-purple-600/10 focus:bg-white transition-all"
            />
          </div>

          <div>
            <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1.5">From Unit</label>
            <select
              value={fromUnit}
              onChange={(e) => setFromUnit(e.target.value as TorqueUnitId)}
              aria-label="From torque unit"
              className="w-full h-11 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-800 focus:outline-none focus:ring-4 focus:ring-purple-600/10"
            >
              {UNITS.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={swapUnits}
            className="w-full py-2 rounded-xl text-xs font-black bg-purple-50 text-purple-700 hover:bg-purple-100 transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" /> Swap Units
          </button>

          <div>
            <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1.5">To Unit</label>
            <select
              value={toUnit}
              onChange={(e) => setToUnit(e.target.value as TorqueUnitId)}
              aria-label="To torque unit"
              className="w-full h-11 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-800 focus:outline-none focus:ring-4 focus:ring-purple-600/10"
            >
              {UNITS.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label}
                </option>
              ))}
            </select>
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
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center text-green-600">
                <Zap className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-black text-slate-900 tracking-tight">Converted Result</h2>
            </div>

            <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100">
              <div className="text-xs font-black text-blue-600 uppercase tracking-wider mb-1">
                Converted Torque ({UNITS.find((u) => u.id === toUnit)?.short})
              </div>
              <div className="text-4xl font-black text-blue-800">
                {fmt(computed.value)}
                <span className="text-lg text-blue-500 ml-2">{UNITS.find((u) => u.id === toUnit)?.short}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {computed.all.map((row) => (
                <div key={row.id} className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">{row.short}</div>
                  <div className="text-lg font-black text-slate-800">{fmt(row.val)}</div>
                </div>
              ))}
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 flex items-start gap-2 text-sm text-slate-600 font-mono">
              <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <span>1 lbf·ft = 1.355818 N·m • 1 lbf·in = 0.112985 N·m • 1 kgf·m = 9.80665 N·m • 1 kN·m = 1000 N·m</span>
            </div>
          </div>

          <RelatedTools />
        </div>
      </div>
    </div>
  );
}
