// Cloudflare Pages Function: intercept deleted URLs and return 410 Gone
// This tells Google to permanently de-index these pages instead of recrawling them.
// Also blocks resource-draining SEO/analytics crawlers — the robots.txt Disallow
// for these agents is advisory only and ignored by misbehaving bots.

const BLOCKED_USER_AGENTS = [
  'ahrefsbot',
  'semrushbot',
  'dotbot',
  'blexbot',
  'mj12bot',
  'megaindex',
  'dataforseobot',
  'bytespider',
  'petalbot',
  'baiduspider',
  'headlesschrome',
  'phantomjs',
  'barkrowler',
  'seekportbot',
  'censysinspect',
  'zgrab',
];

// Known cloud datacenter ASNs that generate 98%+ of 0-second headless bot traffic in Singapore/US
// (Alibaba Cloud, Tencent Cloud, DigitalOcean, Vultr, OVH, Hetzner, Choopa, M247, LeaseWeb)
const DATACENTER_BOT_ASNS = new Set([
  45102, // Alibaba Cloud (Singapore / US)
  37963, // Alibaba Cloud
  132203, // Tencent Cloud (Singapore)
  45090, // Tencent Cloud
  14061, // DigitalOcean
  20473, // Vultr / Choopa
  16276, // OVH
  24940, // Hetzner
  9009,  // M247
]);

// Active curated comparison paths (80 pairs)
const VALID_COMPARE_PATHS = new Set([
  "/compare/autocad-vs-bricscad",
  "/compare/autocad-vs-draftsight",
  "/compare/autocad-vs-zwcad",
  "/compare/autocad-vs-gstarcad",
  "/compare/autocad-vs-microstation",
  "/compare/autocad-vs-librecad",
  "/compare/bricscad-vs-draftsight",
  "/compare/bricscad-vs-zwcad",
  "/compare/gstarcad-vs-zwcad",
  "/compare/bricscad-vs-gstarcad",
  "/compare/draftsight-vs-zwcad",
  "/compare/autocad-vs-nanocad",
  "/compare/bricscad-vs-nanocad",
  "/compare/nanocad-vs-zwcad",
  "/compare/librecad-vs-qcad",
  "/compare/freecad-vs-librecad",
  "/compare/autocad-vs-revit",
  "/compare/autocad-vs-civil-3d",
  "/compare/autodesk-inventor-vs-solidworks",
  "/compare/ptc-creo-vs-solidworks",
  "/compare/fusion-360-vs-solidworks",
  "/compare/onshape-vs-solidworks",
  "/compare/solid-edge-vs-solidworks",
  "/compare/catia-vs-solidworks",
  "/compare/siemens-nx-vs-solidworks",
  "/compare/freecad-vs-solidworks",
  "/compare/solidcam-vs-solidworks",
  "/compare/autodesk-inventor-vs-solid-edge",
  "/compare/autodesk-inventor-vs-fusion-360",
  "/compare/catia-vs-siemens-nx",
  "/compare/catia-vs-ptc-creo",
  "/compare/ptc-creo-vs-siemens-nx",
  "/compare/blender-vs-maya",
  "/compare/3ds-max-vs-blender",
  "/compare/blender-vs-rhino-3d",
  "/compare/rhino-3d-vs-sketchup",
  "/compare/matrixgold-vs-rhino-3d",
  "/compare/rhino-3d-vs-shapr3d",
  "/compare/sketchup-vs-tinkercad",
  "/compare/openscad-vs-tinkercad",
  "/compare/fusion-360-vs-onshape",
  "/compare/fusion-360-vs-shapr3d",
  "/compare/onshape-vs-shapr3d",
  "/compare/freecad-vs-fusion-360",
  "/compare/blender-vs-freecad",
  "/compare/archicad-vs-revit",
  "/compare/revit-vs-vectorworks",
  "/compare/revit-vs-sketchup",
  "/compare/archicad-vs-vectorworks",
  "/compare/archicad-vs-sketchup",
  "/compare/sketchup-vs-vectorworks",
  "/compare/revit-vs-tekla-structures",
  "/compare/chief-architect-vs-revit",
  "/compare/chief-architect-vs-sketchup",
  "/compare/archicad-vs-chief-architect",
  "/compare/bluebeam-revu-vs-navisworks",
  "/compare/fusion-360-vs-mastercam",
  "/compare/hypermill-vs-mastercam",
  "/compare/mastercam-vs-solidworks",
  "/compare/mastercam-vs-solidcam",
  "/compare/ansys-fluent-vs-comsol-multiphysics",
  "/compare/abaqus-vs-ansys-mechanical",
  "/compare/altium-designer-vs-kicad",
  "/compare/eagle-vs-kicad",
  "/compare/altium-designer-vs-orcad",
  "/compare/altium-365-vs-altium-designer",
  "/compare/altium-designer-vs-eagle",
  "/compare/kicad-vs-orcad",
  "/compare/easyeda-vs-kicad",
  "/compare/eplan-electric-p8-vs-kicad",
  "/compare/altium-designer-vs-eplan-electric-p8",
  "/compare/lumion-vs-twinmotion",
  "/compare/enscape-vs-lumion",
  "/compare/enscape-vs-twinmotion",
  "/compare/corona-renderer-vs-v-ray",
  "/compare/twinmotion-vs-v-ray",
  "/compare/prusaslicer-vs-ultimaker-cura",
  "/compare/bambu-studio-vs-ultimaker-cura",
  "/compare/bambu-studio-vs-prusaslicer",
  "/compare/clo-3d-vs-marvelous-designer"
]);

