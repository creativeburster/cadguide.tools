'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, CheckCircle2, AlertTriangle, Download, RotateCcw, ExternalLink } from 'lucide-react';

interface HardnessRow {
  hb: number;
  hv: number;
  hrb: number | null;
  hrc: number | null;
  rm: number | null;
}

// Verified Steel Hardness versus Strength table from Engineering ToolBox (ordered descending by HB)
const HARDNESS_TABLE: HardnessRow[] = [
  { hb: 601, hv: 640, hrb: null, hrc: 57.0, rm: null },
  { hb: 578, hv: 615, hrb: null, hrc: 56.0, rm: null },
  { hb: 555, hv: 591, hrb: 120.0, hrc: 54.5, rm: null },
  { hb: 534, hv: 569, hrb: 119.0, hrc: 53.5, rm: null },
  { hb: 514, hv: 547, hrb: 119.0, hrc: 52.0, rm: null },
  { hb: 495, hv: 528, hrb: 117.0, hrc: 51.0, rm: null },
  { hb: 477, hv: 508, hrb: 117.0, hrc: 49.5, rm: null },
  { hb: 461, hv: 491, hrb: 116.0, hrc: 48.5, rm: 1569 },
  { hb: 444, hv: 474, hrb: 115.0, hrc: 47.0, rm: 1520 },
  { hb: 429, hv: 455, hrb: 115.0, hrc: 45.5, rm: 1471 },
  { hb: 415, hv: 440, hrb: 114.0, hrc: 44.5, rm: 1422 },
  { hb: 401, hv: 425, hrb: 113.0, hrc: 43.0, rm: 1363 },
  { hb: 388, hv: 410, hrb: 112.0, hrc: 42.0, rm: 1314 },
  { hb: 375, hv: 396, hrb: 112.0, hrc: 40.5, rm: 1265 },
  { hb: 363, hv: 383, hrb: 110.0, hrc: 39.0, rm: 1236 },
  { hb: 352, hv: 372, hrb: 110.0, hrc: 38.0, rm: 1187 },
  { hb: 341, hv: 360, hrb: 109.0, hrc: 36.5, rm: 1157 },
  { hb: 331, hv: 350, hrb: 109.0, hrc: 35.5, rm: 1118 },
  { hb: 321, hv: 339, hrb: 108.0, hrc: 34.5, rm: 1089 },
  { hb: 311, hv: 328, hrb: 108.0, hrc: 33.0, rm: 1049 },
  { hb: 302, hv: 319, hrb: 107.0, hrc: 32.0, rm: 1020 },
  { hb: 293, hv: 309, hrb: 106.0, hrc: 31.0, rm: 990 },
  { hb: 285, hv: 301, hrb: 105.0, hrc: 30.0, rm: 971 },
  { hb: 277, hv: 292, hrb: 104.0, hrc: 29.0, rm: 941 },
  { hb: 269, hv: 284, hrb: 104.0, hrc: 27.5, rm: 912 },
  { hb: 262, hv: 276, hrb: 103.0, hrc: 26.5, rm: 892 },
  { hb: 255, hv: 269, hrb: 102.0, hrc: 25.5, rm: 873 },
  { hb: 248, hv: 261, hrb: 102.0, hrc: 24.0, rm: 853 },
  { hb: 241, hv: 253, hrb: 100.0, hrc: 23.0, rm: 824 },
  { hb: 235, hv: 247, hrb: 99.0, hrc: 22.0, rm: 794 },
  { hb: 229, hv: 241, hrb: 98.0, hrc: 20.5, rm: 775 },
  { hb: 223, hv: 235, hrb: 97.0, hrc: null, rm: 755 },
  { hb: 217, hv: 228, hrb: 96.0, hrc: null, rm: 745 },
  { hb: 212, hv: 223, hrb: 96.0, hrc: null, rm: 716 },
  { hb: 207, hv: 218, hrb: 95.0, hrc: null, rm: 696 },
  { hb: 197, hv: 208, hrb: 93.0, hrc: null, rm: 667 },
  { hb: 187, hv: 197, hrb: 91.0, hrc: null, rm: 637 },
  { hb: 179, hv: 189, hrb: 89.0, hrc: null, rm: 608 },
  { hb: 170, hv: 179, hrb: 87.0, hrc: null, rm: 559 },
  { hb: 163, hv: 172, hrb: 85.0, hrc: null, rm: 539 },
  { hb: 156, hv: 165, hrb: 83.0, hrc: null, rm: 530 },
  { hb: 149, hv: 157, hrb: 81.0, hrc: null, rm: 500 },
  { hb: 143, hv: 150, hrb: 79.0, hrc: null, rm: 481 },
  { hb: 137, hv: 144, hrb: 77.0, hrc: null, rm: 481 },
  { hb: 131, hv: 138, hrb: 74.0, hrc: null, rm: 461 },
  { hb: 126, hv: 133, hrb: 72.0, hrc: null, rm: 451 },
  { hb: 121, hv: 127, hrb: 70.0, hrc: null, rm: 431 },
  { hb: 116, hv: 122, hrb: 68.0, hrc: null, rm: 422 },
  { hb: 111, hv: 117, hrb: 66.0, hrc: null, rm: 402 },
  { hb: 107, hv: 113, hrb: 64.0, hrc: null, rm: 382 },
  { hb: 103, hv: 108, hrb: 61.0, hrc: null, rm: 373 },
];

