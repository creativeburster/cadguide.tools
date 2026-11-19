import { pageMetadata, siteBreadcrumbLd } from '@/lib/seo';
import { ToolboxEngineeringGuide } from '@/components/toolbox-engineering-guide';
import type { Metadata } from 'next';
import SurfaceRoughnessClient from './calculator-client';

export const metadata: Metadata = pageMetadata({
  title: 'Surface Roughness N1-N12 Grades & Ra/Rt Values Reference | CADGuide.tools',
  description: 'Searchable surface roughness conversion table covering N1-N12 grade numbers, Ra (um and uin), RMS, CLA, and Rt values.',
  path: '/toolbox/surface-roughness-reference',
});

export default function SurfaceRoughnessPage() {
  const breadcrumbs = siteBreadcrumbLd([
    { name: 'Home', path: '/' },
    { name: 'Toolbox', path: '/toolbox' },
    { name: 'Surface Roughness Reference', path: '/toolbox/surface-roughness-reference' },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }}
      />

      <main className="min-h-screen bg-slate-50 print:bg-white print:min-h-0">
        <section className="bg-white border-b-2 border-slate-200 py-14 print:hidden">
          <div className="max-w-[900px] mx-auto px-6 md:px-12 text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-base font-black bg-slate-100 text-slate-600 border border-slate-200 mb-4 uppercase tracking-[0.15em]">
              Surface Metrology Table
            </div>
            <h1 className="text-3xl md:text-4xl font-black mb-3 tracking-tight text-slate-900">
              Surface Roughness <span className="text-slate-400">N1–N12 &amp; Ra/Rt Values</span>
            </h1>
            <p className="text-xl text-slate-500 leading-relaxed font-medium">
              Searchable N1–N12 roughness grade numbers with Ra (μm / μin), RMS, CLA, and Rt reference table.
            </p>
          </div>
        </section>

        <section className="py-12 max-w-[1200px] mx-auto px-6 md:px-12 print:p-0">
          <SurfaceRoughnessClient />
          <ToolboxEngineeringGuide slug="surface-roughness-reference" />
        </section>
      </main>
    </>
  );
}
