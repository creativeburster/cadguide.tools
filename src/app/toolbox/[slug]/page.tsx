import { pageMetadata, siteBreadcrumbLd } from '@/lib/seo';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { TOOLBOX_DATA } from '@/lib/toolbox-data';
import GenericToolboxClient from '@/components/generic-toolbox-client';
import { ToolboxEngineeringGuide } from '@/components/toolbox-engineering-guide';
import Link from 'next/link';

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const tool = TOOLBOX_DATA.find((t) => t.slug === slug);
  if (!tool) {
    return {};
  }

  return pageMetadata({
    title: `${tool.title} ${tool.origin === 'third-party' ? 'Specs' : 'Utility'}`,
    description: tool.description,
    path: `/toolbox/${slug}`,
  });
}

export const dynamicParams = false;

export function generateStaticParams() {
  return TOOLBOX_DATA.map((t) => ({
    slug: t.slug,
  }));
}

export default async function ToolboxDetailPage({ params }: { params: Params }) {
  const { slug } = await params;
  const tool = TOOLBOX_DATA.find((t) => t.slug === slug);
  if (!tool) {
    notFound();
  }

  const breadcrumbs = siteBreadcrumbLd([
    { name: 'Home', path: '/' },
    { name: 'Toolbox', path: '/toolbox' },
    { name: tool.title, path: `/toolbox/${slug}` },
  ]);

  return (
    <div className="min-h-screen bg-slate-50/50">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }}
      />

      {/* Header Breadcrumb */}
      <section className="bg-gradient-to-b from-white to-slate-50 border-b border-slate-200/80 pt-10 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <nav className="flex items-center gap-2 text-xs font-semibold text-slate-600" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-blue-600 transition-colors">Home</Link>
            <span>/</span>
            <Link href="/toolbox" className="hover:text-blue-600 transition-colors">Toolbox</Link>
            <span>/</span>
            <span className="text-slate-900 font-bold">{tool.title}</span>
          </nav>
        </div>
      </section>

      {/* Main Client Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <GenericToolboxClient tool={tool} />
        <ToolboxEngineeringGuide slug={slug} />
      </main>
    </div>
  );
}
