'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Download, RotateCcw, ExternalLink, AlertTriangle, CheckCircle2 } from 'lucide-react';

type InputType = 'Ra' | 'Rz' | 'Rt';

interface RoughnessGradeRow {
  grade: string;
  raUm: number;
  raUin: number;
  rmsUin: number;
  rtUm: number;
}

// Verified roughness grade conversion table from Wikipedia Surface_roughness
const ROUGHNESS_GRADES: RoughnessGradeRow[] = [
  { grade: 'N12', raUm: 50, raUin: 2000, rmsUin: 2200, rtUm: 200 },
  { grade: 'N11', raUm: 25, raUin: 1000, rmsUin: 1100, rtUm: 100 },
  { grade: 'N10', raUm: 12.5, raUin: 500, rmsUin: 550, rtUm: 50 },
  { grade: 'N9', raUm: 6.3, raUin: 250, rmsUin: 275, rtUm: 25 },
  { grade: 'N8', raUm: 3.2, raUin: 125, rmsUin: 137.5, rtUm: 13 },
  { grade: 'N7', raUm: 1.6, raUin: 63, rmsUin: 69.3, rtUm: 8 },
  { grade: 'N6', raUm: 0.8, raUin: 32, rmsUin: 35.2, rtUm: 4 },
  { grade: 'N5', raUm: 0.4, raUin: 16, rmsUin: 17.6, rtUm: 2 },
  { grade: 'N4', raUm: 0.2, raUin: 8, rmsUin: 8.8, rtUm: 1.2 },
  { grade: 'N3', raUm: 0.1, raUin: 4, rmsUin: 4.4, rtUm: 0.8 },
  { grade: 'N2', raUm: 0.05, raUin: 2, rmsUin: 2.2, rtUm: 0.5 },
  { grade: 'N1', raUm: 0.025, raUin: 1, rmsUin: 1.1, rtUm: 0.3 },
];

function findClosestGrade(raUm: number): RoughnessGradeRow {
  let best = ROUGHNESS_GRADES[0];
  let bestDiff = Math.abs(Math.log10(Math.max(raUm, 1e-6)) - Math.log10(best.raUm));
  for (let i = 1; i < ROUGHNESS_GRADES.length; i++) {
    const d = Math.abs(Math.log10(Math.max(raUm, 1e-6)) - Math.log10(ROUGHNESS_GRADES[i].raUm));
    if (d < bestDiff) {
      bestDiff = d;
      best = ROUGHNESS_GRADES[i];
    }
  }
  return best;
}

const DEFAULT_VALUE = '1.6';
const DEFAULT_RZ_RA = '4.0';
const DEFAULT_RT_RZ = '1.25';

