'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  Copy,
  ExternalLink,
  FileArchive,
  Layers,
  ShieldCheck,
  Sliders,
  Terminal,
  Wrench,
} from 'lucide-react';

type FormatKey = 'dwg' | 'step' | 'stl' | 'ifc';

interface FormatSpec {
  id: FormatKey;
  label: string;
  ext: string;
  defaultMb: string;
  defaultActionPct: string;
  actionLabel: string;
  actionHint: string;
  archiveFactor: number;
  archiveLabel: string;
  baseReductionNote: string;
  commandTitle: string;
  commandSnippet: string;
  steps: { title: string; detail: string }[];
  tools: { name: string; license: string; note: string; url: string }[];
}

const FORMAT_SPECS: Record<FormatKey, FormatSpec> = {
  dwg: {
    id: 'dwg',
    label: 'DWG / DXF (2D & 3D Drafting)',
    ext: '.dwg / .dxf',
    defaultMb: '45',
    defaultActionPct: '65',
    actionLabel: 'Purge Bloat & RegApps Reduction (%)',
    actionHint: 'Typical DWG files bloated by orphaned DGN linetypes, RegApps, and scale lists shrink 40%–85% after -PURGE and WBLOCK.',
    archiveFactor: 0.45,
    archiveLabel: 'ZIP / 7z Archive for Transfer',
    baseReductionNote: 'Binary DWG is already compressed internally; structural database purging (-PURGE Regapps, WBLOCK, OVERKILL) achieves the largest size drop before zipping.',
    commandTitle: 'AutoCAD / BricsCAD / GstarCAD / ZWCAD Command Sequence',
    commandSnippet: `-PURGE\nR\n*\nN\n-PURGE\nA\n*\nN\nAUDIT\nY\n-SCALELISTEDIT\nR\nY\nE\nQSAVE`,
    steps: [
      {
        title: '1. Purge Registered Applications (RegApps)',
        detail: 'Run -PURGE -> R (Regapps) -> * -> N. Orphaned RegApps propagated across XREFs are the #1 cause of 20 MB+ drawings that only hold a few hundred lines.',
      },
      {
        title: '2. Remove Unused Blocks, Layers & Orphaned DGN Data',
        detail: 'Run PURGE with "Automatically purge orphaned data" checked (or -PURGE -> O / All) and run OVERKILL to merge stacked duplicate linework.',
      },
      {
        title: '3. Export Clean Database via WBLOCK',
        detail: 'When a DWG stays oversized after purging, run WBLOCK -> Entire drawing (or select model objects) into a fresh file to strip hidden proxy objects and corrupted AEC dictionaries.',
      },
    ],
    tools: [
      {
        name: 'Autodesk DWG TrueView',
        license: 'Free (Windows)',
        note: 'Official free Autodesk desktop utility with DWG Convert batch purge and version conversion.',
        url: 'https://www.autodesk.com/products/dwg-trueview/overview',
      },
      {
        name: 'CADGuide DWG Lag & Purge Script Generator',
        license: 'Free In-Browser (.scr)',
        note: 'Generate a ready-to-run pure-ASCII AutoCAD cleanup script tailored to your drawing.',
        url: '/toolbox/drawing-lag-performance-cleaner',
      },
      {
        name: '7-Zip',
        license: 'Open Source',
        note: 'High-ratio LZMA2 (.7z) or standard .zip archival when emailing large DWG packages.',
        url: 'https://www.7-zip.org/',
      },
    ],
  },
  step: {
    id: 'step',
    label: 'STEP / IGES / SLDASM (3D B-Rep)',
    ext: '.stp / .step / .igs',
    defaultMb: '180',
    defaultActionPct: '55',
    actionLabel: 'Defeature & Hardware Strip Reduction (%)',
    actionHint: 'Removing cosmetic threads, internal fasteners, small fillets, and duplicate sub-assemblies typically cuts STEP AP214/AP242 size by 35%–70%.',
    archiveFactor: 0.22,
    archiveLabel: 'ZIP / .stpZ (gzip) Compression',
    baseReductionNote: 'Because STEP (ISO 10303-21) is plain ASCII text, standard lossless ZIP/gzip (.stpZ) alone typically compresses STEP files by 75%–82% with zero geometry loss.',
    commandTitle: 'Lossless STEP Archival & Defeature Checklist',
    commandSnippet: `# Lossless gzip / ZIP archival (75-82% smaller, zero B-Rep loss):\n7z a -tzip assembly_clean.step.zip assembly_clean.step\n\n# Before exporting STEP AP242 from SolidWorks / Inventor / FreeCAD:\n# 1. Suppress cosmetic threads & small fasteners (bolts/washers/nuts)\n# 2. Export Exterior Faces / Shrinkwrap envelope for vendor sharing\n# 3. Prefer STEP AP242 (ISO 10303-242) over legacy IGES`,
    steps: [
      {
        title: '1. Always Try Lossless ZIP / .stpZ First',
        detail: 'STEP is verbose ASCII text. Zipping a 200 MB STEP file typically shrinks it to 35–45 MB with 100% intact B-Rep geometry and PMI.',
      },
      {
        title: '2. Defeature Internal Hardware & Cosmetic Threads',
        detail: 'In SolidWorks (Defeature), Inventor (Simplify), or NX (Simplify Assembly), suppress small fasteners, springs, embossed logos, and fillets under 1 mm before STEP export.',
      },
      {
        title: '3. Switch from IGES to STEP AP214/AP242',
        detail: 'IGES explodes solids into detached trimmed surfaces that bloat file size and break topology. STEP AP242 stores shared manifold B-Rep solids far more compactly.',
      },
    ],
    tools: [
      {
        name: 'FreeCAD',
        license: 'Open Source (Win/Mac/Linux)',
        note: 'Open STEP/IGES offline, strip hidden sub-parts, and re-export clean STEP AP214/AP242.',
        url: 'https://www.freecad.org/',
      },
      {
        name: 'CAD Exchanger',
        license: 'Commercial / Trial',
        note: 'Industrial B-Rep translator with assembly simplification and STEP/JT/glTF optimization.',
        url: 'https://cadexchanger.com/',
      },
      {
        name: '7-Zip',
        license: 'Open Source',
        note: 'Lossless .zip / .7z compression cuts plain-text STEP payloads by ~78% instantly.',
        url: 'https://www.7-zip.org/',
      },
    ],
  },
  stl: {
    id: 'stl',
    label: 'STL / OBJ / 3MF (3D Mesh)',
    ext: '.stl / .obj / .3mf',
    defaultMb: '120',
    defaultActionPct: '70',
    actionLabel: 'Binary STL + Polygon Decimation (%)',
    actionHint: 'Converting ASCII STL to Binary STL cuts size ~78% losslessly; quadric edge-collapse decimation removes redundant triangles on flat faces.',
    archiveFactor: 0.42,
    archiveLabel: 'Export as 3MF (ZIP-Packed Mesh)',
    baseReductionNote: 'Binary STL uses exactly 50 bytes per triangle (+84-byte header). Switching from ASCII STL to Binary STL or 3MF cuts file size dramatically before touching mesh resolution.',
    commandTitle: 'Binary STL & 3MF Mesh Size Formula + Blender/MeshLab Workflow',
    commandSnippet: `# Exact Binary STL size formula:\nSize_bytes = 84 + (Triangle_Count * 50)\n# Example: 500,000 triangles = 25,000,084 bytes (23.84 MB)\n\n# MeshLab (Offline, Open Source):\n# Filters -> Remeshing, Simplification -> Simplification: Quadric Edge Collapse Decimation\n# Check "Preserve Boundary", "Preserve Normal", "Preserve Topology"\n# Export Mesh As -> Binary STL or .3MF`,
    steps: [
      {
        title: '1. Convert ASCII STL to Binary STL or 3MF',
        detail: 'ASCII STL is ~4–5x larger than Binary STL for identical triangles. Exporting to 3MF adds built-in ZIP compression plus explicit units (mm/in).',
      },
      {
        title: '2. Re-Export from CAD with Realistic Chordal Deviation',
        detail: 'If you have the source STEP/SLDPRT, avoid over-tessellating: 0.01–0.02 mm chordal deviation and 5–10 deg angle tolerance is plenty for FDM/SLA 3D printing.',
      },
      {
        title: '3. Apply Quadric Edge-Collapse Decimation',
        detail: 'Use MeshLab or Blender (Decimate modifier) with "Preserve Topology" enabled so flat planar surfaces collapse cleanly without creating non-manifold holes.',
      },
    ],
    tools: [
      {
        name: 'MeshLab',
        license: 'Open Source (Win/Mac/Linux)',
        note: 'Industry-standard offline quadric edge-collapse mesh decimator and Binary STL converter.',
        url: 'https://www.meshlab.net/',
      },
      {
        name: 'Blender',
        license: 'Open Source (Win/Mac/Linux)',
        note: 'Non-destructive Decimate modifier and direct glTF/OBJ/STL export.',
        url: 'https://www.blender.org/',
      },
      {
        name: 'CADGuide STL Mesh Inspector',
        license: 'Free In-Browser',
        note: 'Inspect your local STL triangle count, volume, and watertightness directly in the browser.',
        url: '/toolbox/stl-mesh-checker',
      },
    ],
  },
  ifc: {
    id: 'ifc',
    label: 'IFC / RVT (BIM Models)',
    ext: '.ifc / .ifczip / .rvt',
    defaultMb: '350',
    defaultActionPct: '45',
    actionLabel: 'LoD Tessellation & Unused Family Purge (%)',
    actionHint: 'Purging unused Revit families and lowering curved MEP/furniture tessellation before IFC export reduces raw IFC size 30%–55%.',
    archiveFactor: 0.2,
    archiveLabel: 'Pack as IFCZIP (.ifczip)',
    baseReductionNote: 'Standard IFC-SPF (.ifc) is plain ISO 10303-21 ASCII text. Packaging as official buildingSMART .ifczip shrinks file size by 75%–85% with zero schema or property loss.',
    commandTitle: 'Revit Purge + Official buildingSMART IFCZIP Compression',
    commandSnippet: `# 1. In Autodesk Revit before exporting IFC:\n# Manage -> Purge Unused (run 3 passes)\n# File -> Save As -> Project -> Options -> Compact File\n# IFC Export -> Level of Detail for some element geometry: Low / Medium\n\n# 2. Lossless official IFCZIP container (supported by Solibri, Navisworks, Bonsai):\nzip -9 model_federated.ifczip model_federated.ifc`,
    steps: [
      {
        title: '1. Package IFC-SPF as Official .ifczip',
        detail: 'IFCZIP is a standard buildingSMART ZIP container containing a single .ifc file. Solibri, Navisworks, Archicad, and Bonsai open .ifczip natively at 15%–25% of the uncompressed size.',
      },
      {
        title: '2. Run Compact File & Purge Unused in Revit',
        detail: 'In Revit, run Manage -> Purge Unused (multiple passes to clear nested materials/families), delete unneeded DWG links, and save with "Compact File" enabled.',
      },
      {
        title: '3. Cap Curved Tessellation Level of Detail',
        detail: 'In Revit IFC Export Settings -> Level of Detail, avoid "High" on MEP fittings, bolts, and furniture—switching to "Low" or "Medium" prevents millions of redundant B-Rep facets.',
      },
    ],
    tools: [
      {
        name: 'Bonsai (BlenderBIM / IfcOpenShell)',
        license: 'Open Source',
        note: 'Run IfcPatch optimizers (ResetAbsoluteCoordinates, MergeDuplicateTypes) and export IFCZIP offline.',
        url: 'https://bonsaibim.org/',
      },
      {
        name: 'CADGuide IFC Schema Validator',
        license: 'Free In-Browser',
        note: 'Validate IFC-SPF spatial hierarchy and entity counts locally in your browser.',
        url: '/toolbox/online-ifc-viewer-validator',
      },
      {
        name: 'Revit to IFC Conversion Guide',
        license: 'CADGuide Reference',
        note: 'Step-by-step Revit IFC2x3/IFC4 export configuration and clash-ready mapping.',
        url: '/convert/revit-to-ifc',
      },
    ],
  },
};

