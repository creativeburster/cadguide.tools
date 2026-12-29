import type { Metadata } from 'next';
import Link from 'next/link';
import { siteBreadcrumbLd } from '@/lib/seo';
import { CompressCadGuideClient } from './compress-guide-client';

export const dynamic = 'force-static';

export const metadata: Metadata = {
  title: 'How to Compress CAD Files (DWG, STEP, STL, IFC) — Size Reduction Guide & Budget Calculator',
  description: 'Reduce DWG, STEP, STL, and IFC CAD file sizes safely without uploading proprietary designs. Compare lossless ZIP/IFCZIP/Binary STL compression, AutoCAD -PURGE commands, and offline desktop tools.',
  keywords: [
    'compress cad file',
    'cad file compressor',
    'reduce dwg file size',
    'compress step file',
    'reduce stl file size',
    'compress ifc file ifczip',
    'autocad purge regapps',
  ],
  alternates: {
    canonical: 'https://cadguide.tools/convert/compress-cad-file',
  },
  openGraph: {
    title: 'How to Compress CAD Files (DWG, STEP, STL, IFC) — CADGuide.tools',
    description: 'Verified offline workflows, AutoCAD cleanup commands, and file-size reduction budgets for DWG, STEP, STL, and IFC CAD files.',
    url: 'https://cadguide.tools/convert/compress-cad-file',
    type: 'website',
  },
};

const FAQS = [
  {
    q: 'Why should I avoid uploading proprietary DWG, STEP, or Revit files to random online CAD compressors?',
    a: 'Browser JavaScript cannot natively rewrite proprietary binary CAD databases like DWG or RVT, meaning sites claiming instant online compression either upload your intellectual property to remote servers or only re-pack a generic ZIP. Running native -PURGE, Defeature, Binary STL, or IFCZIP locally keeps 100% of your geometry offline and intact.',
  },
  {
    q: 'What is the fastest lossless way to compress a large STEP (.stp) or IFC (.ifc) file?',
    a: 'Both STEP (ISO 10303-21) and IFC-SPF are plain ASCII text formats. Packing them into standard ZIP, 7z, .stpZ, or official buildingSMART .ifczip typically shrinks file size by 75% to 85% with zero loss of B-Rep solids or BIM metadata.',
  },
  {
    q: 'Why is my 2D AutoCAD DWG file over 20 MB even when the drawing looks nearly empty?',
    a: 'Oversized DWG files are usually caused by orphaned Registered Applications (RegApps), imported MicroStation DGN linetypes, or bloated annotation scale lists carried in through XREFs. Running -PURGE (Regapps and All), AUDIT, -SCALELISTEDIT (Reset), and WBLOCK removes the hidden database bloat.',
  },
  {
    q: 'How do I shrink an STL mesh file without ruining 3D printing dimensional accuracy?',
    a: 'First convert ASCII STL to Binary STL or 3MF (which cuts file size by roughly 75%–80% with zero geometric change). If the triangle count is still too high, apply quadric edge-collapse decimation in MeshLab or Blender with Preserve Boundary and Preserve Topology enabled.',
  },
];

export default function CompressCadFilePage() {
  const breadcrumbs = siteBreadcrumbLd([
    { name: 'Home', path: '/' },
    { name: 'CAD Converters', path: '/convert' },
    { name: 'Compress CAD Files', path: '/convert/compress-cad-file' },
  ]);

  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  return (
    <div className="min-h-screen bg-slate-50/50">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />

      <section className="bg-gradient-to-b from-white to-slate-50 border-b border-slate-200/80 pt-10 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <nav className="flex items-center gap-2 text-xs font-semibold text-slate-600" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-blue-600 transition-colors">Home</Link>
            <span>/</span>
            <Link href="/convert" className="hover:text-blue-600 transition-colors">CAD Converters</Link>
            <span>/</span>
            <span className="text-slate-900 font-bold">Compress CAD Files</span>
          </nav>

          <div className="max-w-4xl space-y-3">
            <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight leading-tight">
              CAD File Compression &amp; Size Reduction Guide (DWG, STEP, STL, IFC)
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Estimate file-size savings and run verified offline reduction workflows for AutoCAD DWG, 3D STEP/IGES assemblies, STL/OBJ meshes, and openBIM IFC models without uploading confidential CAD files.
            </p>
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        <CompressCadGuideClient />

        <section className="space-y-5">
          <h2 className="text-2xl font-black text-slate-900">Frequently Asked Questions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {FAQS.map((faq, idx) => (
              <div key={idx} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2 shadow-xs">
                <h3 className="text-sm font-black text-slate-900">{faq.q}</h3>
                <p className="text-xs text-slate-600 leading-relaxed font-medium">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
