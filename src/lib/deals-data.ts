import type { Tool } from '@/lib/data';

export interface Deal {
  id: string;
  toolId: string;
  toolSlug: string;
  title: string;
  description: string;
  discount: string;
  code?: string;
  expires?: string;
  type: 'Promo' | 'Evergreen' | 'FreeStudent';
  link: string;
}

export const activeDeals: Deal[] = [
  // 1. Promo Codes & Sales (限时特惠与优惠码)
  // 2. Evergreen Commercial Savings & Free Trials (长期省钱方案与官方免费评估)
  {
    id: 'd-alibre-installments',
    toolId: 't30', toolSlug: 'alibre-design', // Alibre Design
    title: 'Alibre Design Interest-Free Financing',
    description: 'Acquire professional, SolidWorks-like 3D parametric perpetual licenses without the upfront strain. interest-free installment plans are available (terms vary by region).',
    discount: 'Interest-Free Installment Plan',
    type: 'Evergreen',
    link: 'https://www.alibre.com/buy-now/',
  },
  {
    id: 'd-alibre-trial',
    toolId: 't30', toolSlug: 'alibre-design', // Alibre Design
    title: 'Alibre Design Official Free Trial',
    description: 'Try the fully featured 3D CAD software (Atom3D, Pro, or Expert) with the official trial. No credit card required.',
    discount: 'Official Free Trial',
    type: 'Evergreen',
    link: 'https://www.alibre.com/',
  },
  {
    id: 'd-autocad-annual',
    toolId: 't1', toolSlug: 'autocad', // AutoCAD
    title: 'AutoCAD Annual Plan Discount',
    description: 'Billing AutoCAD annually instead of monthly lowers the effective cost — check the official pricing page for the current difference.',
    discount: 'Annual Billing Discount',
    type: 'Evergreen',
    link: 'https://www.autodesk.com/products/autocad/overview',
  },
  {
    id: 'd-autocad-trial',
    toolId: 't1', toolSlug: 'autocad', // AutoCAD
    title: 'AutoCAD Official Free Trial',
    description: 'Download the official free trial of AutoCAD to design and draft with the latest features and specialized toolsets.',
    discount: 'Official Free Trial',
    type: 'Evergreen',
    link: 'https://www.autodesk.com/products/autocad/free-trial',
  },
  {
    id: 'd-revit-trial',
    toolId: 't46', toolSlug: 'revit', // Revit
    title: 'Autodesk Revit Official Free Trial',
    description: 'Get full access to Autodesk Revit with the official trial to evaluate its Building Information Modeling (BIM) tools.',
    discount: 'Official Free Trial',
    type: 'Evergreen',
    link: 'https://www.autodesk.com/products/revit/free-trial',
  },
  {
    id: 'd-archicad-trial',
    toolId: 't47', toolSlug: 'archicad', // ArchiCAD
    title: 'ArchiCAD Official Free Evaluation',
    description: 'Register for an official fully functional trial license of ArchiCAD to experience Graphisoft\'s architect-centric BIM design workflow.',
    discount: 'Official Free Trial',
    type: 'Evergreen',
    link: 'https://graphisoft.com/try-archicad',
  },
  {
    id: 'd-inventor-trial',
    toolId: 't25', toolSlug: 'autodesk-inventor', // Autodesk Inventor
    title: 'Autodesk Inventor Official Free Trial',
    description: 'Test Inventor\'s professional-grade 3D mechanical design, simulation, and tooling features with the official trial.',
    discount: 'Official Free Trial',
    type: 'Evergreen',
    link: 'https://www.autodesk.com/products/inventor/free-trial',
  },
  {
    id: 'd-solidedge-trial',
    toolId: 't24', toolSlug: 'solid-edge', // Solid Edge
    title: 'Siemens Solid Edge Official Evaluation',
    description: 'Get an official trial of Solid Edge to experience Synchronous Technology for fast 3D modeling and sheet metal design.',
    discount: 'Official Free Trial',
    type: 'Evergreen',
    link: 'https://solidedge.siemens.com/en/solutions/users/free-trials/',
  },
  {
    id: 'd-creo-trial',
    toolId: 't26', toolSlug: 'ptc-creo', // PTC Creo
    title: 'PTC Creo Official Free Trial',
    description: 'Evaluate the industry standard parametric 3D CAD powerhouse with an official evaluation package.',
    discount: 'Official Free Trial',
    type: 'Evergreen',
    link: 'https://www.ptc.com/en/products/creo/trial',
  },
  {
    id: 'd-draftsight-trial',
    toolId: 't5', toolSlug: 'draftsight', // DraftSight
    title: 'DraftSight Premium Official Free Trial',
    description: 'Experience professional 2D and 3D DWG design with full constraint support and advanced APIs with the official trial.',
    discount: 'Official Free Trial',
    type: 'Evergreen',
    link: 'https://www.draftsight.com/FreeTrial',
  },
  {
    id: 'd-tekla-trial',
    toolId: 't48', toolSlug: 'tekla-structures', // Tekla Structures
    title: 'Tekla Structures Official Free Trial',
    description: 'Request an official evaluation to model steel, concrete, and timber structures with Tekla\'s advanced LOD 500 BIM system. Students can also check Tekla Campus for free learning editions.',
    discount: 'Official Free Trial',
    type: 'Evergreen',
    link: 'https://www.tekla.com/products/tekla-structures',
  },
  {
    id: 'd-shapr3d-trial',
    toolId: 't28', toolSlug: 'shapr3d', // Shapr3D
    title: 'Shapr3D Pro Official Free Trial',
    description: 'Get full access to Shapr3D Pro on desktop or iPad with unlimited Parasolid modeling and high-resolution export with the official trial (duration set by the vendor — see the official pricing page).',
    discount: 'Official Free Trial',
    type: 'Evergreen',
    link: 'https://www.shapr3d.com/pricing',
  },
  {
    id: 'd-microstation-trial',
    toolId: 't4', toolSlug: 'microstation', // MicroStation
    title: 'Bentley MicroStation Official Trial',
    description: 'Download the infrastructure standard CAD modeler and test its universal DGN/DWG processing tools with the official trial.',
    discount: 'Official Free Trial',
    type: 'Evergreen',
    link: 'https://www.bentley.com/en/products/microstation/',
  },
  {
    id: 'd-sketchup-annual',
    toolId: 't18', toolSlug: 'sketchup', // SketchUp
    title: 'SketchUp Pro Annual Plan',
    description: 'Billing SketchUp Pro annually instead of monthly lowers the effective cost — see the official plans and pricing page for the current difference.',
    discount: 'Annual Billing Discount',
    type: 'Evergreen',
    link: 'https://sketchup.trimble.com/en/plans-and-pricing',
  },
  {
    id: 'd-fusion-annual',
    toolId: 't19', toolSlug: 'fusion-360', // Autodesk Fusion
    title: 'Autodesk Fusion Annual Plan',
    description: 'Billing the unified CAD/CAM/CAE workspace annually instead of monthly lowers the effective cost — check the official page for the current difference.',
    discount: 'Annual Billing Discount',
    type: 'Evergreen',
    link: 'https://www.autodesk.com/products/fusion-360',
  },
  {
    id: 'd-vectorworks-edu',
    toolId: 't49', toolSlug: 'vectorworks', // Vectorworks
    title: 'Vectorworks Academic Pricing',
    description: 'Students and educators get heavily discounted access to professional BIM, landscape design, and entertainment architecture design tools — see the official education page for the current academic rate.',
    discount: 'Student / Education Plan',
    type: 'Evergreen',
    link: 'https://www.vectorworks.net/education',
  },

  // 3. Free & Student / Academic Plans (教育与免费授权计划)
  {
    id: 'd-sketchup-student-studio',
    toolId: 't18', toolSlug: 'sketchup', // SketchUp
    title: 'SketchUp Studio for Higher Education',
    description: 'Students and educators can access the full SketchUp Studio package (including V-Ray, Revit importer, and Sefaira) at the current education rate (check the official education page for live pricing).',
    discount: 'Student / Education Plan',
    type: 'FreeStudent',
    link: 'https://sketchup.trimble.com/en/plans-and-pricing',
  },
  {
    id: 'd-rhino-student-buyout',
    toolId: 't20', toolSlug: 'rhino-3d', // Rhino 3D
    title: 'Rhino 3D Education License',
    description: 'Rhino offers heavily discounted education licenses for students and educators. Like commercial Rhino, education licenses are perpetual (no subscription), but they are restricted to learning and academic use — commercial work is not permitted on an education license.',
    discount: 'Education Pricing (Non-Commercial)',
    type: 'FreeStudent',
    link: 'https://www.rhino3d.com/edu',
  },
  {
    id: 'd-revit-student',
    toolId: 't46', toolSlug: 'revit', // Revit
    title: 'Autodesk Revit Free Student Access',
    description: 'Get free 1-year renewable academic access to Revit and other Autodesk design tools for learning and teaching.',
    discount: '100% FREE for Students',
    type: 'FreeStudent',
    link: 'https://www.autodesk.com/education/edu-software',
  },
  {
    id: 'd-archicad-student',
    toolId: 't47', toolSlug: 'archicad', // ArchiCAD
    title: 'ArchiCAD Free Academic License',
    description: 'Graphisoft provides verified architectural students, teachers, and schools with free renewable academic licenses of ArchiCAD.',
    discount: '100% FREE for Students',
    type: 'FreeStudent',
    link: 'https://graphisoft.com/education',
  },
  {
    id: 'd-inventor-student',
    toolId: 't25', toolSlug: 'autodesk-inventor', // Autodesk Inventor
    title: 'Autodesk Inventor Free Student Access',
    description: 'Access the complete professional 3D mechanical design and simulation suite for free under Autodesk\'s Education plan.',
    discount: '100% FREE for Students',
    type: 'FreeStudent',
    link: 'https://www.autodesk.com/education/edu-software',
  },
  {
    id: 'd-solidedge-student',
    toolId: 't24', toolSlug: 'solid-edge', // Solid Edge
    title: 'Siemens Solid Edge Student Edition',
    description: '100% free, full-featured academic package of Solid Edge for school, university, or self-study projects.',
    discount: '100% FREE for Students',
    type: 'FreeStudent',
    link: 'https://solidedge.siemens.com/en/solutions/users/students/',
  },
  {
    id: 'd-solidedge-hobbyist',
    toolId: 't24', toolSlug: 'solid-edge', // Solid Edge
    title: 'Solid Edge Community Edition for Hobbyists',
    description: 'Siemens provides makers, DIY-designers, and hobbyists with a free version of Solid Edge for personal use.',
    discount: '100% FREE Community Edition',
    type: 'FreeStudent',
    link: 'https://solidedge.siemens.com/en/solutions/users/hobbyists-and-makers/',
  },
  {
    id: 'd-creo-student',
    toolId: 't26', toolSlug: 'ptc-creo', // PTC Creo
    title: 'PTC Creo University Student Edition',
    description: 'Claim a free or heavily discounted academic package of Creo Parametric for university assignments or K-12 learning.',
    discount: '100% FREE / Academic Discount',
    type: 'FreeStudent',
    link: 'https://www.ptc.com/en/academic-program/products',
  },
  {
    id: 'd-tekla-student',
    toolId: 't48', toolSlug: 'tekla-structures', // Tekla Structures
    title: 'Tekla Campus Student License',
    description: 'Register at Tekla Campus to download a free student license of Tekla Structures and Trimble Connect for self-learning.',
    discount: '100% FREE Learning License',
    type: 'FreeStudent',
    link: 'https://www.tekla.com/solutions/campus',
  },
  {
    id: 'd-microstation-student',
    toolId: 't4', toolSlug: 'microstation', // MicroStation
    title: 'Bentley Education Free Software Access',
    description: 'Bentley Systems offers free 1-year renewable access to MicroStation and 50+ other design tools for verified students and faculty.',
    discount: '100% FREE for Students',
    type: 'FreeStudent',
    link: 'https://education.bentley.com/',
  },
  {
    id: 'd-draftsight-student-plan',
    toolId: 't5', toolSlug: 'draftsight', // DraftSight
    title: 'DraftSight Standard Student Subscription',
    description: 'Verified students can get a renewable license of DraftSight Standard 2D CAD at the current student rate — see the official how-to-buy page for live pricing and license term.',
    discount: 'Student / Education Plan',
    type: 'FreeStudent',
    link: 'https://www.draftsight.com/how-to-buy',
  },
  {
    id: 'd-shapr3d-free-edu',
    toolId: 't28', toolSlug: 'shapr3d', // Shapr3D
    title: 'Shapr3D Pro for Education',
    description: 'Get Shapr3D Pro (including Parasolid engine, unlimited export options, and desk/mobile sync) 100% free for students and educators.',
    discount: '100% FREE Pro for Edu',
    type: 'FreeStudent',
    link: 'https://www.shapr3d.com/education',
  },
  {
    id: 'd-zwcad-free-edu',
    toolId: 't2', toolSlug: 'zwcad', // ZWCAD
    title: 'ZWCAD Renewable Student License',
    description: 'ZWSOFT provides verified students and teachers with free renewable ZWCAD licenses to support architectural learning (license term set by the vendor).',
    discount: '100% FREE for Students',
    type: 'FreeStudent',
    link: 'https://www.zwsoft.com/',
  },
  {
    id: 'd-autocad-student',
    toolId: 't1', toolSlug: 'autocad', // AutoCAD
    title: 'AutoCAD Student Free Access',
    description: 'Get free 1-year renewable access to Autodesk software and services for educational purposes.',
    discount: '100% FREE / Student',
    type: 'FreeStudent',
    link: 'https://www.autodesk.com/education/edu-software',
  },
  {
    id: 'd-solidworks-student',
    toolId: 't17', toolSlug: 'solidworks', // SolidWorks
    title: 'SolidWorks Design Standard for Students',
    description: 'SolidWorks Design Standard is offered free to students; a paid Design Premium tier adds simulation, rendering, and CSWA/CSWP exam vouchers. See the official student page for current eligibility and tiers.',
    discount: 'FREE Student Edition',
    type: 'FreeStudent',
    link: 'https://www.solidworks.com/product/students/design-standard',
  },
  {
    id: 'd-fusion-hobbyist',
    toolId: 't19', toolSlug: 'fusion-360', // Autodesk Fusion
    title: 'Autodesk Fusion for Personal Use',
    description: 'Free version for non-commercial projects, qualifying hobbyists, and qualifying early-stage startups (see vendor eligibility rules).',
    discount: 'FREE for Hobbyists',
    type: 'FreeStudent',
    link: 'https://www.autodesk.com/products/fusion-360/personal',
  },
  {
    id: 'd-onshape-free',
    toolId: 't23', toolSlug: 'onshape', // Onshape
    title: 'Onshape Free Non-Commercial Plan',
    description: 'Professional cloud-native parametric CAD for makers, hobbyists, and open-source project designers.',
    discount: 'FREE / Public Docs',
    type: 'FreeStudent',
    link: 'https://www.onshape.com/en/products/free',
  },
  {
    id: 'd-solvespace-free',
    toolId: 't29', toolSlug: 'solvespace', // SolveSpace
    title: 'SolveSpace Minimalist CAD',
    description: 'SolveSpace is a 100% free, open-source constraint-based parametric modeler. Perpetual access with no registration.',
    discount: '100% FREE Forever',
    type: 'FreeStudent',
    link: 'https://solvespace.com/download.pl',
  },
  {
    id: 'd-freecad-free',
    toolId: 't22', toolSlug: 'freecad', // FreeCAD
    title: 'FreeCAD Open Source Desktop CAD',
    description: '100% free and open-source parametric 3D CAD modeling software. Perpetual access with no restrictions.',
    discount: '100% FREE Forever',
    type: 'FreeStudent',
    link: 'https://www.freecad.org/',
  },
  {
    id: 'd-qcad-free',
    toolId: 't7', toolSlug: 'qcad', // QCAD
    title: 'QCAD Community Edition',
    description: 'Community-driven, free, open-source 2D CAD systems for drafting, schematics, and vector engineering.',
    discount: '100% FREE Core',
    type: 'FreeStudent',
    link: 'https://qcad.org/',
  },
  {
    id: 'd-blender-free',
    toolId: 't32', toolSlug: 'blender', // Blender
    title: 'Blender 3D Suite',
    description: 'Free open-source 3D software for modeling, rigging, animation, rendering, simulation, and compositing.',
    discount: '100% FREE Creator Suite',
    type: 'FreeStudent',
    link: 'https://www.blender.org/',
  },

  // BATCH 2: Evergreen Free Trials — Major Commercial Tools
  {
    id: 'd-catia-trial', toolId: 't21', toolSlug: 'catia', title: 'CATIA Free Trial Request',
    description: 'Request a free trial of CATIA, the industry-leading 3D CAD platform for aerospace, automotive, and industrial design.',
    discount: 'Free Trial Request', type: 'Evergreen',
    link: 'https://www.3ds.com/products/catia',
  },
  {
    id: 'd-siemens-nx-trial', toolId: 't273', toolSlug: 'siemens-nx', title: 'Siemens NX Free Trial',
    description: 'Experience Siemens NX industrial-grade CAD/CAM/CAE with a free trial. Full parametric modeling, assembly design, and simulation.',
    discount: 'Free Trial', type: 'Evergreen',
    link: 'https://www.siemens.com/en-us/products/cad-cam-software/',
  },
  {
    id: 'd-civil3d-trial', toolId: 't51', toolSlug: 'civil-3d', title: 'Autodesk Civil 3D Official Free Trial',
    description: 'Download the official free trial of Civil 3D for civil engineering design, documentation, and BIM workflows.',
    discount: 'Official Free Trial', type: 'Evergreen',
    link: 'https://www.autodesk.com/products/civil-3d/free-trial',
  },
  {
    id: 'd-civil3d-student', toolId: 't51', toolSlug: 'civil-3d', title: 'Civil 3D Free Student Access',
    description: 'Students and educators get free renewable access to Civil 3D through Autodesk Education plan.',
    discount: '100% FREE for Students', type: 'FreeStudent',
    link: 'https://www.autodesk.com/education/edu-software',
  },
  {
    id: 'd-navisworks-trial', toolId: 't266', toolSlug: 'navisworks', title: 'Autodesk Navisworks Official Free Trial',
    description: 'Try Navisworks Manage with the official trial for BIM coordination, clash detection, and project review.',
    discount: 'Official Free Trial', type: 'Evergreen',
    link: 'https://www.autodesk.com/products/navisworks/free-trial',
  },
  {
    id: 'd-maya-trial', toolId: 't31', toolSlug: 'maya', title: 'Autodesk Maya Official Free Trial',
    description: 'Download the official free trial of Maya for 3D animation, modeling, simulation, and rendering.',
    discount: 'Official Free Trial', type: 'Evergreen',
    link: 'https://www.autodesk.com/products/maya/free-trial',
  },
  {
    id: 'd-maya-student', toolId: 't31', toolSlug: 'maya', title: 'Maya Free Student Access',
    description: 'Students and educators get free renewable access to Maya through Autodesk Education plan.',
    discount: '100% FREE for Students', type: 'FreeStudent',
    link: 'https://www.autodesk.com/education/edu-software',
  },
  {
    id: 'd-recap-trial', toolId: 't269', toolSlug: 'recap-pro', title: 'Autodesk ReCap Pro Official Free Trial',
    description: 'Try ReCap Pro with the official trial for reality capture and 3D scanning data processing.',
    discount: 'Official Free Trial', type: 'Evergreen',
    link: 'https://www.autodesk.com/products/recap/free-trial',
  },
  {
    id: 'd-powermill-trial', toolId: 't148', toolSlug: 'powermill', title: 'Autodesk PowerMill Official Free Trial',
    description: 'Download the official free trial of PowerMill for high-speed 5-axis CAM programming.',
    discount: 'Official Free Trial', type: 'Evergreen',
    link: 'https://www.autodesk.com/products/powermill/free-trial',
  },
  {
    id: 'd-netfabb-trial', toolId: 't217', toolSlug: 'autodesk-netfabb', title: 'Autodesk Netfabb Official Free Trial',
    description: 'Try Netfabb with the official trial for additive manufacturing preparation, simulation, and design optimization.',
    discount: 'Official Free Trial', type: 'Evergreen',
    link: 'https://www.autodesk.com/products/netfabb/free-trial',
  },
  {
    id: 'd-moldflow-trial', toolId: 't168', toolSlug: 'moldflow', title: 'Autodesk Moldflow Official Free Trial',
    description: 'Download the official free trial of Moldflow Insight for plastic injection molding simulation.',
    discount: 'Official Free Trial', type: 'Evergreen',
    link: 'https://www.autodesk.com/products/moldflow/free-trial',
  },
  {
    id: 'd-robot-trial', toolId: 't242', toolSlug: 'autodesk-robot', title: 'Autodesk Robot Structural Analysis Official Trial',
    description: 'Try Robot Structural Analysis with the official trial for advanced structural analysis and design.',
    discount: 'Official Free Trial', type: 'Evergreen',
    link: 'https://www.autodesk.com/products/robot-structural-analysis/free-trial',
  },
  {
    id: 'd-alias-trial', toolId: 't34', toolSlug: 'alias-autostudio', title: 'Alias AutoStudio Official Free Trial',
    description: 'Try Alias AutoStudio with the official trial for automotive surface modeling and Class-A surface design.',
    discount: 'Official Free Trial', type: 'Evergreen',
    link: 'https://www.autodesk.com/products/alias/free-trial',
  },
  {
    id: 'd-bluebeam-trial', toolId: 't265', toolSlug: 'bluebeam-revu', title: 'Bluebeam Revu Official Free Trial',
    description: 'Try Bluebeam Revu with the official trial for PDF markup, document control, and construction collaboration.',
    discount: 'Official Free Trial', type: 'Evergreen',
    link: 'https://www.bluebeam.com/free-trial/',
  },
  {
    id: 'd-solibri-trial', toolId: 't267', toolSlug: 'solibri', title: 'Solibri Office Official Free Trial',
    description: 'Try Solibri Office with the official trial for BIM model checking, clash detection, and quality assurance.',
    discount: 'Official Free Trial', type: 'Evergreen',
    link: 'https://www.solibri.com/',
  },

  // BATCH 3: CAE/FEA/CFD Trials & Student Editions
  {
    id: 'd-ansys-fluent-student', toolId: 't185', toolSlug: 'ansys-fluent', title: 'ANSYS Fluent Free Student Edition',
    description: 'ANSYS offers a free Student Edition of Fluent for CFD simulation with meshing limits. Perfect for learning computational fluid dynamics.',
    discount: 'FREE Student Edition', type: 'FreeStudent',
    link: 'https://ansys.synopsys.com/academic/students/ansys-student',
  },
  {
    id: 'd-ansys-workbench-student', toolId: 't186', toolSlug: 'ansys-workbench', title: 'ANSYS Workbench Free Student Edition',
    description: 'Get ANSYS Workbench free for students with structural, thermal, and fluid analysis capabilities. Limited mesh size but fully functional.',
    discount: 'FREE Student Edition', type: 'FreeStudent',
    link: 'https://ansys.synopsys.com/academic/students/ansys-student',
  },
  {
    id: 'd-ansys-discovery-trial', toolId: 't187', toolSlug: 'ansys-discovery', title: 'ANSYS Discovery Free Trial',
    description: 'Try ANSYS Discovery free for instant physics simulation and interactive design exploration.',
    discount: 'Free Trial', type: 'Evergreen',
    link: 'https://ansys.synopsys.com/products/3d-design/ansys-discovery',
  },
  {
    id: 'd-abaqus-student', toolId: 't188', toolSlug: 'abaqus', title: 'Abaqus Free Student Edition',
    description: 'Dassault Systèmes offers a free Abaqus Student Edition for academic use with model size limits. Ideal for learning nonlinear FEA.',
    discount: 'FREE Student Edition', type: 'FreeStudent',
    link: 'https://www.3ds.com/edu/education/students',
  },
  {
    id: 'd-comsol-trial', toolId: 't189', toolSlug: 'comsol-multiphysics', title: 'COMSOL Multiphysics Free Trial',
    description: 'Request a free trial of COMSOL Multiphysics for multiphysics simulation and modeling.',
    discount: 'Free Trial Request', type: 'Evergreen',
    link: 'https://www.comsol.com/',
  },
  {
    id: 'd-altair-student', toolId: 't86', toolSlug: 'altair-hyperworks', title: 'Altair HyperWorks Free Student Edition',
    description: 'Altair offers free student access to HyperWorks for simulation, optimization, and CAE learning.',
    discount: 'FREE Student Edition', type: 'FreeStudent',
    link: 'https://www.altair.com/academic-program/',
  },
  {
    id: 'd-altair-inspire-trial', toolId: 't195', toolSlug: 'altair-inspire', title: 'Altair Inspire Free Trial',
    description: 'Try Altair Inspire for generative design and topology optimization with a free trial.',
    discount: 'Free Trial', type: 'Evergreen',
    link: 'https://altair.com/inspire',
  },
  {
    id: 'd-sap2000-trial', toolId: 't233', toolSlug: 'sap2000', title: 'CSI SAP2000 Free Trial',
    description: 'Download a free trial of SAP2000 for structural analysis and design. Fully functional for evaluation.',
    discount: 'Free Trial', type: 'Evergreen',
    link: 'https://www.csiamerica.com/products/sap2000',
  },
  {
    id: 'd-etabs-trial', toolId: 't234', toolSlug: 'etabs', title: 'CSI ETABS Free Trial',
    description: 'Download a free trial of ETABS for building analysis and design. Fully functional for evaluation.',
    discount: 'Free Trial', type: 'Evergreen',
    link: 'https://www.csiamerica.com/products/etabs',
  },
  {
    id: 'd-staad-trial', toolId: 't235', toolSlug: 'staad-pro', title: 'Bentley STAAD.Pro Free Trial',
    description: 'Try STAAD.pro free for structural analysis and design of steel, concrete, and timber structures.',
    discount: 'Free Trial', type: 'Evergreen',
    link: 'https://www.bentley.com/software/staad-pro/',
  },
  {
    id: 'd-midas-civil-trial', toolId: 't126', toolSlug: 'midas-civil', title: 'MIDAS Civil Free Trial',
    description: 'Request a free trial of MIDAS Civil for bridge and civil structure analysis and design.',
    discount: 'Free Trial Request', type: 'Evergreen',
    link: 'https://www.midasoft.com/products/midascivil',
  },
  {
    id: 'd-midas-gen-trial', toolId: 't127', toolSlug: 'midas-gen', title: 'MIDAS Gen Free Trial',
    description: 'Request a free trial of MIDAS Gen for building structural analysis and design.',
    discount: 'Free Trial Request', type: 'Evergreen',
    link: 'https://www.midasoft.com/products/midasgen',
  },
  {
    id: 'd-cypecad-trial', toolId: 't136', toolSlug: 'cypecad', title: 'CYPECAD Free Trial',
    description: 'Request a free trial of CYPECAD for building design and analysis per Eurocode.',
    discount: 'Free Trial Request', type: 'Evergreen',
    link: 'https://www.cype.com/en/',
  },
  {
    id: 'd-idea-statica-trial', toolId: 't243', toolSlug: 'idea-statica', title: 'IDEA StatiCa Free Trial',
    description: 'Try IDEA StatiCa free for steel connection design and verification per Eurocode.',
    discount: 'Free Trial', type: 'Evergreen',
    link: 'https://www.ideastatica.com/free-trial',
  },
  {
    id: 'd-idea-statica-student', toolId: 't243', toolSlug: 'idea-statica', title: 'IDEA StatiCa Free Student Edition',
    description: 'IDEA StatiCa offers a free Student Edition for steel connection design learning and coursework.',
    discount: '100% FREE for Students', type: 'FreeStudent',
    link: 'https://www.ideastatica.com/',
  },
  {
    id: 'd-risa-trial', toolId: 't244', toolSlug: 'risa-3d', title: 'RISA-3D Free Trial',
    description: 'Download a free trial of RISA-3D for structural analysis and design of 3D structures.',
    discount: 'Free Trial', type: 'Evergreen',
    link: 'https://risa.com/products/risa-3d',
  },
  {
    id: 'd-simscale-free', toolId: 't193', toolSlug: 'simscale', title: 'SimScale Free Community Plan',
    description: 'SimScale offers a free Community plan for CFD, FEA, and thermal simulation in the cloud. Limited to public projects.',
    discount: 'FREE Community Plan', type: 'FreeStudent',
    link: 'https://www.simscale.com/pricing/',
  },
  {
    id: 'd-femap-trial', toolId: 't194', toolSlug: 'femap', title: 'Siemens Femap Free Trial',
    description: 'Try Femap with the official trial for FEA pre/post processing with Nastran solvers.',
    discount: 'Official Free Trial', type: 'Evergreen',
    link: 'https://plm.sw.siemens.com/en-US/simcenter/mechanical-simulation/femap/',
  },
  {
    id: 'd-starccm-trial', toolId: 't191', toolSlug: 'simcenter-star-ccm', title: 'Simcenter STAR-CCM+ Free Trial',
    description: 'Request a free trial of STAR-CCM+ for CFD and multiphysics simulation.',
    discount: 'Free Trial Request', type: 'Evergreen',
    link: 'https://plm.sw.siemens.com/en-US/simcenter/fluids-thermal-simulation/star-ccm/',
  },
  {
    id: 'd-autopipe-trial', toolId: 't210', toolSlug: 'autopipe', title: 'Bentley AutoPIPE Free Trial',
    description: 'Try AutoPIPE free for pipe stress analysis under static and dynamic loads.',
    discount: 'Free Trial', type: 'Evergreen',
    link: 'https://www.bentley.com/software/autopipe/',
  },
  {
    id: 'd-caesar-trial', toolId: 't209', toolSlug: 'caesar-ii', title: 'Hexagon CAESAR II Free Trial',
    description: 'Request a free trial of CAESAR II for piping stress and flexibility analysis.',
    discount: 'Free Trial Request', type: 'Evergreen',
    link: 'https://hexagon.com/products/caesar-ii',
  },
  
  {
    id: 'd-scia-trial', toolId: 't147', toolSlug: 'scia-engineer', title: 'SCIA Engineer Free Trial',
    description: 'Request a free trial of SCIA Engineer for structural analysis and design of buildings and bridges.',
    discount: 'Free Trial Request', type: 'Evergreen',
    link: 'https://www.scia.net/',
  },
  {
    id: 'd-tekla-tedds-trial', toolId: 't236', toolSlug: 'tekla-tedds', title: 'Tekla Tedds Free Trial',
    description: 'Try Tekla Tedds with the official trial for structural engineering calculations and document automation.',
    discount: 'Official Free Trial', type: 'Evergreen',
    link: 'https://www.tekla.com/products/tekla-tedds',
  },
  {
    id: 'd-tekla-tedds-student', toolId: 't236', toolSlug: 'tekla-tedds', title: 'Tekla Tedds Student License',
    description: 'Students can access Tekla Tedds for free through Trimble academic program for structural calculations.',
    discount: '100% FREE for Students', type: 'FreeStudent',
    link: 'https://www.tekla.com/solutions/campus',
  },

  // BATCH 4: Free & Open Source Tools
  {
    id: 'd-librecad-free', toolId: 't10', toolSlug: 'librecad', title: 'LibreCAD Free 2D CAD',
    description: 'LibreCAD is a 100% free, open-source 2D CAD application for Windows, macOS, and Linux. DXF native format, no registration required.',
    discount: '100% FREE Forever', type: 'FreeStudent',
    link: 'https://librecad.org/',
  },
  {
    id: 'd-openscad-free', toolId: 't27', toolSlug: 'openscad', title: 'OpenSCAD Free 3D CAD',
    description: 'OpenSCAD is a free, open-source script-based 3D CAD modeler. Create solid 3D objects from code — perfect for parametric design.',
    discount: '100% FREE Forever', type: 'FreeStudent',
    link: 'https://openscad.org/',
  },
  {
    id: 'd-kicad-free', toolId: 't198', toolSlug: 'kicad', title: 'KiCad Open Source EDA',
    description: 'KiCad is a 100% free, open-source EDA suite for PCB design with schematic capture, PCB layout, and 3D viewer. No limitations.',
    discount: '100% FREE Forever', type: 'FreeStudent',
    link: 'https://www.kicad.org/',
  },
  {
    id: 'd-ltspice-free', toolId: 't202', toolSlug: 'ltspice', title: 'LTspice Free SPICE Simulator',
    description: 'LTspice is a free, high-performance SPICE simulator by Analog Devices for analog circuit simulation and schematic capture.',
    discount: '100% FREE Forever', type: 'FreeStudent',
    link: 'https://www.analog.com/en/resources/design-tools-and-calculators/ltspice-simulator.html',
  },
  {
    id: 'd-circuitmaker-free', toolId: 't205', toolSlug: 'circuitmaker', title: 'CircuitMaker Free PCB Design',
    description: 'CircuitMaker is Altium free, community-driven PCB design platform for makers, hobbyists, and open-source hardware projects.',
    discount: '100% FREE for Makers', type: 'FreeStudent',
    link: 'https://circuitmaker.com/',
  },
  {
    id: 'd-openfoam-free', toolId: 't192', toolSlug: 'openfoam', title: 'OpenFOAM Open Source CFD',
    description: 'OpenFOAM is a free, open-source CFD toolbox for computational fluid dynamics simulation. No license fees, ever.',
    discount: '100% FREE Forever', type: 'FreeStudent',
    link: 'https://www.openfoam.com/',
  },
  {
    id: 'd-ultimaker-cura-free', toolId: 't213', toolSlug: 'ultimaker-cura', title: 'UltiMaker Cura Free Slicer',
    description: 'Cura is the world most popular free 3D printing slicer. Open-source with 200+ material profiles and plugin support.',
    discount: '100% FREE Forever', type: 'FreeStudent',
    link: 'https://ultimaker.com/software/ultimaker-cura/',
  },
  {
    id: 'd-prusaslicer-free', toolId: 't214', toolSlug: 'prusaslicer', title: 'PrusaSlicer Free 3D Printing Slicer',
    description: 'PrusaSlicer is a free, open-source slicer for FDM, SLA, and MSLA 3D printers. Advanced supports, infill, and multi-material support.',
    discount: '100% FREE Forever', type: 'FreeStudent',
    link: 'https://www.prusa3d.com/p/prusaslicer/',
  },
  {
    id: 'd-bambu-studio-free', toolId: 't215', toolSlug: 'bambu-studio', title: 'Bambu Studio Free Slicer',
    description: 'Bambu Studio is a free, open-source 3D printing slicer optimized for Bambu Lab printers with multi-color and high-speed support.',
    discount: '100% FREE Forever', type: 'FreeStudent',
    link: 'https://bambulab.com/en/download/studio',
  },
  {
    id: 'd-designspark-free', toolId: 't42', toolSlug: 'designspark-mechanical', title: 'DesignSpark Mechanical Free CAD',
    description: 'DesignSpark Mechanical is a free 3D CAD tool by RS Components for makers and engineers. Direct modeling with no license fees.',
    discount: '100% FREE Forever', type: 'FreeStudent',
    link: 'https://www.rs-online.com/designspark/',
  },
  {
    id: 'd-meshlab-free', toolId: 't268', toolSlug: 'meshlab', title: 'MeshLab Free 3D Mesh Processing',
    description: 'MeshLab is a free, open-source tool for processing and editing 3D triangular meshes. Ideal for 3D scanning, cleaning, and optimization.',
    discount: '100% FREE Forever', type: 'FreeStudent',
    link: 'https://www.meshlab.net/',
  },
  
  {
    id: 'd-dwg-trueview-free', toolId: 't271', toolSlug: 'dwg-trueview', title: 'DWG TrueView Free Viewer',
    description: 'DWG TrueView is Autodesk free DWG viewer for viewing, plotting, and converting DWG and DXF files without a CAD license.',
    discount: '100% FREE Forever', type: 'FreeStudent',
    link: 'https://www.autodesk.com/products/dwg-trueview/overview',
  },
  {
    id: 'd-multisim-free', toolId: 't201', toolSlug: 'multisim', title: 'NI Multisim Free for Students',
    description: 'Multisim Live is a free, browser-based SPICE simulation and circuit analysis tool for students and educators.',
    discount: 'FREE Student Edition', type: 'FreeStudent',
    link: 'https://www.multisim.com/',
  },
  {
    id: 'd-tinkercad-free', toolId: 't38', toolSlug: 'tinkercad', title: 'Tinkercad Free 3D Design',
    description: 'Tinkercad is a free, browser-based 3D design and electronics tool by Autodesk. Perfect for beginners and education.',
    discount: '100% FREE Forever', type: 'FreeStudent',
    link: 'https://www.tinkercad.com/',
  },
  
  
  
  {
    id: 'd-easyeda-free', toolId: 't199', toolSlug: 'easyeda', title: 'EasyEDA Free Online PCB Design',
    description: 'EasyEDA is a free, browser-based PCB design suite with schematic capture, SPICE simulation, and PCB layout.',
    discount: '100% FREE Online', type: 'FreeStudent',
    link: 'https://easyeda.com/',
  },
  
  {
    id: 'd-cad-reader-free', toolId: 't93', toolSlug: 'cad-reader', title: 'CAD Reader Free DWG Viewer',
    description: 'CAD Reader is a free mobile and desktop DWG/DXF viewer with measurement, markup, and sharing tools.',
    discount: '100% FREE Viewer', type: 'FreeStudent',
    link: 'https://www.glodon.com/',
  },
  {
    id: 'd-solid-edge-viewer-free', toolId: 't270', toolSlug: 'solid-edge-viewer', title: 'Solid Edge Free Viewer',
    description: 'Solid Edge offers a free viewer for viewing, measuring, and markup of Solid Edge and JT files without a license.',
    discount: '100% FREE Viewer', type: 'FreeStudent',
    link: 'https://solidedge.siemens.com/en/solutions/users/free-viewers/',
  },

  {
    id: 'd-bricscad-trial',
    toolId: 't3', toolSlug: 'bricscad', // BricsCAD
    title: 'BricsCAD Official Free Trial',
    description: 'Download a fully functional official free trial of BricsCAD — the all-in-one 2D, 3D, BIM, and mechanical CAD platform. No credit card required.',
    discount: 'Official Free Trial',
    type: 'Evergreen',
    link: 'https://bricscad.octave.com/bricscad-download',
  },

  // BATCH 5: EDA & Mid-Tier Vendor Trials
  {
    id: 'd-altium-trial', toolId: 't278', toolSlug: 'altium-designer', title: 'Altium Designer Free Trial',
    description: 'Try Altium Designer with the official trial — the industry standard for professional PCB design.',
    discount: 'Official Free Trial', type: 'Evergreen',
    link: 'https://www.altium.com/altium-designer/free-trial',
  },
  {
    id: 'd-altium365-trial', toolId: 't204', toolSlug: 'altium-365', title: 'Altium 365 Free Trial',
    description: 'Try Altium 365 with the official trial — cloud-connected PCB design platform with version control and collaboration.',
    discount: 'Official Free Trial', type: 'Evergreen',
    link: 'https://www.altium.com/altium-365',
  },
  {
    id: 'd-orcad-trial', toolId: 't161', toolSlug: 'orcad', title: 'OrCAD Free Trial',
    description: 'Try OrCAD PCB Designer with the official trial for schematic capture and PCB layout.',
    discount: 'Official Free Trial', type: 'Evergreen',
    link: 'https://www.orcad.com/free-trial',
  },
  {
    id: 'd-pads-trial', toolId: 't162', toolSlug: 'pads-professional', title: 'Siemens PADS Professional Free Trial',
    description: 'Request a free trial of PADS Professional for PCB design and analysis.',
    discount: 'Free Trial Request', type: 'Evergreen',
    link: 'https://eda.sw.siemens.com/en-US/pcb/pads/',
  },
  {
    id: 'd-diptrace-trial', toolId: 't200', toolSlug: 'diptrace', title: 'DipTrace Free Trial',
    description: 'Try DipTrace with the official trial for PCB design with schematic capture and layout.',
    discount: 'Official Free Trial', type: 'Evergreen',
    link: 'https://diptrace.com/download/download-diptrace/',
  },
  {
    id: 'd-proteus-trial', toolId: 't203', toolSlug: 'proteus-design-suite', title: 'Proteus Design Suite Free Trial',
    description: 'Download a free trial of Proteus for PCB design with circuit simulation.',
    discount: 'Free Trial', type: 'Evergreen',
    link: 'https://www.labcenter.com/',
  },
  
  
  
  
  
  {
    id: 'd-clo3d-trial', toolId: 't69', toolSlug: 'clo-3d', title: 'CLO 3D Free Trial',
    description: 'Try CLO 3D with the official trial for 3D garment design, pattern making, and virtual sampling.',
    discount: 'Official Free Trial', type: 'Evergreen',
    link: 'https://www.clo3d.com/',
  },
  {
    id: 'd-marvelous-trial', toolId: 't222', toolSlug: 'marvelous-designer', title: 'Marvelous Designer Free Trial',
    description: 'Try Marvelous Designer with the official trial for 3D clothing simulation and pattern design.',
    discount: 'Official Free Trial', type: 'Evergreen',
    link: 'https://www.marvelousdesigner.com/',
  },
  
  {
    id: 'd-simplify3d-trial', toolId: 't216', toolSlug: 'simplify3d', title: 'Simplify3D Free Trial',
    description: 'Try Simplify3D with the official trial for advanced 3D printing slicer software with multi-process support.',
    discount: 'Official Free Trial', type: 'Evergreen',
    link: 'https://www.simplify3d.com/',
  },
  {
    id: 'd-vray-trial', toolId: 't226', toolSlug: 'v-ray', title: 'V-Ray Free Trial',
    description: 'Try V-Ray with the official trial — photorealistic rendering for 3ds Max, Maya, SketchUp, Rhino, and Revit.',
    discount: 'Official Free Trial', type: 'Evergreen',
    link: 'https://www.chaos.com/free-trial',
  },
  {
    id: 'd-corona-trial', toolId: 't227', toolSlug: 'corona-renderer', title: 'Corona Renderer Free Trial',
    description: 'Try Corona Renderer with the official trial — photorealistic rendering for 3ds Max and Cinema 4D.',
    discount: 'Official Free Trial', type: 'Evergreen',
    link: 'https://www.chaos.com/free-trial',
  },
  {
    id: 'd-d5render-free', toolId: 't225', toolSlug: 'd5-render', title: 'D5 Render Free Community Version',
    description: 'D5 Render offers a free Community version for real-time architectural rendering with limited features.',
    discount: 'FREE Community Version', type: 'FreeStudent',
    link: 'https://www.d5render.com/pricing',
  },
  {
    id: 'd-substance-trial', toolId: 't228', toolSlug: 'substance-painter', title: 'Adobe Substance 3D Painter Free Trial',
    description: 'Try Substance 3D Painter with the official trial — industry-standard 3D texturing and material painting.',
    discount: 'Official Free Trial', type: 'Evergreen',
    link: 'https://www.adobe.com/products/substance3d-painter.html',
  },
  {
    id: 'd-mastercam-student', toolId: 't274', toolSlug: 'mastercam', title: 'Mastercam Free Learning Edition',
    description: 'Mastercam offers a free Learning Edition for students and educators — full CAM functionality with no post-processor.',
    discount: 'FREE Learning Edition', type: 'FreeStudent',
    link: 'https://www.mastercam.com/',
  },
  {
    id: 'd-esprit-trial', toolId: 't151', toolSlug: 'esprit', title: 'ESPRIT Free Trial',
    description: 'Request a free trial of ESPRIT CAM for CNC programming and toolpath simulation.',
    discount: 'Free Trial Request', type: 'Evergreen',
    link: 'https://espritcam.hexagon.com/',
  },
  {
    id: 'd-allplan-trial', toolId: 't53', toolSlug: 'allplan', title: 'Allplan Free Trial',
    description: 'Request a free trial of Allplan for BIM architecture, engineering, and construction documentation.',
    discount: 'Free Trial Request', type: 'Evergreen',
    link: 'https://www.allplan.com/en/free-trial',
  },
  {
    id: 'd-chief-architect-trial', toolId: 't50', toolSlug: 'chief-architect', title: 'Chief Architect Free Trial',
    description: 'Download a free trial of Chief Architect for residential home design, 3D modeling, and construction documents.',
    discount: 'Free Trial', type: 'Evergreen',
    link: 'https://www.chiefarchitect.com/free-trial/',
  },
  
  
  {
    id: 'd-3dexperience-trial', toolId: 't43', toolSlug: '3dexperience', title: '3DEXPERIENCE Free Trial',
    description: 'Request a free trial of the 3DEXPERIENCE platform for collaborative 3D design, simulation, and PLM workflows.',
    discount: 'Free Trial Request', type: 'Evergreen',
    link: 'https://www.3ds.com/3dexperience/',
  },
  {
    id: 'd-3dexperience-student', toolId: 't43', toolSlug: '3dexperience', title: '3DEXPERIENCE Free Student Edition',
    description: 'Dassault Systemes offers free student access to 3DEXPERIENCE SOLIDWORKS and CATIA through the Academic Program.',
    discount: '100% FREE for Students', type: 'FreeStudent',
    link: 'https://www.3ds.com/edu/students',
  },
  {
    id: 'd-geomagic-trial', toolId: 't33', toolSlug: 'geomagic-design-x', title: 'Geomagic Design X Free Trial',
    description: 'Request a free trial of Geomagic Design X for reverse engineering and 3D scan-to-CAD conversion.',
    discount: 'Free Trial Request', type: 'Evergreen',
    link: 'https://www.3dsystems.com/software/geomagic-design-x',
  },
  
  {
    id: 'd-zw3d-trial', toolId: 't35', toolSlug: 'zw3d', title: 'ZW3D Free Trial',
    description: 'Try ZW3D with the official trial for 3D CAD/CAM with parametric modeling and machining.',
    discount: 'Official Free Trial', type: 'Evergreen',
    link: 'https://www.zwsoft.com/product/zw3d/free-trial',
  },
  {
    id: 'd-ares-trial', toolId: 't14', toolSlug: 'ares-commander', title: 'ARES Commander Free Trial',
    description: 'Try ARES Commander with the official trial — professional DWG-compatible 2D/3D CAD by Graebert.',
    discount: 'Official Free Trial', type: 'Evergreen',
    link: 'https://www.graebert.com/try',
  },
  {
    id: 'd-kompas-trial', toolId: 't41', toolSlug: 'kompas-3d', title: 'KOMPAS-3D Free Trial',
    description: 'Try KOMPAS-3D with the official trial for parametric 3D mechanical design and assembly modeling.',
    discount: 'Official Free Trial', type: 'Evergreen',
    link: 'https://ascon.net/',
  },
  
  
  
  {
    id: 'd-magics-trial', toolId: 't277', toolSlug: 'magics', title: 'Materialise Magics Free Trial',
    description: 'Try Magics with the official trial — the industry standard for 3D printing data preparation and file repair.',
    discount: 'Official Free Trial', type: 'Evergreen',
    link: 'https://www.materialise.com/en/software/magics',
  },
  {
    id: 'd-glovius-trial', toolId: 't39', toolSlug: 'glovius', title: 'Glovius Free Trial',
    description: 'Try Glovius with the official trial for 3D CAD file viewing, measurement, and markup of CATIA, NX, SolidWorks, and STEP files.',
    discount: 'Official Free Trial', type: 'Evergreen',
    link: 'https://www.glovius.com/',
  },
  {
    id: 'd-cad-exchanger-trial', toolId: 't40', toolSlug: 'cad-exchanger', title: 'CAD Exchanger Free Trial',
    description: 'Try CAD Exchanger with the official trial for 3D CAD file conversion and viewing across 20+ formats.',
    discount: 'Official Free Trial', type: 'Evergreen',
    link: 'https://cadexchanger.com/',
  },
  
  {
    id: 'd-carlson-trial', toolId: 't239', toolSlug: 'carlson-survey', title: 'Carlson Survey Free Trial',
    description: 'Try Carlson Survey with the official trial for land surveying, COGO, and field-to-finish workflows.',
    discount: 'Official Free Trial', type: 'Evergreen',
    link: 'https://www.carlsonsw.com/free-trial/',
  },
  
  
  {
    id: 'd-planbar-trial', toolId: 't158', toolSlug: 'planbar', title: 'Allplan Planbar Free Trial',
    description: 'Request a free trial of Planbar for precast concrete design, BIM modeling, and production drawing automation.',
    discount: 'Free Trial Request', type: 'Evergreen',
    link: 'https://www.allplan.com/products/planbar/',
  },
  {
    id: 'd-magicad-trial', toolId: 't56', toolSlug: 'magicad', title: 'MagiCAD Free Trial',
    description: 'Request a free trial of MagiCAD for MEP design and BIM within AutoCAD and Revit.',
    discount: 'Free Trial Request', type: 'Evergreen',
    link: 'https://www.magicad.com/',
  },
  {
    id: 'd-dds-cad-trial', toolId: 't57', toolSlug: 'dds-cad', title: 'DDS-CAD Free Trial',
    description: 'Request a free trial of DDS-CAD for MEP engineering and building services design.',
    discount: 'Free Trial Request', type: 'Evergreen',
    link: 'https://www.dds-cad.com/',
  },
  {
    id: 'd-drofus-trial', toolId: 't58', toolSlug: 'drofus', title: 'dRofus Free Trial',
    description: 'Request a free trial of dRofus for BIM data management, project coordination, and facility management.',
    discount: 'Free Trial Request', type: 'Evergreen',
    link: 'https://www.drofus.com/',
  },
  {
    id: 'd-cadwork-trial', toolId: 't55', toolSlug: 'cadwork', title: 'cadwork Free Trial',
    description: 'Request a free trial of cadwork for timber construction, carpentry, and wood building design.',
    discount: 'Free Trial Request', type: 'Evergreen',
    link: 'https://cadwork.com/',
  },
  
  
  {
    id: 'd-topsolid-trial', toolId: 't101', toolSlug: 'topsolid', title: 'TopSolid Free Trial',
    description: 'Request a free trial of TopSolid for integrated CAD/CAM and ERP manufacturing workflows.',
    discount: 'Free Trial Request', type: 'Evergreen',
    link: 'https://www.topsolid.com/',
  },
  {
    id: 'd-kisssoft-trial', toolId: 't138', toolSlug: 'kisssoft', title: 'KISSsoft Free Trial',
    description: 'Request a free trial of KISSsoft for gear, shaft, and machine element sizing per international standards.',
    discount: 'Free Trial Request', type: 'Evergreen',
    link: 'https://www.kisssoft.com/',
  },
  {
    id: 'd-vertex-trial', toolId: 't141', toolSlug: 'vertex-bd', title: 'Vertex BD Free Trial',
    description: 'Request a free trial of Vertex BD for wood and steel framed building design and manufacturing.',
    discount: 'Free Trial Request', type: 'Evergreen',
    link: 'https://www.vertex.fi/',
  },
  {
    id: 'd-cet-trial', toolId: 't142', toolSlug: 'cet-designer', title: 'CET Designer Free Trial',
    description: 'Request a free trial of CET Designer for space planning, interior design, and manufacturing documentation.',
    discount: 'Free Trial Request', type: 'Evergreen',
    link: 'https://www.configura.com/',
  },
  
  
  
  {
    id: 'd-matrixgold-trial', toolId: 't65', toolSlug: 'matrixgold', title: 'MatrixGold Free Trial',
    description: 'Request a free trial of MatrixGold for jewelry design with parametric modeling and rendering.',
    discount: 'Free Trial Request', type: 'Evergreen',
    link: 'https://www.gemvision.com/matrixgold',
  },
];

/**
 * Get active deals for a specific tool by its ID.
 * Returns the first matching deal (most relevant, typically Promo > Evergreen > FreeStudent).
 */
export function getDealsForTool(toolIdOrSlug: string): Deal[] {
  return activeDeals.filter((d) => d.toolSlug === toolIdOrSlug || d.toolId === toolIdOrSlug);
}

/**
 * Get the best (highest priority) deal for a tool.
 * Priority: Promo > Evergreen > FreeStudent
 */
export function getBestDealForTool(toolIdOrSlug: string): Deal | null {
  const deals = getDealsForTool(toolIdOrSlug);
  if (deals.length === 0) return null;
  const promo = deals.find((d) => d.type === 'Promo');
  if (promo) return promo;
  const evergreen = deals.find((d) => d.type === 'Evergreen');
  if (evergreen) return evergreen;
  return deals[0];
}
