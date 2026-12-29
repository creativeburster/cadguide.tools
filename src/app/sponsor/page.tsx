import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Check, Mail, ShieldCheck, Clock, CreditCard } from 'lucide-react';
import { pageMetadata, siteBreadcrumbLd } from '@/lib/seo';
import type { Metadata } from 'next';

export const metadata: Metadata = pageMetadata({
  title: 'Submit Your CAD Tool & Sponsorship Pricing — CADGuide.tools',
  description:
    'List your CAD, BIM, CAE, CAM, EDA, or 3D engineering software in the verified CADGuide.tools directory. Free reciprocal listing, $29 one-time fast-track review, or $69/month category sponsorship.',
  path: '/sponsor',
});

export default function SponsorPage() {
  const breadcrumbs = siteBreadcrumbLd([
    { name: 'Home', path: '/' },
    { name: 'Submit & Sponsor', path: '/sponsor' },
  ]);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }}
      />
      <SponsorBody />
    </>
  );
}

function contactHref(subject: string, template: string) {
  return `/contact?subject=${encodeURIComponent(subject)}&message=${encodeURIComponent(template)}`;
}

function SponsorBody() {
  const freeHref = contactHref(
    'Free Standard Listing Submission',
    'Product Name:\nOfficial Website URL:\nOfficial Pricing Page URL:\nCategory (2D CAD / 3D CAD / BIM / CAM / CAE / EDA / 3D Printing):\nSupported OS (Windows / macOS / Linux / Web):\nPage URL where you added a dofollow link to https://cadguide.tools:\nShort product summary:'
  );

  const fastTrackHref = contactHref(
    'Fast-Track Verified Listing ($29 One-time)',
    'Product Name:\nOfficial Website URL:\nOfficial Pricing Page URL:\nCategory (2D CAD / 3D CAD / BIM / CAM / CAE / EDA / 3D Printing):\nSupported OS (Windows / macOS / Linux / Web):\nBilling Email for PayPal Invoice ($29 USD one-time):\nShort product summary:'
  );

  const sponsorHref = contactHref(
    'Category / Toolbox Sponsorship ($69/month)',
    'Product Name:\nOfficial Website URL:\nTarget Category or Toolbox Pages (e.g., 3D Printing / STL / PCB / CAM / BIM):\nPreferred Plan ($69/month or $179/quarter):\nBilling Email for PayPal Invoice:\nBrief ad copy or call-to-action:'
  );

  return (
    <main className="min-h-screen bg-slate-50 py-16">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-100 uppercase tracking-wider">
            Directory Submissions &amp; Sponsorships
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">
            List Your Software on CADGuide.tools
          </h1>
          <p className="text-lg text-slate-600 leading-relaxed">
            Reach mechanical engineers, architects, CNC machinists, and BIM teams researching industrial software and running browser-based CAD tools.
          </p>
        </div>

        {/* 3 Pricing Tiers */}
        <div className="grid md:grid-cols-3 gap-7 items-stretch mb-16">
          {/* Tier 1: Free Standard */}
          <Card className="flex flex-col bg-white border border-slate-200 rounded-3xl shadow-sm">
            <CardHeader className="pb-4">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Reciprocal Queue
              </div>
              <CardTitle className="text-2xl font-black text-slate-900">Standard Listing</CardTitle>
              <div className="pt-3 flex items-baseline gap-1.5">
                <span className="text-4xl font-black text-slate-900">$0</span>
                <span className="text-sm font-medium text-slate-500">/ forever</span>
              </div>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col">
              <p className="text-sm text-slate-600 mb-6 leading-relaxed">
                For independent CAD, CAM, BIM, or engineering tools willing to exchange a verified editorial backlink.
              </p>
              <ul className="space-y-3 mb-8 text-sm text-slate-700 flex-1">
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Full verified directory profile with clean official website &amp; pricing links</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Indexed across OS, file format, industry &amp; alternatives pages</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Requires 1 live dofollow link to cadguide.tools on your site</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <span className="text-slate-500">Standard manual review queue (14–30 business days)</span>
                </li>
              </ul>
              <Button asChild variant="outline" className="w-full h-11 rounded-xl font-bold mt-auto">
                <Link href={freeHref}>Submit Free Listing</Link>
              </Button>
            </CardContent>
          </Card>

          {/* Tier 2: Fast-Track One-Time */}
          <Card className="flex flex-col bg-white border-2 border-blue-600 rounded-3xl shadow-lg shadow-blue-100/70 relative overflow-visible">
            <Badge className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-blue-600 text-white px-3.5 py-1 text-xs font-bold">
              Most Popular • Launch Pricing
            </Badge>
            <CardHeader className="pb-4">
              <div className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-1">
                Priority Verification
              </div>
              <CardTitle className="text-2xl font-black text-slate-900">Fast-Track Listing</CardTitle>
              <div className="pt-3 flex items-baseline gap-1.5">
                <span className="text-4xl font-black text-slate-900">$29</span>
                <span className="text-sm font-medium text-slate-500">one-time (no renewal)</span>
              </div>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col">
              <p className="text-sm text-slate-600 mb-6 leading-relaxed">
                Skip the queue with no reciprocal backlink required. Ideal for software launches and indie CAD utilities.
              </p>
              <ul className="space-y-3 mb-8 text-sm text-slate-700 flex-1">
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <span><strong>No reciprocal backlink required</strong></span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <span>Priority human verification &amp; publish within <strong>48 hours</strong></span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <span>Direct official links, full technical specs, formats &amp; verified third-party ratings (if available)</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <span>Immediate sitemap &amp; IndexNow submission upon publish</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <span>Pay only after eligibility check via PayPal Invoice (card or PayPal)</span>
                </li>
              </ul>
              <Button asChild className="w-full h-11 rounded-xl font-bold bg-blue-600 hover:bg-blue-700 text-white mt-auto">
                <Link href={fastTrackHref}>Request Fast-Track ($29)</Link>
              </Button>
            </CardContent>
          </Card>

          {/* Tier 3: Category / Toolbox Sponsor */}
          <Card className="flex flex-col bg-slate-900 text-white border border-slate-800 rounded-3xl shadow-md">
            <CardHeader className="pb-4">
              <div className="text-xs font-bold uppercase tracking-wider text-sky-400 mb-1">
                High-Intent Placement
              </div>
              <CardTitle className="text-2xl font-black text-white">Category / Toolbox Sponsor</CardTitle>
              <div className="pt-3 flex items-baseline gap-1.5">
                <span className="text-4xl font-black text-white">$69</span>
                <span className="text-sm font-medium text-slate-400">/ month (or $179 / quarter)</span>
              </div>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col">
              <p className="text-sm text-slate-300 mb-6 leading-relaxed">
                Place your product directly in front of engineers using relevant category pages or browser-based CAD tools.
              </p>
              <ul className="space-y-3 mb-8 text-sm text-slate-200 flex-1">
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                  <span>Clearly labelled <code className="text-sky-300">Sponsored</code> banner on matching Toolbox or Category pages (3D Printing, PCB, CAM, BIM, etc.)</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                  <span>Includes Fast-Track Verified Listing in our directory at no extra fee</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                  <span>Direct click-through URL with UTM tracking support</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                  <span>Cancel anytime • Formal PayPal Invoice for company expense reimbursement</span>
                </li>
              </ul>
              <Button asChild className="w-full h-11 rounded-xl font-bold bg-sky-500 hover:bg-sky-400 text-slate-950 mt-auto">
                <Link href={sponsorHref}>Book Sponsored Slot</Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* How It Works & Editorial Policy */}
        <div className="grid md:grid-cols-3 gap-6 mb-14">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-2">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-slate-900">1. Quick Eligibility Check</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Send your official product URL. We verify that it is a real, active standalone CAD, BIM, CAM, CAE, EDA, or engineering tool (no affiliate landing pages or spam sites).
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-2">
              <CreditCard className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-slate-900">2. PayPal Invoice After Approval</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              For paid tiers, we email you an official PayPal Invoice only after confirming eligibility. You can pay by PayPal balance or credit/debit card with a formal receipt.
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-2">
              <Clock className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-slate-900">3. Published &amp; Transparent</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Fast-Track listings go live within 48 hours. All directory data stays factual and sourced from your official documentation; paid placements are clearly marked Sponsored.
            </p>
          </div>
        </div>

        {/* Direct Email */}
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
          <div className="inline-flex items-center justify-center gap-2 text-slate-900 font-bold text-lg">
            <Mail className="w-5 h-5 text-blue-600" />
            <span>Prefer direct email?</span>
          </div>
          <p className="text-sm text-slate-600 max-w-xl mx-auto">
            Send your software URL and chosen option directly to{' '}
            <a
              href="mailto:support@cadguide.tools"
              className="font-bold text-blue-600 hover:underline"
            >
              support@cadguide.tools
            </a>
            . We reply within 24–48 business hours.
          </p>
        </div>
      </div>
    </main>
  );
}
