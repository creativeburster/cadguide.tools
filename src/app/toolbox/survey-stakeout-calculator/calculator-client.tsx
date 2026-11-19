'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, CheckCircle2, AlertTriangle, Download, RotateCcw } from 'lucide-react';

interface StakeoutResult {
  valid: boolean;
  errorMsg?: string;
  hd?: number;
  dE?: number;
  dN?: number;
  dZ?: number;
  E?: number;
  N?: number;
  Z?: number;
}

const DEFAULT_INPUTS = ['500', '1000', '100', '45', '100', '0'];

export default function SurveyStakeoutCalculatorClient() {
  const [inputs, setInputs] = useState<string[]>(DEFAULT_INPUTS);

  const updateInput = (idx: number, val: string) => {
    const next = [...inputs];
    next[idx] = val;
    setInputs(next);
  };

  const result: StakeoutResult = useMemo(() => {
    if (inputs.some((v) => v.trim() === '')) {
      return { valid: false, errorMsg: 'Enter all station and polar stakeout parameters.' };
    }
    const nums = inputs.map(Number);
    if (nums.some((n) => !Number.isFinite(n))) {
      return { valid: false, errorMsg: 'All inputs must be finite numbers.' };
    }
    const [e0, n0, z0, azDeg, slopeDist, vaDeg] = nums;
    if (slopeDist < 0) {
      return { valid: false, errorMsg: 'Slope distance S must be >= 0.' };
    }
    if (vaDeg < -90 || vaDeg > 90) {
      return { valid: false, errorMsg: 'Vertical inclination angle VA must be in [-90, 90] deg.' };
    }
    const azRad = (azDeg * Math.PI) / 180;
    const vaRad = (vaDeg * Math.PI) / 180;
    const hd = slopeDist * Math.cos(vaRad);
    const dZ = slopeDist * Math.sin(vaRad);
    const dE = hd * Math.sin(azRad);
    const dN = hd * Math.cos(azRad);
    return {
      valid: true,
      hd,
      dE,
      dN,
      dZ,
      E: e0 + dE,
      N: n0 + dN,
      Z: z0 + dZ,
    };
  }, [inputs]);

  const handleExportCsv = () => {
    if (!result.valid || result.E === undefined) return;
    const rows = [
      ['Parameter', 'Value', 'Unit'],
      ['Station Easting E0', inputs[0], 'm'],
      ['Station Northing N0', inputs[1], 'm'],
      ['Station Elevation Z0', inputs[2], 'm'],
      ['Azimuth (clockwise from North)', inputs[3], 'deg'],
      ['Slope Distance S', inputs[4], 'm'],
      ['Vertical Angle VA (+up / -down)', inputs[5], 'deg'],
      ['Horizontal Distance HD', result.hd!.toFixed(4), 'm'],
      ['Target Easting E', result.E.toFixed(4), 'm'],
      ['Target Northing N', result.N!.toFixed(4), 'm'],
      ['Target Elevation Z', result.Z!.toFixed(4), 'm'],
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'survey-stakeout-coordinates.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const fields = [
    { idx: 0, id: 'sv-e0', label: 'Station Easting E0 (m)' },
    { idx: 1, id: 'sv-n0', label: 'Station Northing N0 (m)' },
    { idx: 2, id: 'sv-z0', label: 'Benchmark Elevation Z0 (m)' },
    { idx: 3, id: 'sv-az', label: 'Azimuth Clockwise from North (deg)' },
    { idx: 4, id: 'sv-s', label: 'Slope Distance S (m)' },
    { idx: 5, id: 'sv-va', label: 'Vertical Angle VA (deg, 0 = level)' },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-teal-50 rounded-xl flex items-center justify-center text-teal-600">
              <Settings className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Inputs</h2>
          </div>

          <div className="space-y-4">
            {fields.map((f) => (
              <div key={f.idx}>
                <label htmlFor={f.id} className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1.5">
                  {f.label}
                </label>
                <input
                  id={f.id}
                  data-testid={f.id}
                  type="text"
                  inputMode="decimal"
                  value={inputs[f.idx]}
                  onChange={(e) => updateInput(f.idx, e.target.value)}
                  className="w-full h-11 px-4 rounded-xl bg-slate-50 border border-slate-100 text-base font-bold focus:outline-none focus:ring-4 focus:ring-teal-600/5 focus:bg-white transition-all"
                />
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              data-testid="sv-reset-btn"
              onClick={() => setInputs(DEFAULT_INPUTS)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-3 rounded-xl text-sm font-black bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
            <button
              type="button"
              data-testid="sv-export-csv-btn"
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
                <h2 className="text-lg font-black text-slate-900 tracking-tight">Target Stakeout Coordinates</h2>
              </div>
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-black tracking-wide uppercase border ${
                result.valid
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}>
                {result.valid ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />}
                <span>{result.valid ? 'COORDINATES RESOLVED' : result.errorMsg}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100">
                <div className="text-xs font-black text-blue-500 uppercase tracking-wider mb-1">Target Easting (E)</div>
                <div data-testid="sv-e" className="text-3xl font-black text-blue-800">
                  {result.valid ? `${result.E!.toFixed(4)} m` : '—'}
                </div>
              </div>
              <div className="bg-green-50 rounded-2xl p-6 border border-green-100">
                <div className="text-xs font-black text-green-600 uppercase tracking-wider mb-1">Target Northing (N)</div>
                <div data-testid="sv-n" className="text-3xl font-black text-green-800">
                  {result.valid ? `${result.N!.toFixed(4)} m` : '—'}
                </div>
              </div>
              <div className="bg-orange-50 rounded-2xl p-6 border border-orange-100">
                <div className="text-xs font-black text-orange-500 uppercase tracking-wider mb-1">Target Elevation (Z)</div>
                <div data-testid="sv-z" className="text-3xl font-black text-orange-800">
                  {result.valid ? `${result.Z!.toFixed(4)} m` : '—'}
                </div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
                <div className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">Horizontal Distance (HD)</div>
                <div data-testid="sv-hd" className="text-3xl font-black text-slate-900">
                  {result.valid ? `${result.hd!.toFixed(4)} m` : '—'}
                </div>
              </div>
            </div>

            <div className="mt-6 bg-slate-50 rounded-2xl p-4 border border-slate-100">
              <div className="flex items-center gap-2 text-sm text-slate-600 font-mono">
                <Info className="w-4 h-4 text-slate-400 shrink-0" />
                HD = S·cos(VA) • E = E0 + HD·sin(Az) • N = N0 + HD·cos(Az) • Z = Z0 + S·sin(VA)
              </div>
            </div>
          </div>

          <RelatedTools />
        </div>
      </div>
    </div>
  );
}
