'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, AlertTriangle } from 'lucide-react';

export default function WallFinishQuantityCalculatorClient() {
  const [inputs, setInputs] = useState(['10', '3', '2', '3', '10']);

  const updateInput = (idx: number, val: string) => {
    const next = [...inputs];
    next[idx] = val;
    setInputs(next);
  };

  const result = useMemo(() => {
    const L = Number.parseFloat(inputs[0]);
    const H = Number.parseFloat(inputs[1]);
    const door = Number.parseFloat(inputs[2]);
    const win = Number.parseFloat(inputs[3]);
    const wastePct = Number.parseFloat(inputs[4]);

    if (!Number.isFinite(L) || !Number.isFinite(H) || !Number.isFinite(door) || !Number.isFinite(win) || !Number.isFinite(wastePct)) {
      return { valid: false as const, error: 'Enter valid numeric dimensions and waste factor.' };
    }
    if (L <= 0 || H <= 0) {
      return { valid: false as const, error: 'Wall length and height must be > 0.' };
    }
    if (door < 0 || win < 0 || wastePct < 0) {
      return { valid: false as const, error: 'Opening areas and waste factor must be >= 0.' };
    }

    const gross = L * H;
    const openings = door + win;
    if (openings > gross) {
      return {
        valid: false as const,
        error: `Door + window openings (${openings.toFixed(2)} m²) exceed gross wall area (${gross.toFixed(2)} m²).`,
      };
    }

    const netArea = gross - openings;
    const qtyArea = netArea * (1 + wastePct / 100);
    // Standard 2 coats at 10 m²/L per coat
    const paint2Coats = (qtyArea * 2) / 10;

    return { valid: true as const, gross, netArea, qtyArea, paint2Coats };
  }, [inputs]);

  const formatNum = (n: number, decimals = 2) => {
    if (!Number.isFinite(n)) return '—';
    return n.toFixed(decimals);
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center text-red-600">
              <Settings className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Inputs</h2>
          </div>

          {[
            { label: 'Wall Length (m)', ph: '10', id: 'wf-len' },
            { label: 'Wall Height (m)', ph: '3', id: 'wf-height' },
            { label: 'Door Openings Area (m²)', ph: '2', id: 'wf-door' },
            { label: 'Window Openings Area (m²)', ph: '3', id: 'wf-win' },
            { label: 'Waste Factor (%)', ph: '10', id: 'wf-waste' },
          ].map((f, idx) => (
            <div key={f.id}>
              <label htmlFor={f.id} className="text-sm font-black text-slate-500 uppercase tracking-wider block mb-2">
                {f.label}
              </label>
              <input
                id={f.id}
                data-testid={`input-${f.id}`}
                type="text"
                inputMode="decimal"
                value={inputs[idx]}
                onChange={(e) => updateInput(idx, e.target.value)}
                placeholder={f.ph}
                className="w-full h-12 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-lg font-bold focus:outline-none focus:ring-4 focus:ring-red-600/10 focus:bg-white transition-all"
              />
            </div>
          ))}

          <button
            type="button"
            data-testid="btn-reset"
            onClick={() => setInputs(['10', '3', '2', '3', '10'])}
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
              <h2 className="text-lg font-black text-slate-900 tracking-tight">Takeoff Quantities</h2>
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
                <div className="text-xs font-black text-blue-600 uppercase tracking-wider mb-2">Net Wall Area</div>
                <div className="text-3xl font-black text-blue-800">
                  <span data-testid="result-net-area">{result.valid ? formatNum(result.netArea, 2) : '—'}</span>
                  <span className="text-lg text-blue-500"> m²</span>
                </div>
              </div>

              <div className="bg-green-50 rounded-2xl p-6 border border-green-100">
                <div className="text-xs font-black text-green-600 uppercase tracking-wider mb-2">
                  Material Area (incl. Waste)
                </div>
                <div className="text-3xl font-black text-green-800">
                  <span data-testid="result-qty-area">{result.valid ? formatNum(result.qtyArea, 2) : '—'}</span>
                  <span className="text-lg text-green-600"> m²</span>
                </div>
              </div>

              <div className="bg-orange-50 rounded-2xl p-6 border border-orange-100">
                <div className="text-xs font-black text-orange-600 uppercase tracking-wider mb-2">
                  Paint Required (2 coats)
                </div>
                <div className="text-3xl font-black text-orange-800">
                  <span data-testid="result-paint-liters">{result.valid ? formatNum(result.paint2Coats, 2) : '—'}</span>
                  <span className="text-lg text-orange-500"> L</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-1 text-sm text-slate-600 font-medium">
              <div className="flex items-center gap-2 font-bold text-slate-700">
                <Info className="w-4 h-4 text-slate-500 shrink-0" />
                <span>A_net = L × H − A_door − A_window • A_qty = A_net × (1 + Waste%) • Paint (2 coats) = 2 × A_qty / 10 m²/L</span>
              </div>
              <p className="text-xs text-slate-500">
                Paint estimate assumes nominal 10 m²/L per coat for two finish coats; check manufacturer Technical Data Sheet (TDS) for porous substrates.
              </p>
            </div>
          </div>

          <RelatedTools />
        </div>
      </div>
    </div>
  );
}
