'use client';

import { useState, useCallback } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Upload, FileBox, AlertTriangle, CheckCircle, Loader, Download, RotateCcw, ExternalLink } from 'lucide-react';

interface MeshStats {
  fileName: string;
  fileSize: number;
  fileType: 'ASCII' | 'Binary' | '';
  triangleCount: number;
  boundingBox: { min: [number, number, number]; max: [number, number, number] };
  volume: number;
  surfaceArea: number;
  edgeCount: number;
  uniqueEdges: number;
  openEdges: number;
  nonManifoldEdges: number;
  isWatertight: boolean;
}

// 10x10x10 mm watertight unit cube (12 triangles, V = 1000 mm3, A = 600 mm2)
const SAMPLE_CUBE_STL = `solid unit_cube_10mm
  facet normal 0 0 -1
    outer loop
      vertex 0 0 0
      vertex 10 10 0
      vertex 10 0 0
    endloop
  endfacet
  facet normal 0 0 -1
    outer loop
      vertex 0 0 0
      vertex 0 10 0
      vertex 10 10 0
    endloop
  endfacet
  facet normal 0 0 1
    outer loop
      vertex 0 0 10
      vertex 10 0 10
      vertex 10 10 10
    endloop
  endfacet
  facet normal 0 0 1
    outer loop
      vertex 0 0 10
      vertex 10 10 10
      vertex 0 10 10
    endloop
  endfacet
  facet normal 0 -1 0
    outer loop
      vertex 0 0 0
      vertex 10 0 0
      vertex 10 0 10
    endloop
  endfacet
  facet normal 0 -1 0
    outer loop
      vertex 0 0 0
      vertex 10 0 10
      vertex 0 0 10
    endloop
  endfacet
  facet normal 1 0 0
    outer loop
      vertex 10 0 0
      vertex 10 10 0
      vertex 10 10 10
    endloop
  endfacet
  facet normal 1 0 0
    outer loop
      vertex 10 0 0
      vertex 10 10 10
      vertex 10 0 10
    endloop
  endfacet
  facet normal 0 1 0
    outer loop
      vertex 10 10 0
      vertex 0 10 0
      vertex 0 10 10
    endloop
  endfacet
  facet normal 0 1 0
    outer loop
      vertex 10 10 0
      vertex 0 10 10
      vertex 10 10 10
    endloop
  endfacet
  facet normal -1 0 0
    outer loop
      vertex 0 10 0
      vertex 0 0 0
      vertex 0 0 10
    endloop
  endfacet
  facet normal -1 0 0
    outer loop
      vertex 0 10 0
      vertex 0 0 10
      vertex 0 10 10
    endloop
  endfacet
endsolid unit_cube_10mm`;

function normCoord(v: number): string {
  const clean = Math.abs(v) < 1e-9 ? 0 : v;
  return clean.toFixed(4);
}

