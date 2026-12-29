'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Info, Zap } from 'lucide-react';

interface AwgEntry {
  awg: string;
  n: number; // Gauge exponent index: 4/0 = -3, 3/0 = -2, 2/0 = -1, 1/0 = 0, 1 = 1 ... 24 = 24
}

const AWG_SIZES: AwgEntry[] = [
  { awg: '4/0', n: -3 },
  { awg: '3/0', n: -2 },
  { awg: '2/0', n: -1 },
  { awg: '1/0', n: 0 },
  { awg: '1', n: 1 },
  { awg: '2', n: 2 },
  { awg: '4', n: 4 },
  { awg: '6', n: 6 },
  { awg: '8', n: 8 },
  { awg: '10', n: 10 },
  { awg: '12', n: 12 },
  { awg: '14', n: 14 },
  { awg: '16', n: 16 },
  { awg: '18', n: 18 },
  { awg: '20', n: 20 },
  { awg: '22', n: 22 },
  { awg: '24', n: 24 },
];

// Nominal 20 °C DC resistivity (Ω·mm²/m)
const RHO_CU_20C = 0.017241;
const RHO_AL_20C = 0.028264;
// Exact conversion: 1 cmil = (pi/4) * (0.0254 mm)^2 -> 1 mm² = 1973.525241... cmil
const MM2_TO_CMIL = 4 / (Math.PI * 0.0254 * 0.0254);

export default function WireGaugeClient() {
  const [awgIdx, setAwgIdx] = useState(10); // Default AWG 12
  const [material, setMaterial] = useState<'copper' | 'aluminum'>('copper');

  const result = useMemo(() => {
    const entry = AWG_SIZES[awgIdx] ?? AWG_SIZES[10];
    // Exact geometric AWG solid conductor diameter: D = 0.127 * 92^((36 - n)/39) mm
    const Dmm = 0.127 * Math.pow(92, (36 - entry.n) / 39);
    const Din = Dmm / 25.4;
    const areaMm2 = (Math.PI * Dmm * Dmm) / 4;
    const areaCmil = areaMm2 * MM2_TO_CMIL;

    const rho = material === 'copper' ? RHO_CU_20C : RHO_AL_20C;
    const ohmPerKm = (rho / areaMm2) * 1000;
    // Exact 1000 ft = 304.8 m = 0.3048 km
    const ohmPer1000Ft = ohmPerKm * 0.3048;

    return {
      label: `AWG ${entry.awg}`,
      Dmm,
      Din,
      areaMm2,
      areaCmil,
      ohmPerKm,
      ohmPer1000Ft,
      rho,
    };
  }, [awgIdx, material]);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center text-orange-600">
              <Settings className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Parameters</h2>
          </div>

          <div>
            <label htmlFor="awg-select" className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-2">
              AWG Solid Conductor Size
            </label>
            <select
              id="awg-select"
              data-testid="select-awg"
              value={awgIdx}
              onChange={(e) => setAwgIdx(Number.parseInt(e.target.value, 10))}
              className="w-full h-12 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-lg font-bold"
            >
              {AWG_SIZES.map((r, i) => (
                <option key={r.awg} value={i}>
                  AWG {r.awg}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-2">Conductor Material</span>
            <div className="grid grid-cols-2 gap-2">
              {(['copper', 'aluminum'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  data-testid={`btn-mat-${m}`}
                  onClick={() => setMaterial(m)}
                  className={`px-3 py-2.5 rounded-xl text-sm font-black border transition-all cursor-pointer ${
                    material === m
                      ? 'bg-orange-600 border-orange-600 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {m === 'copper' ? 'Annealed Copper' : 'Aluminum'}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            data-testid="btn-reset"
            onClick={() => {
              setAwgIdx(10);
              setMaterial('copper');
            }}
            className="w-full py-3 rounded-xl text-sm font-black bg-slate-100 text-slate-700 hover:bg-slate-200 transition-all cursor-pointer"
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
              <h2 className="text-lg font-black text-slate-900 tracking-tight">Solid Conductor Properties — {result.label}</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-orange-50 rounded-2xl p-6 border border-orange-100">
                <div className="text-xs font-black text-orange-600 uppercase tracking-wider mb-2">Conductor Diameter</div>
                <div className="text-3xl font-black text-orange-800">
                  <span data-testid="result-diameter-mm">{result.Dmm.toFixed(3)}</span>
                  <span className="text-lg text-orange-500"> mm</span>
                </div>
                <div className="text-sm text-orange-700 font-semibold mt-1">
                  <span data-testid="result-diameter-in">{result.Din.toFixed(4)}</span> in
                </div>
              </div>

              <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100">
                <div className="text-xs font-black text-blue-600 uppercase tracking-wider mb-2">Cross-Sectional Area</div>
                <div className="text-3xl font-black text-blue-800">
                  <span data-testid="result-area-mm2">{result.areaMm2.toFixed(3)}</span>
                  <span className="text-lg text-blue-500"> mm²</span>
                </div>
                <div className="text-sm text-blue-700 font-semibold mt-1">
                  <span data-testid="result-area-cmil">{Math.round(result.areaCmil)}</span> cmil
                </div>
              </div>

              <div className="bg-purple-50 rounded-2xl p-6 border border-purple-100">
                <div className="text-xs font-black text-purple-600 uppercase tracking-wider mb-2">DC Resistance (20 °C, Ω/km)</div>
                <div className="text-3xl font-black text-purple-800">
                  <span data-testid="result-ohm-km">{result.ohmPerKm.toFixed(4)}</span>
                  <span className="text-lg text-purple-500"> Ω/km</span>
                </div>
              </div>

              <div className="bg-emerald-50 rounded-2xl p-6 border border-emerald-100">
                <div className="text-xs font-black text-emerald-600 uppercase tracking-wider mb-2">DC Resistance (20 °C, Ω/1000 ft)</div>
                <div className="text-3xl font-black text-emerald-800">
                  <span data-testid="result-ohm-1000ft">{result.ohmPer1000Ft.toFixed(4)}</span>
                  <span className="text-lg text-emerald-600"> Ω/1000 ft</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-1 text-sm text-slate-600 font-medium">
              <div className="flex items-center gap-2 font-bold text-slate-700">
                <Info className="w-4 h-4 text-slate-500 shrink-0" />
                <span>D = 0.127 × 92^((36 − n)/39) mm • R = (ρ / A) × 1000 Ω/km • Ω/1000 ft = Ω/km × 0.3048</span>
              </div>
              <p className="text-xs text-slate-500">
                Computed for solid round conductors at 20 °C (ρ = {result.rho} Ω·mm²/m). Allowable ampacity depends on insulation rating, conduit fill, and ambient temperature—always verify ampacity in your governing local electrical code.
              </p>
            </div>
          </div>

          <RelatedTools />
        </div>
      </div>
    </div>
  );
}
