'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, CheckCircle2, AlertTriangle, Download, RotateCcw, ExternalLink } from 'lucide-react';

interface ThreadLeadResult {
  valid: boolean;
  errorMsg?: string;
  leadMm?: number;
  pitchDiaMm?: number;
  helixDeg?: number;
  tpi?: number;
  usingOverride?: boolean;
}

const DEFAULT_INPUTS = ['1.75', '1', '12', ''];
const FACTOR_D2 = (3 * Math.sqrt(3)) / 8; // 0.64951905

export default function ThreadLeadCalculatorClient() {
  const [inputs, setInputs] = useState<string[]>(DEFAULT_INPUTS);

  const updateInput = (idx: number, val: string) => {
    const next = [...inputs];
    next[idx] = val;
    setInputs(next);
  };

  const result: ThreadLeadResult = useMemo(() => {
    if (!inputs[0].trim() || !inputs[1].trim() || !inputs[2].trim()) {
      return { valid: false, errorMsg: 'Enter pitch, starts, and major diameter.' };
    }
    const p = Number(inputs[0]);
    const starts = Number(inputs[1]);
    const D = Number(inputs[2]);
    if (!Number.isFinite(p) || !Number.isFinite(starts) || !Number.isFinite(D) || p <= 0 || starts <= 0 || D <= 0) {
      return { valid: false, errorMsg: 'Pitch, starts, and major diameter must be > 0.' };
    }

    let d2: number;
    const overrideStr = inputs[3].trim();
    const usingOverride = overrideStr !== '';
    if (usingOverride) {
      const ov = Number(overrideStr);
      if (!Number.isFinite(ov) || ov <= 0) {
        return { valid: false, errorMsg: 'Custom pitch diameter d2 must be > 0.' };
      }
      d2 = ov;
    } else {
      d2 = D - FACTOR_D2 * p;
      if (d2 <= 0) {
        return { valid: false, errorMsg: 'Pitch too large for major diameter (d2 <= 0).' };
      }
    }

    const leadMm = p * starts;
    const helixDeg = (Math.atan(leadMm / (Math.PI * d2)) * 180) / Math.PI;
    const tpi = 25.4 / p;
    return { valid: true, leadMm, pitchDiaMm: d2, helixDeg, tpi, usingOverride };
  }, [inputs]);

  const handleExportCsv = () => {
    if (!result.valid || result.leadMm === undefined) return;
    const rows = [
      ['Parameter', 'Value', 'Unit'],
      ['Thread Pitch P', inputs[0], 'mm'],
      ['Number of Starts n', inputs[1], 'count'],
      ['Major Diameter D', inputs[2], 'mm'],
      ['Effective Pitch Diameter d2', result.pitchDiaMm!.toFixed(4), 'mm'],
      ['Thread Lead (L = n * P)', result.leadMm.toFixed(4), 'mm'],
      ['Lead / Helix Angle', result.helixDeg!.toFixed(4), 'deg'],
      ['Equivalent TPI (25.4 / P)', result.tpi!.toFixed(4), 'TPI'],
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'thread-lead-helix.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
              <Settings className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Inputs</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="tl-pitch" className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1.5">
                Thread Pitch P (mm)
              </label>
              <input
                id="tl-pitch"
                data-testid="tl-pitch"
                type="text"
                inputMode="decimal"
                value={inputs[0]}
                onChange={(e) => updateInput(0, e.target.value)}
                className="w-full h-11 px-4 rounded-xl bg-slate-50 border border-slate-100 text-base font-bold"
              />
            </div>
            <div>
              <label htmlFor="tl-starts" className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1.5">
                Thread Starts (n)
              </label>
              <input
                id="tl-starts"
                data-testid="tl-starts"
                type="text"
                inputMode="numeric"
                value={inputs[1]}
                onChange={(e) => updateInput(1, e.target.value)}
                className="w-full h-11 px-4 rounded-xl bg-slate-50 border border-slate-100 text-base font-bold"
              />
            </div>
            <div>
              <label htmlFor="tl-major" className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1.5">
                Major Diameter D (mm)
              </label>
              <input
                id="tl-major"
                data-testid="tl-major"
                type="text"
                inputMode="decimal"
                value={inputs[2]}
                onChange={(e) => updateInput(2, e.target.value)}
                className="w-full h-11 px-4 rounded-xl bg-slate-50 border border-slate-100 text-base font-bold"
              />
            </div>
            <div>
              <label htmlFor="tl-d2" className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1.5">
                Pitch Dia Override d2 (optional, mm)
              </label>
              <input
                id="tl-d2"
                data-testid="tl-d2"
                type="text"
                inputMode="decimal"
                placeholder="Auto: D - 0.649519*P"
                value={inputs[3]}
                onChange={(e) => updateInput(3, e.target.value)}
                className="w-full h-11 px-4 rounded-xl bg-slate-50 border border-slate-100 text-sm font-bold"
              />
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              data-testid="tl-reset-btn"
              onClick={() => setInputs(DEFAULT_INPUTS)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-3 rounded-xl text-sm font-black bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
            <button
              type="button"
              data-testid="tl-export-csv-btn"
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
                <h2 className="text-lg font-black text-slate-900 tracking-tight">Lead &amp; Helix Geometry</h2>
              </div>
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-black tracking-wide uppercase border ${
                result.valid
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}>
                {result.valid ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />}
                <span>{result.valid ? '60-DEG PITCH GEOMETRY VALID' : result.errorMsg}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100">
                <div className="text-xs font-black text-blue-500 uppercase tracking-wider mb-1">Thread Lead (L)</div>
                <div data-testid="tl-lead" className="text-3xl font-black text-blue-800">
                  {result.valid ? `${result.leadMm!.toFixed(3)} mm` : '—'}
                </div>
              </div>
              <div className="bg-green-50 rounded-2xl p-6 border border-green-100">
                <div className="text-xs font-black text-green-600 uppercase tracking-wider mb-1">Lead / Helix Angle</div>
                <div data-testid="tl-helix" className="text-3xl font-black text-green-800">
                  {result.valid ? `${result.helixDeg!.toFixed(4)}°` : '—'}
                </div>
              </div>
              <div className="bg-orange-50 rounded-2xl p-6 border border-orange-100">
                <div className="text-xs font-black text-orange-500 uppercase tracking-wider mb-1">
                  Pitch Diameter (d2) {result.usingOverride ? '[Override]' : '[60° ISO]'}
                </div>
                <div data-testid="tl-dp" className="text-3xl font-black text-orange-800">
                  {result.valid ? `${result.pitchDiaMm!.toFixed(4)} mm` : '—'}
                </div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
                <div className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">Turns per Inch (TPI)</div>
                <div data-testid="tl-tpi" className="text-3xl font-black text-slate-900">
                  {result.valid ? result.tpi!.toFixed(4) : '—'}
                </div>
              </div>
            </div>

            <div className="mt-6 bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2">
              <div className="flex items-center gap-2 text-sm text-slate-600 font-mono">
                <Info className="w-4 h-4 text-slate-400 shrink-0" />
                Lead = P·n • d2 = D - 0.649519·P (ISO 60°) • λ = atan(Lead / (π·d2))
              </div>
              <a
                href="https://en.wikipedia.org/wiki/ISO_metric_screw_thread"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:underline"
              >
                Metric Thread Pitch Diameter Formula (Wikipedia) <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <RelatedTools />
        </div>
      </div>
    </div>
  );
}