export default function SurfaceRoughnessClient() {
  const [inputType, setInputType] = useState<InputType>('Ra');
  const [valStr, setValStr] = useState<string>(DEFAULT_VALUE);
  const [rzRaStr, setRzRaStr] = useState<string>(DEFAULT_RZ_RA);
  const [rtRzStr, setRtRzStr] = useState<string>(DEFAULT_RT_RZ);

  const conversions = useMemo(() => {
    if (!valStr.trim() || !rzRaStr.trim() || !rtRzStr.trim()) {
      return { valid: false, errorMsg: 'Enter roughness value and conversion ratios.' };
    }
    const v = Number(valStr);
    const rzRa = Number(rzRaStr);
    const rtRz = Number(rtRzStr);
    if (!Number.isFinite(v) || !Number.isFinite(rzRa) || !Number.isFinite(rtRz)) {
      return { valid: false, errorMsg: 'All inputs must be finite numbers.' };
    }
    if (v <= 0 || rzRa <= 0 || rtRz <= 0) {
      return { valid: false, errorMsg: 'Roughness and conversion ratios must be > 0.' };
    }

    let ra: number;
    let rz: number;
    let rt: number;
    if (inputType === 'Ra') {
      ra = v;
      rz = v * rzRa;
      rt = rz * rtRz;
    } else if (inputType === 'Rz') {
      rz = v;
      ra = v / rzRa;
      rt = v * rtRz;
    } else {
      rt = v;
      rz = v / rtRz;
      ra = rz / rzRa;
    }
    const raUin = ra / 0.0254;
    const closest = findClosestGrade(ra);
    return { valid: true, ra, rz, rt, raUin, closest };
  }, [inputType, valStr, rzRaStr, rtRzStr]);

  const downloadCsv = () => {
    if (!conversions.valid || conversions.ra === undefined || !conversions.closest) return;
    const csv = [
      ['Metric', 'Value', 'Unit'],
      ['Input Parameter', inputType, 'text'],
      ['Input Value', valStr, 'um'],
      ['Empirical Ratio Rz/Ra', rzRaStr, 'ratio'],
      ['Empirical Ratio Rt/Rz', rtRzStr, 'ratio'],
      ['Ra (micrometers)', conversions.ra.toFixed(4), 'um'],
      ['Ra (microinches)', conversions.raUin!.toFixed(2), 'uin'],
      ['Rz (micrometers)', conversions.rz!.toFixed(4), 'um'],
      ['Rt (micrometers)', conversions.rt!.toFixed(4), 'um'],
      ['Nearest Roughness Grade', conversions.closest.grade, 'N-grade'],
    ].map((r) => r.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'surface-roughness-conversion.csv';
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
            <div>
              <h2 className="text-lg font-black text-slate-900 tracking-tight">Inputs &amp; Ratios</h2>
              <p className="text-xs text-slate-500 font-medium">Adjust profile ratios to match process</p>
            </div>
          </div>

          <div>
            <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-2">Parameter Type</label>
            <div className="grid grid-cols-3 gap-2">
              {(['Ra', 'Rz', 'Rt'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  data-testid={`sr-type-${type.toLowerCase()}`}
                  onClick={() => setInputType(type)}
                  className={`h-11 rounded-xl text-base font-black border transition-all cursor-pointer ${
                    inputType === type
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'bg-white border-slate-100 text-slate-600 hover:border-slate-200'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="sr-value" className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-2">
              {inputType} Value (μm)
            </label>
            <input
              id="sr-value"
              data-testid="sr-value"
              type="text"
              inputMode="decimal"
              value={valStr}
              onChange={(e) => setValStr(e.target.value)}
              className="w-full h-12 px-4 rounded-2xl bg-slate-50 border border-slate-100 text-lg font-bold focus:outline-none focus:ring-4 focus:ring-blue-600/5 focus:bg-white transition-all"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {['0.025', '0.1', '0.4', '0.8', '1.6', '3.2', '6.3', '12.5', '25'].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => {
                    setValStr(v);
                    setInputType('Ra');
                  }}
                  className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-50 text-slate-600 hover:bg-blue-50 hover:text-blue-600 border border-slate-100 transition-all cursor-pointer"
                >
                  Ra {v}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
            <div>
              <label htmlFor="sr-rzra" className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1.5">
                Rz / Ra Ratio
              </label>
              <input
                id="sr-rzra"
                data-testid="sr-rzra"
                type="text"
                inputMode="decimal"
                value={rzRaStr}
                onChange={(e) => setRzRaStr(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-slate-50 border border-slate-100 text-base font-bold"
              />
            </div>
            <div>
              <label htmlFor="sr-rtrz" className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1.5">
                Rt / Rz Ratio
              </label>
              <input
                id="sr-rtrz"
                data-testid="sr-rtrz"
                type="text"
                inputMode="decimal"
                value={rtRzStr}
                onChange={(e) => setRtRzStr(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-slate-50 border border-slate-100 text-base font-bold"
              />
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              data-testid="sr-reset-btn"
              onClick={() => {
                setInputType('Ra');
                setValStr(DEFAULT_VALUE);
                setRzRaStr(DEFAULT_RZ_RA);
                setRtRzStr(DEFAULT_RT_RZ);
              }}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-3 rounded-xl text-sm font-black bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
            <button
              type="button"
              data-testid="sr-export-csv-btn"
              onClick={downloadCsv}
              disabled={!conversions.valid}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-3 rounded-xl text-sm font-black bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-40 transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              CSV
            </button>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <h2 className="text-lg font-black text-slate-900 tracking-tight">Converted Roughness Values</h2>
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-black tracking-wide uppercase border ${
                conversions.valid
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}>
                {conversions.valid ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />}
                <span>{conversions.valid ? `CLOSEST GRADE: ${conversions.closest!.grade}` : conversions.errorMsg}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className={`rounded-2xl p-6 border ${inputType === 'Ra' ? 'bg-blue-50 border-blue-200' : 'bg-slate-50 border-slate-100'}`}>
                <p className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">Ra (Arithmetic Mean)</p>
                <p data-testid="sr-ra" className={`text-2xl font-black ${inputType === 'Ra' ? 'text-blue-700' : 'text-slate-900'}`}>
                  {conversions.valid ? `${conversions.ra!.toFixed(4)} μm` : '—'}
                </p>
                <p data-testid="sr-ra-uin" className="text-xs font-bold text-slate-500 mt-1">
                  {conversions.valid ? `${conversions.raUin!.toFixed(2)} μin` : ''}
                </p>
              </div>
              <div className={`rounded-2xl p-6 border ${inputType === 'Rz' ? 'bg-blue-50 border-blue-200' : 'bg-slate-50 border-slate-100'}`}>
                <p className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">Rz (Estimated Depth)</p>
                <p data-testid="sr-rz" className={`text-2xl font-black ${inputType === 'Rz' ? 'text-blue-700' : 'text-slate-900'}`}>
                  {conversions.valid ? `${conversions.rz!.toFixed(4)} μm` : '—'}
                </p>
              </div>
              <div className={`rounded-2xl p-6 border ${inputType === 'Rt' ? 'bg-blue-50 border-blue-200' : 'bg-slate-50 border-slate-100'}`}>
                <p className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">Rt (Total Height)</p>
                <p data-testid="sr-rt" className={`text-2xl font-black ${inputType === 'Rt' ? 'text-blue-700' : 'text-slate-900'}`}>
                  {conversions.valid ? `${conversions.rt!.toFixed(4)} μm` : '—'}
                </p>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 space-y-2 text-sm text-slate-600">
              <p className="font-bold text-slate-800">Note on Empirical Conversion Ratios</p>
              <p>
                Ra, Rz, and Rt measure distinct statistical features of a surface profile; exact ratios depend on waveform geometry and machining process. Adjust Rz/Ra and Rt/Rz ratios above to match your measured shop-floor correlation.
              </p>
              <a
                href="https://en.wikipedia.org/wiki/Surface_roughness"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:underline"
              >
                Surface Roughness Grade Table N1–N12 (Wikipedia) <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm">
            <h3 className="text-lg font-black text-slate-900 mb-4">N1–N12 Roughness Grade Reference</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-black text-slate-500 uppercase">
                    <th className="py-2 pr-3">Grade</th>
                    <th className="py-2 px-3">Ra (μm)</th>
                    <th className="py-2 px-3">Ra (μin)</th>
                    <th className="py-2 px-3">RMS (μin)</th>
                    <th className="py-2 pl-3">Rt (μm)</th>
                  </tr>
                </thead>
                <tbody>
                  {ROUGHNESS_GRADES.map((row) => {
                    const isClosest = conversions.valid && conversions.closest?.grade === row.grade;
                    return (
                      <tr
                        key={row.grade}
                        className={`border-b border-slate-100 ${isClosest ? 'bg-blue-50 font-bold text-blue-900' : 'text-slate-700'}`}
                      >
                        <td className="py-2 pr-3 font-black">{row.grade}</td>
                        <td className="py-2 px-3">{row.raUm}</td>
                        <td className="py-2 px-3">{row.raUin}</td>
                        <td className="py-2 px-3">{row.rmsUin}</td>
                        <td className="py-2 pl-3">{row.rtUm}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <RelatedTools compact />
    </div>
  );
}
