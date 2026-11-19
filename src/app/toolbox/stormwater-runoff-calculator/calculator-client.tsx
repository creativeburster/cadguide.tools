'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, CheckCircle2, AlertTriangle, Download, RotateCcw } from 'lucide-react';

interface RunoffResult {
  valid: boolean;
  errorMsg?: string;
  Q?: number;
  qLps?: number;
  V?: number;
}

const DEFAULT_INPUTS = ['0.65', '50', '2', '60'];

export default function StormwaterRunoffCalculatorClient() {
  const [inputs, setInputs] = useState<string[]>(DEFAULT_INPUTS);

  const updateInput = (idx: number, val: string) => {
    const next = [...inputs];
    next[idx] = val;
    setInputs(next);
  };

  const result: RunoffResult = useMemo(() => {
    if (inputs.some((v) => v.trim() === '')) {
      return { valid: false, errorMsg: 'Enter all required inputs.' };
    }
    const nums = inputs.map(Number);
    if (nums.some((n) => !Number.isFinite(n))) {
      return { valid: false, errorMsg: 'All inputs must be valid numbers.' };
    }
    const [C, i, A, durMin] = nums;
    if (C <= 0 || C > 1 || i <= 0 || A <= 0 || durMin <= 0) {
      return { valid: false, errorMsg: '0 < C <= 1 and i, A, duration must be > 0.' };
    }
    const Q = (C * i * A) / 360;
    const qLps = Q * 1000;
    const V = Q * durMin * 60;
    return { valid: true, Q, qLps, V };
  }, [inputs]);

  const handleExportCsv = () => {
    if (!result.valid || result.Q === undefined) return;
    const rows = [
      ['Parameter', 'Value', 'Unit'],
      ['Runoff Coeff C', inputs[0], '-'],
      ['Rainfall Intensity i', inputs[1], 'mm/h'],
      ['Catchment Area A', inputs[2], 'ha'],
      ['Storm Duration', inputs[3], 'min'],
      ['Peak Runoff Q', result.Q.toFixed(6), 'm3/s'],
      ['Peak Runoff (L/s)', result.qLps!.toFixed(3), 'L/s'],
      ['Total Runoff Volume', result.V!.toFixed(3), 'm3'],
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'stormwater-runoff.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const fields = [
    { idx: 0, id: 'runoff-c', label: 'Runoff Coefficient C (0 to 1)' },
    { idx: 1, id: 'runoff-i', label: 'Rainfall Intensity i (mm/h)' },
    { idx: 2, id: 'runoff-a', label: 'Catchment Area A (hectares)' },
    { idx: 3, id: 'runoff-dur', label: 'Storm Duration t (minutes)' },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-teal-50 rounded-xl flex items-center justify-center text-teal-600">
              <Settings className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Inputs</h2>
          </div>

          <div className="space-y-4">
            {fields.map((f) => (
              <div key={f.idx}>
                <label htmlFor={f.id} className="text-sm font-black text-slate-500 uppercase tracking-wider block mb-2">
                  {f.label}
                </label>
                <input
                  id={f.id}
                  data-testid={f.id}
                  type="text"
                  inputMode="decimal"
                  value={inputs[f.idx]}
                  onChange={(e) => updateInput(f.idx, e.target.value)}
                  className="w-full h-12 px-4 rounded-2xl bg-slate-50 border border-slate-100 text-lg font-bold focus:outline-none focus:ring-4 focus:ring-teal-600/5 focus:bg-white transition-all"
                />
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              data-testid="runoff-reset-btn"
              onClick={() => setInputs(DEFAULT_INPUTS)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-3 rounded-xl text-sm font-black bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
            <button
              type="button"
              data-testid="runoff-export-csv-btn"
              onClick={handleExportCsv}
              disabled={!result.valid}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-3 rounded-xl text-sm font-black bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-40 transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              CSV
            </button>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm">
            <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center text-green-600">
                  <Zap className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-black text-slate-900 tracking-tight">Results</h2>
              </div>
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-black tracking-wide uppercase border ${
                result.valid
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}>
                {result.valid ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />}
                <span>{result.valid ? 'VALID RATIONAL RUNOFF' : result.errorMsg}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100">
                <div className="text-sm font-black text-blue-500 uppercase tracking-wider mb-2">Peak Runoff (m³/s)</div>
                <div data-testid="runoff-q" className="text-3xl font-black text-blue-700">
                  {result.valid ? result.Q!.toFixed(4) : '—'}
                </div>
              </div>
              <div className="bg-teal-50 rounded-2xl p-6 border border-teal-100">
                <div className="text-sm font-black text-teal-600 uppercase tracking-wider mb-2">Peak Runoff (L/s)</div>
                <div data-testid="runoff-qlps" className="text-3xl font-black text-teal-800">
                  {result.valid ? result.qLps!.toFixed(2) : '—'}
                </div>
              </div>
              <div className="bg-green-50 rounded-2xl p-6 border border-green-100">
                <div className="text-sm font-black text-green-600 uppercase tracking-wider mb-2">Total Volume (m³)</div>
                <div data-testid="runoff-vol" className="text-3xl font-black text-green-700">
                  {result.valid ? result.V!.toFixed(2) : '—'}
                </div>
              </div>
            </div>

            <div className="mt-6 bg-slate-50 rounded-2xl p-4 border border-slate-100">
              <div className="flex items-center gap-2 text-base text-slate-500 font-mono">
                <Info className="w-4 h-4 text-slate-400" />
                Q = C · i · A / 360 (m³/s) • V = Q · t · 60 (m³)
              </div>
            </div>
          </div>

          <RelatedTools />
        </div>
      </div>
    </div>
  );
}
