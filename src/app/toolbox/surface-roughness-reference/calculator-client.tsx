'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Search, Copy, Check, Download, ExternalLink, Info } from 'lucide-react';

interface RoughnessTableEntry {
  grade: string;
  raUm: string;
  raUin: string;
  rmsUin: string;
  claUin: string;
  rtUm: string;
  note: string;
}

// Verbatim N1-N12 values verified from https://en.wikipedia.org/wiki/Surface_roughness
const GRADE_ENTRIES: RoughnessTableEntry[] = [
  { grade: 'N12', raUm: '50', raUin: '2000', rmsUin: '2200', claUin: '2000', rtUm: '200', note: 'Coarsest standardized N-grade reference' },
  { grade: 'N11', raUm: '25', raUin: '1000', rmsUin: '1100', claUin: '1000', rtUm: '100', note: 'Heavy rough cut / raw stock reference' },
  { grade: 'N10', raUm: '12.5', raUin: '500', rmsUin: '550', claUin: '500', rtUm: '50', note: 'Coarse machining pass reference' },
  { grade: 'N9', raUm: '6.3', raUin: '250', rmsUin: '275', claUin: '250', rtUm: '25', note: 'Rough turning / shaping finish' },
  { grade: 'N8', raUm: '3.2', raUin: '125', rmsUin: '137.5', claUin: '125', rtUm: '13', note: 'General machined non-critical surfaces' },
  { grade: 'N7', raUm: '1.6', raUin: '63', rmsUin: '69.3', claUin: '63', rtUm: '8', note: 'Medium machined finish' },
  { grade: 'N6', raUm: '0.8', raUin: '32', rmsUin: '35.2', claUin: '32', rtUm: '4', note: 'Fine turning / standard grinding' },
  { grade: 'N5', raUm: '0.4', raUin: '16', rmsUin: '17.6', claUin: '16', rtUm: '2', note: 'Precision cylindrical / surface grinding' },
  { grade: 'N4', raUm: '0.2', raUin: '8', rmsUin: '8.8', claUin: '8', rtUm: '1.2', note: 'Fine grinding / honing finish' },
  { grade: 'N3', raUm: '0.1', raUin: '4', rmsUin: '4.4', claUin: '4', rtUm: '0.8', note: 'Honed / precision bearing surfaces' },
  { grade: 'N2', raUm: '0.05', raUin: '2', rmsUin: '2.2', claUin: '2', rtUm: '0.5', note: 'Fine lapping / polishing' },
  { grade: 'N1', raUm: '0.025', raUin: '1', rmsUin: '1.1', claUin: '1', rtUm: '0.3', note: 'Finest N-grade lapping reference' },
];

export default function SurfaceRoughnessClient() {
  const [query, setQuery] = useState<string>('');
  const [copiedGrade, setCopiedGrade] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return GRADE_ENTRIES;
    return GRADE_ENTRIES.filter(
      (r) =>
        r.grade.toLowerCase().includes(q) ||
        r.raUm.toLowerCase().includes(q) ||
        r.raUin.toLowerCase().includes(q) ||
        r.note.toLowerCase().includes(q)
    );
  }, [query]);

  const handleCopyRow = (entry: RoughnessTableEntry) => {
    if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) return;
    const text = `${entry.grade} | Ra ${entry.raUm} um (${entry.raUin} uin) | RMS ${entry.rmsUin} uin | Rt ${entry.rtUm} um`;
    navigator.clipboard
      .writeText(text)
      .then(() => {
        setCopiedGrade(entry.grade);
        setTimeout(() => setCopiedGrade(null), 1500);
      })
      .catch(() => {});
  };

  const handleExportCsv = () => {
    const rows = [
      ['Grade', 'Ra (um)', 'Ra (uin)', 'RMS (uin)', 'CLA (uin)', 'Rt (um)'],
      ...filtered.map((r) => [r.grade, r.raUm, r.raUin, r.rmsUin, r.claUin, r.rtUm]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'surface-roughness-grades-n1-n12.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-3xl border border-slate-100 p-6 md:p-8 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              data-testid="srref-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search grade (e.g. N7, 1.6, 63, grinding)..."
              className="w-full h-11 pl-10 pr-4 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <button
            type="button"
            data-testid="srref-export-csv-btn"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-black transition cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b-2 border-slate-200 text-xs font-black text-slate-500 uppercase tracking-wider">
                <th className="py-3 pr-3">Roughness Grade</th>
                <th className="py-3 px-3">Ra (μm)</th>
                <th className="py-3 px-3">Ra (μin)</th>
                <th className="py-3 px-3">RMS (μin)</th>
                <th className="py-3 px-3">CLA (μin)</th>
                <th className="py-3 px-3">Rt (μm)</th>
                <th className="py-3 px-3">Shop Note</th>
                <th className="py-3 pl-3 text-right">Copy</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((entry) => (
                <tr key={entry.grade} data-testid={`srref-row-${entry.grade}`} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="py-3 pr-3 font-black text-blue-700">{entry.grade}</td>
                  <td className="py-3 px-3 font-bold text-slate-900">{entry.raUm}</td>
                  <td className="py-3 px-3 font-semibold text-slate-700">{entry.raUin}</td>
                  <td className="py-3 px-3 font-semibold text-slate-700">{entry.rmsUin}</td>
                  <td className="py-3 px-3 font-semibold text-slate-700">{entry.claUin}</td>
                  <td className="py-3 px-3 font-bold text-slate-900">{entry.rtUm}</td>
                  <td className="py-3 px-3 text-slate-500">{entry.note}</td>
                  <td className="py-3 pl-3 text-right">
                    <button
                      type="button"
                      data-testid={`srref-copy-${entry.grade}`}
                      onClick={() => handleCopyRow(entry)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 transition cursor-pointer"
                    >
                      {copiedGrade === entry.grade ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" /> Copy
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-600 font-medium">
            <Info className="w-4 h-4 text-slate-400 shrink-0" />
            Values match the N1–N12 roughness conversion table (Ra in μm/μin, RMS, CLA, and Rt in μm).
          </div>
          <a
            href="https://en.wikipedia.org/wiki/Surface_roughness"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:underline shrink-0"
          >
            Wikipedia Surface Roughness Table <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      <RelatedTools />
    </div>
  );
}