export function CompressCadGuideClient() {
  const [format, setFormat] = useState<FormatKey>('dwg');
  const [sizeInput, setSizeInput] = useState<string>(FORMAT_SPECS.dwg.defaultMb);
  const [reductionInput, setReductionInput] = useState<string>(FORMAT_SPECS.dwg.defaultActionPct);
  const [includeArchive, setIncludeArchive] = useState<boolean>(true);
  const [copiedCmd, setCopiedCmd] = useState<boolean>(false);

  const spec = FORMAT_SPECS[format];

  const handleFormatChange = (next: FormatKey) => {
    setFormat(next);
    setSizeInput(FORMAT_SPECS[next].defaultMb);
    setReductionInput(FORMAT_SPECS[next].defaultActionPct);
    setCopiedCmd(false);
  };

  const budget = useMemo(() => {
    const origMb = Number.parseFloat(sizeInput);
    const pct = Number.parseFloat(reductionInput);
    if (!Number.isFinite(origMb) || origMb <= 0 || !Number.isFinite(pct) || pct < 0 || pct > 95) {
      return null;
    }
    const afterCleanup = origMb * (1 - pct / 100);
    const finalMb = includeArchive ? afterCleanup * spec.archiveFactor : afterCleanup;
    const savedMb = Math.max(0, origMb - finalMb);
    const savedPct = (savedMb / origMb) * 100;
    return {
      origMb,
      afterCleanup,
      finalMb,
      savedMb,
      savedPct,
    };
  }, [sizeInput, reductionInput, includeArchive, spec.archiveFactor]);

  const handleCopyCommand = async () => {
    try {
      await navigator.clipboard.writeText(spec.commandSnippet);
      setCopiedCmd(true);
      setTimeout(() => setCopiedCmd(false), 2000);
    } catch {
      setCopiedCmd(false);
    }
  };

  return (
    <div className="space-y-12">
      {/* Honest Route-B Scope Banner */}
      <section className="bg-blue-50/70 border border-blue-200 rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-black text-blue-700 uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" />
            <span>Offline Engineering Guide &amp; Compression Budget</span>
          </div>
          <p className="text-sm text-slate-700 font-medium leading-relaxed">
            Proprietary binary CAD files (.dwg, .rvt, .sldasm) should be purged locally inside native desktop tools. For open formats (STL, IFC, STEP, IGES, DXF, OBJ, SVG), you can run real local zero-upload compression right in your browser.
          </p>
        </div>
        <Link
          href="/toolbox/online-cad-file-compressor"
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black whitespace-nowrap shadow-sm transition-colors shrink-0"
        >
          <span>Open Local Browser Compressor →</span>
        </Link>
      </section>

      {/* Interactive Format Switcher + Size Reduction Budget Calculator */}
      <section className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
              <FileArchive className="w-5 h-5 text-blue-600" />
              <span>CAD File Compression Budget &amp; Workflow Selector</span>
            </h2>
            <p className="text-xs text-slate-500 font-medium mt-1">
              Select your CAD format to estimate post-cleanup file size and copy the verified local reduction commands.
            </p>
          </div>
        </div>

        {/* Format Tabs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3" role="tablist" aria-label="CAD format selector">
          {(Object.keys(FORMAT_SPECS) as FormatKey[]).map((key) => {
            const item = FORMAT_SPECS[key];
            const active = format === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`tab-format-${key}`}
                onClick={() => handleFormatChange(key)}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-300 hover:bg-blue-50/40'
                }`}
              >
                <div className={`text-[11px] font-black uppercase tracking-wider ${active ? 'text-blue-300' : 'text-blue-600'}`}>
                  {item.ext}
                </div>
                <div className="text-sm font-black mt-1">{item.label}</div>
              </button>
            );
          })}
        </div>

        {/* Calculator Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-slate-50 rounded-2xl border border-slate-200/80 p-5 space-y-4">
            <div className="flex items-center gap-2 text-xs font-black text-slate-500 uppercase tracking-wider">
              <Sliders className="w-3.5 h-3.5 text-blue-600" />
              <span>Compression Inputs ({spec.ext})</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="input-orig-mb" className="text-xs font-bold text-slate-700 block">
                  Current File Size (MB)
                </label>
                <input
                  id="input-orig-mb"
                  data-testid="input-orig-mb"
                  type="number"
                  min="0.1"
                  step="any"
                  value={sizeInput}
                  onChange={(e) => setSizeInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="input-reduction-pct" className="text-xs font-bold text-slate-700 block">
                  {spec.actionLabel}
                </label>
                <input
                  id="input-reduction-pct"
                  data-testid="input-reduction-pct"
                  type="number"
                  min="0"
                  max="95"
                  step="1"
                  value={reductionInput}
                  onChange={(e) => setReductionInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-xs font-bold text-slate-700 cursor-pointer pt-1">
              <input
                type="checkbox"
                data-testid="checkbox-archive"
                checked={includeArchive}
                onChange={(e) => setIncludeArchive(e.target.checked)}
                className="w-4 h-4 rounded accent-blue-600"
              />
              <span>
                Apply {spec.archiveLabel} (typical remaining payload ≈ {Math.round(spec.archiveFactor * 100)}% of cleaned file)
              </span>
            </label>

            <p className="text-xs text-slate-500 leading-relaxed">{spec.actionHint}</p>
          </div>

          {/* Results Card */}
          <div className="lg:col-span-5 bg-slate-900 text-white rounded-2xl p-6 space-y-4 shadow-md">
            <div className="text-[11px] font-black text-blue-300 uppercase tracking-widest">
              Estimated Transfer Size ({spec.ext})
            </div>
            <div className="flex items-baseline gap-2">
              <span data-testid="result-final-mb" className="text-4xl font-black text-white">
                {budget ? budget.finalMb.toFixed(1) : '—'}
              </span>
              <span className="text-sm font-bold text-blue-300">MB</span>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-800 text-xs">
              <div>
                <div className="text-slate-400 font-semibold">After Geometry/DB Clean</div>
                <div className="font-black text-slate-100 mt-0.5">
                  <span data-testid="result-clean-mb">{budget ? budget.afterCleanup.toFixed(1) : '—'}</span> MB
                </div>
              </div>
              <div>
                <div className="text-slate-400 font-semibold">Total Reduction</div>
                <div className="font-black text-emerald-400 mt-0.5">
                  <span data-testid="result-saved-pct">{budget ? budget.savedPct.toFixed(1) : '—'}</span>%
                </div>
              </div>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed pt-2 border-t border-slate-800">
              {spec.baseReductionNote}
            </p>
          </div>
        </div>

        {/* Copyable Real Command Block */}
        <div className="bg-slate-950 rounded-2xl p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-black text-slate-300">
              <Terminal className="w-4 h-4 text-emerald-400" />
              <span>{spec.commandTitle}</span>
            </div>
            <button
              type="button"
              data-testid="btn-copy-command"
              onClick={handleCopyCommand}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-blue-600 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              {copiedCmd ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedCmd ? 'Copied' : 'Copy Commands'}</span>
            </button>
          </div>
          <pre data-testid="command-snippet" className="font-mono text-xs text-emerald-300 overflow-x-auto leading-relaxed">
            {spec.commandSnippet}
          </pre>
        </div>
      </section>

      {/* Step-by-Step Procedure */}
      <section className="space-y-5">
        <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
          <Layers className="w-5 h-5 text-blue-600" />
          <span>Step-by-Step Reduction Workflow for {spec.label}</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {spec.steps.map((st, idx) => (
            <div key={idx} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2 shadow-xs">
              <h3 className="text-base font-black text-slate-900">{st.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed font-medium">{st.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Recommended Offline & In-Browser Tools */}
      <section className="space-y-5">
        <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
          <Wrench className="w-5 h-5 text-blue-600" />
          <span>Recommended Tools for {spec.ext} Reduction</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {spec.tools.map((t, idx) => {
            const isInternal = t.url.startsWith('/');
            return (
              <div key={idx} className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-4 shadow-xs">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-black text-slate-900">{t.name}</h3>
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      {t.license}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed font-medium">{t.note}</p>
                </div>
                {isInternal ? (
                  <Link
                    href={t.url}
                    className="inline-flex items-center justify-between px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-blue-600 text-white text-xs font-bold transition-colors"
                  >
                    <span>Open Utility</span>
                    <span>→</span>
                  </Link>
                ) : (
                  <a
                    href={t.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-between px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-blue-600 text-white text-xs font-bold transition-colors"
                  >
                    <span>Visit Official Site</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Cross-Format Summary Table */}
      <section className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-black text-slate-900">
          CAD Compression Benchmark Matrix by File Format
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-black uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Format</th>
                <th className="py-3 px-4">Primary Bloat Source</th>
                <th className="py-3 px-4">Lossless Method</th>
                <th className="py-3 px-4">Lossy / Simplification Method</th>
                <th className="py-3 px-4">Typical Reduction</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              <tr>
                <td className="py-3 px-4 font-bold text-slate-900">DWG / DXF</td>
                <td className="py-3 px-4">Orphaned RegApps, DGN linetypes, scale lists, unused blocks</td>
                <td className="py-3 px-4">-PURGE (Regapps/All), AUDIT, WBLOCK, 7z/ZIP</td>
                <td className="py-3 px-4">OVERKILL duplicate lines, flatten 3D/hatch density</td>
                <td className="py-3 px-4 font-bold text-emerald-700">40% – 85%</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-bold text-slate-900">STEP / IGES</td>
                <td className="py-3 px-4">Verbose ASCII text, internal hardware, cosmetic threads</td>
                <td className="py-3 px-4">ZIP / .stpZ (gzip) container on STEP AP242</td>
                <td className="py-3 px-4">Defeature / Simplify assembly before export</td>
                <td className="py-3 px-4 font-bold text-emerald-700">75% – 92%</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-bold text-slate-900">STL / OBJ</td>
                <td className="py-3 px-4">ASCII text encoding, overly fine chordal tessellation</td>
                <td className="py-3 px-4">ASCII STL to Binary STL or 3MF container</td>
                <td className="py-3 px-4">Quadric edge-collapse decimation (MeshLab / Blender)</td>
                <td className="py-3 px-4 font-bold text-emerald-700">70% – 90%</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-bold text-slate-900">IFC / RVT</td>
                <td className="py-3 px-4">Plain-text IFC-SPF, unused Revit families, high curved LoD</td>
                <td className="py-3 px-4">Official .ifczip container, Revit Compact File</td>
                <td className="py-3 px-4">Lower curved MEP/furniture tessellation LoD</td>
                <td className="py-3 px-4 font-bold text-emerald-700">75% – 88%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
