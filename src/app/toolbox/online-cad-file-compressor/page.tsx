import type { Metadata } from 'next';
import Link from 'next/link';
import { pageMetadata, siteBreadcrumbLd } from '@/lib/seo';
import { ToolboxEngineeringGuide } from '@/components/toolbox-engineering-guide';
import OnlineCadCompressorClient from './compressor-client';

export const dynamic = 'force-static';

export const metadata: Metadata = pageMetadata({
  title: 'Online CAD File Size Compressor & Optimizer',
  description:
    'Compress STL, IFC, STEP, IGES, DXF, OBJ, and SVG CAD files locally in your browser with zero server uploads. Convert ASCII STL to Binary STL, pack official .ifczip / .stpz, clean DXF bloat, and generate safe AutoCAD DWG purge scripts.',
  path: '/toolbox/online-cad-file-compressor',
});

const FAQS = [
  {
    q: 'Does this online CAD compressor upload my drawings to a server?',
    a: 'No. Every byte is processed locally inside your web browser using deterministic JavaScript encoders and the standard Web CompressionStream API. Your intellectual property never leaves your computer.',
  },
  {
    q: 'How much smaller does an ASCII STL become when converted to Binary STL?',
    a: 'Binary STL uses an exact deterministic size of 84 + (50 × triangle_count) bytes, compared to roughly 200–260 bytes per triangle in ASCII STL. Converting ASCII STL to Binary STL cuts file size by 75% to 82% with standard 32-bit float vertex precision.',
  },
  {
    q: 'Can Revit, Navisworks, and Solibri open the .ifczip files created here directly?',
    a: 'Yes. IFCZIP (.ifczip) is an official buildingSMART standard container holding a single IFC-SPF (.ifc) model compressed with standard DEFLATE. Major BIM tools including Revit, Navisworks, Solibri, Archicad, and Bonsai open .ifczip directly without manual unzipping.',
  },
  {
    q: 'Why does the browser tool generate a .scr purge script and ZIP for DWG instead of rewriting raw DWG bytes?',
    a: 'DWG is a closed proprietary binary format that already applies internal LZ77 compression (since AutoCAD 2004 / AC1018). Rewriting raw DWG databases in browser JavaScript risks corrupting annotations, XREFs, or dynamic blocks. Running the generated -PURGE / AUDIT / -SCALELISTEDIT .scr script inside AutoCAD, BricsCAD, GstarCAD, or ZWCAD safely removes RegApp bloat for 40%–85% native reduction.',
  },
];

export default function OnlineCadFileCompressorPage() {
  const breadcrumbs = siteBreadcrumbLd([
    { name: 'Home', path: '/' },
    { name: 'Toolbox', path: '/toolbox' },
    { name: 'Online CAD File Size Compressor & Optimizer', path: '/toolbox/online-cad-file-compressor' },
  ]);

  const webAppLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Online CAD File Size Compressor & Optimizer',
    url: 'https://cadguide.tools/toolbox/online-cad-file-compressor',
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any (Web Browser)',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    featureList: [
      'ASCII STL to Binary STL lossless compression',
      'Official buildingSMART IFCZIP (.ifczip) compression',
      'ISO 10303-21 STEP (.stp/.step) minification and .stpz GZIP compression',
      'ASCII DXF THUMBNAILIMAGE stripping and coordinate trimming',
      'Wavefront OBJ and SVG local optimization',
      'AutoCAD / GstarCAD / BricsCAD / ZWCAD -PURGE .scr script generator for DWG',
    ],
  };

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
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />

      <main className="min-h-screen bg-slate-50">
        <section className="bg-slate-900 text-white py-14 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:20px_20px]"></div>
          </div>
          <div className="max-w-[1200px] mx-auto px-6 md:px-12 relative z-10 space-y-5">
            <nav className="flex items-center justify-center gap-2 text-xs font-semibold text-slate-400" aria-label="Breadcrumb">
              <Link href="/" className="hover:text-white transition-colors">Home</Link>
              <span>/</span>
              <Link href="/toolbox" className="hover:text-white transition-colors">Toolbox</Link>
              <span>/</span>
              <span className="text-blue-300 font-bold">Online CAD File Compressor</span>
            </nav>

            <div className="text-center max-w-3xl mx-auto space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-black bg-blue-500/15 text-blue-300 border border-blue-500/30 uppercase tracking-[0.15em]">
                100% Local Browser CAD Engine
              </div>
              <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-tight">
                Online CAD File Size <span className="text-blue-400">Compressor &amp; Optimizer</span>
              </h1>
              <p className="text-sm md:text-lg text-slate-300 leading-relaxed font-medium">
                Shrink STL, IFC, STEP, IGES, DXF, OBJ, and SVG files directly inside your browser with zero server uploads—and package DWG/RVT files safely with official AutoCAD cleanup scripts.
              </p>
            </div>
          </div>
        </section>

        <section className="py-10 max-w-[1200px] mx-auto px-6 md:px-12 space-y-12">
          <OnlineCadCompressorClient />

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

          <ToolboxEngineeringGuide slug="online-cad-file-compressor" />
        </section>
      </main>
    </>
  );
}