// 66 permanently removed tool slugs (returns 410 Gone for /tools/:slug, /alternatives/:slug, /pricing/:slug)
const REMOVED_TOOL_SLUGS = new Set([
  "leica-cyclone",
  "cadvision",
  "actcad",
  "arcsite",
  "cadian",
  "cadopia",
  "cadra",
  "ijcad",
  "medusa4",
  "rootpro-cad",
  "updraw",
  "uvcad",
  "v-nas",
  "think3",
  "t-flex-cad",
  "varicad",
  "crowncad",
  "ironcad",
  "keycreator",
  "bimoffice",
  "eberick",
  "edificius",
  "edilus",
  "hicad",
  "tekton3d",
  "renga",
  "model-studio-cs",
  "beckercad",
  "cadmeister",
  "metacam",
  "oofelie",
  "sinovation",
  "woodwop",
  "esi-visual-environment",
  "lusas",
  "opencascade",
  "target-3001",
  "quadcept",
  "cr-8000",
  "pulsonix",
  "synopsys-fusion-compiler",
  "foran",
  "napa",
  "shipconstructor",
  "icad3d-plus",
  "imos-ix",
  "kd-max",
  "palette-cad",
  "pc-schematic",
  "promine",
  "pytha",
  "rhinogold",
  "shoemaster",
  "wysiwyg",
  "jewelcad-pro",
  "3design",
  "exocad",
  "lectra-modaris",
  "optitex",
  "browzwear",
  "gerber-accumark",
  "cabinet-vision",
  "promob",
  "pconplanner",
  "land-fx",
  "20-20-design",
  "alibre-design",
  "allegro-pcb",
  "alphacam",
  "altair-hyperworks",
  "altair-inspire",
  "ansys-discovery",
  "ansys-workbench",
  "ares-commander",
  "aspen-hysys",
  "autocad-plant-3d",
  "autodesk-construction-cloud",
  "autodesk-dynamo",
  "autodesk-netfabb",
  "autoform",
  "autopipe",
  "aveva-e3d-design",
  "bimcollab",
  "bobcad-cam",
  "cad-exchanger",
  "cad-reader",
  "cadwork",
  "cadworx",
  "camworks",
  "carlson-survey",
  "cet-designer",
  "cimatron",
  "circuitmaker",
  "cypecad",
  "d5-render",
  "dds-cad",
  "designspark-mechanical",
  "drofus",
  "edgecam",
  "esprit",
  "etabs",
  "f3d-viewer",
  "featurecam",
  "femap",
  "gibbscam",
  "glovius",
  "idea-statica",
  "infraworks",
  "keyshot",
  "kompas-3d",
  "librepcb",
  "ls-dyna",
  "ltspice",
  "magics",
  "maptek-vulcan",
  "mayo-cad-viewer",
  "meshlab",
  "midas-gen",
  "moldflow",
  "msc-adams",
  "msc-nastran",
  "msc-patran",
  "multisim",
  "ntop",
  "openfoam",
  "pads-professional",
  "pam-stamp",
  "planbar",
  "proteus-design-suite",
  "radan",
  "recap-pro",
  "risa-3d",
  "sap2000",
  "scia-engineer",
  "sigmanest",
  "simcenter-star-ccm",
  "simplify3d",
  "simscale",
  "staad-pro",
  "surfcam",
  "tekla-tedds",
  "topsolid",
  "trimble-business-center",
  "trimble-connect",
  "turbocad",
  "vertex-bd",
  "visi",
  "worknc",
  "xpedition",
  "zbrush",
  "zw3d"
]);

// Additional specific deleted paths
const GONE_PATHS = new Set([
  "/licensing",
  "/sitemap-guides.xml",
  "/opengraph-image?2a9887d061e4717c",
  "/opengraph-image?6326e64b2f6d9251",
  "/tools/autodesk-construction-cloud/opengraph-image?fd68c87673cbe7f5",
  "/tools/catia/opengraph-image?dde98c4133b54de0",
  "/tools/glovius/opengraph-image?dde98c4133b54de0",
  "/tools/tinkercad/opengraph-image?dde98c4133b54de0",
  "/tools/uvcad/opengraph-image?dde98c4133b54de0",
  "/tools/varicad/opengraph-image?dde98c4133b54de0"
]);