type ScaleKey = 'hv' | 'hrc' | 'hb' | 'hrb';

const SCALE_RANGES: Record<ScaleKey, { label: string; min: number; max: number }> = {
  hv: { label: 'Vickers (HV)', min: 108, max: 640 },
  hrc: { label: 'Rockwell C (HRC)', min: 20.5, max: 57.0 },
  hb: { label: 'Brinell (HB)', min: 103, max: 601 },
  hrb: { label: 'Rockwell B (HRB)', min: 61.0, max: 120.0 },
};

function lerpMetric(a: number | null, b: number | null, t: number): number | null {
  if (a === null || b === null) return null;
  return a + (b - a) * t;
}

function interpolateByScale(scale: ScaleKey, value: number) {
  const rows = HARDNESS_TABLE.filter((r) => r[scale] !== null);
  const range = SCALE_RANGES[scale];
  if (value < range.min || value > range.max) return null;

  // Rows are sorted descending by HB (and non-increasing in all scales)
  for (let i = 0; i < rows.length; i++) {
    const v = rows[i][scale]!;
    if (Math.abs(v - value) < 1e-9) {
      return rows[i];
    }
    if (i + 1 < rows.length) {
      const vNext = rows[i + 1][scale]!;
      if (v >= value && value >= vNext && v !== vNext) {
        const t = (v - value) / (v - vNext);
        const cur = rows[i];
        const nxt = rows[i + 1];
        return {
          hb: cur.hb + (nxt.hb - cur.hb) * t,
          hv: cur.hv + (nxt.hv - cur.hv) * t,
          hrb: lerpMetric(cur.hrb, nxt.hrb, t),
          hrc: lerpMetric(cur.hrc, nxt.hrc, t),
          rm: lerpMetric(cur.rm, nxt.rm, t),
        };
      }
    }
  }
  return null;
}

const DEFAULT_VALUE = '40.5';
const DEFAULT_SCALE: ScaleKey = 'hrc';

