'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, CheckCircle2, AlertTriangle, Download, RotateCcw, ExternalLink } from 'lucide-react';

interface RoughnessResult {
  valid: boolean;
  errorMsg?: string;
  raUm?: number;
  rtUm?: number;
  hExactUm?: number;
  raUin?: number;
}

const DEFAULT_INPUTS = ['0.2', '0.8'];

export default function SurfaceFinishRaCalculatorClient() {
  const [inputs, setInputs] = useState<string[]>(DEFAULT_INPUTS);

  const updateInput = (idx: number, val: string) => {
    const next = [...inputs];
    next[idx] = val;
    setInputs(next);
  };

  const result: RoughnessResult = useMemo(() => {
    if (inputs.some((v) => v.trim() === '')) {
      return { valid: false, errorMsg: 'Enter feed rate and tool nose radius.' };
    }
    const f = Number(inputs[0]);
    const r = Number(inputs[1]);
    if (!Number.isFinite(f) || !Number.isFinite(r) || f <= 0 || r <= 0) {
      return { valid: false, errorMsg: 'Feed rate f and nose radius r must be > 0.' };
    }
    if (f >= 2 * r) {
      return { valid: false, errorMsg: 'Circular arc overlap requires f < 2 * r.' };
    }
    const rtUm = ((f * f) / (8 * r)) * 1000;
    const raUm = rtUm / 4; // Parabolic theoretical arithmetic mean f^2/(32*r)
    const hExactUm = (r - Math.sqrt(r * r - (f / 2) * (f / 2))) * 1000;
    const raUin = raUm / 0.0254;
    return { valid: true, raUm, rtUm, hExactUm, raUin };
  }, [inputs]);

  const handleExportCsv = () => {
    if (!result.valid || result.raUm === undefined) return;
    const rows = [
      ['Parameter', 'Value', 'Unit'],
      ['Feed Rate f', inputs[0], 'mm/rev'],
      ['Tool Nose Radius r', inputs[1], 'mm'],
      ['Theoretical Peak-to-Valley Rt (f^2 / 8r)', result.rtUm!.toFixed(4), 'um'],
      ['Theoretical Arithmetic Mean Ra (f^2 / 32r)', result.raUm.toFixed(4), 'um'],
      ['Theoretical Ra (microinches)', result.raUin!.toFixed(4), 'uin'],
      ['Exact Circular Cusps Height', result.hExactUm!.toFixed(4), 'um'],
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'turning-surface-roughness.csv';
    a.click();
    URL.revokeObjectURL(url);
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

          <div className="space-y-4">
            <div>
              <label htmlFor="sf-feed" className="text-sm font-black text-slate-500 uppercase tracking-wider block mb-2">
                Feed Rate f (mm/rev)
              </label>
              <input
                id="sf-feed"
                data-testid="sf-feed"
                type="text"
                inputMode="decimal"
                value={inputs[0]}
                onChange={(e) => updateInput(0, e.target.value)}
                className="w-full h-12 px-4 rounded-2xl bg-slate-50 border border-slate-100 text-lg font-bold focus:outline-none focus:ring-4 focus:ring-purple-600/5 focus:bg-white transition-all"
              />
            </div>
            <div>
              <label htmlFor="sf-radius" className="text-sm font-black text-slate-500 uppercase tracking-wider block mb-2">
                Tool Nose Radius r (mm)
              </label>
              <input
                id="sf-radius"
                data-testid="sf-radius"
                type="text"
                inputMode="decimal"
                value={inputs[1]}
                onChange={(e) => updateInput(1, e.target.value)}
                className="w-full h-12 px-4 rounded-2xl bg-slate-50 border border-slate-100 text-lg font-bold focus:outline-none focus:ring-4 focus:ring-purple-600/5 focus:bg-white transition-all"
              />
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              data-testid="sf-reset-btn"
              onClick={() => setInputs(DEFAULT_INPUTS)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-3 rounded-xl text-sm font-black bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
            <button
              type="button"
              data-testid="sf-export-csv-btn"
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
                <h2 className="text-lg font-black text-slate-900 tracking-tight">Theoretical Turning Cusp Results</h2>
              </div>
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-black tracking-wide uppercase border ${
                result.valid
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}>
                {result.valid ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />}
                <span>{result.valid ? 'GEOMETRIC PROFILE VALID' : result.errorMsg}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100">
                <div className="text-sm font-black text-blue-500 uppercase tracking-wider mb-2">Theoretical Ra</div>
                <div data-testid="sf-ra" className="text-3xl font-black text-blue-800">
                  {result.valid ? `${result.raUm!.toFixed(4)} μm` : '—'}
                </div>
                <div className="text-xs font-bold text-blue-700 mt-1">
                  {result.valid ? `${result.raUin!.toFixed(2)} μin` : ''}
                </div>
              </div>
              <div className="bg-green-50 rounded-2xl p-6 border border-green-100">
                <div className="text-sm font-black text-green-600 uppercase tracking-wider mb-2">Parabolic Rt (f² / 8r)</div>
                <div data-testid="sf-rt" className="text-3xl font-black text-green-800">
                  {result.valid ? `${result.rtUm!.toFixed(4)} μm` : '—'}
                </div>
              </div>
              <div className="bg-orange-50 rounded-2xl p-6 border border-orange-100 sm:col-span-2">
                <div className="text-sm font-black text-orange-500 uppercase tracking-wider mb-2">Exact Circular Arc Cusp Height h_exact</div>
                <div data-testid="sf-hexact" className="text-3xl font-black text-orange-800">
                  {result.valid ? `${result.hExactUm!.toFixed(4)} μm` : '—'}
                </div>
              </div>
            </div>

            <div className="mt-6 bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2">
              <div className="flex items-center gap-2 text-sm text-slate-600 font-mono">
                <Info className="w-4 h-4 text-slate-400 shrink-0" />
                Rt ≈ (f² / 8r) · 1000 μm • Ra ≈ Rt / 4 = (f² / 32r) · 1000 μm • h_exact = (r - sqrt(r² - (f/2)²)) · 1000 μm
              </div>
              <div className="flex flex-wrap gap-4 text-xs font-bold text-blue-700">
                <a href="https://en.wikipedia.org/wiki/Surface_roughness" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
                  Surface Roughness Definitions <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a href="https://en.wikipedia.org/wiki/Turning" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
                  Turning Geometry Context <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          <RelatedTools />
        </div>
      </div>
    </div>
  );
}
