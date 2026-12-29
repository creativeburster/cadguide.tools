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
  {
    "id": "d-autocad-annual",
    "toolId": "t1",
    "toolSlug": "autocad",
    "title": "AutoCAD Annual Plan Discount",
    "description": "Billing AutoCAD annually instead of monthly lowers the effective cost — check the official pricing page for the current difference.",
    "discount": "Annual Billing Discount",
    "type": "Evergreen",
    "link": "https://www.autodesk.com/products/autocad/overview"
  },
  {
    "id": "d-autocad-trial",
    "toolId": "t1",
    "toolSlug": "autocad",
    "title": "AutoCAD Official Free Trial",
    "description": "Download the official free trial of AutoCAD to design and draft with the latest features and specialized toolsets.",
    "discount": "Official Free Trial",
    "type": "Evergreen",
    "link": "https://www.autodesk.com/products/autocad/free-trial"
  },
  {
    "id": "d-revit-trial",
    "toolId": "t46",
    "toolSlug": "revit",
    "title": "Autodesk Revit Official Free Trial",
    "description": "Get full access to Autodesk Revit with the official trial to evaluate its Building Information Modeling (BIM) tools.",
    "discount": "Official Free Trial",
    "type": "Evergreen",
    "link": "https://www.autodesk.com/products/revit/free-trial"
  },
  {
    "id": "d-archicad-trial",
    "toolId": "t47",
    "toolSlug": "archicad",
    "title": "ArchiCAD Official Free Evaluation",
    "description": "Register for an official fully functional trial license of ArchiCAD to experience Graphisoft's architect-centric BIM design workflow.",
    "discount": "Official Free Trial",
    "type": "Evergreen",
    "link": "https://graphisoft.com/try-archicad"
  },
  {
    "id": "d-inventor-trial",
    "toolId": "t25",
    "toolSlug": "autodesk-inventor",
    "title": "Autodesk Inventor Official Free Trial",
    "description": "Test Inventor's professional-grade 3D mechanical design, simulation, and tooling features with the official trial.",
    "discount": "Official Free Trial",
    "type": "Evergreen",
    "link": "https://www.autodesk.com/products/inventor/free-trial"
  },
  {
    "id": "d-solidedge-trial",
    "toolId": "t24",
    "toolSlug": "solid-edge",
    "title": "Siemens Solid Edge Official Evaluation",
    "description": "Get an official trial of Solid Edge to experience Synchronous Technology for fast 3D modeling and sheet metal design.",
    "discount": "Official Free Trial",
    "type": "Evergreen",
    "link": "https://solidedge.siemens.com/en/solutions/users/free-trials/"
  },
  {
    "id": "d-creo-trial",
    "toolId": "t26",
    "toolSlug": "ptc-creo",
    "title": "PTC Creo Official Free Trial",
    "description": "Evaluate the industry standard parametric 3D CAD powerhouse with an official evaluation package.",
    "discount": "Official Free Trial",
    "type": "Evergreen",
    "link": "https://www.ptc.com/en/products/creo/trial"
  },
  {
    "id": "d-draftsight-trial",
    "toolId": "t5",
    "toolSlug": "draftsight",
    "title": "DraftSight Premium Official Free Trial",
    "description": "Experience professional 2D and 3D DWG design with full constraint support and advanced APIs with the official trial.",
    "discount": "Official Free Trial",
    "type": "Evergreen",
    "link": "https://www.draftsight.com/FreeTrial"
  },
  {
    "id": "d-tekla-trial",
    "toolId": "t48",
    "toolSlug": "tekla-structures",
    "title": "Tekla Structures Official Free Trial",
    "description": "Request an official evaluation to model steel, concrete, and timber structures with Tekla's advanced LOD 500 BIM system. Students can also check Tekla Campus for free learning editions.",
    "discount": "Official Free Trial",
    "type": "Evergreen",
    "link": "https://www.tekla.com/products/tekla-structures"
  },
  {
    "id": "d-shapr3d-trial",
    "toolId": "t28",
    "toolSlug": "shapr3d",
    "title": "Shapr3D Pro Official Free Trial",
    "description": "Get full access to Shapr3D Pro on desktop or iPad with unlimited Parasolid modeling and high-resolution export with the official trial (duration set by the vendor — see the official pricing page).",
    "discount": "Official Free Trial",
    "type": "Evergreen",
    "link": "https://www.shapr3d.com/pricing"
  },
  {
    "id": "d-microstation-trial",
    "toolId": "t4",
    "toolSlug": "microstation",
    "title": "Bentley MicroStation Official Trial",
    "description": "Download the infrastructure standard CAD modeler and test its universal DGN/DWG processing tools with the official trial.",
    "discount": "Official Free Trial",
    "type": "Evergreen",
    "link": "https://www.bentley.com/en/products/microstation/"
  },
  {
    "id": "d-sketchup-annual",
    "toolId": "t18",
    "toolSlug": "sketchup",
    "title": "SketchUp Pro Annual Plan",
    "description": "Billing SketchUp Pro annually instead of monthly lowers the effective cost — see the official plans and pricing page for the current difference.",
    "discount": "Annual Billing Discount",
    "type": "Evergreen",
    "link": "https://sketchup.trimble.com/en/plans-and-pricing"
  },
  {
    "id": "d-fusion-annual",
    "toolId": "t19",
    "toolSlug": "fusion-360",
    "title": "Autodesk Fusion Annual Plan",
    "description": "Billing the unified CAD/CAM/CAE workspace annually instead of monthly lowers the effective cost — check the official page for the current difference.",
    "discount": "Annual Billing Discount",
    "type": "Evergreen",
    "link": "https://www.autodesk.com/products/fusion-360"
  },
  {
    "id": "d-vectorworks-edu",
    "toolId": "t49",
    "toolSlug": "vectorworks",
    "title": "Vectorworks Academic Pricing",
    "description": "Students and educators get heavily discounted access to professional BIM, landscape design, and entertainment architecture design tools — see the official education page for the current academic rate.",
    "discount": "Student / Education Plan",
    "type": "Evergreen",
    "link": "https://www.vectorworks.net/education"
  },
  {
    "id": "d-sketchup-student-studio",
    "toolId": "t18",
    "toolSlug": "sketchup",
    "title": "SketchUp Studio for Higher Education",
    "description": "Students and educators can access the full SketchUp Studio package (including V-Ray, Revit importer, and Sefaira) at the current education rate (check the official education page for live pricing).",
    "discount": "Student / Education Plan",
    "type": "FreeStudent",
    "link": "https://sketchup.trimble.com/en/plans-and-pricing"
  },
  {
    "id": "d-rhino-student-buyout",
    "toolId": "t20",
    "toolSlug": "rhino-3d",
    "title": "Rhino 3D Education License",
    "description": "Rhino offers heavily discounted education licenses for students and educators. Like commercial Rhino, education licenses are perpetual (no subscription), but they are restricted to learning and academic use — commercial work is not permitted on an education license.",
    "discount": "Education Pricing (Non-Commercial)",
    "type": "FreeStudent",
    "link": "https://www.rhino3d.com/edu"
  },
  {
    "id": "d-revit-student",
    "toolId": "t46",
    "toolSlug": "revit",
    "title": "Autodesk Revit Free Student Access",
    "description": "Get free 1-year renewable academic access to Revit and other Autodesk design tools for learning and teaching.",
    "discount": "100% FREE for Students",
    "type": "FreeStudent",
    "link": "https://www.autodesk.com/education/edu-software"
  },
  {
    "id": "d-archicad-student",
    "toolId": "t47",
    "toolSlug": "archicad",
    "title": "ArchiCAD Free Academic License",
    "description": "Graphisoft provides verified architectural students, teachers, and schools with free renewable academic licenses of ArchiCAD.",
    "discount": "100% FREE for Students",
    "type": "FreeStudent",
    "link": "https://graphisoft.com/education"
  },
  {
    "id": "d-inventor-student",
    "toolId": "t25",
    "toolSlug": "autodesk-inventor",
    "title": "Autodesk Inventor Free Student Access",
    "description": "Access the complete professional 3D mechanical design and simulation suite for free under Autodesk's Education plan.",
    "discount": "100% FREE for Students",
    "type": "FreeStudent",
    "link": "https://www.autodesk.com/education/edu-software"
  },
  {
    "id": "d-solidedge-student",
    "toolId": "t24",
    "toolSlug": "solid-edge",
    "title": "Siemens Solid Edge Student Edition",
    "description": "100% free, full-featured academic package of Solid Edge for school, university, or self-study projects.",
    "discount": "100% FREE for Students",
    "type": "FreeStudent",
    "link": "https://solidedge.siemens.com/en/solutions/users/students/"
  },
  {
    "id": "d-solidedge-hobbyist",
    "toolId": "t24",
    "toolSlug": "solid-edge",
    "title": "Solid Edge Community Edition for Hobbyists",
    "description": "Siemens provides makers, DIY-designers, and hobbyists with a free version of Solid Edge for personal use.",
    "discount": "100% FREE Community Edition",
    "type": "FreeStudent",
    "link": "https://solidedge.siemens.com/en/solutions/users/hobbyists-and-makers/"
  },
  {
    "id": "d-creo-student",
    "toolId": "t26",
    "toolSlug": "ptc-creo",
    "title": "PTC Creo University Student Edition",
    "description": "Claim a free or heavily discounted academic package of Creo Parametric for university assignments or K-12 learning.",
    "discount": "100% FREE / Academic Discount",
    "type": "FreeStudent",
    "link": "https://www.ptc.com/en/academic-program/products"
  },
  {
    "id": "d-tekla-student",
    "toolId": "t48",
    "toolSlug": "tekla-structures",
    "title": "Tekla Campus Student License",
    "description": "Register at Tekla Campus to download a free student license of Tekla Structures and Trimble Connect for self-learning.",
    "discount": "100% FREE Learning License",
    "type": "FreeStudent",
    "link": "https://www.tekla.com/solutions/campus"
  },
  {
    "id": "d-microstation-student",
    "toolId": "t4",
    "toolSlug": "microstation",
    "title": "Bentley Education Free Software Access",
    "description": "Bentley Systems offers free 1-year renewable access to MicroStation and 50+ other design tools for verified students and faculty.",
    "discount": "100% FREE for Students",
    "type": "FreeStudent",
    "link": "https://education.bentley.com/"
  },
  {
    "id": "d-draftsight-student-plan",
    "toolId": "t5",
    "toolSlug": "draftsight",
    "title": "DraftSight Standard Student Subscription",
    "description": "Verified students can get a renewable license of DraftSight Standard 2D CAD at the current student rate — see the official how-to-buy page for live pricing and license term.",
    "discount": "Student / Education Plan",
    "type": "FreeStudent",
    "link": "https://www.draftsight.com/how-to-buy"
  },
  {
    "id": "d-shapr3d-free-edu",
    "toolId": "t28",
    "toolSlug": "shapr3d",
    "title": "Shapr3D Pro for Education",
    "description": "Get Shapr3D Pro (including Parasolid engine, unlimited export options, and desk/mobile sync) 100% free for students and educators.",
    "discount": "100% FREE Pro for Edu",
    "type": "FreeStudent",
    "link": "https://www.shapr3d.com/education"
  },
  {
    "id": "d-zwcad-free-edu",
    "toolId": "t2",
    "toolSlug": "zwcad",
    "title": "ZWCAD Renewable Student License",
    "description": "ZWSOFT provides verified students and teachers with free renewable ZWCAD licenses to support architectural learning (license term set by the vendor).",
    "discount": "100% FREE for Students",
    "type": "FreeStudent",
    "link": "https://www.zwsoft.com/"
  },
  {
    "id": "d-autocad-student",
    "toolId": "t1",
    "toolSlug": "autocad",
    "title": "AutoCAD Student Free Access",
    "description": "Get free 1-year renewable access to Autodesk software and services for educational purposes.",
    "discount": "100% FREE / Student",
    "type": "FreeStudent",
    "link": "https://www.autodesk.com/education/edu-software"
  },
  {
    "id": "d-solidworks-student",
    "toolId": "t17",
    "toolSlug": "solidworks",
    "title": "SolidWorks Design Standard for Students",
    "description": "SolidWorks Design Standard is offered free to students; a paid Design Premium tier adds simulation, rendering, and CSWA/CSWP exam vouchers. See the official student page for current eligibility and tiers.",
    "discount": "FREE Student Edition",
    "type": "FreeStudent",
    "link": "https://www.solidworks.com/product/students/design-standard"
  },
  {
    "id": "d-fusion-hobbyist",
    "toolId": "t19",
    "toolSlug": "fusion-360",
    "title": "Autodesk Fusion for Personal Use",
    "description": "Free version for non-commercial projects, qualifying hobbyists, and qualifying early-stage startups (see vendor eligibility rules).",
    "discount": "FREE for Hobbyists",
    "type": "FreeStudent",
    "link": "https://www.autodesk.com/products/fusion-360/personal"
  },
  {
    "id": "d-onshape-free",
    "toolId": "t23",
    "toolSlug": "onshape",
    "title": "Onshape Free Non-Commercial Plan",
    "description": "Professional cloud-native parametric CAD for makers, hobbyists, and open-source project designers.",
    "discount": "FREE / Public Docs",
    "type": "FreeStudent",
    "link": "https://www.onshape.com/en/products/free"
  },
  {
    "id": "d-solvespace-free",
    "toolId": "t29",
    "toolSlug": "solvespace",
    "title": "SolveSpace Minimalist CAD",
    "description": "SolveSpace is a 100% free, open-source constraint-based parametric modeler. Perpetual access with no registration.",
    "discount": "100% FREE Forever",
    "type": "FreeStudent",
    "link": "https://solvespace.com/download.pl"
  },
  {
    "id": "d-freecad-free",
    "toolId": "t22",
    "toolSlug": "freecad",
    "title": "FreeCAD Open Source Desktop CAD",
    "description": "100% free and open-source parametric 3D CAD modeling software. Perpetual access with no restrictions.",
    "discount": "100% FREE Forever",
    "type": "FreeStudent",
    "link": "https://www.freecad.org/"
  },
  {
    "id": "d-qcad-free",
    "toolId": "t7",
    "toolSlug": "qcad",
    "title": "QCAD Community Edition",
    "description": "Community-driven, free, open-source 2D CAD systems for drafting, schematics, and vector engineering.",
    "discount": "100% FREE Core",
    "type": "FreeStudent",
    "link": "https://qcad.org/"
  },
  {
    "id": "d-blender-free",
    "toolId": "t32",
    "toolSlug": "blender",
    "title": "Blender 3D Suite",
    "description": "Free open-source 3D software for modeling, rigging, animation, rendering, simulation, and compositing.",
    "discount": "100% FREE Creator Suite",
    "type": "FreeStudent",
    "link": "https://www.blender.org/"
  },
  {
    "id": "d-catia-trial",
    "toolId": "t21",
    "toolSlug": "catia",
    "title": "CATIA Free Trial Request",
    "description": "Request a free trial of CATIA, the industry-leading 3D CAD platform for aerospace, automotive, and industrial design.",
    "discount": "Free Trial Request",
    "type": "Evergreen",
    "link": "https://www.3ds.com/products/catia"
  },
  {
    "id": "d-siemens-nx-trial",
    "toolId": "t273",
    "toolSlug": "siemens-nx",
    "title": "Siemens NX Free Trial",
    "description": "Experience Siemens NX industrial-grade CAD/CAM/CAE with a free trial. Full parametric modeling, assembly design, and simulation.",
    "discount": "Free Trial",
    "type": "Evergreen",
    "link": "https://www.siemens.com/en-us/products/cad-cam-software/"
  },
  {
    "id": "d-civil3d-trial",
    "toolId": "t51",
    "toolSlug": "civil-3d",
    "title": "Autodesk Civil 3D Official Free Trial",
    "description": "Download the official free trial of Civil 3D for civil engineering design, documentation, and BIM workflows.",
    "discount": "Official Free Trial",
    "type": "Evergreen",
    "link": "https://www.autodesk.com/products/civil-3d/free-trial"
  },
  {
    "id": "d-civil3d-student",
    "toolId": "t51",
    "toolSlug": "civil-3d",
    "title": "Civil 3D Free Student Access",
    "description": "Students and educators get free renewable access to Civil 3D through Autodesk Education plan.",
    "discount": "100% FREE for Students",
    "type": "FreeStudent",
    "link": "https://www.autodesk.com/education/edu-software"
  },
  {
    "id": "d-navisworks-trial",
    "toolId": "t266",
    "toolSlug": "navisworks",
    "title": "Autodesk Navisworks Official Free Trial",
    "description": "Try Navisworks Manage with the official trial for BIM coordination, clash detection, and project review.",
    "discount": "Official Free Trial",
    "type": "Evergreen",
    "link": "https://www.autodesk.com/products/navisworks/free-trial"
  },
  {
    "id": "d-maya-trial",
    "toolId": "t31",
    "toolSlug": "maya",
    "title": "Autodesk Maya Official Free Trial",
    "description": "Download the official free trial of Maya for 3D animation, modeling, simulation, and rendering.",
    "discount": "Official Free Trial",
    "type": "Evergreen",
    "link": "https://www.autodesk.com/products/maya/free-trial"
  },
  {
    "id": "d-maya-student",
    "toolId": "t31",
    "toolSlug": "maya",
    "title": "Maya Free Student Access",
    "description": "Students and educators get free renewable access to Maya through Autodesk Education plan.",
    "discount": "100% FREE for Students",
    "type": "FreeStudent",
    "link": "https://www.autodesk.com/education/edu-software"
  },
  {
    "id": "d-powermill-trial",
    "toolId": "t148",
    "toolSlug": "powermill",
    "title": "Autodesk PowerMill Official Free Trial",
    "description": "Download the official free trial of PowerMill for high-speed 5-axis CAM programming.",
    "discount": "Official Free Trial",
    "type": "Evergreen",
    "link": "https://www.autodesk.com/products/powermill/free-trial"
  },
  {
    "id": "d-robot-trial",
    "toolId": "t242",
    "toolSlug": "autodesk-robot",
    "title": "Autodesk Robot Structural Analysis Official Trial",
    "description": "Try Robot Structural Analysis with the official trial for advanced structural analysis and design.",
    "discount": "Official Free Trial",
    "type": "Evergreen",
    "link": "https://www.autodesk.com/products/robot-structural-analysis/free-trial"
  },
  {
    "id": "d-alias-trial",
    "toolId": "t34",
    "toolSlug": "alias-autostudio",
    "title": "Alias AutoStudio Official Free Trial",
    "description": "Try Alias AutoStudio with the official trial for automotive surface modeling and Class-A surface design.",
    "discount": "Official Free Trial",
    "type": "Evergreen",
    "link": "https://www.autodesk.com/products/alias/free-trial"
  },
  {
    "id": "d-bluebeam-trial",
    "toolId": "t265",
    "toolSlug": "bluebeam-revu",
    "title": "Bluebeam Revu Official Free Trial",
    "description": "Try Bluebeam Revu with the official trial for PDF markup, document control, and construction collaboration.",
    "discount": "Official Free Trial",
    "type": "Evergreen",
    "link": "https://www.bluebeam.com/free-trial/"
  },
  {
    "id": "d-solibri-trial",
    "toolId": "t267",
    "toolSlug": "solibri",
    "title": "Solibri Office Official Free Trial",
    "description": "Try Solibri Office with the official trial for BIM model checking, clash detection, and quality assurance.",
    "discount": "Official Free Trial",
    "type": "Evergreen",
    "link": "https://www.solibri.com/"
  },
  {
    "id": "d-ansys-fluent-student",
    "toolId": "t185",
    "toolSlug": "ansys-fluent",
    "title": "ANSYS Fluent Free Student Edition",
    "description": "ANSYS offers a free Student Edition of Fluent for CFD simulation with meshing limits. Perfect for learning computational fluid dynamics.",
    "discount": "FREE Student Edition",
    "type": "FreeStudent",
    "link": "https://ansys.synopsys.com/academic/students/ansys-student"
  },
  {
    "id": "d-abaqus-student",
    "toolId": "t188",
    "toolSlug": "abaqus",
    "title": "Abaqus Free Student Edition",
    "description": "Dassault Systèmes offers a free Abaqus Student Edition for academic use with model size limits. Ideal for learning nonlinear FEA.",
    "discount": "FREE Student Edition",
    "type": "FreeStudent",
    "link": "https://www.3ds.com/edu/education/students"
  },
  {
    "id": "d-comsol-trial",
    "toolId": "t189",
    "toolSlug": "comsol-multiphysics",
    "title": "COMSOL Multiphysics Free Trial",
    "description": "Request a free trial of COMSOL Multiphysics for multiphysics simulation and modeling.",
    "discount": "Free Trial Request",
    "type": "Evergreen",
    "link": "https://www.comsol.com/"
  },
  {
    "id": "d-midas-civil-trial",
    "toolId": "t126",
    "toolSlug": "midas-civil",
    "title": "MIDAS Civil Free Trial",
    "description": "Request a free trial of MIDAS Civil for bridge and civil structure analysis and design.",
    "discount": "Free Trial Request",
    "type": "Evergreen",
    "link": "https://www.midasoft.com/products/midascivil"
  },
  {
    "id": "d-caesar-trial",
    "toolId": "t209",
    "toolSlug": "caesar-ii",
    "title": "Hexagon CAESAR II Free Trial",
    "description": "Request a free trial of CAESAR II for piping stress and flexibility analysis.",
    "discount": "Free Trial Request",
    "type": "Evergreen",
    "link": "https://hexagon.com/products/caesar-ii"
  },
  {
    "id": "d-librecad-free",
    "toolId": "t10",
    "toolSlug": "librecad",
    "title": "LibreCAD Free 2D CAD",
    "description": "LibreCAD is a 100% free, open-source 2D CAD application for Windows, macOS, and Linux. DXF native format, no registration required.",
    "discount": "100% FREE Forever",
    "type": "FreeStudent",
    "link": "https://librecad.org/"
  },
  {
    "id": "d-openscad-free",
    "toolId": "t27",
    "toolSlug": "openscad",
    "title": "OpenSCAD Free 3D CAD",
    "description": "OpenSCAD is a free, open-source script-based 3D CAD modeler. Create solid 3D objects from code — perfect for parametric design.",
    "discount": "100% FREE Forever",
    "type": "FreeStudent",
    "link": "https://openscad.org/"
  },
  {
    "id": "d-kicad-free",
    "toolId": "t198",
    "toolSlug": "kicad",
    "title": "KiCad Open Source EDA",
    "description": "KiCad is a 100% free, open-source EDA suite for PCB design with schematic capture, PCB layout, and 3D viewer. No limitations.",
    "discount": "100% FREE Forever",
    "type": "FreeStudent",
    "link": "https://www.kicad.org/"
  },
  {
    "id": "d-ultimaker-cura-free",
    "toolId": "t213",
    "toolSlug": "ultimaker-cura",
    "title": "UltiMaker Cura Free Slicer",
    "description": "Cura is the world most popular free 3D printing slicer. Open-source with 200+ material profiles and plugin support.",
    "discount": "100% FREE Forever",
    "type": "FreeStudent",
    "link": "https://ultimaker.com/software/ultimaker-cura/"
  },
  {
    "id": "d-prusaslicer-free",
    "toolId": "t214",
    "toolSlug": "prusaslicer",
    "title": "PrusaSlicer Free 3D Printing Slicer",
    "description": "PrusaSlicer is a free, open-source slicer for FDM, SLA, and MSLA 3D printers. Advanced supports, infill, and multi-material support.",
    "discount": "100% FREE Forever",
    "type": "FreeStudent",
    "link": "https://www.prusa3d.com/p/prusaslicer/"
  },
  {
    "id": "d-bambu-studio-free",
    "toolId": "t215",
    "toolSlug": "bambu-studio",
    "title": "Bambu Studio Free Slicer",
    "description": "Bambu Studio is a free, open-source 3D printing slicer optimized for Bambu Lab printers with multi-color and high-speed support.",
    "discount": "100% FREE Forever",
    "type": "FreeStudent",
    "link": "https://bambulab.com/en/download/studio"
  },
  {
    "id": "d-dwg-trueview-free",
    "toolId": "t271",
    "toolSlug": "dwg-trueview",
    "title": "DWG TrueView Free Viewer",
    "description": "DWG TrueView is Autodesk free DWG viewer for viewing, plotting, and converting DWG and DXF files without a CAD license.",
    "discount": "100% FREE Forever",
    "type": "FreeStudent",
    "link": "https://www.autodesk.com/products/dwg-trueview/overview"
  },
  {
    "id": "d-tinkercad-free",
    "toolId": "t38",
    "toolSlug": "tinkercad",
    "title": "Tinkercad Free 3D Design",
    "description": "Tinkercad is a free, browser-based 3D design and electronics tool by Autodesk. Perfect for beginners and education.",
    "discount": "100% FREE Forever",
    "type": "FreeStudent",
    "link": "https://www.tinkercad.com/"
  },
  {
    "id": "d-easyeda-free",
    "toolId": "t199",
    "toolSlug": "easyeda",
    "title": "EasyEDA Free Online PCB Design",
    "description": "EasyEDA is a free, browser-based PCB design suite with schematic capture, SPICE simulation, and PCB layout.",
    "discount": "100% FREE Online",
    "type": "FreeStudent",
    "link": "https://easyeda.com/"
  },
  {
    "id": "d-solid-edge-viewer-free",
    "toolId": "t270",
    "toolSlug": "solid-edge-viewer",
    "title": "Solid Edge Free Viewer",
    "description": "Solid Edge offers a free viewer for viewing, measuring, and markup of Solid Edge and JT files without a license.",
    "discount": "100% FREE Viewer",
    "type": "FreeStudent",
    "link": "https://solidedge.siemens.com/en/solutions/users/free-viewers/"
  },
  {
    "id": "d-bricscad-trial",
    "toolId": "t3",
    "toolSlug": "bricscad",
    "title": "BricsCAD Official Free Trial",
    "description": "Download a fully functional official free trial of BricsCAD — the all-in-one 2D, 3D, BIM, and mechanical CAD platform. No credit card required.",
    "discount": "Official Free Trial",
    "type": "Evergreen",
    "link": "https://bricscad.octave.com/bricscad-download"
  },
  {
    "id": "d-altium-trial",
    "toolId": "t278",
    "toolSlug": "altium-designer",
    "title": "Altium Designer Free Trial",
    "description": "Try Altium Designer with the official trial — the industry standard for professional PCB design.",
    "discount": "Official Free Trial",
    "type": "Evergreen",
    "link": "https://www.altium.com/altium-designer/free-trial"
  },
  {
    "id": "d-altium365-trial",
    "toolId": "t204",
    "toolSlug": "altium-365",
    "title": "Altium 365 Free Trial",
    "description": "Try Altium 365 with the official trial — cloud-connected PCB design platform with version control and collaboration.",
    "discount": "Official Free Trial",
    "type": "Evergreen",
    "link": "https://www.altium.com/altium-365"
  },
  {
    "id": "d-orcad-trial",
    "toolId": "t161",
    "toolSlug": "orcad",
    "title": "OrCAD Free Trial",
    "description": "Try OrCAD PCB Designer with the official trial for schematic capture and PCB layout.",
    "discount": "Official Free Trial",
    "type": "Evergreen",
    "link": "https://www.orcad.com/free-trial"
  },
  {
    "id": "d-clo3d-trial",
    "toolId": "t69",
    "toolSlug": "clo-3d",
    "title": "CLO 3D Free Trial",
    "description": "Try CLO 3D with the official trial for 3D garment design, pattern making, and virtual sampling.",
    "discount": "Official Free Trial",
    "type": "Evergreen",
    "link": "https://www.clo3d.com/"
  },
  {
    "id": "d-marvelous-trial",
    "toolId": "t222",
    "toolSlug": "marvelous-designer",
    "title": "Marvelous Designer Free Trial",
    "description": "Try Marvelous Designer with the official trial for 3D clothing simulation and pattern design.",
    "discount": "Official Free Trial",
    "type": "Evergreen",
    "link": "https://www.marvelousdesigner.com/"
  },
  {
    "id": "d-vray-trial",
    "toolId": "t226",
    "toolSlug": "v-ray",
    "title": "V-Ray Free Trial",
    "description": "Try V-Ray with the official trial — photorealistic rendering for 3ds Max, Maya, SketchUp, Rhino, and Revit.",
    "discount": "Official Free Trial",
    "type": "Evergreen",
    "link": "https://www.chaos.com/free-trial"
  },
  {
    "id": "d-corona-trial",
    "toolId": "t227",
    "toolSlug": "corona-renderer",
    "title": "Corona Renderer Free Trial",
    "description": "Try Corona Renderer with the official trial — photorealistic rendering for 3ds Max and Cinema 4D.",
    "discount": "Official Free Trial",
    "type": "Evergreen",
    "link": "https://www.chaos.com/free-trial"
  },
  {
    "id": "d-substance-trial",
    "toolId": "t228",
    "toolSlug": "substance-painter",
    "title": "Adobe Substance 3D Painter Free Trial",
    "description": "Try Substance 3D Painter with the official trial — industry-standard 3D texturing and material painting.",
    "discount": "Official Free Trial",
    "type": "Evergreen",
    "link": "https://www.adobe.com/products/substance3d-painter.html"
  },
  {
    "id": "d-mastercam-student",
    "toolId": "t274",
    "toolSlug": "mastercam",
    "title": "Mastercam Free Learning Edition",
    "description": "Mastercam offers a free Learning Edition for students and educators — full CAM functionality with no post-processor.",
    "discount": "FREE Learning Edition",
    "type": "FreeStudent",
    "link": "https://www.mastercam.com/"
  },
  {
    "id": "d-allplan-trial",
    "toolId": "t53",
    "toolSlug": "allplan",
    "title": "Allplan Free Trial",
    "description": "Request a free trial of Allplan for BIM architecture, engineering, and construction documentation.",
    "discount": "Free Trial Request",
    "type": "Evergreen",
    "link": "https://www.allplan.com/en/free-trial"
  },
  {
    "id": "d-chief-architect-trial",
    "toolId": "t50",
    "toolSlug": "chief-architect",
    "title": "Chief Architect Free Trial",
    "description": "Download a free trial of Chief Architect for residential home design, 3D modeling, and construction documents.",
    "discount": "Free Trial",
    "type": "Evergreen",
    "link": "https://www.chiefarchitect.com/free-trial/"
  },
  {
    "id": "d-3dexperience-trial",
    "toolId": "t43",
    "toolSlug": "3dexperience",
    "title": "3DEXPERIENCE Free Trial",
    "description": "Request a free trial of the 3DEXPERIENCE platform for collaborative 3D design, simulation, and PLM workflows.",
    "discount": "Free Trial Request",
    "type": "Evergreen",
    "link": "https://www.3ds.com/3dexperience/"
  },
  {
    "id": "d-3dexperience-student",
    "toolId": "t43",
    "toolSlug": "3dexperience",
    "title": "3DEXPERIENCE Free Student Edition",
    "description": "Dassault Systemes offers free student access to 3DEXPERIENCE SOLIDWORKS and CATIA through the Academic Program.",
    "discount": "100% FREE for Students",
    "type": "FreeStudent",
    "link": "https://www.3ds.com/edu/students"
  },
  {
    "id": "d-geomagic-trial",
    "toolId": "t33",
    "toolSlug": "geomagic-design-x",
    "title": "Geomagic Design X Free Trial",
    "description": "Request a free trial of Geomagic Design X for reverse engineering and 3D scan-to-CAD conversion.",
    "discount": "Free Trial Request",
    "type": "Evergreen",
    "link": "https://www.3dsystems.com/software/geomagic-design-x"
  },
  {
    "id": "d-magicad-trial",
    "toolId": "t56",
    "toolSlug": "magicad",
    "title": "MagiCAD Free Trial",
    "description": "Request a free trial of MagiCAD for MEP design and BIM within AutoCAD and Revit.",
    "discount": "Free Trial Request",
    "type": "Evergreen",
    "link": "https://www.magicad.com/"
  },
  {
    "id": "d-kisssoft-trial",
    "toolId": "t138",
    "toolSlug": "kisssoft",
    "title": "KISSsoft Free Trial",
    "description": "Request a free trial of KISSsoft for gear, shaft, and machine element sizing per international standards.",
    "discount": "Free Trial Request",
    "type": "Evergreen",
    "link": "https://www.kisssoft.com/"
  },
  {
    "id": "d-matrixgold-trial",
    "toolId": "t65",
    "toolSlug": "matrixgold",
    "title": "MatrixGold Free Trial",
    "description": "Request a free trial of MatrixGold for jewelry design with parametric modeling and rendering.",
    "discount": "Free Trial Request",
    "type": "Evergreen",
    "link": "https://www.gemvision.com/matrixgold"
  },
  {
    "id": "d-diptrace-trial",
    "toolId": "t200",
    "toolSlug": "diptrace",
    "title": "DipTrace Free Trial",
    "description": "Try DipTrace with the official trial for PCB design with schematic capture and layout.",
    "discount": "Official Free Trial",
    "type": "Evergreen",
    "link": "https://diptrace.com/download/download-diptrace/"
  }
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