// High-authority inbound backlink redirects (Zenodo DOIs, Dev.to articles, ReadTheDocs, and engineering forums)
// Must be intercepted with a 301 Permanent Redirect BEFORE any 410 Gone check so link equity is 100% preserved.
const BACKLINK_301_REDIRECTS = new Map([
  // 0. Legacy child sitemaps → monolithic /sitemap.xml
  ["/sitemap-main.xml", "/sitemap.xml"],
  ["/sitemap-tools.xml", "/sitemap.xml"],
  ["/sitemap-toolbox.xml", "/sitemap.xml"],
  ["/sitemap-compare.xml", "/sitemap.xml"],
  ["/sitemap-alternatives.xml", "/sitemap.xml"],
  ["/sitemap-convert.xml", "/sitemap.xml"],

  // 1. Authoritative /guides/* targets cited in Zenodo DOIs & Dev.to technical articles
  ["/guides", "/toolbox"],
  ["/guides/solidworks-workstation-hw-procurement-guide", "/toolbox/cad-hardware-workstation-spec-builder"],
  ["/guides/revit-workstation-hw-procurement-tco", "/toolbox/cad-hardware-workstation-spec-builder"],
  ["/guides/multi-layer-pcb-impedance-profile-stackup", "/toolbox/wire-gauge-awg-calculator"],
  ["/guides/revit-worksharing-wizard", "/toolbox/revit-worksharing-wizard"],
  ["/guides/repair-imported-step-iges-knit-surface", "/convert/step-to-iges"],
  ["/guides/solidworks-step-import-defeature-and-healing-workflow", "/convert/sldprt-to-step"],
  ["/guides/solidworks-large-assembly-performance", "/toolbox/solidworks-crash-diagnostic-wizard"],
  ["/guides/freecad-topological-naming-problem-mitigation-2026", "/tools/freecad"],
  ["/guides/autodesk-vault-vs-solidworks-pdm-enterprise-comparison", "/compare/autodesk-inventor-vs-solidworks"],
  ["/guides/bim-ifc4-geometry-validation", "/toolbox/online-ifc-viewer-validator"],
  ["/guides/autocad-lt-hardware-acceleration-greyed-out-fix", "/toolbox/autocad-fatal-error-wizard"],
  ["/guides/step-file-header-format", "/toolbox/step-file-header-parser"],
  ["/guides/shortcuts", "/toolbox/shortcuts"],

  // 2. Legacy /calculators/* and /calculator/* short paths used in forum profiles & posts
  ["/calculators", "/toolbox"],
  ["/calculator/hardware", "/toolbox/cad-hardware-workstation-spec-builder"],
  ["/calculators/workstation-spec", "/toolbox/cad-hardware-workstation-spec-builder"],
  ["/calculators/hardware", "/toolbox/cad-hardware-workstation-spec-builder"],
  ["/calculators/dwg-compatibility", "/toolbox/dwg-version-checker"],
  ["/calculators/k-factor", "/toolbox/k-factor-calculator"],
  ["/calculators/sheet-metal-k-factor", "/toolbox/k-factor-calculator"],
  ["/calculators/cnc-speeds-feeds", "/toolbox/turning-speeds-feeds-calculator"],
  ["/calculators/machining-speed-feed", "/toolbox/turning-speeds-feeds-calculator"],
  ["/calculators/tolerance", "/toolbox/tolerance-stackup-calculator"],
  ["/calculators/trace-impedance", "/toolbox/wire-gauge-awg-calculator"],
  ["/calculators/3d-print-tolerances", "/toolbox/3d-printing-chordal-deviation"],
  ["/calculators/cad-cloud-cost", "/toolbox/cad-license-tco-calculator"],
  ["/calculators/cad-license-cost", "/toolbox/cad-license-tco-calculator"],
  ["/calculators/license-cost", "/toolbox/cad-license-tco-calculator"],
  ["/calculators/cloud-render", "/toolbox/3d-print-cost-time-estimator"],
  ["/calculators/rendering-time", "/toolbox/3d-print-cost-time-estimator"],

  // 3. Shortened /toolbox/*, /convert/*, and root-level alias paths from external publications
  ["/toolbox/acad-pgp-editor", "/toolbox/acad-pgp-alias-editor"],
  ["/toolbox/concurrent-license-calculator", "/toolbox/flexlm-concurrent-seats-queue"],
  ["/toolbox/flexlm-concurrent-license-calculator", "/toolbox/flexlm-concurrent-seats-queue"],
  ["/toolbox/gcode", "/toolbox/gcode-quick-reference-sheet"],
  ["/toolbox/gcode-viewer", "/toolbox/gcode-toolpath-visualizer"],
  ["/toolbox/hardware-benchmark", "/toolbox/cad-hardware-workstation-spec-builder"],
  ["/toolbox/hardware-calculator", "/toolbox/cad-hardware-workstation-spec-builder"],
  ["/toolbox/workstation-recommender", "/toolbox/cad-hardware-workstation-spec-builder"],
  ["/toolbox/hardware-spec-checker", "/toolbox/cad-hardware-workstation-spec-builder"],
  ["/toolbox/license-cost-calculator", "/toolbox/cad-license-tco-calculator"],
  ["/toolbox/sheet-metal-calculator", "/toolbox/bend-allowance-calculator"],
  ["/toolbox/dwg-version-checkerz", "/toolbox/dwg-version-checker"],
  ["/toolbox/k-factor-calculatorz", "/toolbox/k-factor-calculator"],
  ["/toolbox/autocad-dwg-version-feature-matrix", "/toolbox/dwg-version-checker"],
  ["/toolbox/format-compatibility", "/toolbox/cad-format-compatibility-matrix"],
  ["/toolbox/ifc-schema-analyzer", "/toolbox/online-ifc-viewer-validator"],
  ["/toolbox/gerber-rs274x-drill-file-checker", "/toolbox/online-gerber-pcb-viewer"],
  ["/toolbox/ipc-2221-pcb-trace-width-calculator", "/toolbox/wire-gauge-awg-calculator"],
  ["/toolbox/cad-file-converter", "/convert"],
  ["/toolbox/cad-viewer", "/toolbox/dxf-2d-viewer"],
  ["/convert/dwg-to-dxf", "/convert"],
  ["/nx-prt-to-step", "/convert/nx-prt-to-step"],
  ["/tools/inventor", "/tools/autodesk-inventor"],
  ["/tools/rhino", "/tools/rhino-3d"],
  ["/methodology", "/about#methodology"],
  ["/licensing/open-source", "/open-source"],
  ["/licensing/network", "/pricing/network"],
  ["/standards", "/toolbox/drawing-standards-comparison-reference"],
  ["/workstation-hardware", "/toolbox/cad-hardware-workstation-spec-builder"],
  ["/dwg-magic-bytes", "/toolbox/dwg-version-checker"],
  ["/sheet-metal-kfactor", "/toolbox/k-factor-calculator"],
  ["/step-to-stl-manifold-kfactor-2026", "/toolbox/stl-mesh-checker"],
  ["/asme-y145-gdt-autolisp-automation-2026", "/toolbox/true-position-calculator"],

  // 4. Stage 3 Route-B decommissioned fake-upload dynamic converters/viewers (36)
  ["/toolbox/online-step-iges-mutual-converter", "/convert/step-to-iges"],
  ["/toolbox/online-sldprt-to-step-converter", "/convert/sldprt-to-step"],
  ["/toolbox/online-catia-to-step-converter", "/convert/catpart-to-step"],
  ["/toolbox/online-nx-to-step-converter", "/convert/nx-prt-to-step"],
  ["/toolbox/online-inventor-ipt-to-step-converter", "/convert/ipt-to-step"],
  ["/toolbox/online-creo-to-step-iges-converter", "/convert/creo-prt-to-step"],
  ["/toolbox/online-dwg-to-svg-converter", "/convert/dwg-to-svg"],
  ["/toolbox/online-dwf-to-dwg-converter", "/convert/dwf-to-dwg"],
  ["/toolbox/online-stl-obj-mesh-converter", "/convert/obj-to-stl"],
  ["/toolbox/online-cad-to-gltf-glb-converter", "/convert/step-to-glb"],
  ["/toolbox/online-rhino-3dm-to-step-iges-converter", "/convert/rhino-3dm-to-stl"],
  ["/toolbox/online-ifc-to-revit-converter", "/convert/revit-to-ifc"],
  ["/toolbox/online-fbx-dae-to-dwg-converter", "/convert/fbx-to-glb"],
  ["/toolbox/scan2cad-image-to-dxf-converter", "/convert/image-to-dwg"],
  ["/toolbox/online-rvt-to-nwd-navisworks-converter", "/convert/rvt-to-nwd"],
  ["/toolbox/online-solid-edge-to-step-iges-converter", "/convert"],
  ["/toolbox/online-dwg-to-kml-gis-converter", "/convert"],
  ["/toolbox/online-shapefile-to-dwg-converter", "/convert"],
  ["/toolbox/online-las-to-laz-compressor", "/convert"],
  ["/toolbox/online-mesh-repair-service", "/convert"],
  ["/toolbox/online-reverse-engineering-service", "/convert"],
  ["/toolbox/online-dwg-dxf-to-tiff-converter", "/convert"],
  ["/toolbox/online-dwg-to-wmf-converter", "/convert"],
  ["/toolbox/online-convert-cad-to-dwg-dxf", "/convert"],
  ["/toolbox/cloudconvert-cad-converter", "/convert"],
  ["/toolbox/cloudconvert-dwg-to-eps-wmf-cgm-converter", "/convert"],
  ["/toolbox/autodwg-dwg-to-pdf-converter", "/convert"],
  ["/toolbox/anydwg-dwg-converter", "/convert"],
  ["/toolbox/zamzar-dwg-to-tiff-bmp-gif-converter", "/convert"],
  ["/toolbox/total-cad-converter-plt-hpgl", "/convert"],
  ["/toolbox/emachineshop-free-cad-converter", "/convert"],
  ["/toolbox/mygeodata-gis-cad-converter", "/convert"],
  ["/toolbox/datakit-crossmanager-cad-converter", "/convert"],
  ["/toolbox/nvidia-omniverse-cad-to-usd-converter", "/convert"],
  ["/toolbox/dwg-file-size-reducer", "/toolbox/drawing-lag-performance-cleaner"],

  // 5. Stage 3 decommissioned third-party shells, fake compressors & clash pages (12)
  ["/toolbox/mitcalc-mechanical-calculator-suite", "/toolbox"],
  ["/toolbox/ptc-mathcad-engineering-calculator", "/toolbox"],
  ["/toolbox/calculatoredge-multi-discipline-calculators", "/toolbox"],
  ["/toolbox/online-bim-quantity-estimator", "/tools"],
  ["/toolbox/online-cnc-nesting-optimizer", "/tools"],
  ["/toolbox/online-cfd-simulation-platform", "/tools"],
  ["/toolbox/online-fea-simulation-platform", "/tools"],
  ["/toolbox/online-injection-mold-flow-analysis", "/tools"],
  ["/toolbox/step-file-size-reducer", "/toolbox/online-cad-file-compressor"],
  ["/toolbox/stl-mesh-decimator-reducer", "/toolbox/stl-mesh-checker"],
  ["/toolbox/ifc-model-size-optimizer", "/toolbox/online-cad-file-compressor"],
  ["/toolbox/online-bim-coordination-checker", "/toolbox/revit-performance-diagnostic-wizard"],

  // 6. Stage 3 decommissioned duplicate /toolbox/convert hub & 47 /toolbox/<pair> -> /convert/<pair>
  ["/toolbox/convert", "/convert"],
  ["/toolbox/step-to-stl", "/convert/step-to-stl"],
  ["/toolbox/step-to-3mf", "/convert/step-to-3mf"],
  ["/toolbox/sldprt-to-stl", "/convert/sldprt-to-stl"],
  ["/toolbox/sldprt-to-3mf", "/convert/sldprt-to-3mf"],
  ["/toolbox/rhino-3dm-to-stl", "/convert/rhino-3dm-to-stl"],
  ["/toolbox/ipt-to-stl", "/convert/ipt-to-stl"],
  ["/toolbox/obj-to-stl", "/convert/obj-to-stl"],
  ["/toolbox/obj-to-3mf", "/convert/obj-to-3mf"],
  ["/toolbox/sldprt-to-step", "/convert/sldprt-to-step"],
  ["/toolbox/sldprt-to-parasolid-xt", "/convert/sldprt-to-parasolid-xt"],
  ["/toolbox/catpart-to-step", "/convert/catpart-to-step"],
  ["/toolbox/catpart-to-parasolid-xt", "/convert/catpart-to-parasolid-xt"],
  ["/toolbox/nx-prt-to-step", "/convert/nx-prt-to-step"],
  ["/toolbox/creo-prt-to-step", "/convert/creo-prt-to-step"],
  ["/toolbox/ipt-to-step", "/convert/ipt-to-step"],
  ["/toolbox/iges-to-step", "/convert/iges-to-step"],
  ["/toolbox/step-to-iges", "/convert/step-to-iges"],
  ["/toolbox/step-to-glb", "/convert/step-to-glb"],
  ["/toolbox/step-to-gltf", "/convert/step-to-gltf"],
  ["/toolbox/step-to-obj", "/convert/step-to-obj"],
  ["/toolbox/sldprt-to-glb", "/convert/sldprt-to-glb"],
  ["/toolbox/skp-to-glb", "/convert/skp-to-glb"],
  ["/toolbox/skp-to-obj", "/convert/skp-to-obj"],
  ["/toolbox/skp-to-fbx", "/convert/skp-to-fbx"],
  ["/toolbox/revit-to-ifc", "/convert/revit-to-ifc"],
  ["/toolbox/ifc-to-dwg", "/convert/ifc-to-dwg"],
  ["/toolbox/slddrw-to-dwg", "/convert/slddrw-to-dwg"],
  ["/toolbox/slddrw-to-pdf", "/convert/slddrw-to-pdf"],
  ["/toolbox/sldasm-to-step", "/convert/sldasm-to-step"],
  ["/toolbox/catproduct-to-step", "/convert/catproduct-to-step"],
  ["/toolbox/iam-to-step", "/convert/iam-to-step"],
  ["/toolbox/dwf-to-dwg", "/convert/dwf-to-dwg"],
  ["/toolbox/rvt-to-dwg", "/convert/rvt-to-dwg"],
  ["/toolbox/image-to-dwg", "/convert/image-to-dwg"],
  ["/toolbox/catpart-to-stl", "/convert/catpart-to-stl"],
  ["/toolbox/nx-prt-to-stl", "/convert/nx-prt-to-stl"],
  ["/toolbox/creo-prt-to-stl", "/convert/creo-prt-to-stl"],
  ["/toolbox/catpart-to-3mf", "/convert/catpart-to-3mf"],
  ["/toolbox/fbx-to-stl", "/convert/fbx-to-stl"],
  ["/toolbox/glb-to-stl", "/convert/glb-to-stl"],
  ["/toolbox/obj-to-glb", "/convert/obj-to-glb"],
  ["/toolbox/fbx-to-glb", "/convert/fbx-to-glb"],
  ["/toolbox/stl-to-glb", "/convert/stl-to-glb"],
  ["/toolbox/dwg-version-converter", "/convert/dwg-version-converter"],
  ["/toolbox/dwg-to-svg", "/convert/dwg-to-svg"],
  ["/toolbox/dgn-to-step", "/convert/dgn-to-step"],
  ["/toolbox/nwd-to-ifc", "/convert/nwd-to-ifc"],

  // 7. Stage 3 decommissioned static fake-upload/viewer/recovery pages (17)
  ["/toolbox/cloud-bim-rvt-to-ifc-converter", "/convert/revit-to-ifc"],
  ["/toolbox/online-dwg-version-downgrader-cloud", "/convert/dwg-version-converter"],
  ["/toolbox/online-image-jpg-to-dxf-vectorizer", "/convert/image-to-dwg"],
  ["/toolbox/online-skp-to-fbx-cloud-converter", "/convert/skp-to-fbx"],
  ["/toolbox/online-step-to-obj-gltf-converter", "/convert/step-to-gltf"],
  ["/toolbox/online-step-to-stl-slicer-helper", "/convert/step-to-stl"],
  ["/toolbox/cloud-dwg-to-step-iges-converter", "/convert"],
  ["/toolbox/online-pdf-to-dwg-converter", "/convert"],
  ["/toolbox/online-3d-cad-viewer-collaborator", "/toolbox/step-iges-metadata-viewer"],
  ["/toolbox/online-solidworks-e-drawings-cloud-viewer", "/convert/sldprt-to-step"],
  ["/toolbox/online-revit-family-checker-audit", "/convert/revit-to-ifc"],
  ["/toolbox/online-point-cloud-to-mesh-converter", "/convert"],
  ["/toolbox/online-dgn-to-dwg-converter", "/convert"],
  ["/toolbox/online-dwg-to-dxf-batch-converter", "/convert"],
  ["/toolbox/online-dwg-to-pdf-cloud-printer", "/convert"],
  ["/toolbox/online-dwg-layer-splitter-cloud", "/convert"],
  ["/toolbox/cloud-dwg-drawing-recovery-service", "/toolbox/autocad-fatal-error-wizard"],

  // 8. Stage 3 merged duplicate static calculators & wizards (14)
  ["/toolbox/gear-module-calculator-2", "/toolbox/gear-module-calculator"],
  ["/toolbox/thermal-expansion-pipe-calculator", "/toolbox/pipe-thermal-expansion-calculator"],
  ["/toolbox/surface-hardness-converter", "/toolbox/hardness-converter"],
  ["/toolbox/bolt-circle-calculator", "/toolbox/bolt-circle-pattern-calculator"],
  ["/toolbox/steel-weight-calculator", "/toolbox/steel-section-weight-calculator"],
  ["/toolbox/cnc-gcode-feed-calculator", "/toolbox/cnc-feed-rate-calculator"],
  ["/toolbox/milling-mrr-calculator", "/toolbox/mrr-calculator"],
  ["/toolbox/bending-allowance-table-calculator", "/toolbox/bend-allowance-calculator"],
  ["/toolbox/sheet-metal-bend-calculator", "/toolbox/bend-allowance-calculator"],
  ["/toolbox/fatal-error-diagnostic-wizard", "/toolbox/autocad-fatal-error-wizard"],
  ["/toolbox/injection-clamping-force-calculator", "/toolbox/injection-molding-clamp-calculator"],
  ["/toolbox/paint-quantity-calculator", "/toolbox/paint-coverage-calculator"],
  ["/toolbox/spring-design-calculator", "/toolbox/spring-force-rate-calculator"],
  ["/toolbox/welding-fillet-size-calculator", "/toolbox/fillet-weld-size-calculator"],

  // 9. Stage 3 consolidated reference table aliases (7 new + autocad-dwg-version-feature-matrix above)
  ["/toolbox/autocad-commands-cheatsheet", "/toolbox/autocad-250-commands-reference"],
  ["/toolbox/dwg-version-compatibility-matrix", "/toolbox/dwg-version-checker"],
  ["/toolbox/cad-version-feature-matrix", "/toolbox/dwg-version-checker"],
  ["/toolbox/iso-286-limits-fits-calculator", "/toolbox/iso-286-limits-fits-reference"],
  ["/toolbox/iso-metric-thread-table", "/toolbox/iso-metric-thread-reference"],
  ["/toolbox/3d-printing-parameters-reference-chart", "/toolbox/fdm-3d-printing-filament-properties-chart"],
  ["/toolbox/cnc-feeds-speeds-starting-values-chart", "/toolbox/cnc-tool-specifications-reference"],

  // 10. 2026-12-29 Toolbox slimming & deduplication (46 consolidated -> canonical 200 pages)
  ["/toolbox/dwg-file-size-optimizer-wizard", "/toolbox/drawing-lag-performance-cleaner"],
  ["/toolbox/autocad-performance-slowdown-wizard", "/toolbox/drawing-lag-performance-cleaner"],
  ["/toolbox/autocad-fatal-error-0xc0000005-wizard", "/toolbox/autocad-fatal-error-wizard"],
  ["/toolbox/dwg-version-compatibility-wizard", "/toolbox/dwg-version-checker"],
  ["/toolbox/autocad-display-graphics-wizard", "/toolbox/autocad-fatal-error-wizard"],
  ["/toolbox/autocad-lisp-plugin-conflict-wizard", "/toolbox/autocad-fatal-error-wizard"],
  ["/toolbox/ctb-stb-print-style-troubleshooter", "/toolbox/ctb-plot-style-pen-visualizer"],
  ["/toolbox/missing-ctb-plot-style-resolver", "/toolbox/ctb-plot-style-pen-visualizer"],
  ["/toolbox/text-style-question-mark-font-fixer", "/toolbox/missing-font-shx-resolver"],
  ["/toolbox/xref-binding-troubleshooter", "/toolbox/drawing-lag-performance-cleaner"],
  ["/toolbox/cad-xref-unresolved-path-fixer", "/toolbox/drawing-lag-performance-cleaner"],
  ["/toolbox/layer-property-troubleshooter", "/toolbox/drawing-lag-performance-cleaner"],
  ["/toolbox/graphics-acceleration-black-screen-wizard", "/toolbox/solidworks-crash-diagnostic-wizard"],
  ["/toolbox/cad-license-error-diagnostic", "/toolbox/flexlm-error-15-debugger"],
  ["/toolbox/license-manager-error-0-15-wizard", "/toolbox/flexlm-error-15-debugger"],
  ["/toolbox/autocad-install-error-wizard", "/toolbox/autocad-registry-clean-generator"],
  ["/toolbox/revit-family-corruption-wizard", "/toolbox/revit-file-corruption-recovery-wizard"],
  ["/toolbox/revit-sync-c4r-wizard", "/toolbox/revit-worksharing-wizard"],
  ["/toolbox/revit-warnings-cleanup-wizard", "/toolbox/revit-performance-diagnostic-wizard"],
  ["/toolbox/iso-286-tolerance-table", "/toolbox/iso-286-limits-fits-reference"],
  ["/toolbox/iso-286-fit-tolerances-library", "/toolbox/iso-286-limits-fits-reference"],
  ["/toolbox/gdt-symbols-cheatsheet", "/toolbox/gdt-symbol-reference-guide"],
  ["/toolbox/welding-symbols-cheatsheet", "/toolbox/aws-welding-symbol-reference"],
  ["/toolbox/metric-thread-spec-table", "/toolbox/iso-metric-thread-reference"],
  ["/toolbox/ansi-b1-1-unified-screw-threads-library", "/toolbox/imperial-thread-reference"],
  ["/toolbox/pipe-schedule-reference-table", "/toolbox/pipe-size-chart"],
  ["/toolbox/material-properties-database", "/toolbox/material-properties-reference"],
  ["/toolbox/aisc-steel-shapes-library", "/toolbox/steel-section-properties-table"],
  ["/toolbox/din-en-structural-sections-library", "/toolbox/steel-section-properties-reference"],
  ["/toolbox/fdm-filament-selector-comparator", "/toolbox/fdm-3d-printing-filament-properties-chart"],
  ["/toolbox/cad-subscription-vs-perpetual-roi-calculator", "/toolbox/cad-license-tco-calculator"],
  ["/toolbox/cad-floating-license-seat-calculator", "/toolbox/flexlm-concurrent-seats-queue"],
  ["/toolbox/cad-drawing-scale-calculator", "/toolbox/viewport-scale-factor-converter"],
  ["/toolbox/psychrometric-chart-calculator", "/toolbox/psychrometric-calculator"],
  ["/toolbox/concrete-mix-design-aci-calculator", "/toolbox/concrete-mix-design-calculator"],
  ["/toolbox/bolt-group-analysis-calculator", "/toolbox/bolt-pattern-load-calculator"],
  ["/toolbox/stl-mesh-quality-checker", "/toolbox/stl-mesh-checker"],
  ["/toolbox/non-manifold-mesh-checker", "/toolbox/stl-mesh-checker"],
  ["/toolbox/iso-layer-standard-template-generator", "/toolbox/title-block-drawing-frame-generator"],
  ["/toolbox/cnc-facing-pocket-path-generator", "/toolbox/cnc-2d-profile-toolpath-generator"],
  ["/toolbox/surface-roughness-reference", "/toolbox/surface-roughness-converter"],
  ["/toolbox/duct-sizing-calculator", "/toolbox/duct-size-friction-loss-calculator"],
  ["/toolbox/air-duct-pressure-calculator", "/toolbox/duct-pressure-loss-calculator"],
  ["/toolbox/water-flow-pipe-calculator", "/toolbox/pipe-flow-rate-calculator"],
  ["/toolbox/v-belt-length-calculator", "/toolbox/belt-drive-length-calculator"],
  ["/toolbox/insulation-r-value-calculator", "/toolbox/wall-insulation-u-value-calculator"],
]);

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';

  const userAgent = (context.request.headers.get('user-agent') || '').toLowerCase();
  if (BLOCKED_USER_AGENTS.some(ua => userAgent.includes(ua))) {
    return new Response('Access Denied: Your bot is blocked to conserve server resources.', {
      status: 403,
      headers: { 'Content-Type': 'text/plain' },
    });
  }

  // 0. 301 Redirect any known external backlink or legacy path to its canonical live 200 OK page
  const redirectTarget = BACKLINK_301_REDIRECTS.get(path);
  if (redirectTarget) {
    return Response.redirect(`${url.origin}${redirectTarget}`, 301);
  }
  if (path.startsWith('/toolbox/convert/')) {
    const pairSlug = path.slice('/toolbox/convert/'.length);
    if (BACKLINK_301_REDIRECTS.get(`/toolbox/${pairSlug}`) === `/convert/${pairSlug}`) {
      return Response.redirect(`${url.origin}/convert/${pairSlug}`, 301);
    }
    return Response.redirect(`${url.origin}/convert`, 301);
  }

  // 1. All /guides and /guides/* paths have been permanently decommissioned — return 410 Gone
  const isGuidesPath = path === '/guides' || path.startsWith('/guides/');

  // 2. Any legacy /compare/:pair that is no longer in the curated 80 comparison pairs — return 410 Gone
  const isRemovedComparePath = path.startsWith('/compare/') && !VALID_COMPARE_PATHS.has(path);

  // 3. Any removed tool under /tools/:slug, /alternatives/:slug, or /pricing/:slug — return 410 Gone
  let isRemovedToolPath = false;
  if (path.startsWith('/tools/') || path.startsWith('/alternatives/') || path.startsWith('/pricing/')) {
    const parts = path.split('/');
    if (parts.length >= 3 && REMOVED_TOOL_SLUGS.has(parts[2])) {
      isRemovedToolPath = true;
    }
  }

  if (GONE_PATHS.has(path) || GONE_PATHS.has(path + url.search) || isGuidesPath || isRemovedComparePath || isRemovedToolPath) {
    return new Response(
      `<!DOCTYPE html>
<html lang="en-US">
<head><meta charset="utf-8"><meta name="robots" content="noindex"><title>410 Gone</title></head>
<body>
<h1>410 Gone</h1>
<p>This page has been permanently removed and will not return.</p>
<p><a href="/">Return to CADGuide.tools</a></p>
</body>
</html>`,
      {
        status: 410,
        headers: {
          "Content-Type": "text/html;charset=UTF-8",
          "Cache-Control": "public, max-age=86400",
        },
      }
    );
  }

  // Pass through to static assets and neutralize Cloudflare Rocket Loader on all <script> tags
  // Also inject early GA4 anti-bot guard in <head> so datacenter headless browsers (e.g. 1280x1200 Singapore bots,
  // known cloud ASNs with no search/forum referer, or SwiftShader CPU renderers) never fire GA4 beacons.
  const cfAsn = Number(context.request.cf && context.request.cf.asn ? context.request.cf.asn : 0);
  const referer = context.request.headers.get("referer") || "";
  const isSuspiciousDatacenterDirect = DATACENTER_BOT_ASNS.has(cfAsn) && !referer;

  const response = await context.next();
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("text/html") && typeof HTMLRewriter !== "undefined") {
    return new HTMLRewriter()
      .on("head", {
        element(el) {
          el.prepend(
            `<script data-cfasync="false">(function(){try{var ua=navigator.userAgent||'';var sw=window.screen?window.screen.width:0;var sh=window.screen?window.screen.height:0;var res=sw+'x'+sh;var bs={'1280x1200':1,'1366x1366':1,'1280x1280':1,'1600x1600':1,'1280x1600':1,'1600x1200':1,'1800x1125':1,'800x600':1};var dc=${isSuspiciousDatacenterDirect ? 'true' : 'false'};var bot=dc||navigator.webdriver===true||/HeadlessChrome|PhantomJS|Playwright|Puppeteer|SlimerJS|CasperJS/i.test(ua)||bs[res]===1||(sw>0&&sw===sh);if(!bot){var c=document.createElement('canvas');var gl=c.getContext('webgl')||c.getContext('experimental-webgl');if(gl){var d=gl.getExtension('WEBGL_debug_renderer_info');if(d&&/SwiftShader|llvmpipe|Software Rasterizer/i.test(gl.getParameter(d.UNMASKED_RENDERER_WEBGL)||''))bot=true;}}if(bot){window['ga-disable-G-2NC8HV27GC']=true;}}catch(_){}})();</script>`,
            { html: true }
          );
        },
      })
      .on("script", {
        element(el) {
          if (!el.hasAttribute("data-cfasync")) {
            el.setAttribute("data-cfasync", "false");
          }
        },
      })
      .transform(response);
  }
  return response;
}
