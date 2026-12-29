'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, AlertTriangle } from 'lucide-react';

export default function WoodBeamCalculatorClient() {
  const [inputs, setInputs] = useState(['50', '200', '10', '11', '3']);

  const updateInput = (idx: number, val: string) => {
    const next = [...inputs];
    next[idx] = val;
    setInputs(next);
  };

  const result = useMemo(() => {
    const bMm = Number.parseFloat(inputs[0]);
    const dMm = Number.parseFloat(inputs[1]);
    const FbMpa = Number.parseFloat(inputs[2]);
    const EGpa = Number.parseFloat(inputs[3]);
    const wKnM = Number.parseFloat(inputs[4]);

    if (!Number.isFinite(bMm) || !Number.isFinite(dMm) || !Number.isFinite(FbMpa) || !Number.isFinite(EGpa) || !Number.isFinite(wKnM)) {
      return { valid: false as const, error: 'Enter valid numeric beam dimensions, material properties, and uniform load.' };
    }
    if (bMm <= 0 || dMm <= 0 || FbMpa <= 0 || EGpa <= 0 || wKnM <= 0) {
      return { valid: false as const, error: 'Width b, depth d, allowable bending stress Fb, modulus E, and load w must be > 0.' };
    }

    const b = bMm / 1000; // m
    const d = dMm / 1000; // m
    const Fb = FbMpa * 1e6; // Pa
    const E = EGpa * 1e9; // Pa
    const w = wKnM * 1000; // N/m

    const S = (b * d * d) / 6; // m³
    const I = (b * d * d * d) / 12; // m⁴
    const Mallow = Fb * S; // N·m

    // Simply supported beam under uniform load w: M_max = w*L^2/8 -> L_strength = sqrt(8*M/w)
    const Lstrength = Math.sqrt((8 * Mallow) / w); // m
    const deflAtStrengthMm = ((5 * w * Math.pow(Lstrength, 4)) / (384 * E * I)) * 1000; // mm

    // Deflection-controlled span for L/360: 5*w*L^4/(384*E*I) <= L/360 -> L_defl = cbrt(384*E*I / (5*360*w))
    const Ldefl360 = Math.cbrt((384 * E * I) / (5 * 360 * w));
    const governingSpan = Math.min(Lstrength, Ldefl360);

    return {
      valid: true as const,
      Mallow,
      Lstrength,
      Ldefl360,
      governingSpan,
      deflAtStrengthMm,
      deflectionGoverns: Ldefl360 < Lstrength,
    };
  }, [inputs]);

  const formatNum = (n: number, decimals = 3) => {
    if (!Number.isFinite(n)) return '—';
    return n.toFixed(decimals);
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center text-orange-600">
              <Settings className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Inputs</h2>
          </div>

          {[
            { label: 'Actual Beam Width b (mm)', ph: '50' },
            { label: 'Actual Beam Depth d (mm)', ph: '200' },
            { label: 'Allowable Bending Stress Fb (MPa)', ph: '10' },
            { label: 'Modulus of Elasticity E (GPa)', ph: '11' },
            { label: 'Uniform Distributed Load w (kN/m)', ph: '3' },
          ].map((f, idx) => (
            <div key={idx}>
              <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1.5">{f.label}</label>
              <input
                type="text"
                inputMode="decimal"
                data-testid={`input-wb-${idx}`}
                value={inputs[idx]}
                onChange={(e) => updateInput(idx, e.target.value)}
                placeholder={f.ph}
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-base font-bold focus:outline-none focus:ring-4 focus:ring-orange-600/10 focus:bg-white transition-all"
              />
            </div>
          ))}

          <button
            type="button"
            data-testid="btn-reset"
            onClick={() => setInputs(['50', '200', '10', '11', '3'])}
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
              <h2 className="text-lg font-black text-slate-900 tracking-tight">Simply-Supported Rectangular Timber Beam</h2>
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100">
                <div className="text-xs font-black text-blue-600 uppercase tracking-wider mb-2">Bending Moment Capacity (M_allow)</div>
                <div className="text-3xl font-black text-blue-800">
                  <span data-testid="result-moment">{result.valid ? formatNum(result.Mallow, 2) : '—'}</span>
                  <span className="text-base text-blue-500"> N·m</span>
                </div>
              </div>

              <div className="bg-green-50 rounded-2xl p-6 border border-green-100">
                <div className="text-xs font-black text-green-600 uppercase tracking-wider mb-2">Max Bending Span (L_strength)</div>
                <div className="text-3xl font-black text-green-800">
                  <span data-testid="result-max-span">{result.valid ? formatNum(result.Lstrength, 3) : '—'}</span>
                  <span className="text-base text-green-600"> m</span>
                </div>
              </div>

              <div className="bg-orange-50 rounded-2xl p-6 border border-orange-100">
                <div className="text-xs font-black text-orange-600 uppercase tracking-wider mb-2">Deflection at L_strength (δ)</div>
                <div className="text-3xl font-black text-orange-800">
                  <span data-testid="result-deflection">{result.valid ? formatNum(result.deflAtStrengthMm, 2) : '—'}</span>
                  <span className="text-base text-orange-500"> mm</span>
                </div>
              </div>

              <div className="bg-purple-50 rounded-2xl p-6 border border-purple-100">
                <div className="text-xs font-black text-purple-600 uppercase tracking-wider mb-2">L/360 Deflection-Limited Span</div>
                <div className="text-3xl font-black text-purple-800">
                  <span data-testid="result-span-l360">{result.valid ? formatNum(result.Ldefl360, 3) : '—'}</span>
                  <span className="text-base text-purple-500"> m</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-1 text-sm text-slate-600 font-medium">
              <div className="flex items-center gap-2 font-bold text-slate-700">
                <Info className="w-4 h-4 text-slate-500 shrink-0" />
                <span>S = b·d²/6 • I = b·d³/12 • M_allow = Fb·S • L_strength = √(8M/w) • δ = 5wL⁴/(384EI)</span>
              </div>
              <p className="text-xs text-slate-500">
                Pure Euler–Bernoulli elastic bending and mid-span deflection check (excludes horizontal shear, bearing, lateral-torsional buckling, and timber adjustment factors).
              </p>
            </div>
          </div>

          <RelatedTools />
        </div>
      </div>
    </div>
  );
}
