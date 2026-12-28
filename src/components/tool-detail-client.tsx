"use client";

import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ToolLogo } from "@/components/tool-logo";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";
import { RelatedTools } from '@/components/related-tools';
import { CheckCircle2, XCircle, ExternalLink, ChevronRight, Globe, Cpu, Layers, ShieldCheck, CreditCard, MessageSquare, Zap, HelpCircle, BarChart3, Search, Scale, Sparkles, TrendingUp, Plug, Award, FileText, Tag, Languages, Cloud, Code2, Lock, Star, Heart, Download } from "lucide-react";
import type { Tool, Category } from "@/lib/data";
import { linkifyToolNames, type LinkifyTool } from "@/lib/linkify";
import { priceSuffix } from "@/lib/utils";
import { getBestDealForTool } from '@/lib/deals-data';

export interface ComparisonPairSummary {
  pairSlug: string;
  a: { slug: string; name: string };
  b: { slug: string; name: string };
}

interface Props {
  tool: Tool;
  category?: Category;
  alternativeTools: (Tool | undefined)[];
  toolComparisons?: ComparisonPairSummary[];
  /** Slim {name, slug} list of every tool, used only for auto-linking mentions. */
  linkTools: LinkifyTool[];
  /** Top-rated tools in the same category, computed on the server. */
  trendingTools: Tool[];
}

