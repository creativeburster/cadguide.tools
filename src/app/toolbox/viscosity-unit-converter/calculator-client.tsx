'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, ArrowLeftRight, AlertTriangle } from 'lucide-react';

type ViscUnitKey = 'cp' | 'pa.s' | 'poise' | 'lbfts' | 'cst' | 'st' | 'm2s';

interface ViscUnitDef {
  key: ViscUnitKey;
  label: string;
  unitSymbol: string;
  kind: 'dynamic' | 'kinematic';
  // Exact factor to SI base: Pa·s for dynamic, m²/s for kinematic
  toSi: number;
}

const VISCOSITY_UNITS: Record<ViscUnitKey, ViscUnitDef> = {
  cp: { key: 'cp', label: 'Centipoise (cP / mPa·s)', unitSymbol: 'cP', kind: 'dynamic', toSi: 0.001 },
  'pa.s': { key: 'pa.s', label: 'Pascal-second (Pa·s)', unitSymbol: 'Pa·s', kind: 'dynamic', toSi: 1 },
  poise: { key: 'poise', label: 'Poise (P)', unitSymbol: 'P', kind: 'dynamic', toSi: 0.1 },
  lbfts: {
    key: 'lbfts',
    label: 'lb/(ft·s)',
    unitSymbol: 'lb/(ft·s)',
    kind: 'dynamic',
    toSi: 0.45359237 / 0.3048,
  },
  cst: { key: 'cst', label: 'Centistokes (cSt / mm²/s)', unitSymbol: 'cSt', kind: 'kinematic', toSi: 1e-6 },
  st: { key: 'st', label: 'Stokes (St)', unitSymbol: 'St', kind: 'kinematic', toSi: 1e-4 },
  m2s: { key: 'm2s', label: 'Square meter/second (m²/s)', unitSymbol: 'm²/s', kind: 'kinematic', toSi: 1 },
};

const UNIT_KEYS: ViscUnitKey[] = ['cp', 'pa.s', 'poise', 'lbfts', 'cst', 'st', 'm2s'];

export default function ViscosityUnitConverterClient() {
  const [valInput, setValInput] = useState('1');
  const [densityInput, setDensityInput] = useState('1000');
  const [fromUnit, setFromUnit] = useState<ViscUnitKey>('cp');
  const [toUnit, setToUnit] = useState<ViscUnitKey>('pa.s');

  const fromDef = VISCOSITY_UNITS[fromUnit];
  const toDef = VISCOSITY_UNITS[toUnit];
  const needsDensity = fromDef.kind !== toDef.kind;

  const result = useMemo(() => {
    const val = Number.parseFloat(valInput);
    const rho = Number.parseFloat(densityInput);

    if (!Number.isFinite(val)) {
      return { valid: false as const, error: 'Enter a valid numeric viscosity value.' };
    }
    if (needsDensity && (!Number.isFinite(rho) || rho <= 0)) {
      return { valid: false as const, error: 'Density ρ must be > 0 when converting between dynamic and kinematic viscosity.' };
    }

    let converted: number;
    if (fromDef.kind === toDef.kind) {
      converted = (val * fromDef.toSi) / toDef.toSi;
    } else if (fromDef.kind === 'dynamic' && toDef.kind === 'kinematic') {
      // nu [m²/s] = mu [Pa·s] / rho [kg/m³]
      const muPaS = val * fromDef.toSi;
      const nuM2S = muPaS / rho;
      converted = nuM2S / toDef.toSi;
    } else {
      // mu [Pa·s] = nu [m²/s] * rho [kg/m³]
      const nuM2S = val * fromDef.toSi;
      const muPaS = nuM2S * rho;
      converted = muPaS / toDef.toSi;
    }

    if (!Number.isFinite(converted)) {
      return { valid: false as const, error: 'Result is out of numeric range.' };
    }
    return { valid: true as const, value: converted };
  }, [valInput, densityInput, fromDef, toDef, needsDensity]);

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
            <label htmlFor="visc-val" className="text-base font-black text-slate-500 uppercase tracking-wider block mb-2">
              Viscosity Value
            </label>
            <input
              id="visc-val"
              data-testid="input-viscosity"
              type="text"
              inputMode="decimal"
              value={valInput}
              onChange={(e) => setValInput(e.target.value)}
              placeholder="1"
              className="w-full h-12 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-lg font-bold focus:outline-none focus:ring-4 focus:ring-purple-600/10 focus:bg-white transition-all"
            />
          </div>

          <div>
            <label htmlFor="visc-rho" className="text-base font-black text-slate-500 uppercase tracking-wider block mb-2">
              Fluid Density ρ (kg/m³)
            </label>
            <input
              id="visc-rho"
              data-testid="input-density"
              type="text"
              inputMode="decimal"
              value={densityInput}
              onChange={(e) => setDensityInput(e.target.value)}
              placeholder="1000"
              className="w-full h-12 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-lg font-bold focus:outline-none focus:ring-4 focus:ring-purple-600/10 focus:bg-white transition-all"
            />
            <p className="text-xs text-slate-400 font-medium mt-1">
              Used when converting between dynamic (μ) and kinematic (ν = μ / ρ) viscosity. Water ≈ 1000 kg/m³.
            </p>
          </div>

          <div>
            <label htmlFor="visc-from" className="text-base font-black text-slate-500 uppercase tracking-wider block mb-2">
              From Unit
            </label>
            <select
              id="visc-from"
              aria-label="From viscosity unit"
              data-testid="select-from-unit"
              value={fromUnit}
              onChange={(e) => setFromUnit(e.target.value as ViscUnitKey)}
              className="w-full h-12 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-base font-bold focus:outline-none focus:ring-4 focus:ring-purple-600/10 focus:bg-white transition-all"
            >
              {UNIT_KEYS.map((k) => (
                <option key={k} value={k}>
                  {VISCOSITY_UNITS[k].label}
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
            <label htmlFor="visc-to" className="text-base font-black text-slate-500 uppercase tracking-wider block mb-2">
              To Unit
            </label>
            <select
              id="visc-to"
              aria-label="To viscosity unit"
              data-testid="select-to-unit"
              value={toUnit}
              onChange={(e) => setToUnit(e.target.value as ViscUnitKey)}
              className="w-full h-12 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-base font-bold focus:outline-none focus:ring-4 focus:ring-purple-600/10 focus:bg-white transition-all"
            >
              {UNIT_KEYS.map((k) => (
                <option key={k} value={k}>
                  {VISCOSITY_UNITS[k].label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            data-testid="btn-reset"
            onClick={() => {
              setValInput('1');
              setDensityInput('1000');
              setFromUnit('cp');
              setToUnit('pa.s');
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
                  Converted Viscosity ({toDef.unitSymbol})
                </div>
                <div className="text-3xl font-black text-blue-800">
                  <span data-testid="result-viscosity">{result.valid ? formatNum(result.value) : '—'}</span>
                  <span className="text-lg text-blue-500"> {toDef.unitSymbol}</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-1 text-sm text-slate-600 font-medium">
              <div className="flex items-center gap-2 font-bold text-slate-700">
                <Info className="w-4 h-4 text-slate-500 shrink-0" />
                <span>1 Pa·s = 1000 cP = 10 P | 1 m²/s = 10⁶ cSt | ν = μ / ρ</span>
              </div>
              <p className="text-xs text-slate-500">
                Dynamic (absolute) viscosity μ and kinematic viscosity ν have different physical dimensions and require fluid density ρ (kg/m³) for exact cross-conversion.
              </p>
            </div>
          </div>

          <RelatedTools />
        </div>
      </div>
    </div>
  );
}