function analyzeTriangles(triangles: number[][], fileName: string, fileSize: number, fileType: 'ASCII' | 'Binary'): MeshStats {
  const min: [number, number, number] = [Infinity, Infinity, Infinity];
  const max: [number, number, number] = [-Infinity, -Infinity, -Infinity];
  for (const t of triangles) {
    for (let i = 0; i < 3; i++) {
      const v = [t[i * 3], t[i * 3 + 1], t[i * 3 + 2]];
      for (let j = 0; j < 3; j++) {
        if (v[j] < min[j]) min[j] = v[j];
        if (v[j] > max[j]) max[j] = v[j];
      }
    }
  }

  let volume = 0;
  let surfaceArea = 0;
  for (const t of triangles) {
    const v1 = [t[0], t[1], t[2]];
    const v2 = [t[3], t[4], t[5]];
    const v3 = [t[6], t[7], t[8]];

    const cross = [
      v2[1] * v3[2] - v2[2] * v3[1],
      v2[2] * v3[0] - v2[0] * v3[2],
      v2[0] * v3[1] - v2[1] * v3[0],
    ];
    volume += (v1[0] * cross[0] + v1[1] * cross[1] + v1[2] * cross[2]) / 6;

    const e1 = [v2[0] - v1[0], v2[1] - v1[1], v2[2] - v1[2]];
    const e2 = [v3[0] - v1[0], v3[1] - v1[1], v3[2] - v1[2]];
    const triCross = [
      e1[1] * e2[2] - e1[2] * e2[1],
      e1[2] * e2[0] - e1[0] * e2[2],
      e1[0] * e2[1] - e1[1] * e2[0],
    ];
    surfaceArea += Math.sqrt(triCross[0] ** 2 + triCross[1] ** 2 + triCross[2] ** 2) / 2;
  }
  volume = Math.abs(volume);

  const edgeMap = new Map<string, number>();
  for (const t of triangles) {
    const p1 = `${normCoord(t[0])},${normCoord(t[1])},${normCoord(t[2])}`;
    const p2 = `${normCoord(t[3])},${normCoord(t[4])},${normCoord(t[5])}`;
    const p3 = `${normCoord(t[6])},${normCoord(t[7])},${normCoord(t[8])}`;
    const edges = [
      [p1, p2],
      [p2, p3],
      [p3, p1],
    ];
    for (const [ka, kb] of edges) {
      const key = ka < kb ? `${ka}|${kb}` : `${kb}|${ka}`;
      edgeMap.set(key, (edgeMap.get(key) || 0) + 1);
    }
  }

  let openEdges = 0;
  let nonManifoldEdges = 0;
  for (const count of edgeMap.values()) {
    if (count === 1) openEdges++;
    if (count !== 2) nonManifoldEdges++;
  }

  return {
    fileName,
    fileSize,
    fileType,
    triangleCount: triangles.length,
    boundingBox: { min, max },
    volume,
    surfaceArea,
    edgeCount: triangles.length * 3,
    uniqueEdges: edgeMap.size,
    openEdges,
    nonManifoldEdges,
    isWatertight: nonManifoldEdges === 0,
  };
}

function parseAsciiTriangles(text: string): number[][] {
  const triangles: number[][] = [];
  const numPattern = '([+-]?(?:\\d+\\.?\\d*|\\.\\d+)(?:[eE][+-]?\\d+)?)';
  const facetRegex = new RegExp(
    `facet\\s+normal\\s+${numPattern}\\s+${numPattern}\\s+${numPattern}[\\s\\S]*?outer\\s+loop[\\s\\S]*?vertex\\s+${numPattern}\\s+${numPattern}\\s+${numPattern}[\\s\\S]*?vertex\\s+${numPattern}\\s+${numPattern}\\s+${numPattern}[\\s\\S]*?vertex\\s+${numPattern}\\s+${numPattern}\\s+${numPattern}`,
    'gi'
  );
  let match;
  while ((match = facetRegex.exec(text)) !== null) {
    triangles.push([
      parseFloat(match[4]), parseFloat(match[5]), parseFloat(match[6]),
      parseFloat(match[7]), parseFloat(match[8]), parseFloat(match[9]),
      parseFloat(match[10]), parseFloat(match[11]), parseFloat(match[12]),
    ]);
  }
  return triangles;
}

