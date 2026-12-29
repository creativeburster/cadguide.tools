'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, ArrowLeftRight, AlertTriangle } from 'lucide-react';

type VolUnitKey = 'm3' | 'l' | 'ml' | 'cm3' | 'mm3' | 'in3' | 'ft3' | 'gal' | 'impgal' | 'bbl';

interface VolUnitDef {
  key: VolUnitKey;
  label: string;
  symbol: string;
  // Exact conversion factor to cubic meters (m³)
  toM3: number;
}

const VOLUME_UNITS: Record<VolUnitKey, VolUnitDef> = {
  m3: { key: 'm3', label: 'Cubic Meter (m³)', symbol: 'm³', toM3: 1 },
  l: { key: 'l', label: 'Liter (L)', symbol: 'L', toM3: 0.001 },
  ml: { key: 'ml', label: 'Milliliter (mL)', symbol: 'mL', toM3: 1e-6 },
  cm3: { key: 'cm3', label: 'Cubic Centimeter (cm³)', symbol: 'cm³', toM3: 1e-6 },
  mm3: { key: 'mm3', label: 'Cubic Millimeter (mm³)', symbol: 'mm³', toM3: 1e-9 },
  in3: { key: 'in3', label: 'Cubic Inch (in³)', symbol: 'in³', toM3: 0.000016387064 },
  ft3: { key: 'ft3', label: 'Cubic Foot (ft³)', symbol: 'ft³', toM3: 0.028316846592 },
  gal: { key: 'gal', label: 'US Liquid Gallon (US gal)', symbol: 'US gal', toM3: 0.003785411784 },
  impgal: { key: 'impgal', label: 'Imperial Gallon (Imp gal)', symbol: 'Imp gal', toM3: 0.00454609 },
  bbl: { key: 'bbl', label: 'Oil Barrel (42 US gal)', symbol: 'bbl', toM3: 0.158987294928 },
};

const UNIT_KEYS: VolUnitKey[] = ['m3', 'l', 'ml', 'cm3', 'mm3', 'in3', 'ft3', 'gal', 'impgal', 'bbl'];

export default function VolumeUnitConverterClient() {
  const [valInput, setValInput] = useState('1');
  const [fromUnit, setFromUnit] = useState<VolUnitKey>('m3');
  const [toUnit, setToUnit] = useState<VolUnitKey>('gal');

  const fromDef = VOLUME_UNITS[fromUnit];
  const toDef = VOLUME_UNITS[toUnit];

  const result = useMemo(() => {
    const val = Number.parseFloat(valInput);
    if (!Number.isFinite(val)) {
      return { valid: false as const, error: 'Enter a valid numeric volume value.' };
    }
    const m3 = val * fromDef.toM3;
    const converted = m3 / toDef.toM3;
    if (!Number.isFinite(converted)) {
      return { valid: false as const, error: 'Converted value is out of numeric range.' };
    }
    return { valid: true as const, value: converted };
  }, [valInput, fromDef, toDef]);

  const formatNum = (n: number) => {
    if (!Number.isFinite(n)) return '—';
    const abs = Math.abs(n);
    if (abs === 0) return '0';
    if (abs >= 10000) return n.toFixed(2);
    if (abs >= 1) return n.toFixed(4);
    return n.toFixed(6);
  };

  const handleSwap = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600">
              <Settings className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Inputs</h2>
          </div>

          <div>
            <label htmlFor="vol-val" className="text-base font-black text-slate-500 uppercase tracking-wider block mb-2">
              Volume Value
            </label>
            <input
              id="vol-val"
              data-testid="input-volume"
              type="text"
              inputMode="decimal"
              value={valInput}
              onChange={(e) => setValInput(e.target.value)}
              placeholder="1"
              className="w-full h-12 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-lg font-bold focus:outline-none focus:ring-4 focus:ring-purple-600/10 focus:bg-white transition-all"
            />
          </div>

          <div>
            <label htmlFor="vol-from" className="text-base font-black text-slate-500 uppercase tracking-wider block mb-2">
              From Unit
            </label>
            <select
              id="vol-from"
              aria-label="From volume unit"
              data-testid="select-from-unit"
              value={fromUnit}
              onChange={(e) => setFromUnit(e.target.value as VolUnitKey)}
              className="w-full h-12 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-base font-bold focus:outline-none focus:ring-4 focus:ring-purple-600/10 focus:bg-white transition-all"
            >
              {UNIT_KEYS.map((k) => (
                <option key={k} value={k}>
                  {VOLUME_UNITS[k].label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            data-testid="btn-swap"
            onClick={handleSwap}
            className="w-full py-2.5 rounded-xl text-sm font-black bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <ArrowLeftRight className="w-4 h-4" /> Swap Units
          </button>

          <div>
            <label htmlFor="vol-to" className="text-base font-black text-slate-500 uppercase tracking-wider block mb-2">
              To Unit
            </label>
            <select
              id="vol-to"
              aria-label="To volume unit"
              data-testid="select-to-unit"
              value={toUnit}
              onChange={(e) => setToUnit(e.target.value as VolUnitKey)}
              className="w-full h-12 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-base font-bold focus:outline-none focus:ring-4 focus:ring-purple-600/10 focus:bg-white transition-all"
            >
              {UNIT_KEYS.map((k) => (
                <option key={k} value={k}>
                  {VOLUME_UNITS[k].label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            data-testid="btn-reset"
            onClick={() => {
              setValInput('1');
              setFromUnit('m3');
              setToUnit('gal');
            }}
            className="w-full py-3 rounded-xl text-base font-black bg-slate-100 text-slate-700 hover:bg-slate-200 transition-all cursor-pointer"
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
              <h2 className="text-lg font-black text-slate-900 tracking-tight">Conversion Result</h2>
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

            <div className="grid grid-cols-1 gap-4">
              <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100">
                <div className="text-sm font-black text-blue-600 uppercase tracking-wider mb-2">
                  Converted Volume ({toDef.symbol})
                </div>
                <div className="text-3xl font-black text-blue-800">
                  <span data-testid="result-volume">{result.valid ? formatNum(result.value) : '—'}</span>
                  <span className="text-lg text-blue-500"> {toDef.symbol}</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-1 text-sm text-slate-600 font-medium">
              <div className="flex items-center gap-2 font-bold text-slate-700">
                <Info className="w-4 h-4 text-slate-500 shrink-0" />
                <span>1 m³ = 1,000 L = 10⁹ mm³ = 35.3147 ft³ = 264.1721 US gal</span>
              </div>
              <p className="text-xs text-slate-500">
                Uses exact international definitions: 1 in = 0.0254 m (exact), 1 US gal = 231 in³ = 0.003785411784 m³ (exact), 1 Imp gal = 0.00454609 m³ (exact).
              </p>
            </div>
          </div>

          <RelatedTools />
        </div>
      </div>
    </div>
  );
}