export function ToolDetailClient({ tool, category, alternativeTools, toolComparisons = [], linkTools, trendingTools }: Props) {
  const [activeSection, setActiveSection] = useState("overview");
  const [showAllLanguages, setShowAllLanguages] = useState(false);
  const bestDeal = tool.discontinued ? null : getBestDealForTool(tool.slug);

  // Long localization lists (e.g. LibreCAD's 42 community catalogs) would otherwise
  // flood the card, so the first few render and the rest sit behind a toggle.
  const LANGUAGE_PREVIEW = 10;
  const allLanguages = tool.languages || [];
  const visibleLanguages = showAllLanguages
    ? allLanguages
    : allLanguages.slice(0, LANGUAGE_PREVIEW);
  const hiddenLanguageCount = allLanguages.length - visibleLanguages.length;

  const renderFaqAnswer = (text: string) => {
    const linkRegex = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s)]+)/g;
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = linkRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(
          ...linkifyToolNames(text.slice(lastIndex, match.index), linkTools, {
            currentSlug: tool.slug,
          })
        );
      }
      if (match[1] && match[2]) {
        parts.push(
          <a
            key={match.index}
            href={match[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 font-semibold underline hover:text-blue-800 inline-flex items-center gap-0.5"
          >
            {match[1]}
            <ExternalLink className="w-3.5 h-3.5 inline ml-0.5" />
          </a>
        );
      } else if (match[3]) {
        parts.push(
          <a
            key={match.index}
            href={match[3]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 font-semibold underline hover:text-blue-800 inline-flex items-center gap-0.5"
          >
            {match[3]}
            <ExternalLink className="w-3.5 h-3.5 inline ml-0.5" />
          </a>
        );
      }
      lastIndex = match.index + match[0].length;
    }
    if (lastIndex < text.length) {
      parts.push(
        ...linkifyToolNames(text.slice(lastIndex), linkTools, {
          currentSlug: tool.slug,
        })
      );
    }
    return parts.length > 0 ? parts : text;
  };

  const formatTierPrice = (price: string | number | undefined | null): string => {
    if (price === undefined || price === null) return "";
    const pStr = String(price).trim();
    if (!pStr) return "";
    if (/^[\$€£¥~]/.test(pStr) || /^[A-Za-z]/.test(pStr)) {
      return pStr;
    }
    return `$${pStr}`;
  };

  // Helper functions for dynamic tree capillaries
  const getPlatformSlug = (platName: string): string | null => {
    const name = platName.toLowerCase();
    if (name.includes("mac")) return "mac";
    if (name.includes("win")) return "windows";
    if (name.includes("linux")) return "linux";
    if (name.includes("ios") || name.includes("ipad")) return "ios";
    if (name.includes("android")) return "android";
    if (name.includes("web") || name.includes("browser") || name.includes("cloud")) return "web";
    return null;
  };

  const getFormatSlug = (fmt: string): string | null => {
    const norm = fmt.toLowerCase().replace(/[^a-z0-9]/g, "");
    const known = new Set([
      "dwg", "dxf", "step", "iges", "stl", "obj", "fbx", "ifc", "rvt",
      "3dm", "sldprt", "ipt", "sat", "jt", "dgn", "pdf", "3mf", "usd",
      "gcode", "cgr", "dwf", "exb", "slddrw", "idw", "vda", "catpart",
      "nxprt", "creoprt", "f3d"
    ]);
    if (known.has(norm)) return norm;
    if (norm === "stp" || norm.startsWith("stepap")) return "step";
    if (norm === "igs") return "iges";
    if (norm === "dwfx") return "dwf";
    if (norm === "usdz" || norm === "usdc" || norm === "usda") return "usd";
    if (norm === "ifc2x3" || norm === "ifc4") return "ifc";
    return null;
  };

  const getLicenseHref = (label: string): string | null => {
    const l = label.toLowerCase();
    if (l.includes("open source") || l.includes("open-source") || l.includes("gpl") || l.includes("lgpl") || l.includes("mit")) return "/open-source";
    if (l === "free") return "/free";
    if (l.includes("freemium")) return "/pricing/freemium";
    if (l.includes("perpetual") || l.includes("one-time") || l.includes("buyout")) return "/pricing/perpetual";
    if (l.includes("subscription") || l.includes("annual") || l.includes("monthly") || l.includes("named user")) return "/pricing/subscription";
    if (l.includes("network") || l.includes("floating") || l.includes("concurrent")) return "/pricing/network";
    if (l.includes("education") || l.includes("academic") || l.includes("student")) return "/pricing/educational";
    return null;
  };

  const getSectorLinks = (t: Tool) => {
    const links: { name: string; href: string }[] = [];
    const inds = t.industries ?? [];
    
    if (t.category_id === "c5") {
      if (inds.some(i => ["CAE", "Simulation", "Structural"].includes(i)) || /cae|fea|simulation|cfd/i.test(t.name + " " + t.short_desc)) {
        links.push({ name: "CAE & Simulation", href: "/sectors/cae" });
      }
      if (inds.some(i => ["Manufacturing", "Machining", "Tooling"].includes(i)) || /cam|cnc|toolpath|milling/i.test(t.name + " " + t.short_desc)) {
        links.push({ name: "CAM & CNC Manufacturing", href: "/sectors/cam" });
      }
    }
    
    if (inds.some(i => ["Aerospace"].includes(i))) {
      links.push({ name: "Aerospace Design", href: "/sectors/aerospace" });
    }
    if (inds.some(i => ["Automotive", "Transportation"].includes(i))) {
      links.push({ name: "Automotive & Auto Parts", href: "/sectors/automotive" });
    }
    if (inds.some(i => ["Medical", "Healthcare"].includes(i))) {
      links.push({ name: "Medical Devices", href: "/sectors/medical-devices" });
    }
    if (inds.some(i => ["Woodworking", "Furniture"].includes(i))) {
      links.push({ name: "Woodworking", href: "/sectors/woodworking-customization" });
    }
    if (inds.some(i => ["Piping", "Petrochemical", "Oil & Gas"].includes(i))) {
      links.push({ name: "Piping & Pipeline", href: "/sectors/piping-pipeline" });
    }
    if (inds.some(i => ["Infrastructure", "Civil Engineering"].includes(i))) {
      links.push({ name: "Hydraulic & Geotechnical", href: "/sectors/hydraulic-geotechnical" });
    }
    if (inds.some(i => ["Additive Manufacturing", "3D Printing"].includes(i))) {
      links.push({ name: "3D Printing & Additive", href: "/sectors/3d-printing" });
    }
    
    return links.slice(0, 3);
  };

  const getRoleLinks = (t: Tool) => {
    const links: { name: string; href: string }[] = [];
    const inds = (t.industries ?? []).map((x) => x.toLowerCase());
    const text = `${t.name} ${t.short_desc} ${inds.join(" ")}`.toLowerCase();

    if (inds.some((i) => i.includes("architect")) || /architect|aec|bim|floor plan/i.test(text)) {
      links.push({ name: "For Architects", href: "/for/architects" });
    }
    if (inds.some((i) => i.includes("mechanical") || i.includes("manufacturing")) || /mechanical|mcad|machining|sheet metal/i.test(text)) {
      links.push({ name: "For Mechanical Engineers", href: "/for/mechanical-engineers" });
    }
    if (inds.some((i) => i.includes("electrical") || i.includes("electronics")) || /electrical|pcb|eda|schematic/i.test(text)) {
      links.push({ name: "For Electrical Engineers", href: "/for/electrical-engineers" });
    }
    if (inds.some((i) => i.includes("civil") || i.includes("infrastructure")) || /civil|infrastructure|landxml|grading/i.test(text)) {
      links.push({ name: "For Civil Engineers", href: "/for/civil-engineers" });
    }
    if (inds.some((i) => i.includes("structural")) || /structural|steel|rebar|concrete/i.test(text)) {
      links.push({ name: "For Structural Engineers", href: "/for/structural-engineers" });
    }
    if (inds.some((i) => i.includes("construction")) || /construction|contractor|clash/i.test(text)) {
      links.push({ name: "For Construction Managers", href: "/for/construction-managers" });
    }
    if ((t.user_scales ?? []).some((u) => /enterprise/i.test(u)) && t.category_id === "c1") {
      links.push({ name: "For CAD Managers", href: "/for/cad-managers" });
    }
    return links.slice(0, 4);
  };

  const getCoreFeatureHref = (feat: string): string | null => {
    const f = feat.toLowerCase();
    if (f.includes("dwg")) return "/file-formats/dwg";
    if (f.includes("dxf")) return "/file-formats/dxf";
    if (f.includes("ifc")) return "/file-formats/ifc";
    if (f.includes("step")) return "/file-formats/step";
    if (f.includes("2d drafting") || f.includes("documentation") || f.includes("detailing")) return "/best/feature/drafting-detailing";
    if (f.includes("parametric")) return "/best/feature/parametric-modeling";
    if (f.includes("3d solid") || f.includes("direct modeling")) return "/best/feature/direct-modeling";
    if (f.includes("surface")) return "/best/feature/surface-modeling";
    if (f.includes("mesh") || f.includes("subdivision")) return "/best/feature/mesh-modeling";
    if (f.includes("smart blocks") || f.includes("ai") || f.includes("generative")) return "/best/feature/ai-assisted";
    if (f.includes("web") || f.includes("cloud") || f.includes("collaboration")) return "/best/feature/cloud-collaboration";
    if (f.includes("bim") || f.includes("toolsets")) return "/best/feature/bim-integration";
    if (f.includes("cam") || f.includes("toolpath") || f.includes("cnc")) return "/best/feature/integrated-cam";
    if (f.includes("simulation") || f.includes("fea") || f.includes("cfd")) return "/best/feature/simulation-fea";
    if (f.includes("render") || f.includes("visualization")) return "/best/feature/rendering";
    if (f.includes("sheet metal")) return "/best/feature/sheet-metal";
    if (f.includes("piping") || f.includes("routing")) return "/best/feature/piping-routing";
    if (f.includes("autolisp") && tool.slug === "autocad") return "/toolbox/autocad-250-commands-reference";
    return null;
  };



  // Surface Compatibility / Trust sub-nav entries only when at least
  // one of the underlying fields is populated. Avoids dead anchors on
  // tools that haven't been hand-enriched yet.
  const hasCompatibility = Boolean(
    tool.file_formats_in?.length ||
    tool.file_formats_out?.length ||
    tool.integrations?.length ||
    tool.api_sdk ||
    tool.deployment_options?.length ||
    tool.languages?.length,
  );
  const hasTrust = Boolean(
    tool.external_ratings?.length ||
    tool.support_channels?.length ||
    tool.security_compliance?.length ||
    tool.license_types?.length,
  );

  const menuItems = [
    { id: "overview", label: "Overview", icon: <Layers className="w-3.5 h-3.5" /> },
    {
      id: "pricing",
      label: "Pricing Plans",
      icon: <CreditCard className="w-3.5 h-3.5" />,
    },
    ...(tool.detailed_features && tool.detailed_features.length > 0
      ? [
          {
            id: "features",
            label: "Key Features",
            icon: <Zap className="w-3.5 h-3.5" />,
          },
        ]
      : []),
    ...(tool.tech_specs
      ? [
          {
            id: "specs",
            label: "Tech Specs",
            icon: <BarChart3 className="w-3.5 h-3.5" />,
          },
        ]
      : []),
    ...(hasCompatibility
      ? [
          {
            id: "compatibility",
            label: "Compatibility",
            icon: <Plug className="w-3.5 h-3.5" />,
          },
        ]
      : []),
    ...(hasTrust
      ? [{ id: "trust", label: "Trust", icon: <Award className="w-3.5 h-3.5" /> }]
      : []),
    {
      id: "reviews",
      label: "Pros & Cons",
      icon: <MessageSquare className="w-3.5 h-3.5" />,
    },
    { id: "faq", label: "FAQ", icon: <HelpCircle className="w-3.5 h-3.5" /> },
    {
      id: "alternatives",
      label: "Alternatives",
      icon: <Search className="w-3.5 h-3.5" />,
    },
  ];

  useEffect(() => {
    const handleScroll = () => {
      const sections = menuItems.map((m) => m.id);
      const current = sections.find((section) => {
        const element = document.getElementById(section);
        if (element) {
          const rect = element.getBoundingClientRect();
          return rect.top <= 250 && rect.bottom >= 250;
        }
        return false;
      });
      if (current) setActiveSection(current);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
    // menuItems is deterministic per mount; the listener only needs to attach once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const scrollTo = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      // offsetTop is relative to offsetParent (not always the body),
      // which made the previous window.scrollTo no-op when sections were
      // nested inside positioned containers. scrollIntoView walks the
      // ancestor chain correctly, and `scroll-mt-36` on each section
      // already accounts for the sticky sub-nav.
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // Build ID string for mass comparison (current + alts)
  const allRelatedIds = [
    tool.id,
    ...alternativeTools.filter(Boolean).map((a) => a!.id),
  ].join(",");


  return (
    <div className="bg-[#fcfdfe] min-h-screen pb-20 w-full overflow-x-hidden">
      {/* Top Header - Standardized Width */}
      <div className="bg-white border-b py-4 md:py-6 w-full overflow-x-hidden">
        <div className="w-full max-w-none md:max-w-[1360px] mx-auto px-3 md:px-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-6 min-w-0">
            <div className="flex items-center text-sm font-bold text-slate-400 min-w-0 flex-1">
              <Link href="/" className="hover:text-blue-600 transition-colors">
                Home
              </Link>
              <ChevronRight className="w-4 h-4 mx-2 opacity-30" />
              <Link
                href="/tools"
                className="hover:text-blue-600 transition-colors"
              >
                Tools
              </Link>
              <ChevronRight className="w-4 h-4 mx-2 opacity-30 shrink-0" />
              <span className="text-slate-900 font-black truncate">{tool.name}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1360px] mx-auto px-4 py-8 md:py-12 pt-12 md:pt-12 w-full">
        <div className="flex flex-col lg:flex-row gap-8 md:gap-12 items-start w-full">
          {/* Main Content Area (Two Column Layout) */}
          <main className="flex-1 space-y-12 md:space-y-20 min-w-0 w-full overflow-x-hidden">
            {/* Hero Section */}
            <section
              id="overview"
              className="bg-white rounded-[24px] md:rounded-[48px] p-5 md:p-14 border border-slate-100 shadow-sm relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-48 h-48 md:w-96 md:h-96 bg-blue-600/5 rounded-full blur-[120px] -mr-24 -mt-24 md:-mr-48 md:-mt-48 hidden sm:block"></div>

              <div className="relative z-10">
                <div className="flex flex-col md:flex-row items-start gap-6 md:gap-10 mb-8 md:mb-12">
                  <ToolLogo
                    slug={tool.slug} src={tool.logo_url}
                    websiteUrl={tool.official_url}
                    name={tool.name}
                    priority={true}
                    className="w-20 h-20 md:w-40 md:h-40 rounded-[24px] md:rounded-[40px] shadow-2xl border-2 md:border-4 border-white shrink-0 bg-white"
                  />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-6">
                      {category && (
                        <Link href={`/tools?category=${category.id}`}>
                          <Badge className="bg-blue-600 hover:bg-blue-700 text-white border-none font-black px-4 py-1.5 uppercase tracking-[0.2em] text-[10px] cursor-pointer transition-colors">
                            {category.name}
                          </Badge>
                        </Link>
                      )}
                      {(() => {
                        const pHref = getLicenseHref(tool.pricing_type || "");
                        const badgeEl = (
                          <Badge
                            variant="outline"
                            className="bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200 font-bold px-4 py-1.5 text-[10px] transition-colors cursor-pointer"
                          >
                            {tool.pricing_type}
                          </Badge>
                        );
                        return pHref ? <Link href={pHref}>{badgeEl}</Link> : badgeEl;
                      })()}
                      {tool.discontinued && (
                        <Badge
                          variant="outline"
                          title={tool.discontinued_note}
                          className="bg-red-50 text-red-600 border-red-200 font-black px-4 py-1.5 uppercase tracking-[0.2em] text-[10px]"
                        >
                          Discontinued
                        </Badge>
                      )}
                      
                      {/* Dynamic Tree Arteries (Upward & Cross-Site Internal SEO Badges) */}
                      {category && (
                        <Link href={`/best/${category.slug}`}>
                          <Badge className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-100/50 border font-bold px-3 py-1 text-[10px] rounded-xl transition-all flex items-center gap-1 cursor-pointer shrink-0">
                            <Award className="w-3 h-3 text-indigo-500" /> Best {category.name} Picks
                          </Badge>
                        </Link>
                      )}

                      {(() => {
                        const seenPlats = new Set<string>();
                        const platformBadges = (tool.platforms || [])
                          .map(p => ({ name: p, slug: getPlatformSlug(p) }))
                          .filter((p): p is { name: string; slug: string } => {
                            if (!p.slug || seenPlats.has(p.slug)) return false;
                            seenPlats.add(p.slug);
                            return true;
                          });
                        return platformBadges.map(pb => (
                          <Link href={`/platforms/${pb.slug}`} key={pb.slug}>
                            <Badge className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-100/50 border font-bold px-3 py-1 text-[10px] rounded-xl transition-all flex items-center gap-1 cursor-pointer shrink-0">
                              <Cloud className="w-3 h-3 text-emerald-500" /> CAD for {pb.name}
                            </Badge>
                          </Link>
                        ));
                      })()}

                      {getRoleLinks(tool).map((role, rIdx) => (
                        <Link href={role.href} key={`role-${rIdx}`}>
                          <Badge className="bg-sky-50 hover:bg-sky-100 text-sky-700 border-sky-100/50 border font-bold px-3 py-1 text-[10px] rounded-xl transition-all flex items-center gap-1 cursor-pointer shrink-0">
                            <Layers className="w-3 h-3 text-sky-500" /> {role.name}
                          </Badge>
                        </Link>
                      ))}

                      {getSectorLinks(tool).map((sec, sIdx) => (
                        <Link href={sec.href} key={`sec-${sIdx}`}>
                          <Badge className="bg-amber-50 hover:bg-amber-100 text-amber-700 border-amber-100/50 border font-bold px-3 py-1 text-[10px] rounded-xl transition-all flex items-center gap-1 cursor-pointer shrink-0">
                            <Cpu className="w-3 h-3 text-amber-500" /> {sec.name}
                          </Badge>
                        </Link>
                      ))}

                      {(() => {
                        const seenFmts = new Set<string>();
                        const allFmts = [...(tool.file_formats_in ?? []), ...(tool.file_formats_out ?? [])];
                        const fmtBadges: { label: string; slug: string }[] = [];
                        for (const f of allFmts) {
                          const s = getFormatSlug(f);
                          if (s && !seenFmts.has(s)) {
                            seenFmts.add(s);
                            fmtBadges.push({ label: s.toUpperCase(), slug: s });
                          }
                          if (fmtBadges.length >= 3) break;
                        }
                        return fmtBadges.map((fb) => (
                          <Link href={`/file-formats/${fb.slug}`} key={`fmt-${fb.slug}`}>
                            <Badge className="bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-100/50 border font-bold px-3 py-1 text-[10px] rounded-xl transition-all flex items-center gap-1 cursor-pointer shrink-0">
                              <FileText className="w-3 h-3 text-rose-500" /> {fb.label === "DWG" ? "DWG Native" : `${fb.label} Format`}
                            </Badge>
                          </Link>
                        ));
                      })()}

                      <Link href={`/alternatives/${tool.slug}`}>
                        <Badge className="bg-purple-50 hover:bg-purple-100 text-purple-700 border-purple-100/50 border font-bold px-3 py-1 text-[10px] rounded-xl transition-all flex items-center gap-1 cursor-pointer shrink-0">
                          <Search className="w-3 h-3 text-purple-500" /> {tool.name} Alternatives
                        </Badge>
                      </Link>

                      {(tool.related_links ?? []).map((rl, rlIdx) => (
                        <Link href={rl.href} key={`rl-${rlIdx}`}>
                          <Badge className="bg-teal-50 hover:bg-teal-100 text-teal-700 border-teal-100/50 border font-bold px-3 py-1 text-[10px] rounded-xl transition-all flex items-center gap-1 cursor-pointer shrink-0">
                            <Zap className="w-3 h-3 text-teal-500" /> {rl.label}
                          </Badge>
                        </Link>
                      ))}
                    </div>
                    <h1 className="text-3xl sm:text-5xl md:text-7xl font-black text-slate-900 mb-4 md:mb-6 tracking-tight leading-tight break-words">
                      {tool.name}
                    </h1>
                    <div className="space-y-4">
                      {tool.external_ratings && tool.external_ratings.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2.5">
                          {tool.external_ratings.map((r, rIdx) => {
                            const targetUrl = r.url || tool.official_url;
                            return (
                              <a
                                key={rIdx}
                                href={targetUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group inline-flex items-center gap-2 bg-amber-50/80 hover:bg-amber-100/80 px-3.5 py-2 rounded-2xl border border-amber-200/70 transition-all"
                                title={`${r.verified_date ? `Verified ${r.verified_date} · ` : ""}${r.count.toLocaleString()} user reviews on ${r.source}`}
                              >
                                <span className="text-amber-600 font-black text-base md:text-lg flex items-center gap-1">
                                  ★ {r.score.toFixed(1)}
                                  <span className="text-amber-700/60 text-xs font-bold">/{r.max}</span>
                                </span>
                                <span className="text-slate-800 font-black text-xs uppercase tracking-wider">
                                  {r.source}
                                </span>
                                <span className="text-slate-500 text-[10px] font-bold">
                                  ({r.count.toLocaleString()} reviews{r.verified_date ? ` · Verified ${r.verified_date}` : ""})
                                </span>
                                <ExternalLink className="w-3 h-3 text-amber-700/50 group-hover:text-amber-800 shrink-0" />
                              </a>
                            );
                          })}
                        </div>
                      )}
                      <div className="flex flex-wrap items-center gap-4 md:gap-8">
                        <div className="flex items-center gap-3 text-slate-500 font-bold">
                          <Globe className="w-5 h-5 text-blue-500" />
                          <span className="text-sm">
                            Origin:{" "}
                            <span className="text-slate-900">{tool.country}</span>
                          </span>
                        </div>
                        {tool.trial_url && !tool.discontinued && !["Free", "Open Source"].includes(tool.pricing_type) && (
                          <a
                            href={tool.trial_url || tool.official_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block transition-transform hover:scale-105"
                            title="Open official trial / download page"
                          >
                            <Badge className="bg-emerald-600 hover:bg-emerald-700 text-white border-none font-black px-4 py-1.5 rounded-2xl uppercase tracking-widest text-[10px] cursor-pointer inline-flex items-center gap-1.5">
                              Official Free Trial Available
                              <ExternalLink className="w-3 h-3" />
                            </Badge>
                          </a>
                        )}
                        {["Free", "Open Source"].includes(tool.pricing_type) && !tool.discontinued && (
                          <Badge className="bg-blue-600 text-white border-none font-black px-4 py-1.5 rounded-2xl uppercase tracking-widest text-[10px]">
                            {tool.pricing_type === "Open Source" ? "100% Open Source" : "Free Software"}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="prose prose-slate max-w-none">
                  <p className="text-base md:text-2xl text-slate-600 leading-relaxed font-medium mb-6 md:mb-10">
                    {linkifyToolNames(tool.description, linkTools, {
                      currentSlug: tool.slug,
                      className:
                        "text-blue-600 hover:text-blue-700 underline decoration-blue-200 hover:decoration-blue-500 transition-colors",
                    })}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 sm:gap-4 mb-10">
                    <Button
                      asChild
                      className="rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black h-12 md:h-14 px-4 sm:px-6 md:px-8 shadow-xl shadow-blue-200 text-sm sm:text-base md:text-lg"
                    >
                      <a
                        href={tool.affiliate_url || tool.official_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 md:gap-3"
                        aria-label={`Visit official website of ${tool.name}`}
                      >
                        Official Website <ExternalLink className="w-4 h-4 md:w-5 md:h-5 shrink-0" />
                      </a>
                    </Button>
                    {!["Free", "Open Source"].includes(tool.pricing_type) && (
                      tool.pricing_url && tool.pricing_url !== (tool.affiliate_url || tool.official_url) ? (
                        <Button
                          asChild
                          className="rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black h-12 md:h-14 px-4 sm:px-6 md:px-8 shadow-xl shadow-emerald-200 text-sm sm:text-base md:text-lg"
                        >
                          <a
                            href={tool.pricing_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 md:gap-3"
                            aria-label={
                            tool.quote_only
                              ? `Request a quote for ${tool.name} from the vendor`
                              : `View official live pricing for ${tool.name}`
                          }
                          >
                            <CreditCard className="w-4 h-4 md:w-5 md:h-5 shrink-0" />
                            {tool.quote_only ? "Request a Quote" : "Official Live Pricing"}{" "}
                            <ExternalLink className="w-4 h-4 shrink-0 opacity-80" />
                          </a>
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          onClick={() => scrollTo("pricing")}
                          className="rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black h-12 md:h-14 px-4 sm:px-6 md:px-8 shadow-xl shadow-emerald-200 text-sm sm:text-base md:text-lg flex items-center gap-2 md:gap-3"
                        >
                          <CreditCard className="w-4 h-4 md:w-5 md:h-5 shrink-0" />
                          Pricing Breakdown
                        </Button>
                      )
                    )}
                    {tool.donate_url && (
                      <Button
                        asChild
                        className="rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-black h-12 md:h-14 px-4 sm:px-6 md:px-8 shadow-xl shadow-rose-200 text-sm sm:text-base md:text-lg"
                      >
                        <a
                          href={tool.donate_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 md:gap-3"
                          aria-label={`Sponsor official project of ${tool.name}`}
                        >
                          <Heart className="w-4 h-4 md:w-5 md:h-5 shrink-0 text-white fill-white/20" />
                          Sponsor Project <ExternalLink className="w-4 h-4 shrink-0 opacity-80" />
                        </a>
                      </Button>
                    )}
                    {tool.trial_url && !tool.discontinued && (
                      <Button
                        asChild
                        variant="outline"
                        className="rounded-2xl border-emerald-200 text-emerald-700 hover:bg-emerald-50 font-black h-12 md:h-14 px-4 sm:px-6 md:px-8 text-sm sm:text-base md:text-lg"
                      >
                        <a
                          href={tool.trial_url || tool.official_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 md:gap-3"
                          aria-label={["Free", "Open Source"].includes(tool.pricing_type) ? `Download ${tool.name}` : `Get official free trial for ${tool.name}`}
                        >
                          {["Free", "Open Source"].includes(tool.pricing_type) ? (
                            <>
                              <Download className="w-4 h-4 md:w-5 md:h-5 shrink-0 text-emerald-600" />
                              Official Download <ExternalLink className="w-4 h-4 shrink-0 opacity-80" />
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-4 h-4 md:w-5 md:h-5 shrink-0 text-emerald-600" />
                              Official Free Trial <ExternalLink className="w-4 h-4 shrink-0 opacity-80" />
                            </>
                          )}
                        </a>
                      </Button>
                    )}
                    <Button
                      asChild
                      variant="outline"
                      className="rounded-2xl border-blue-100 text-blue-600 hover:bg-blue-50 font-black h-12 md:h-14 px-4 sm:px-6 md:px-8 text-sm sm:text-base md:text-lg"
                    >
                      <Link
                        href={`/compare?ids=${tool.id}`}
                        className="flex items-center gap-2 md:gap-3"
                      >
                        <Scale className="w-4 h-4 md:w-5 md:h-5 shrink-0" /> Compare
                      </Link>
                    </Button>
                    <Button
                      asChild
                      variant="ghost"
                      className="rounded-2xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 font-medium h-12 md:h-14 px-3 sm:px-4 text-xs sm:text-sm"
                    >
                      <Link
                        href={`/contact?subject=Data%20Correction%20for%20${encodeURIComponent(tool.name)}`}
                        title="Found inaccurate specs or pricing? Suggest an edit to our editorial team."
                        className="flex items-center gap-1.5"
                      >
                        <HelpCircle className="w-4 h-4 text-slate-400" />
                        <span>Spot an error?</span>
                      </Link>
                    </Button>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    {tool.core_features?.map((feat, i) => {
                      const fHref = getCoreFeatureHref(feat);
                      const pill = (
                        <span
                          className={`bg-slate-50 text-slate-700 px-4 py-2 rounded-xl text-sm font-black border border-slate-200/80 inline-flex items-center gap-1 ${
                            fHref ? "hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 transition-colors cursor-pointer" : ""
                          }`}
                        >
                          #{feat}
                        </span>
                      );
                      return fHref ? (
                        <Link key={i} href={fHref}>
                          {pill}
                        </Link>
                      ) : (
                        <span key={i}>{pill}</span>
                      );
                    })}
                  </div>

                  {/* Horizontal Competitor PK Battles */}
                  {toolComparisons.length > 0 && (
                    <div className="mt-8 pt-6 border-t border-slate-100">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-3">
                        Direct Comparison Battles
                      </span>
                      <div className="flex flex-wrap gap-2.5">
                        {toolComparisons.slice(0, 3).map((pair, pIdx) => {
                          const vsName = pair.a.slug === tool.slug ? pair.b.name : pair.a.name;
                          const compareSlug = pair.pairSlug;
                          return (
                            <Link href={`/compare/${compareSlug}`} key={pIdx}>
                              <Button
                                variant="outline"
                                size="sm"
                                className="rounded-xl border-slate-100 bg-white shadow-sm hover:border-blue-600 text-slate-700 hover:text-blue-600 transition-all font-bold text-xs h-10 px-4 gap-2 flex items-center"
                              >
                                <Scale className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                                {tool.name} <span className="text-slate-400 font-bold">vs</span> {vsName}
                              </Button>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Sub-nav (Horizontal Sticky)
                Strategy:
                - On narrow viewports: icon-only buttons, horizontally
                  scrollable with edge fade gradients so users can tell
                  there's more content off-screen.
                - On md+: icon + label inline, labels visible.
                - On lg+: gap widens so the bar fills the column.
                The label still has `sr-only` on narrow widths so screen
                readers and the title= tooltip both expose the full name. */}
            <div className="sticky top-20 z-40 py-2 bg-[#fcfdfe]/80 backdrop-blur-md w-full">
              <div className="relative">
                <nav
                  aria-label="Section navigation"
                  className="scrollbar-none flex items-center gap-0.5 md:gap-1 lg:gap-1.5 bg-white border border-slate-100 rounded-[20px] p-1 shadow-xl shadow-slate-200/20 overflow-x-auto whitespace-nowrap"
                >
                  {menuItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => scrollTo(item.id)}
                      title={item.label}
                      aria-label={item.label}
                      className={`shrink-0 inline-flex items-center gap-1 px-1.5 md:px-2 py-1.5 rounded-[12px] text-[9px] lg:text-[10px] font-black uppercase tracking-wider transition-all ${
                        activeSection === item.id
                          ? "bg-blue-600 text-white shadow-lg shadow-blue-200"
                          : "text-slate-400 hover:text-slate-900"
                      }`}
                    >
                      <span className="shrink-0">{item.icon}</span>
                      <span className="hidden md:inline">{item.label}</span>
                    </button>
                  ))}
                </nav>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6">
              {[
                {
                  icon: <Cpu className="w-6 h-6" />,
                  label:
                    tool.category_id === "c1"
                      ? "Drafting Kernel"
                      : tool.category_id === "c2"
                        ? "Geometry Kernel"
                        : tool.category_id === "c3" || tool.category_id === "c4"
                          ? "BIM / AEC Engine"
                          : tool.category_id === "c5"
                            ? "Solver / CAM Engine"
                            : tool.category_id === "c6"
                              ? "EDA / SPICE Engine"
                              : "Core / Render Engine",
                  value: tool.tech_specs?.engine,
                },
                {
                  icon: <Layers className="w-6 h-6" />,
                  label: "Core Formats & Standards",
                  value: tool.tech_specs?.standards?.slice(0, 3).join(", "),
                },
                 {
                  icon: <ShieldCheck className="w-6 h-6" />,
                  label: "Typical Adoption",
                  value: tool.user_scales?.slice(0, 2).join(", "),
                },
                {
                  icon: <CreditCard className="w-6 h-6" />,
                  label: "Pricing Model",
                  value: tool.discontinued
                    ? "Discontinued"
                    : ["Free", "Open Source"].includes(tool.pricing_type)
                      ? (tool.pricing_type === "Open Source" ? "Open Source" : "Free")
                      : tool.pricing_type || (tool.quote_only ? "Quote Only" : "Commercial"),
                },
              ].map((stat, i) => (
                <div
                  key={i}
                  className="bg-white p-5 md:p-8 rounded-[20px] md:rounded-[36px] border border-slate-100 shadow-sm flex flex-col items-center text-center transition-all hover:border-blue-200 hover:-translate-y-1"
                >
                  <div className="w-10 h-10 md:w-14 md:h-14 bg-slate-50 rounded-xl md:rounded-2xl flex items-center justify-center text-slate-400 mb-3 md:mb-4">
                    {stat.icon}
                  </div>
                  <div className="text-xs font-black uppercase tracking-[0.15em] text-slate-500 mb-2">
                    {stat.label}
                  </div>
                  <div className="font-black text-slate-900 text-base md:text-lg">
                    {stat.value || "N/A"}
                  </div>
                </div>
              ))}
            </div>

            {/* Product Screenshots Gallery */}
            {tool.screenshots && tool.screenshots.length > 0 && (
              <section className="space-y-4 pt-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">
                      Official Workflow & Interface
                    </h3>
                    <p className="text-xs md:text-sm text-slate-500 font-medium">
                      Verified interface screenshots and multi-level engineering workflows
                    </p>
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-5">
                  {tool.screenshots.map((s, idx) => (
                    <figure key={idx} className="group relative bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all">
                      <img
                        src={s.url}
                        alt={s.alt}
                        className="w-full h-auto object-cover border-b border-slate-100"
                        loading="lazy"
                      />
                      {s.caption && (
                        <figcaption className="p-3.5 text-xs font-semibold text-slate-600 bg-slate-50/50">
                          {s.caption}
                        </figcaption>
                      )}
                    </figure>
                  ))}
                </div>
              </section>
            )}

            {/* Pricing Section */}
            <section id="pricing" className="scroll-mt-36 space-y-6 md:space-y-10">
              <div className="flex items-center gap-5">
                <div className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center text-green-600 shadow-sm">
                  <CreditCard className="w-6 h-6" />
                </div>
                <h2 className="text-2xl md:text-4xl font-black text-slate-900 tracking-tight">
                  Full Pricing Breakdown
                </h2>
              </div>

              <div className="bg-gradient-to-r from-blue-50/80 via-indigo-50/40 to-emerald-50/50 border border-blue-100 rounded-[28px] p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="space-y-1.5 max-w-2xl">
                  <div className="flex items-center gap-2 text-blue-900 font-bold text-base md:text-lg">
                    <Globe className="w-5 h-5 text-blue-600 shrink-0" />
                    <span>Regional & Multi-Currency Pricing Notice</span>
                  </div>
                  <p className="text-slate-600 text-sm md:text-base leading-relaxed">
                    Official software licensing terms, volume discounts, educational exemptions, and renewal fees vary significantly across countries, exchange rates, and regional authorized resellers. Click below to verify real-time terms directly on the vendor portal.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  {!["Free", "Open Source"].includes(tool.pricing_type) && (tool.pricing_url || tool.official_url) && (
                    <Button
                      asChild
                      className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-11 px-5 shadow-md shadow-emerald-100"
                    >
                      <a href={tool.pricing_url || tool.official_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
                        {tool.pricing_url ? "Official Pricing Page" : "Official Vendor Portal"} <ExternalLink className="w-4 h-4" />
                      </a>
                    </Button>
                  )}
                  {tool.donate_url && (
                    <Button
                      asChild
                      className="rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold h-11 px-5 shadow-md shadow-rose-100"
                    >
                      <a href={tool.donate_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
                        <Heart className="w-4 h-4 text-white fill-white/20" />
                        Sponsor Project <ExternalLink className="w-4 h-4" />
                      </a>
                    </Button>
                  )}
                  {tool.trial_url && !tool.discontinued && (
                    <Button
                      asChild
                      variant="outline"
                      className="rounded-xl border-emerald-300 text-emerald-800 hover:bg-emerald-50 font-bold h-11 px-5"
                    >
                      <a href={tool.trial_url || tool.official_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
                        {["Free", "Open Source"].includes(tool.pricing_type) ? (
                          <>
                            <Download className="w-4 h-4 text-emerald-600" />
                            Official Download <ExternalLink className="w-4 h-4" />
                          </>
                        ) : (
                          <>
                            Official Free Trial <ExternalLink className="w-4 h-4" />
                          </>
                        )}
                      </a>
                    </Button>
                  )}
                </div>
              </div>

              {tool.pricing_tiers && tool.pricing_tiers.length > 0 ? (
                <div className="grid md:grid-cols-3 gap-8">
                  {tool.pricing_tiers.map((tier, i) => {
                    const isFreeTier =
                      ["Free", "Open Source"].includes(tool.pricing_type) ||
                      /^(free|\$?0(\.00)?)$/i.test(String(tier.price ?? "").trim());
                    const tierText = `${tier.name || ""} ${tier.period || ""} ${tier.price || ""}`.toLowerCase();
                    const tierHeadline = isFreeTier
                      ? (tool.pricing_type === "Open Source" ? "Open Source" : "Free Tier")
                      : /perpetual.*(annual|subscription)|subscription.*perpetual/.test(tierText)
                        ? 'Perpetual / Subscription'
                      : /educational|student|academic/.test(tierText)
                        ? "Academic License"
                        : /quote|custom|enterprise|contact/.test(tierText)
                          ? "Custom Quote"
                          : /3-year|3 year|triennial|multi-year/.test(tierText)
                            ? "Multi-Year Term"
                            : /one-time|perpetual|lifetime|buyout/.test(tierText)
                              ? "Perpetual License"
                              : /\/mo|month|monthly/.test(tierText)
                                ? "Monthly Plan"
                                : /\/yr|year|annual/.test(tierText)
                                  ? "Annual Plan"
                                  : /token|flex|consumption|per use/.test(tierText)
                                    ? "Token / Flex Access"
                                    : (tool.pricing_type || "Official Plan");
                    return (
                      <Card
                        key={i}
                        className={`rounded-[24px] md:rounded-[44px] overflow-hidden border-2 transition-all hover:shadow-2xl ${tier.is_popular ? "border-blue-600 shadow-xl" : "border-slate-100"}`}
                      >
                        {tier.is_popular && (
                          <div className="bg-blue-600 text-white text-[10px] font-black uppercase tracking-[0.3em] text-center py-3">
                            Recommended
                          </div>
                        )}
                        <CardHeader className="text-center p-6 md:p-10 pb-4 md:pb-6">
                          <div className="text-slate-500 font-black uppercase text-xs tracking-widest mb-3">
                            {tier.name}
                          </div>
                          <div className="flex flex-col items-center justify-center gap-2">
                            {isFreeTier ? (
                              <span className="text-2xl md:text-3xl font-black text-slate-900">
                                {tierHeadline}
                              </span>
                            ) : (
                              <a
                                href={tool.pricing_url || tool.affiliate_url || tool.official_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-xl md:text-2xl font-black text-blue-600 hover:text-blue-700 underline decoration-blue-200 hover:decoration-blue-600 transition-colors"
                              >
                                <span>Official Regional Price</span>
                                <ExternalLink className="w-4 h-4 shrink-0" />
                              </a>
                            )}
                            <span className="text-slate-500 font-bold text-xs tracking-tight">
                              {isFreeTier
                                ? "No Commercial License Fee"
                                : `Term: ${tier.period || tierHeadline} · Varies by Country`}
                            </span>
                          </div>
                        </CardHeader>
                        <CardContent className="p-6 md:p-10 pt-4">
                          <Separator className="mb-8 opacity-40" />
                          <ul className="space-y-5 mb-10">
                            {tier.features?.map((f, j) => (
                              <li
                                key={j}
                                className="flex items-start gap-4 text-base font-bold text-slate-700 leading-snug"
                              >
                                <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                                {f}
                              </li>
                            ))}
                          </ul>
                          <Button
                            asChild
                            className={`w-full rounded-[20px] font-black h-14 text-sm sm:text-base transition-all active:scale-95 text-white ${tier.is_popular ? "bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-200" : "bg-slate-900 hover:bg-slate-800"}`}
                          >
                            <a href={tool.pricing_url || tool.affiliate_url || tool.official_url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 px-3">
                              <span>{isFreeTier ? "Get Started Free" : "View Official Pricing"}</span>
                              <ExternalLink className="w-4 h-4 opacity-70 shrink-0" />
                            </a>
                          </Button>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              ) : (
                <div className="bg-white rounded-[32px] border border-slate-100 p-8 md:p-12 text-center shadow-sm">
                  <div className="max-w-md mx-auto space-y-4">
                    <div className="text-slate-400 font-bold text-sm">
                      {tool.pricing_type ? `Licensing Model: ${tool.pricing_type}` : "Custom or Quote-based Enterprise Licensing"}
                    </div>
                    <div className="text-2xl md:text-3xl font-black text-slate-900">
                      {["Free", "Open Source"].includes(tool.pricing_type)
                        ? "100% Free & Open Source"
                        : "Official Live Vendor Pricing"}
                    </div>
                    <p className="text-slate-500 text-sm">
                      Official deployment options, concurrent multi-user licensing, and educational discounts are configured per enterprise seat on the vendor portal.
                    </p>
                    {(tool.pricing_url || tool.official_url) && (
                      <Button asChild className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold h-11 px-6 shadow-md shadow-blue-100">
                        <a href={tool.pricing_url || tool.official_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
                          View Official Pricing Page <ExternalLink className="w-4 h-4" />
                        </a>
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </section>

            {/* Features Section */}
            {tool.detailed_features && tool.detailed_features.length > 0 && (
              <section id="features" className="scroll-mt-36 space-y-6 md:space-y-10">
                <div className="flex items-center gap-5">
                  <div className="w-12 h-12 bg-purple-100 rounded-2xl flex items-center justify-center text-purple-600">
                    <Zap className="w-6 h-6" />
                  </div>
                  <h2 className="text-2xl md:text-4xl font-black text-slate-900 tracking-tight">
                    Key Capabilities
                  </h2>
                </div>

                <div className="bg-white rounded-[32px] border border-slate-100 overflow-hidden divide-y divide-slate-100 shadow-sm">
                  {tool.detailed_features.map((cat, i) => (
                    <div key={i} className="p-6 md:p-8">
                      <h3 className="font-black mb-5 uppercase text-xs md:text-sm tracking-[0.15em] text-slate-500 flex items-center gap-4">
                        {cat.category}{" "}
                        <div className="h-px bg-slate-100 flex-1"></div>
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-4">
                        {cat.items?.map((item, j) => (
                          <div key={j} className="flex items-center gap-2.5 group">
                            {item.status ? (
                              <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
                            ) : (
                              <XCircle className="w-4 h-4 text-slate-200 shrink-0" />
                            )}
                            <span className="text-base font-bold text-slate-700 group-hover:text-blue-600 transition-colors leading-snug">
                              {item.name}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Tech Specs Section */}
            {tool.tech_specs && (
              <section id="specs" className="scroll-mt-36 space-y-6 md:space-y-10">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center gap-5">
                    <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center text-orange-600">
                      <BarChart3 className="w-6 h-6" />
                    </div>
                    <h2 className="text-2xl md:text-4xl font-black text-slate-900 tracking-tight">
                      Technical Audit
                    </h2>
                  </div>
                  <Link
                    href={`/contact?subject=Data%20Correction%20for%20${encodeURIComponent(tool.name)}`}
                    className="text-xs font-bold text-slate-400 hover:text-blue-600 transition-colors flex items-center gap-1.5 bg-slate-50 hover:bg-blue-50 px-3.5 py-2 rounded-xl border border-slate-100"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>Spot an inaccuracy? Suggest an edit →</span>
                  </Link>
                </div>
                <div className="grid md:grid-cols-2 gap-8">
                  <Card className="rounded-[24px] md:rounded-[40px] p-6 md:p-10 border-slate-100 shadow-sm">
                    <h4 className="font-black mb-8 uppercase text-xs md:text-sm tracking-widest text-slate-500">
                      Environment Support
                    </h4>
                    <div className="space-y-6">
                      <div className="flex justify-between items-center flex-wrap gap-2 text-base md:text-lg">
                        <span className="font-bold text-slate-600">
                          Supported Platforms
                        </span>
                        <span className="font-black text-slate-900 text-right flex flex-wrap justify-end gap-1.5">
                          {tool.platforms.map((plat, idx) => {
                            const pSlug = getPlatformSlug(plat);
                            return (
                              <span key={plat}>
                                {pSlug ? (
                                  <Link href={`/platforms/${pSlug}`} className="text-blue-600 hover:underline">
                                    {plat}
                                  </Link>
                                ) : (
                                  plat
                                )}
                                {idx < tool.platforms.length - 1 ? "," : ""}
                              </span>
                            );
                          })}
                        </span>
                      </div>
                      <div className="flex justify-between items-center flex-wrap gap-2 text-base md:text-lg">
                        <span className="font-bold text-slate-600">
                          CPU Threading
                        </span>
                        <span className="font-black text-slate-900 text-right">
                          {tool.tech_specs.multicore || "Single-Core Modeling / Multi-Thread Regen"}
                        </span>
                      </div>
                      <div className="flex justify-between items-center flex-wrap gap-2 text-base md:text-lg">
                        <span className="font-bold text-slate-600">
                          GPU Optimization
                        </span>
                        <span className="font-black text-slate-900 text-right">
                          {tool.tech_specs.gpu_optimization || "Standard"}
                        </span>
                      </div>
                      {tool.user_scales && tool.user_scales.length > 0 && (
                        <div className="flex justify-between items-center flex-wrap gap-2 text-base md:text-lg">
                          <span className="font-bold text-slate-600">
                            Typical Team Scale
                          </span>
                          <span className="font-black text-slate-900 text-right">
                            {tool.user_scales.join(", ")}
                          </span>
                        </div>
                      )}
                    </div>
                  </Card>
                  <Card className="rounded-[24px] md:rounded-[40px] p-6 md:p-10 border-slate-100 shadow-sm">
                    <h4 className="font-black mb-8 uppercase text-xs md:text-sm tracking-widest text-slate-500">
                      Supported Formats &amp; Standards
                    </h4>
                    <div className="flex flex-wrap gap-3">
                      {tool.tech_specs.standards?.map((s) => (
                        <Badge
                          key={s}
                          className="h-auto bg-slate-50 text-slate-700 border-slate-200 font-black px-4 py-2 rounded-xl text-sm md:text-base"
                        >
                          {s}
                        </Badge>
                      ))}
                    </div>
                    {tool.industries && tool.industries.length > 0 && (
                      <div className="mt-6 pt-6 border-t border-slate-100">
                        <div className="text-xs font-black uppercase tracking-widest text-slate-400 mb-3">
                          Primary Engineering Industries
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {tool.industries.map((ind) => (
                            <Badge
                              key={ind}
                              className="h-auto bg-blue-50/60 text-blue-700 border-blue-100 font-bold px-3 py-1 rounded-lg text-xs md:text-sm"
                            >
                              {ind}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </Card>
                </div>
              </section>
            )}

            {/* Compatibility Section (only when we have enrichment data) */}
            {hasCompatibility && (
              <section id="compatibility" className="scroll-mt-36 space-y-6 md:space-y-10">
                <div className="flex items-center gap-5">
                  <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600">
                    <Plug className="w-6 h-6" />
                  </div>
                  <h2 className="text-2xl md:text-4xl font-black text-slate-900 tracking-tight">
                    Compatibility & Interoperability
                  </h2>
                </div>
                <div className="grid md:grid-cols-2 gap-8">
                  {(tool.file_formats_in?.length ||
                    tool.file_formats_out?.length) && (
                    <Card className="rounded-[24px] md:rounded-[40px] p-6 md:p-10 border-slate-100 shadow-sm">
                      <h4 className="font-black mb-8 flex items-center gap-3 uppercase text-xs md:text-sm tracking-widest text-slate-500">
                        <FileText className="w-4 h-4" /> File Format Support
                      </h4>
                      {tool.file_formats_in &&
                        tool.file_formats_in.length > 0 && (
                          <div className="mb-6">
                            <div className="text-sm font-black text-slate-600 mb-3 uppercase tracking-wider">
                              Key Import Formats
                            </div>
                            <div className="flex flex-wrap gap-2.5">
                              {tool.file_formats_in.map((f) => {
                                const fmtSlug = getFormatSlug(f);
                                const badgeEl = (
                                  <Badge
                                    key={f}
                                    className={`h-auto bg-blue-50 text-blue-700 border-blue-100 font-black px-3.5 py-1.5 rounded-xl text-sm md:text-base ${fmtSlug ? "hover:bg-blue-100 transition-colors cursor-pointer" : ""}`}
                                  >
                                    {f}
                                  </Badge>
                                );
                                return fmtSlug ? (
                                  <Link key={f} href={`/file-formats/${fmtSlug}`}>
                                    {badgeEl}
                                  </Link>
                                ) : (
                                  badgeEl
                                );
                              })}
                            </div>
                          </div>
                        )}
                      {tool.file_formats_out &&
                        tool.file_formats_out.length > 0 && (
                          <div>
                            <div className="text-sm font-black text-slate-600 mb-3 uppercase tracking-wider">
                              Key Export Formats
                            </div>
                            <div className="flex flex-wrap gap-2.5">
                              {tool.file_formats_out.map((f) => {
                                const fmtSlug = getFormatSlug(f);
                                const badgeEl = (
                                  <Badge
                                    key={f}
                                    className={`h-auto bg-purple-50 text-purple-700 border-purple-100 font-black px-3.5 py-1.5 rounded-xl text-sm md:text-base ${fmtSlug ? "hover:bg-purple-100 transition-colors cursor-pointer" : ""}`}
                                  >
                                    {f}
                                  </Badge>
                                );
                                return fmtSlug ? (
                                  <Link key={f} href={`/file-formats/${fmtSlug}`}>
                                    {badgeEl}
                                  </Link>
                                ) : (
                                  badgeEl
                                );
                              })}
                            </div>
                          </div>
                        )}
                      <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-between flex-wrap gap-2 text-xs text-slate-500 font-medium">
                        <span>
                          {tool.deployment_options?.includes("Desktop")
                            ? "Format availability may vary by document type (part, assembly, drawing), edition, or optional translator add-ons."
                            : "Format availability depends on workspace type (Part Studio, Assembly, or Drawing) and subscription tier."}
                        </span>
                        {tool.official_url && (
                          <a
                            href={tool.official_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline font-bold inline-flex items-center gap-1"
                          >
                            Verify full I/O matrix on official docs <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </Card>
                  )}
                  {tool.integrations && tool.integrations.length > 0 && (
                    <Card className="rounded-[24px] md:rounded-[40px] p-6 md:p-10 border-slate-100 shadow-sm">
                      <h4 className="font-black mb-8 flex items-center gap-3 uppercase text-xs md:text-sm tracking-widest text-slate-500">
                        <Plug className="w-4 h-4" /> Ecosystem &amp; External Workflows
                      </h4>
                      <div className="flex flex-wrap gap-2.5">
                        {tool.integrations.map((int) => (
                          <Badge
                            key={int}
                            className="h-auto bg-slate-50 text-slate-700 border-slate-200 font-black px-3.5 py-1.5 rounded-xl text-sm md:text-base"
                          >
                            {int}
                          </Badge>
                        ))}
                      </div>
                    </Card>
                  )}
                  {tool.deployment_options &&
                    tool.deployment_options.length > 0 && (
                      <Card className="rounded-[24px] md:rounded-[40px] p-6 md:p-10 border-slate-100 shadow-sm">
                        <h4 className="font-black mb-8 flex items-center gap-3 uppercase text-xs md:text-sm tracking-widest text-slate-500">
                          <Cloud className="w-4 h-4" /> Deployment Options
                        </h4>
                        <div className="flex flex-wrap gap-2.5">
                          {tool.deployment_options.map((d) => {
                            const hasWeb = (tool.platforms || []).some((p) => /web|browser/i.test(p));
                            const displayLabel =
                              d === "Cloud" && !hasWeb && tool.deployment_options?.includes("Desktop")
                                ? "Cloud-Connected Services"
                                : d === "Hybrid"
                                  ? "Hybrid (Desktop + Cloud Services)"
                                  : d;
                            return (
                              <Badge
                                key={d}
                                className="h-auto bg-emerald-50 text-emerald-700 border-emerald-100 font-black px-3.5 py-1.5 rounded-xl text-sm md:text-base"
                              >
                                {displayLabel}
                              </Badge>
                            );
                          })}
                        </div>
                      </Card>
                    )}
                  {tool.languages && tool.languages.length > 0 && (
                    <Card className="rounded-[24px] md:rounded-[40px] p-6 md:p-10 border-slate-100 shadow-sm">
                      <h4 className="font-black mb-8 flex items-center gap-3 uppercase text-xs md:text-sm tracking-widest text-slate-500">
                        <Languages className="w-4 h-4" /> Interface Languages
                      </h4>
                      <div className="flex flex-wrap gap-2.5">
                        {visibleLanguages.map((l) => (
                          <Badge
                            key={l}
                            className="h-auto bg-slate-50 text-slate-700 border-slate-200 font-black px-3.5 py-1.5 rounded-xl text-sm md:text-base"
                          >
                            {l}
                          </Badge>
                        ))}
                        {hiddenLanguageCount > 0 && (
                          <button
                            type="button"
                            onClick={() => setShowAllLanguages(true)}
                            className="h-auto bg-white text-slate-500 border border-dashed border-slate-300 hover:border-slate-400 hover:text-slate-700 font-black px-3.5 py-1.5 rounded-xl text-sm md:text-base transition-colors"
                          >
                            +{hiddenLanguageCount} more
                          </button>
                        )}
                        {showAllLanguages && allLanguages.length > LANGUAGE_PREVIEW && (
                          <button
                            type="button"
                            onClick={() => setShowAllLanguages(false)}
                            className="h-auto bg-white text-slate-500 border border-dashed border-slate-300 hover:border-slate-400 hover:text-slate-700 font-black px-3.5 py-1.5 rounded-xl text-sm md:text-base transition-colors"
                          >
                            Show less
                          </button>
                        )}
                      </div>
                      <p className="mt-5 text-xs text-slate-400 font-medium">
                        {tool.pricing_type === "Open Source"
                          ? "Community-maintained localizations (via Crowdin/GitHub); translation coverage varies by locale."
                          : "Additional regional language packs or localizations may be available via the official vendor portal."}
                      </p>
                    </Card>
                  )}
                  {tool.api_sdk &&
                    (tool.api_sdk.has_api || tool.api_sdk.has_sdk) && (
                      <Card className="rounded-[24px] md:rounded-[40px] p-6 md:p-10 border-slate-100 shadow-sm md:col-span-2">
                        <h4 className="font-black mb-8 flex items-center gap-3 uppercase text-xs md:text-sm tracking-widest text-slate-500">
                          <Code2 className="w-4 h-4" /> API & Developer Access
                        </h4>
                        <div className="grid sm:grid-cols-2 gap-8">
                          {tool.api_sdk.has_api && (
                            <div>
                              <div className="text-sm font-black text-slate-600 mb-2 uppercase tracking-wider">
                                API
                              </div>
                              <div className="text-base md:text-lg font-black text-slate-900">
                                {tool.api_sdk.api_type || "Available"}
                              </div>
                            </div>
                          )}
                          {tool.api_sdk.has_sdk &&
                            tool.api_sdk.sdk_languages?.length && (
                              <div>
                                <div className="text-sm font-black text-slate-600 mb-2 uppercase tracking-wider">
                                  SDK Languages
                                </div>
                                <div className="flex flex-wrap gap-2.5 mt-1">
                                  {tool.api_sdk.sdk_languages.map((l) => (
                                    <Badge
                                      key={l}
                                      className="h-auto bg-slate-50 text-slate-700 border-slate-200 font-black px-3.5 py-1.5 rounded-xl text-sm md:text-base"
                                    >
                                      {l}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                          {tool.api_sdk.docs_url && (
                            <a
                              href={tool.api_sdk.docs_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:text-blue-700 font-black text-base inline-flex items-center gap-2 sm:col-span-2"
                            >
                              View API Documentation{" "}
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          )}
                        </div>
                      </Card>
                    )}
                </div>
              </section>
            )}

            {/* Trust & Support Section (only when we have enrichment data) */}
            {hasTrust && (
              <section id="trust" className="scroll-mt-36 space-y-6 md:space-y-10">
                <div className="flex items-center gap-5">
                  <div className="w-12 h-12 bg-amber-100 rounded-2xl flex items-center justify-center text-amber-600">
                    <Award className="w-6 h-6" />
                  </div>
                  <h2 className="text-2xl md:text-4xl font-black text-slate-900 tracking-tight">
                    Trust & Support
                  </h2>
                </div>
                {tool.external_ratings && tool.external_ratings.length > 0 && (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {tool.external_ratings.map((r, i) => (
                      <Card
                        key={i}
                        className="rounded-[32px] p-8 border-slate-100 shadow-sm bg-white"
                      >
                        <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">
                          {r.source}
                        </div>
                        <div className="flex items-baseline gap-2 mb-3">
                          <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                          <span className="text-4xl font-black text-slate-900">
                            {r.score.toFixed(1)}
                          </span>
                          <span className="text-slate-400 font-bold text-lg">
                            / {r.max}
                          </span>
                        </div>
                        <div className="text-sm font-bold text-slate-500">
                          Based on {r.count.toLocaleString()} verified user reviews ({new Date().getFullYear()} Audit)
                        </div>
                        {r.url && (
                          <a
                            href={r.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 mt-4 text-xs font-black text-blue-600 hover:text-blue-700 uppercase tracking-wider"
                          >
                            Read reviews on {r.source} <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </Card>
                    ))}
                  </div>
                )}
                <div className="grid md:grid-cols-2 gap-8">
                  {tool.support_channels &&
                    tool.support_channels.length > 0 && (
                      <Card className="rounded-[24px] md:rounded-[40px] p-6 md:p-10 border-slate-100 shadow-sm">
                        <h4 className="font-black mb-8 flex items-center gap-3 uppercase text-xs md:text-sm tracking-widest text-slate-500">
                          <MessageSquare className="w-4 h-4" /> Support Channels
                        </h4>
                        <div className="flex flex-wrap gap-2.5">
                          {tool.support_channels.map((c) => (
                            <Badge
                              key={c}
                              className="h-auto bg-blue-50 text-blue-700 border-blue-100 font-black px-3.5 py-1.5 rounded-xl text-sm md:text-base"
                            >
                              {c}
                            </Badge>
                          ))}
                        </div>
                      </Card>
                    )}
                  {tool.security_compliance &&
                    tool.security_compliance.length > 0 && (
                      <Card className="rounded-[24px] md:rounded-[40px] p-6 md:p-10 border-slate-100 shadow-sm">
                        <h4 className="font-black mb-8 flex items-center gap-3 uppercase text-xs md:text-sm tracking-widest text-slate-500">
                          <Lock className="w-4 h-4" /> Security &amp; Privacy Frameworks
                        </h4>
                        <div className="flex flex-wrap gap-2.5">
                          {tool.security_compliance.map((c) => (
                            <Badge
                              key={c}
                              className="h-auto bg-emerald-50 text-emerald-700 border-emerald-100 font-black px-3.5 py-1.5 rounded-xl text-sm md:text-base"
                            >
                              {c}
                            </Badge>
                          ))}
                        </div>
                      </Card>
                    )}
                  {tool.license_types && tool.license_types.length > 0 && (
                    <Card className="rounded-[24px] md:rounded-[40px] p-6 md:p-10 border-slate-100 shadow-sm md:col-span-2">
                      <h4 className="font-black mb-8 flex items-center gap-3 uppercase text-xs md:text-sm tracking-widest text-slate-500">
                        <Tag className="w-4 h-4" /> License Types
                      </h4>
                      <div className="flex flex-wrap gap-2.5">
                        {tool.license_types.map((l) => {
                          const lHref = getLicenseHref(l);
                          const badgeEl = (
                            <Badge
                              key={l}
                              className={`h-auto bg-slate-50 text-slate-700 border-slate-200 font-black px-3.5 py-1.5 rounded-xl text-sm md:text-base ${lHref ? "hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 transition-colors cursor-pointer" : ""}`}
                            >
                              {l}
                            </Badge>
                          );
                          return lHref ? (
                            <Link key={l} href={lHref}>
                              {badgeEl}
                            </Link>
                          ) : (
                            badgeEl
                          );
                        })}
                      </div>
                    </Card>
                  )}
                </div>
              </section>
            )}

            {/* Pros & Cons Section */}
            <section id="reviews" className="scroll-mt-36 space-y-6 md:space-y-10">
              <div className="grid md:grid-cols-2 gap-8">
                <div className="bg-white p-6 md:p-12 rounded-[24px] md:rounded-[48px] border-4 border-green-50 shadow-sm">
                  <h3 className="text-2xl font-black text-slate-900 mb-10 flex items-center gap-4">
                    <CheckCircle2 className="w-8 h-8 text-green-500" /> The Pros
                  </h3>
                  <ul className="space-y-5">
                    {tool.pros.map((pro, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-5 p-5 bg-green-50/40 rounded-[24px] text-base font-black text-slate-700 leading-snug"
                      >
                        <div className="w-2 h-2 bg-green-500 rounded-full mt-2.5 shrink-0"></div>
                        {pro}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-white p-6 md:p-12 rounded-[24px] md:rounded-[48px] border-4 border-red-50 shadow-sm">
                  <h3 className="text-2xl font-black text-slate-900 mb-10 flex items-center gap-4">
                    <XCircle className="w-8 h-8 text-red-500" /> The Cons
                  </h3>
                  <ul className="space-y-5">
                    {tool.cons.map((con, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-5 p-5 bg-red-50/40 rounded-[24px] text-base font-black text-slate-700 leading-snug"
                      >
                        <div className="w-2 h-2 bg-red-500 rounded-full mt-2.5 shrink-0"></div>
                        {con}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Verdict Highlight */}
              <div className="bg-slate-900 text-white rounded-[28px] md:rounded-[56px] p-6 md:p-16 relative overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 w-[300px] h-[300px] md:w-[500px] md:h-[500px] bg-blue-600/10 rounded-full blur-[120px] -mr-[150px] -mt-[150px] md:-mr-[250px] md:-mt-[250px] hidden sm:block"></div>
                <div className="relative z-10">
                  <div className="flex items-center gap-4 md:gap-5 mb-8 md:mb-12">
                    <div className="w-12 h-12 md:w-16 md:h-16 bg-blue-600 rounded-2xl md:rounded-3xl flex items-center justify-center shadow-2xl shadow-blue-500/30 shrink-0">
                      <ShieldCheck className="w-6 h-6 md:w-9 md:h-9 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl md:text-3xl font-black tracking-tight">
                        CADGuide Verdict
                      </h3>
                      <p className="text-blue-400 font-black uppercase text-[10px] tracking-[0.4em] mt-1">
                        Final Professional Conclusion
                      </p>
                    </div>
                  </div>
                  {tool.expert_verdict ? (
                    <p className="text-lg md:text-3xl lg:text-4xl text-blue-50 font-black leading-tight italic mb-8 md:mb-12">
                      &quot;
                      {linkifyToolNames(tool.expert_verdict, linkTools, {
                        currentSlug: tool.slug,
                        className: "text-blue-300 hover:text-white underline decoration-blue-400/50 transition-colors",
                      })}
                      &quot;
                    </p>
                  ) : (
                    <p className="text-lg md:text-2xl text-blue-100/90 font-medium leading-relaxed mb-8 md:mb-12">
                      {tool.description || tool.short_desc}
                    </p>
                  )}
                  <div className="border-t border-white/10 pt-6 md:pt-10 space-y-5">
                    {tool.external_ratings && tool.external_ratings.length > 0 ? (
                      <>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="text-xs font-black text-blue-400 uppercase tracking-[0.25em]">
                            Third-Party Aggregator Ratings (No Self-Scoring by CADGuide)
                          </div>
                          <div className="text-xs text-slate-400 font-bold">
                            Click any rating platform below to verify live user reviews
                          </div>
                        </div>
                        <div
                          className={`grid grid-cols-1 sm:grid-cols-2 ${
                            tool.external_ratings.length >= 5
                              ? "lg:grid-cols-5"
                              : tool.external_ratings.length === 4
                                ? "lg:grid-cols-4"
                                : "lg:grid-cols-3"
                          } gap-4`}
                        >
                          {tool.external_ratings.map((r, rIdx) => (
                            <a
                              key={rIdx}
                              href={r.url || tool.official_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="group bg-white/5 hover:bg-white/10 border border-white/10 hover:border-blue-400/50 rounded-2xl p-4 transition-all flex flex-col justify-between"
                            >
                              <div className="flex items-center justify-between gap-2 mb-2">
                                <span className="text-xs font-black uppercase tracking-wider text-blue-200 group-hover:text-white truncate">
                                  {r.source}
                                </span>
                                <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-300 shrink-0" />
                              </div>
                              <div className="flex items-baseline gap-1.5 my-1">
                                <span className="text-amber-400 font-black text-2xl">
                                  ★ {r.score.toFixed(1)}
                                </span>
                                <span className="text-slate-400 font-bold text-xs">
                                  / {r.max}
                                </span>
                              </div>
                              <div className="text-[11px] font-bold text-slate-400 mt-1">
                                {r.count.toLocaleString()} reviews{r.verified_date ? ` · Verified ${r.verified_date}` : ""}
                              </div>
                            </a>
                          ))}
                        </div>
                        <div className="text-xs text-slate-400/90 font-medium leading-relaxed pt-3 border-t border-white/5 mt-4">
                          Ratings and customer review metrics are periodically audited against verified public aggregator datasets (G2, Capterra, TrustRadius, Gartner Peer Insights). Click any card above to inspect real-time reviews directly on the source platform.
                        </div>
                      </>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="text-xs text-slate-400 font-medium">
                          No verified third-party aggregator snapshot is listed for this product yet. Visit the vendor site directly for current product specifications and licensing.
                        </div>
                        <a
                          href={tool.official_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-black px-5 py-2.5 rounded-xl text-xs uppercase tracking-wider transition-colors shrink-0"
                        >
                          Visit Official Website <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* FAQ Section */}
            <section id="faq" className="scroll-mt-36 space-y-6 md:space-y-10">
              <div className="flex items-center gap-5">
                <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600">
                  <HelpCircle className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-2xl md:text-4xl font-black text-slate-900 tracking-tight">
                    Official &amp; Product FAQ
                  </h2>
                  <p className="text-xs md:text-sm text-slate-500 font-bold mt-1">
                    Sourced from official vendor documentation, licensing terms, and product specifications
                  </p>
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                {tool.faqs.map((faq, i) => (
                  <div
                    key={i}
                    className="bg-white p-6 md:p-10 rounded-[24px] md:rounded-[40px] border border-slate-100 shadow-sm group hover:border-blue-200 transition-all"
                  >
                    <h4 className="font-black text-slate-900 mb-6 text-lg flex items-start gap-4">
                      <span className="text-blue-600 opacity-20 text-4xl leading-none">
                        ?
                      </span>
                      {faq.q}
                    </h4>
                    <p className="text-slate-600 text-base leading-relaxed font-medium pl-8">
                      {renderFaqAnswer(faq.a)}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Alternatives Section */}
            <section id="alternatives" className="scroll-mt-36 space-y-6 md:space-y-10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-5">
                  <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-600">
                    <Search className="w-6 h-6" />
                  </div>
                  <h2 className="text-2xl md:text-4xl font-black text-slate-900 tracking-tight">
                    Compare Alternatives
                  </h2>
                </div>
                <Button
                  asChild
                  variant="outline"
                  className="rounded-2xl border-blue-100 text-blue-600 font-black h-12 px-8 hover:bg-blue-50"
                >
                  <Link
                    href={`/compare?ids=${allRelatedIds}`}
                    className="flex items-center gap-2"
                  >
                    <Scale className="w-4 h-4" /> Compare All{" "}
                    {alternativeTools.length + 1} Tools
                  </Link>
                </Button>
              </div>
              <div className="grid md:grid-cols-3 gap-8">
                {alternativeTools.map(
                  (alt) =>
                    alt && (
                      <Card
                        key={alt.id}
                        className="p-6 md:p-10 text-center rounded-[24px] md:rounded-[48px] border-slate-100 hover:border-blue-600 transition-all group shadow-sm hover:shadow-2xl"
                      >
                        <ToolLogo
                          slug={alt.slug} src={alt.logo_url}
                          websiteUrl={alt.official_url}
                          name={alt.name}
                          className="w-20 h-20 mx-auto mb-8 rounded-3xl shadow-sm border border-slate-50 group-hover:scale-110 transition-all duration-500"
                        />
                        <h5 className="font-black text-xl mb-2">{alt.name}</h5>
                        <div className="text-slate-500 font-bold text-xs uppercase tracking-wider mb-8">
                          {alt.pricing_type} · {alt.platforms.slice(0, 2).join(" / ")}
                        </div>
                        <Button
                          asChild
                          variant="outline"
                          className="w-full rounded-[20px] font-black h-14 hover:bg-blue-600 hover:text-white transition-all"
                        >
                          <Link href={`/tools/${alt.slug}`}>Read Analysis</Link>
                        </Button>
                      </Card>
                    ),
                )}
              </div>
              <div className="text-center pt-2">
                <Link
                  href={`/alternatives/${tool.slug}`}
                  className="inline-flex items-center gap-2 text-blue-600 font-black hover:underline"
                >
                  See the full {tool.name} alternatives guide →
                </Link>
              </div>
            </section>
          </main>

          {/* Right Sidebar - Conversion & Tools */}
          <aside className="w-full lg:w-96 lg:shrink-0 space-y-6 md:space-y-10">
            <div className="lg:sticky lg:top-28 space-y-6 md:space-y-10">
              {/* Primary Purchase Card */}
              <Card className="rounded-[24px] md:rounded-[40px] border-2 border-blue-600 shadow-2xl shadow-blue-900/10 overflow-hidden flex flex-col group bg-[#0f172a]">
                <div className="bg-[#0f172a] text-white p-6 md:p-10 pb-6 md:pb-8 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/10 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-blue-600/20 transition-colors"></div>
                  <div className="relative z-10">
                    <div className="text-blue-400 font-black uppercase text-[10px] tracking-[0.3em] mb-4">
                      {["Free", "Open Source"].includes(tool.pricing_type) ? "Open Source Portal" : "Official Release"}
                    </div>
                    <div className="text-2xl md:text-4xl font-black leading-tight">
                      {["Free", "Open Source"].includes(tool.pricing_type) ? (
                        <>Download <br />{tool.name}</>
                      ) : (
                        <>Get Licensed <br />{tool.name}</>
                      )}
                    </div>
                  </div>
                </div>
                <CardContent className="p-6 md:p-10 flex-1 bg-white relative z-10">
                  <div className="flex flex-col mb-6 md:mb-10">
                    {tool.discontinued ? (
                      <span className="text-3xl md:text-4xl font-black text-red-600">
                        Discontinued
                      </span>
                    ) : ["Free", "Open Source"].includes(tool.pricing_type) ? (
                      <>
                        <span className="text-4xl md:text-5xl font-black text-slate-900">
                          Free
                        </span>
                        <span className="text-emerald-600 font-bold text-xs uppercase tracking-wider mt-1">
                          {tool.pricing_type === "Open Source" ? "100% Open Source" : "Free Forever"}
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="text-2xl md:text-3xl font-black text-slate-900 leading-tight">
                          {tool.pricing_type || "Commercial License"}
                        </span>
                        <span className="text-slate-400 font-bold text-xs mt-1">
                          Official Pricing Varies by Country
                        </span>
                      </>
                    )}
                  </div>

                  <ul className="space-y-6 mb-12">
                    <li className="flex items-center gap-4 text-sm font-black text-slate-600">
                      <div className="w-7 h-7 bg-green-50 rounded-xl flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                      </div>
                      {["Free", "Open Source"].includes(tool.pricing_type) ? "100% Free & Open Source" : "100% Genuine Vendor License"}
                    </li>
                    <li className="flex items-center gap-4 text-sm font-black text-slate-600">
                      <div className="w-7 h-7 bg-green-50 rounded-xl flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                      </div>
                      {["Free", "Open Source"].includes(tool.pricing_type) ? "Official Community & Source Code" : "Direct Official Support & Updates"}
                    </li>
                  </ul>

                  <div className="space-y-3">
                    <Button
                      asChild
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black h-14 md:h-16 rounded-[20px] shadow-xl shadow-blue-200 text-base md:text-lg transition-all active:scale-95"
                    >
                      <a
                        href={["Free", "Open Source"].includes(tool.pricing_type) ? (tool.trial_url || tool.official_url) : (tool.pricing_url || tool.affiliate_url || tool.official_url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2"
                      >
                        {["Free", "Open Source"].includes(tool.pricing_type) ? (
                          <>
                            <Download className="w-5 h-5 shrink-0" />
                            <span>Download Official Build</span>
                          </>
                        ) : (
                          <>
                            <CreditCard className="w-5 h-5 shrink-0" />
                            <span>View Official Pricing</span>
                            <ExternalLink className="w-4 h-4 opacity-70 shrink-0" />
                          </>
                        )}
                      </a>
                    </Button>
                    {tool.donate_url && (
                      <Button
                        asChild
                        variant="outline"
                        className="w-full border-2 border-rose-200 text-rose-700 hover:bg-rose-50 font-black h-12 md:h-14 rounded-[18px] text-sm md:text-base transition-all"
                      >
                        <a
                          href={tool.donate_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-center gap-2"
                        >
                          <Heart className="w-4 h-4 text-rose-600 fill-rose-500/20 shrink-0" />
                          <span>Sponsor Project</span>
                          <ExternalLink className="w-3.5 h-3.5 opacity-70 shrink-0" />
                        </a>
                      </Button>
                    )}
                    {!["Free", "Open Source"].includes(tool.pricing_type) && tool.trial_url && !tool.discontinued && (
                      <Button
                        asChild
                        variant="outline"
                        className="w-full border-2 border-emerald-200 text-emerald-700 hover:bg-emerald-50 font-black h-12 md:h-14 rounded-[18px] text-sm md:text-base transition-all"
                      >
                        <a
                          href={tool.trial_url || tool.official_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-center gap-2"
                        >
                          <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>Official Free Trial</span>
                          <ExternalLink className="w-3.5 h-3.5 opacity-70 shrink-0" />
                        </a>
                      </Button>
                    )}
                  </div>
                  <p className="text-center text-[10px] text-slate-300 mt-8 font-black uppercase tracking-[0.2em]">
                    Verified Vendor Link
                  </p>
                </CardContent>
              </Card>

              {/* Special Offer Card */}
              {bestDeal && (
                <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-6 md:p-8 rounded-[24px] md:rounded-[40px] text-white relative overflow-hidden shadow-xl shadow-emerald-200 group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700"></div>
                  <div className="relative z-10">
                    <div className="text-emerald-100 font-black uppercase text-[9px] tracking-[0.25em] mb-2 flex items-center gap-1.5">
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24"><path d="M21.41 11.58l-9-9C12.05 2.22 11.55 2 11 2H4c-1.1 0-2 .9-2 2v7c0 .55.22 1.05.59 1.42l9 9c.36.36.86.58 1.41.58.55 0 1.05-.22 1.41-.59l7-7c.37-.36.59-.86.59-1.41 0-.55-.23-1.06-.59-1.42zM5.5 7C4.67 7 4 6.33 4 5.5S4.67 4 5.5 4 7 4.67 7 5.5 6.33 7 5.5 7z"/></svg>
                      Active Deal
                    </div>
                    <div className="text-2xl font-black mb-2 tracking-tight">{bestDeal.discount}</div>
                    <p className="text-emerald-100 text-xs font-medium mb-4 leading-relaxed line-clamp-2">{bestDeal.description}</p>
                    {bestDeal.code && (
                      <div className="bg-white/20 backdrop-blur rounded-xl px-3 py-2 mb-4 text-center">
                        <span className="text-[9px] font-bold text-emerald-100 uppercase tracking-widest">Code: </span>
                        <span className="font-black text-sm tracking-wider">{bestDeal.code}</span>
                      </div>
                    )}
                    <a
                      href={bestDeal.link}
                      target="_blank"
                      rel="nofollow noopener noreferrer"
                      className="w-full flex items-center justify-center bg-white text-emerald-700 hover:bg-emerald-50/90 font-black rounded-2xl h-12 shadow-lg shadow-emerald-900/20 text-xs transition-all active:scale-95"
                    >
                      Claim This Deal →
                    </a>
                  </div>
                </div>
              )}


              {/* AI Matchmaker Sidebar Card (Restored) */}
              <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-6 md:p-10 rounded-[24px] md:rounded-[48px] text-white relative overflow-hidden shadow-xl shadow-blue-200 group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700"></div>
                <div className="relative z-10">
                  <Sparkles className="w-10 h-10 mb-6 text-blue-200" />
                  <h4 className="text-2xl font-black mb-4 leading-tight">
                    Need a better match?
                  </h4>
                  <p className="text-blue-100 text-sm font-medium mb-8 leading-relaxed">
                    Our AI-powered Matchmaker can find you a more efficient tool
                    in under 60 seconds.
                  </p>
                  <Link
                    href="/matchmaker"
                    className="w-full flex items-center justify-center bg-white text-blue-600 hover:bg-blue-50 font-black rounded-2xl h-14 shadow-lg shadow-blue-900/20 transition-all active:scale-95 text-sm"
                  >
                    Launch Matchmaker
                  </Link>
                </div>
              </div>

              {/* Free CAD Toolbox Sidebar Card */}
              <div className="bg-slate-900 border border-slate-800 p-6 md:p-8 rounded-[24px] md:rounded-[40px] text-white relative overflow-hidden shadow-xl group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700"></div>
                <div className="relative z-10">
                  <div className="text-blue-400 font-black uppercase text-[9px] tracking-[0.25em] mb-4">Free Design Utilities</div>
                  <h4 className="text-xl font-black mb-3 leading-tight">
                    Try Free CAD Toolbox
                  </h4>
                  <p className="text-slate-400 text-xs font-medium mb-6 leading-relaxed">
                    Verify drawing compatibility, search custom shortcuts matrix, and calculate DIN bend allowances offline.
                  </p>
                  <Link
                    href="/toolbox"
                    className="w-full flex items-center justify-center bg-white text-slate-950 hover:bg-blue-50 font-black rounded-2xl h-12 shadow-lg transition-all active:scale-95 text-xs"
                  >
                    Open Engineering Toolbox (600+ Tools) →
                  </Link>
                </div>
              </div>

              
              
              
              {/* Newsletter Subscription */}
              <RelatedTools compact limit={3} />

              {/* Trending in Category (Restored) */}
              <div className="bg-white p-10 rounded-[48px] border border-slate-100 shadow-sm">
                <div className="flex items-center gap-3 mb-8">
                  <TrendingUp className="w-6 h-6 text-blue-600" />
                  <h4 className="text-xl font-black text-slate-900 tracking-tight">
                    Trending {category?.name || 'CAD'} Tools
                  </h4>
                </div>
                <div className="space-y-6">
                  {trendingTools.map((t) => (
                    <Link
                      key={t.id}
                      href={`/tools/${t.slug}`}
                      className="flex items-center gap-4 group"
                    >
                      <ToolLogo
                        slug={t.slug} src={t.logo_url}
                        websiteUrl={t.official_url}
                        name={t.name}
                        className="w-12 h-12 rounded-xl border border-slate-50 group-hover:scale-105 transition-transform"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="font-black text-slate-900 text-sm truncate group-hover:text-blue-600 transition-colors">
                          {t.name}
                        </div>
                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                          {t.pricing_type}
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-600" />
                    </Link>
                  ))}
                </div>
                <Separator className="my-8 opacity-40" />
                <Button
                  asChild
                  variant="link"
                  className="w-full text-blue-600 font-black text-xs uppercase tracking-widest p-0 h-auto"
                >
                  <Link href="/tools">View Full Directory →</Link>
                </Button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