export default function STLMeshCheckerClient() {
  const [stats, setStats] = useState<MeshStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const parseSTL = useCallback(async (file: File) => {
    setLoading(true);
    setError(null);
    setStats(null);

    try {
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);

      let isBinary = false;
      if (bytes.length >= 84) {
        const view = new DataView(buffer);
        const triCount = view.getUint32(80, true);
        if (bytes.length === 84 + triCount * 50) {
          isBinary = true;
        }
      }

      const headerStr = new TextDecoder().decode(bytes.slice(0, 80));
      const looksAscii = !isBinary && /^\s*solid\b/i.test(headerStr);

      let triangles: number[][] = [];
      let detectedType: 'ASCII' | 'Binary' = 'Binary';

      if (looksAscii) {
        const text = new TextDecoder().decode(bytes);
        triangles = parseAsciiTriangles(text);
        detectedType = 'ASCII';
      } else if (isBinary) {
        const view = new DataView(buffer);
        const triCount = view.getUint32(80, true);
        let offset = 84;
        for (let i = 0; i < triCount && offset + 50 <= bytes.length; i++) {
          offset += 12; // skip normal
          const v1 = [view.getFloat32(offset, true), view.getFloat32(offset + 4, true), view.getFloat32(offset + 8, true)];
          offset += 12;
          const v2 = [view.getFloat32(offset, true), view.getFloat32(offset + 4, true), view.getFloat32(offset + 8, true)];
          offset += 12;
          const v3 = [view.getFloat32(offset, true), view.getFloat32(offset + 4, true), view.getFloat32(offset + 8, true)];
          offset += 12;
          offset += 2; // attribute byte count
          triangles.push([...v1, ...v2, ...v3]);
        }
        detectedType = 'Binary';
      } else {
        setError('Unrecognized STL structure. File does not match Binary STL byte length or ASCII STL solid header.');
        setLoading(false);
        return;
      }

      if (triangles.length === 0) {
        setError('No triangles found in STL file. The file may be corrupted or empty.');
        setLoading(false);
        return;
      }

      setStats(analyzeTriangles(triangles, file.name, file.size, detectedType));
    } catch (err) {
      setError(`Failed to parse STL file: ${(err as Error).message}`);
    }
    setLoading(false);
  }, []);

  const handleLoadSample = useCallback(() => {
    setError(null);
    const tris = parseAsciiTriangles(SAMPLE_CUBE_STL);
    const size = new TextEncoder().encode(SAMPLE_CUBE_STL).length;
    setStats(analyzeTriangles(tris, 'sample-cube-10mm.stl', size, 'ASCII'));
  }, []);

  const handleReset = useCallback(() => {
    setStats(null);
    setError(null);
  }, []);

  const handleExportCsv = useCallback(() => {
    if (!stats) return;
    const rows = [
      ['Metric', 'Value', 'Unit'],
      ['File Name', stats.fileName, 'text'],
      ['File Size', String(stats.fileSize), 'bytes'],
      ['Format', stats.fileType, 'text'],
      ['Triangle Count', String(stats.triangleCount), 'count'],
      ['Total Half-Edges', String(stats.edgeCount), 'count'],
      ['Unique Edges', String(stats.uniqueEdges), 'count'],
      ['Open Edges (Count == 1)', String(stats.openEdges), 'count'],
      ['Non-Manifold Edges (Count != 2)', String(stats.nonManifoldEdges), 'count'],
      ['Watertight', stats.isWatertight ? 'YES' : 'NO', 'boolean'],
      ['BBox X', (stats.boundingBox.max[0] - stats.boundingBox.min[0]).toFixed(4), 'mm'],
      ['BBox Y', (stats.boundingBox.max[1] - stats.boundingBox.min[1]).toFixed(4), 'mm'],
      ['BBox Z', (stats.boundingBox.max[2] - stats.boundingBox.min[2]).toFixed(4), 'mm'],
      ['Mesh Volume', stats.volume.toFixed(4), 'mm3'],
      ['Surface Area', stats.surfaceArea.toFixed(4), 'mm2'],
    ];
    const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'stl-mesh-inspection.csv';
    a.click();
    URL.revokeObjectURL(url);
  }, [stats]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file && file.name.toLowerCase().endsWith('.stl')) {
      parseSTL(file);
    } else {
      setError('Please drop a .stl file.');
    }
  }, [parseSTL]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) parseSTL(file);
    e.target.value = '';
  }, [parseSTL]);

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            data-testid="stl-load-sample-btn"
            onClick={handleLoadSample}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-black transition cursor-pointer"
          >
            <FileBox className="w-4 h-4" />
            Load Sample 10mm Cube STL
          </button>
          <button
            type="button"
            data-testid="stl-reset-btn"
            onClick={handleReset}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-black transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
        </div>
        {stats && (
          <button
            type="button"
            data-testid="stl-export-csv-btn"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-black transition cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        )}
      </div>

      {/* Drop Zone */}
      <div
        onDrop={handleDrop}
        onDragOver={e => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        className={`relative border-2 border-dashed rounded-3xl p-12 text-center transition-all cursor-pointer ${
          dragOver ? 'border-blue-500 bg-blue-50' : 'border-slate-200 bg-white hover:border-slate-300'
        }`}
        onClick={() => document.getElementById('stl-file-input')?.click()}
      >
        <input id="stl-file-input" data-testid="stl-file-input" type="file" accept=".stl" className="hidden" onChange={handleFileInput} />
        {loading ? (
          <div className="flex flex-col items-center gap-4">
            <Loader className="w-12 h-12 text-blue-500 animate-spin" />
            <p className="text-lg font-bold text-slate-600">Parsing STL file...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600">
              <Upload className="w-8 h-8" />
            </div>
            <div>
              <p className="text-lg font-black text-slate-900">Drop your STL file here</p>
              <p className="text-base text-slate-500 font-medium mt-1">or click to browse • ASCII &amp; Binary .stl files • 100% browser-local processing</p>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div data-testid="stl-error-box" className="bg-red-50 border border-red-200 rounded-2xl p-6 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-red-500 shrink-0" />
          <p className="text-lg font-bold text-red-700">{error}</p>
        </div>
      )}

      {stats && (
        <div className="space-y-6">
          {/* File Info */}
          <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <FileBox className="w-6 h-6 text-blue-600" />
              <h2 className="text-lg font-black text-slate-900 tracking-tight">{stats.fileName}</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { id: 'size', label: 'File Size', value: formatSize(stats.fileSize) },
                { id: 'format', label: 'Format', value: stats.fileType },
                { id: 'triangles', label: 'Triangles', value: stats.triangleCount.toLocaleString() },
                { id: 'edges', label: 'Unique Edges', value: stats.uniqueEdges.toLocaleString() },
              ].map(item => (
                <div key={item.label} className="rounded-2xl bg-slate-50 border border-slate-100 p-4">
                  <p className="text-sm font-black text-slate-400 uppercase tracking-wider mb-1">{item.label}</p>
                  <p data-testid={`stl-stat-${item.id}`} className="text-lg font-black text-slate-900">{item.value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Bounding Box */}
          <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm">
            <h3 className="text-lg font-black text-slate-900 mb-4">Bounding Box (mm)</h3>
            <div className="grid grid-cols-3 gap-4">
              {(['X', 'Y', 'Z'] as const).map((axis, i) => {
                const size = stats.boundingBox.max[i] - stats.boundingBox.min[i];
                return (
                  <div key={axis} className="rounded-2xl bg-slate-50 border border-slate-100 p-4">
                    <p className="text-sm font-black text-slate-400 uppercase tracking-wider mb-1">{axis}-Axis</p>
                    <p className="text-xl font-black text-slate-900">{size.toFixed(2)}<span className="text-base text-slate-400 font-bold ml-1">mm</span></p>
                    <p className="text-sm text-slate-400 mt-1 font-medium">{stats.boundingBox.min[i].toFixed(2)} to {stats.boundingBox.max[i].toFixed(2)}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Volume & Surface Area */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm">
              <p className="text-sm font-black text-slate-400 uppercase tracking-wider mb-2">Mesh Volume</p>
              <p data-testid="stl-volume" className="text-3xl font-black text-blue-600">{stats.volume.toFixed(2)}<span className="text-lg font-bold ml-2 text-slate-400">mm³</span></p>
              <p className="text-base text-slate-500 mt-2 font-medium">{(stats.volume / 1000).toFixed(3)} cm³</p>
            </div>
            <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm">
              <p className="text-sm font-black text-slate-400 uppercase tracking-wider mb-2">Surface Area</p>
              <p data-testid="stl-area" className="text-3xl font-black text-emerald-600">{stats.surfaceArea.toFixed(2)}<span className="text-lg font-bold ml-2 text-slate-400">mm²</span></p>
              <p className="text-base text-slate-500 mt-2 font-medium">{(stats.surfaceArea / 100).toFixed(3)} cm²</p>
            </div>
          </div>

          {/* Watertightness Check */}
          <div data-testid="stl-watertight" className={`rounded-3xl border-2 p-8 ${stats.isWatertight ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'}`}>
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${stats.isWatertight ? 'bg-emerald-500' : 'bg-red-500'} text-white`}>
                {stats.isWatertight ? <CheckCircle className="w-6 h-6" /> : <AlertTriangle className="w-6 h-6" />}
              </div>
              <div>
                <p className={`text-lg font-black ${stats.isWatertight ? 'text-emerald-700' : 'text-red-700'}`}>
                  {stats.isWatertight ? 'Mesh is Watertight' : 'Mesh is NOT Watertight'}
                </p>
                <p className="text-base text-slate-600 font-medium mt-1">
                  {stats.isWatertight
                    ? 'All edges are shared by exactly 2 triangles.'
                    : `${stats.nonManifoldEdges} non-manifold edges found (${stats.openEdges} open boundary edges where count = 1).`}
                </p>
                <a
                  href="https://en.wikipedia.org/wiki/STL_(file_format)"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm font-bold text-blue-700 hover:underline mt-2"
                >
                  STL File Format Specification (Wikipedia) <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      <RelatedTools compact />
    </div>
  );
}
