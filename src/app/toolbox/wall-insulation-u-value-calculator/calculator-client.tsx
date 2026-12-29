'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, AlertTriangle } from 'lucide-react';

const DEFAULT_INPUTS = ['0.13', '0.08', '3.3', '1.1', '15', '1.8', '0.04'];

export default function WallInsulationUValueCalculatorClient() {
  const [inputs, setInputs] = useState<string[]>(DEFAULT_INPUTS);

  const updateInput = (idx: number, val: string) => {
    const next = [...inputs];
    next[idx] = val;
    setInputs(next);
  };

  const result = useMemo(() => {
    const rSi = Number.parseFloat(inputs[0]);
    const rInt = Number.parseFloat(inputs[1]);
    const rIns = Number.parseFloat(inputs[2]);
    const rStud = Number.parseFloat(inputs[3]);
    const fStudPct = Number.parseFloat(inputs[4]);
    const rExt = Number.parseFloat(inputs[5]);
    const rSe = Number.parseFloat(inputs[6]);

    if (
      !Number.isFinite(rSi) ||
      !Number.isFinite(rInt) ||
      !Number.isFinite(rIns) ||
      !Number.isFinite(rStud) ||
      !Number.isFinite(fStudPct) ||
      !Number.isFinite(rExt) ||
      !Number.isFinite(rSe)
    ) {
      return { valid: false as const, error: 'Enter valid numeric thermal resistance and framing values.' };
    }
    if (rSi < 0 || rInt < 0 || rExt < 0 || rSe < 0) {
      return { valid: false as const, error: 'Surface and continuous layer resistances must be >= 0.' };
    }
    if (rIns <= 0 || rStud <= 0) {
      return { valid: false as const, error: 'Cavity insulation resistance (R_ins) and stud resistance (R_stud) must be > 0.' };
    }
    if (fStudPct < 0 || fStudPct > 100) {
      return { valid: false as const, error: 'Framing fraction must be between 0% and 100%.' };
    }

    const fStud = fStudPct / 100;
    const fCav = 1 - fStud;
    const rCavityEff = 1 / (fStud / rStud + fCav / rIns);
    const rTotal = rSi + rInt + rCavityEff + rExt + rSe;
    if (rTotal <= 0) {
      return { valid: false as const, error: 'Total thermal resistance must be > 0.' };
    }
    const uValue = 1 / rTotal;

    return { valid: true as const, rCavityEff, rTotal, uValue };
  }, [inputs]);

  const formatNum = (n: number, decimals = 4) => {
    if (!Number.isFinite(n)) return '—';
    return n.toFixed(decimals);
  };

  const fields = [
    { label: 'Interior Surface Film R_si (m²·K/W)', ph: '0.13' },
    { label: 'Interior Lining / Drywall R_int (m²·K/W)', ph: '0.08' },
    { label: 'Cavity Insulation R_ins (m²·K/W)', ph: '3.3' },
    { label: 'Framing Stud Layer R_stud (m²·K/W)', ph: '1.1' },
    { label: 'Framing Area Fraction (%)', ph: '15' },
    { label: 'Continuous Exterior Insulation R_ext (m²·K/W)', ph: '1.8' },
    { label: 'Exterior Surface Film R_se (m²·K/W)', ph: '0.04' },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600">
              <Settings className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Layer R-Values (SI)</h2>
          </div>

          {fields.map((f, idx) => (
            <div key={idx}>
              <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1.5">
                {f.label}
              </label>
              <input
                type="text"
                inputMode="decimal"
                data-testid={`input-wall-r-${idx}`}
                value={inputs[idx]}
                onChange={(e) => updateInput(idx, e.target.value)}
                placeholder={f.ph}
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-base font-bold focus:outline-none focus:ring-4 focus:ring-purple-600/10 focus:bg-white transition-all"
              />
            </div>
          ))}

          <button
            type="button"
            data-testid="btn-reset"
            onClick={() => setInputs(DEFAULT_INPUTS)}
            className="w-full py-3 rounded-xl text-sm font-black bg-slate-100 text-slate-700 hover:bg-slate-200 transition-all cursor-pointer"
          >
            Reset Defaults
          </button>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                <Zap className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-black text-slate-900 tracking-tight">Parallel-Path Thermal Outputs</h2>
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

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100">
                <div className="text-xs font-black text-blue-600 uppercase tracking-wider mb-2">
                  Overall Thermal Transmittance (U-Value)
                </div>
                <div className="text-3xl font-black text-blue-900">
                  <span data-testid="result-u-value">{result.valid ? formatNum(result.uValue, 4) : '—'}</span>
                  <span className="text-base text-blue-600"> W/m²·K</span>
                </div>
              </div>

              <div className="bg-green-50 rounded-2xl p-6 border border-green-100">
                <div className="text-xs font-black text-green-600 uppercase tracking-wider mb-2">
                  Total Thermal Resistance (R_total)
                </div>
                <div className="text-3xl font-black text-green-800">
                  <span data-testid="result-r-total">{result.valid ? formatNum(result.rTotal, 3) : '—'}</span>
                  <span className="text-base text-green-600"> m²·K/W</span>
                </div>
              </div>

              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
                <div className="text-xs font-black text-slate-600 uppercase tracking-wider mb-2">
                  Effective Cavity Layer (R_cav)
                </div>
                <div className="text-3xl font-black text-slate-800">
                  <span data-testid="result-r-cav">{result.valid ? formatNum(result.rCavityEff, 3) : '—'}</span>
                  <span className="text-base text-slate-500"> m²·K/W</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-1 text-sm text-slate-600 font-medium">
              <div className="flex items-center gap-2 font-bold text-slate-700">
                <Info className="w-4 h-4 text-slate-500 shrink-0" />
                <span>R_cav = 1 / (f_stud / R_stud + (1 − f_stud) / R_ins) • R_total = R_si + R_int + R_cav + R_ext + R_se • U = 1 / R_total</span>
              </div>
              <p className="text-xs text-slate-500">
                1D steady-state series-parallel thermal resistance model. Does not account for 2D/3D point thermal bridges, fasteners, or air infiltration; verify envelope code compliance locally.
              </p>
            </div>
          </div>

          <RelatedTools />
        </div>
      </div>
    </div>
  );
}