export default function SurfaceHardnessConverterClient() {
  const [valStr, setValStr] = useState<string>(DEFAULT_VALUE);
  const [scale, setScale] = useState<ScaleKey>(DEFAULT_SCALE);

  const result = useMemo(() => {
    const trimmed = valStr.trim();
    if (!trimmed) {
      return { valid: false, errorMsg: 'Enter a hardness value within the lookup table range.' };
    }
    const num = Number(trimmed);
    if (!Number.isFinite(num)) {
      return { valid: false, errorMsg: 'Hardness value must be a finite number.' };
    }
    const range = SCALE_RANGES[scale];
    if (num < range.min || num > range.max) {
      return {
        valid: false,
        errorMsg: `${range.label} must be within ${range.min} to ${range.max} (table bounds).`,
      };
    }
    const row = interpolateByScale(scale, num);
    if (!row) {
      return { valid: false, errorMsg: 'Value falls outside monotonic table interval.' };
    }
    return { valid: true, row };
  }, [valStr, scale]);

  const handleExportCsv = () => {
    if (!result.valid || !result.row) return;
    const { hb, hv, hrc, hrb, rm } = result.row;
    const rows = [
      ['Property', 'Value', 'Unit'],
      ['Input Scale', SCALE_RANGES[scale].label, 'text'],
      ['Input Value', valStr, 'text'],
      ['Vickers Hardness (HV)', hv.toFixed(1), 'HV'],
      ['Brinell Hardness (HB)', hb.toFixed(1), 'HB'],
      ['Rockwell C (HRC)', hrc !== null ? hrc.toFixed(1) : 'Out of range', 'HRC'],
      ['Rockwell B (HRB)', hrb !== null ? hrb.toFixed(1) : 'Out of range', 'HRB'],
      ['Equivalent Tensile Strength Rm', rm !== null ? rm.toFixed(1) : 'Out of range', 'MPa'],
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'surface-hardness-conversion.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center text-red-600">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900 tracking-tight">Inputs</h2>
              <p className="text-xs text-slate-500 font-medium">Piecewise linear interpolation across steel table</p>
            </div>
          </div>

          <div>
            <label htmlFor="sh-value" className="text-sm font-black text-slate-500 uppercase tracking-wider block mb-2">
              Hardness Value ({SCALE_RANGES[scale].min} - {SCALE_RANGES[scale].max})
            </label>
            <input
              id="sh-value"
              data-testid="sh-value"
              type="text"
              inputMode="decimal"
              value={valStr}
              onChange={(e) => setValStr(e.target.value)}
              className="w-full h-12 px-4 rounded-2xl bg-slate-50 border border-slate-100 text-lg font-bold focus:outline-none focus:ring-4 focus:ring-red-600/5 focus:bg-white transition-all"
            />
          </div>

          <div>
            <label htmlFor="sh-scale" className="text-sm font-black text-slate-500 uppercase tracking-wider block mb-2">
              Input Scale
            </label>
            <select
              id="sh-scale"
              data-testid="sh-scale"
              value={scale}
              onChange={(e) => {
                const nextScale = e.target.value as ScaleKey;
                setScale(nextScale);
                if (nextScale === 'hrc') setValStr('40.5');
                else if (nextScale === 'hb') setValStr('300');
                else if (nextScale === 'hv') setValStr('396');
                else setValStr('95');
              }}
              className="w-full h-12 px-4 rounded-2xl bg-slate-50 border border-slate-100 text-base font-bold focus:outline-none focus:ring-4 focus:ring-blue-600/5 focus:bg-white transition-all"
            >
              <option value="hrc">Rockwell C (HRC: 20.5 - 57.0)</option>
              <option value="hb">Brinell Hardness (HB: 103 - 601)</option>
              <option value="hv">Vickers Hardness (HV: 108 - 640)</option>
              <option value="hrb">Rockwell B (HRB: 61 - 120)</option>
            </select>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              data-testid="sh-reset-btn"
              onClick={() => {
                setScale(DEFAULT_SCALE);
                setValStr(DEFAULT_VALUE);
              }}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-3 rounded-xl text-sm font-black bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
            <button
              type="button"
              data-testid="sh-export-csv-btn"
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
                <h2 className="text-lg font-black text-slate-900 tracking-tight">Interpolated Steel Table Equivalents</h2>
              </div>
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-black tracking-wide uppercase border ${
                result.valid
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}>
                {result.valid ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />}
                <span>{result.valid ? 'IN TABLE RANGE' : result.errorMsg}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="bg-blue-50 rounded-2xl p-5 border border-blue-100">
                <div className="text-xs font-black text-blue-500 uppercase tracking-wider mb-1">Vickers (HV)</div>
                <div data-testid="sh-hv" className="text-3xl font-black text-blue-800">
                  {result.valid ? result.row!.hv.toFixed(1) : '—'}
                </div>
              </div>
              <div className="bg-orange-50 rounded-2xl p-5 border border-orange-100">
                <div className="text-xs font-black text-orange-500 uppercase tracking-wider mb-1">Brinell (HB)</div>
                <div data-testid="sh-hb" className="text-3xl font-black text-orange-800">
                  {result.valid ? result.row!.hb.toFixed(1) : '—'}
                </div>
              </div>
              <div className="bg-green-50 rounded-2xl p-5 border border-green-100">
                <div className="text-xs font-black text-green-600 uppercase tracking-wider mb-1">Rockwell C (HRC)</div>
                <div data-testid="sh-hrc" className="text-3xl font-black text-green-800">
                  {result.valid ? (result.row!.hrc !== null ? result.row!.hrc.toFixed(1) : 'Out of range') : '—'}
                </div>
              </div>
              <div className="bg-teal-50 rounded-2xl p-5 border border-teal-100">
                <div className="text-xs font-black text-teal-600 uppercase tracking-wider mb-1">Rockwell B (HRB)</div>
                <div data-testid="sh-hrb" className="text-3xl font-black text-teal-800">
                  {result.valid ? (result.row!.hrb !== null ? result.row!.hrb.toFixed(1) : 'Out of range') : '—'}
                </div>
              </div>
              <div className="bg-purple-50 rounded-2xl p-5 border border-purple-100 sm:col-span-2">
                <div className="text-xs font-black text-purple-500 uppercase tracking-wider mb-1">Equivalent Tensile Strength (Rm)</div>
                <div data-testid="sh-rm" className="text-3xl font-black text-purple-800">
                  {result.valid ? (result.row!.rm !== null ? `${result.row!.rm.toFixed(1)} MPa` : 'Out of range (HB > 461)') : '—'}
                </div>
              </div>
            </div>

            <div className="mt-6 bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2">
              <div className="flex items-start gap-2 text-sm text-slate-600 font-medium">
                <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>
                  Interpolated directly from the 51-row Steel Hardness versus Strength table (HB 103-601, HV 108-640, HRC 20.5-57.0, HRB 61-120, Rm 373-1569 N/mm²). Out-of-range pairs are explicitly marked instead of extrapolated.
                </span>
              </div>
              <a
                href="https://www.engineeringtoolbox.com/bhn-brinell-hardness-number-d_1365.html"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:underline"
              >
                Brinell, Vickers, Rockwell &amp; Strength Table (Engineering ToolBox) <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <RelatedTools />
        </div>
      </div>
    </div>
  );
}
