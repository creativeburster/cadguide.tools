import { pageMetadata, siteBreadcrumbLd } from '@/lib/seo';
import type { Metadata } from 'next';
import { RelatedTools } from '@/components/related-tools';

export const metadata: Metadata = pageMetadata({
  title: 'About CADGuide.tools — Independent CAD Software Directory & Engineering Toolbox',
  description:
    'CADGuide.tools is an independent, vendor-neutral CAD, BIM, CAE/CAM, and EDA directory aggregator and browser-local engineering toolbox. Learn how we verify specs and third-party ratings.',
  path: '/about',
});

export default function AboutPage() {
  const breadcrumbs = siteBreadcrumbLd([
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
  ]);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }}
      />
      <AboutBody />
    </>
  );
}

function AboutBody() {
  return (
    <main className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="bg-slate-900 text-white py-24 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(#2563eb_1px,transparent_1px)] [background-size:20px_20px]"></div>
        </div>
        <div className="max-w-[1000px] mx-auto px-6 md:px-12 relative z-10 text-center">
          <h1 className="text-5xl font-black mb-6 tracking-tight">Independent. Objective. <span className="text-blue-400">Reliable.</span></h1>
          <p className="text-xl text-slate-300 leading-relaxed">
            Our mission is to help every architect, engineer, and designer find the perfect software without the marketing noise.
          </p>
        </div>
      </section>

      {/* Content Section */}
      <section className="py-24 max-w-[1000px] mx-auto px-6 md:px-12">
        <div className="prose prose-slate lg:prose-xl max-w-none">
          <h2 className="text-3xl font-bold text-slate-900 mb-8">Why CADGuide.tools?</h2>
          <p>
            The CAD software market is fragmented, expensive, and often confusing. With hundreds of options ranging from free open-source tools to enterprise-level PLM suites, professionals often struggle to compare features, pricing, and real-world performance objectively.
          </p>
          <p>
            <strong>CADGuide.tools</strong> was founded to bridge this gap. We provide a structured, data-driven directory that allows you to filter software by operating system, industry, pricing model, and core features.
          </p>

          <div className="grid md:grid-cols-3 gap-8 my-16 not-prose">
            <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100 text-center">
              <div className="text-3xl mb-4 text-blue-600">📊</div>
              <h3 className="font-bold text-slate-900 mb-2">Neutral Data</h3>
              <p className="text-sm text-slate-600">We don&apos;t accept paid rankings or assign proprietary scores. All specs and ratings are sourced from official vendors and third-party review platforms.</p>
            </div>
            <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100 text-center">
              <div className="text-3xl mb-4 text-blue-600">🔍</div>
              <h3 className="font-bold text-slate-900 mb-2">Deep Faceting</h3>
              <p className="text-sm text-slate-600">Filter by OS, licensing (perpetual vs sub), and specific industries like AEC or Aero.</p>
            </div>
            <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100 text-center">
              <div className="text-3xl mb-4 text-blue-600">⚡</div>
              <h3 className="font-bold text-slate-900 mb-2">Fast Discovery</h3>
              <p className="text-sm text-slate-600">Find the right tool in 60 seconds using our Smart Matchmaker algorithm.</p>
            </div>
          </div>

          <h2 id="methodology" className="text-3xl font-bold text-slate-900 mb-8 mt-16 scroll-mt-24">Directory Aggregation &amp; Verification Methodology</h2>
          <p>
            To eliminate editorial bias and avoid pay-to-play rankings, <strong>CADGuide.tools does not publish proprietary scores or self-assigned ratings</strong>. Every software profile in our directory aggregates factual data directly from official vendor documentation and authoritative third-party review platforms:
          </p>
          
          <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100 my-10 not-prose">
            <div className="grid sm:grid-cols-2 gap-6">
              <div className="bg-white p-5 rounded-2xl border border-slate-200/80">
                <div className="font-bold text-slate-900 mb-1.5">🛠️ Official Technical Specifications</div>
                <p className="text-xs text-slate-600 leading-relaxed">Supported OS platforms, modeling kernels, native import/export file formats (DWG, DXF, STEP, IFC), API/SDK posture, and product definitions sourced directly from official vendor documentation.</p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200/80">
                <div className="font-bold text-slate-900 mb-1.5">💰 Direct Vendor Pricing Links</div>
                <p className="text-xs text-slate-600 leading-relaxed">Because software pricing varies by country, currency, and promotional cycle, we list licensing models and tier capabilities while linking directly to each vendor&apos;s official pricing page rather than hardcoding stale prices.</p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200/80">
                <div className="font-bold text-slate-900 mb-1.5">⭐ Third-Party Review Snapshots</div>
                <p className="text-xs text-slate-600 leading-relaxed">Where verified, user ratings and review counts are quoted with verification dates and direct links to G2, Capterra, TrustRadius, Gartner Peer Insights, and GetApp.</p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200/80">
                <div className="font-bold text-slate-900 mb-1.5">📋 Official FAQs &amp; Community Consensus</div>
                <p className="text-xs text-slate-600 leading-relaxed">FAQs reference vendor documentation and pros/cons summarize recurring themes across verified engineering communities rather than subjective house verdicts.</p>
              </div>
            </div>
          </div>

          <h3 className="text-2xl font-bold text-slate-900 mb-4">Continuous Spec Maintenance</h3>
          <p>
            Our directory records are audited in structured batches to verify active official URLs, discontinued product status, file format compatibility, and third-party review links. Dynamic details like current version numbers and regional prices always link directly to the vendor&apos;s live portal.
          </p>

          <h2 id="disclosure" className="text-3xl font-bold text-slate-900 mb-8 mt-16 scroll-mt-24">Editorial Independence &amp; Disclosure</h2>
          <p>
            <strong>CADGuide.tools</strong> is an independent personal project created and maintained by practicing professionals working in the CAD and engineering software industry. Although our contributors have hands-on professional experience across major CAD ecosystems (including DWG-based drafting platforms and cloud CAD viewers), this website operates entirely as an independent resource and has no corporate affiliation, ownership tie, or commercial sponsorship agreement with any software vendor or employer.
          </p>
          <p>
            Directory listings, format specifications, and comparison tables are compiled from public official documentation and third-party review platforms. We do not sell rankings or accept payment to alter directory placement.
          </p>

          <h2 className="text-3xl font-bold text-slate-900 mb-8 mt-16">Our Philosophy</h2>
          <p>
            We believe that software should be a tool that empowers your creativity, not a barrier. Whether you are a student looking for a free alternative to AutoCAD or a large enterprise coordinating a multi-billion dollar BIM project, we are here to provide the insights you need.
          </p>
          
          <RelatedTools />
        </div>
      </section>
    </main>
  );
}
