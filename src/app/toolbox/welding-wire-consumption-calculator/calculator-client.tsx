'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, AlertTriangle } from 'lucide-react';

export default function WeldingWireConsumptionCalculatorClient() {
  const [inputs, setInputs] = useState(['10', '50', '7.85', '15', '5']);

  const updateInput = (idx: number, val: string) => {
    const next = [...inputs];
    next[idx] = val;
    setInputs(next);
  };

  const result = useMemo(() => {
    const L = Number.parseFloat(inputs[0]);
    const Amm2 = Number.parseFloat(inputs[1]);
    const rhoGcm3 = Number.parseFloat(inputs[2]);
    const wastePct = Number.parseFloat(inputs[3]);
    const costPerKg = Number.parseFloat(inputs[4]);

    if (!Number.isFinite(L) || !Number.isFinite(Amm2) || !Number.isFinite(rhoGcm3) || !Number.isFinite(wastePct) || !Number.isFinite(costPerKg)) {
      return { valid: false as const, error: 'Enter valid numeric values for weld length, area, density, waste, and cost.' };
    }
    if (L <= 0 || Amm2 <= 0 || rhoGcm3 <= 0) {
      return { valid: false as const, error: 'Weld length L, cross-sectional area A, and wire density ρ must be > 0.' };
    }
    if (wastePct < 0 || costPerKg < 0) {
      return { valid: false as const, error: 'Waste factor and unit cost must be >= 0.' };
    }

    const netMetalKg = L * (Amm2 / 1e6) * (rhoGcm3 * 1000);
    const totalWireKg = netMetalKg * (1 + wastePct / 100);
    const totalCost = totalWireKg * costPerKg;

    return { valid: true as const, netMetalKg, totalWireKg, totalCost };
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
            <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600">
              <Settings className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Inputs</h2>
          </div>

          {[
            { label: 'Total Weld Length L (m)', ph: '10' },
            { label: 'Weld Cross-Section Area A (mm²)', ph: '50' },
            { label: 'Filler Metal Density ρ (g/cm³)', ph: '7.85' },
            { label: 'Spatter & Stub Loss Allowance (%)', ph: '15' },
            { label: 'Wire Unit Cost ($/kg)', ph: '5' },
          ].map((f, idx) => (
            <div key={idx}>
              <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1.5">{f.label}</label>
              <input
                type="text"
                inputMode="decimal"
                data-testid={`input-wwc-${idx}`}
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
            onClick={() => setInputs(['10', '50', '7.85', '15', '5'])}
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
              <h2 className="text-lg font-black text-slate-900 tracking-tight">Filler Consumption Results</h2>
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
                <div className="text-xs font-black text-blue-600 uppercase tracking-wider mb-2">Total Wire Required</div>
                <div className="text-3xl font-black text-blue-800">
                  <span data-testid="result-wire-weight">{result.valid ? formatNum(result.totalWireKg, 3) : '—'}</span>
                  <span className="text-base text-blue-500"> kg</span>
                </div>
              </div>

              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
                <div className="text-xs font-black text-slate-600 uppercase tracking-wider mb-2">Net Deposited Metal</div>
                <div className="text-3xl font-black text-slate-800">
                  <span data-testid="result-net-metal">{result.valid ? formatNum(result.netMetalKg, 3) : '—'}</span>
                  <span className="text-base text-slate-500"> kg</span>
                </div>
              </div>

              <div className="bg-green-50 rounded-2xl p-6 border border-green-100">
                <div className="text-xs font-black text-green-600 uppercase tracking-wider mb-2">Estimated Wire Cost</div>
                <div className="text-3xl font-black text-green-800">
                  <span data-testid="result-wire-cost">{result.valid ? formatNum(result.totalCost, 2) : '—'}</span>
                  <span className="text-base text-green-600"> $</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-1 text-sm text-slate-600 font-medium">
              <div className="flex items-center gap-2 font-bold text-slate-700">
                <Info className="w-4 h-4 text-slate-500 shrink-0" />
                <span>W_net = L × (A / 10⁶) × (ρ × 1000) • W_total = W_net × (1 + Waste%)</span>
              </div>
              <p className="text-xs text-slate-500">
                Cross-section area A should include weld reinforcement cap and root gap where applicable.
              </p>
            </div>
          </div>

          <RelatedTools />
        </div>
      </div>
    </div>
  );
}
