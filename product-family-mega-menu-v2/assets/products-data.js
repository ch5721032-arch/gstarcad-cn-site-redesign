(function(){
  function highlights(a, b, c){
    return [a, b, c].map(function(value){
      var parts = value.split("|");
      return {
        title: parts[0],
        desc: parts[1],
        note: parts[2] || "RELEASE HIGHLIGHT"
      };
    });
  }

  function desktopSpec(fileSupport){
    return {
      title: "Windows desktop",
      summary: "This product is presented as a Windows desktop product. Confirm final supported OS versions with product management before launch.",
      platforms: [
        {icon:"monitor", title:"Windows 10 / 11 64-bit", desc:"Recommended for production use."},
        {icon:"file", title:fileSupport, desc:"Open, edit and save mainstream project files."},
        {icon:"cpu", title:"Desktop GPU recommended", desc:"Confirm the current certified hardware list."}
      ],
      rows: [
        ["Operating system", "Windows 10 64-bit", "Windows 11 64-bit"],
        ["Processor", "2.5 GHz dual-core or higher", "3.0 GHz quad-core or higher"],
        ["Memory", "8 GB RAM", "16 GB RAM or higher"],
        ["Graphics", "DirectX 11 compatible", "Dedicated professional GPU"],
        ["Disk space", "4 GB available", "SSD with 10 GB available"],
        ["Display", "1920 x 1080", "2560 x 1440 or higher"],
        ["File support", fileSupport, fileSupport]
      ]
    };
  }

  function cloudSpec(title, fileSupport, summary){
    return {
      title: title,
      summary: summary || "This product is presented as a cloud-connected workflow. Confirm final browser, device and account requirements before launch.",
      platforms: [
        {icon:"monitor", title:"Desktop / web / mobile", desc:"Choose the device that fits the workflow."},
        {icon:"cloud", title:"Cloud account and sync", desc:"Keep project files available across sessions."},
        {icon:"file", title:fileSupport, desc:"Open and share mainstream project formats."}
      ],
      rows: [
        ["Access", "Modern web browser", "Web + desktop or mobile client"],
        ["Operating system", "Windows / macOS / Linux", "Windows, macOS, iOS or Android"],
        ["Memory", "4 GB RAM", "8 GB RAM or higher"],
        ["Storage", "Cloud workspace", "Cloud workspace + local cache"],
        ["Network", "Stable internet connection", "Broadband connection recommended"],
        ["File support", fileSupport, fileSupport]
      ]
    };
  }

  function aiSpec(fileSupport){
    return cloudSpec(
      "Web and GstarCAD workflows",
      fileSupport,
      "This AI workflow runs through a web experience and connects to GstarCAD-based work. Confirm final account, data-handling and availability requirements before launch."
    );
  }

  var commonFaqs = [
    {q:"Can I buy online in my country?", a:"Availability depends on your region. The Store should show whether the product can be bought online, must be purchased through an authorized reseller, or requires a sales quote."},
    {q:"How do I get a quote for 10+ seats?", a:"Use the Store quote path or contact the local reseller shown for your region. Volume, tax, invoice and deployment requirements may require a separate quote."},
    {q:"Where can I get help after purchase?", a:"Use the Help Center for installation and product guides, or contact your regional reseller for local onboarding, training and license support."}
  ];

  var familyDefaults = {
    "2D CAD": {
      badges: [
        {icon:"file", text:"Full DWG support"},
        {icon:"lock", text:"Perpetual options"},
        {icon:"monitor", text:"Windows 10 / 11"},
        {icon:"globe", text:"Global partner support"}
      ],
      proof: [
        {icon:"file", title:"Full DWG compatibility", desc:"Open, edit and save drawings without conversion loss."},
        {icon:"grid", title:"Familiar commands", desc:"Keep shortcuts, menus and established drafting habits."},
        {icon:"zap", title:"Responsive performance", desc:"Work smoothly with everyday and large project drawings."},
        {icon:"globe", title:"Local buying options", desc:"Buy online or connect with an authorized reseller."}
      ],
      bento: [
        {icon:"grid", title:"Keep your command habits", desc:"Work with familiar command names, aliases, menus and keyboard workflows, reducing retraining time."},
        {icon:"zap", title:"Move through drawings faster", desc:"Responsive navigation, selection and editing support productive work across project files."},
        {icon:"shield", title:"Choose the license model", desc:"Perpetual and subscription routes can be presented according to product, region and sales policy."}
      ],
      workflows: [
        {step:"STEP 01 / OPEN", title:"Open a drawing and keep working.", desc:"Start from familiar file structures instead of rebuilding project data.", points:["Open legacy DWG files","Keep commands and layouts"]},
        {step:"STEP 02 / DESIGN", title:"Create and refine project drawings.", desc:"Use a consistent CAD environment for drawing production and review.", points:["Use familiar drafting tools","Keep standards consistent"]},
        {step:"STEP 03 / DELIVER", title:"Plot, publish and collaborate.", desc:"Move approved drawings into review and delivery without changing the core workflow.", points:["Preserve plot styles","Share drawings for review"]}
      ],
      faqs: [
        {q:"Can it open and save existing DWG files?", a:"Yes. The workflow is designed around mainstream DWG formats, familiar commands and common drawing structures. Test real project files during the trial."},
        {q:"Does it fit a mixed CAD environment?", a:"Yes. The template supports a phased pilot so a team can validate drawings, templates, plot styles and add-ons before a wider rollout."}
      ]
    },
    "3D & BIM": {
      badges: [
        {icon:"layers", text:"3D modelling workflow"},
        {icon:"file", text:"DWG and model exchange"},
        {icon:"users", text:"Team coordination"},
        {icon:"globe", text:"Partner-led deployment"}
      ],
      proof: [
        {icon:"layers", title:"Connected 3D workflow", desc:"Move from parts and assemblies into coordinated project models."},
        {icon:"building", title:"Multi-discipline coordination", desc:"Bring design and review work into a shared project context."},
        {icon:"file", title:"Drawing and model continuity", desc:"Keep drawings, model data and documentation connected."},
        {icon:"globe", title:"Partner-led deployment", desc:"Get local support for rollout, training and delivery."}
      ],
      bento: [
        {icon:"layers", title:"Model and coordinate in one workflow", desc:"Build design intent in 3D while keeping project teams connected to the same information."},
        {icon:"file", title:"Keep drawing deliverables connected", desc:"Link model review and documentation so changes move through the project clearly."},
        {icon:"users", title:"Scale from pilot to project team", desc:"Start with a focused project, validate standards and extend the workflow across disciplines."}
      ],
      workflows: [
        {step:"STEP 01 / MODEL", title:"Build coordinated 3D and BIM content.", desc:"Create the model foundation for design, documentation and review.", points:["Model parts, assemblies or buildings","Use a shared project structure"]},
        {step:"STEP 02 / CHECK", title:"Review models across disciplines.", desc:"Use one review flow to surface clashes, changes and coordination questions.", points:["Inspect model changes","Keep review notes connected"]},
        {step:"STEP 03 / DELIVER", title:"Document, share and hand over.", desc:"Move approved model information into drawings and project deliverables.", points:["Produce coordinated drawings","Share a clear handover package"]}
      ],
      faqs: [
        {q:"Does it work with DWG and model data?", a:"The template connects drawing deliverables with 3D and BIM workflows. Confirm exact import and export formats for the selected product before launch."},
        {q:"Can teams run a pilot first?", a:"Yes. A project-based pilot is the clearest way to validate model structure, exchange formats, review steps and local support needs."}
      ]
    },
    "Viewer & Cloud Collaboration": {
      badges: [
        {icon:"monitor", text:"Desktop, web and mobile"},
        {icon:"cloud", text:"Cloud continuity"},
        {icon:"users", text:"Review and markup"},
        {icon:"shield", text:"Controlled sharing"}
      ],
      proof: [
        {icon:"monitor", title:"Cross-device access", desc:"Open project drawings on desktop, web and mobile devices."},
        {icon:"cloud", title:"Cloud continuity", desc:"Keep files synchronized and available across sessions."},
        {icon:"users", title:"Markup and review", desc:"Share feedback and review changes in one connected flow."},
        {icon:"shield", title:"Controlled sharing", desc:"Keep project access practical, traceable and manageable."}
      ],
      bento: [
        {icon:"monitor", title:"Open files wherever work happens", desc:"Give office, field and remote teams a consistent way to access drawings."},
        {icon:"users", title:"Review with clear markup", desc:"Keep comments, changes and approvals close to the drawing or model being reviewed."},
        {icon:"cloud", title:"Keep project data connected", desc:"Reduce duplicate files by sharing one current version across devices and teams."}
      ],
      workflows: [
        {step:"STEP 01 / ACCESS", title:"Open project files on any device.", desc:"Move from desktop review to site access without changing the source drawing.", points:["Open DWG on desktop or mobile","Keep the latest version available"]},
        {step:"STEP 02 / REVIEW", title:"Mark up and discuss changes.", desc:"Give reviewers a simple way to record issues and share feedback.", points:["Add comments and markups","Compare revisions clearly"]},
        {step:"STEP 03 / SHARE", title:"Keep teams on the same version.", desc:"Distribute drawings and review notes through a controlled sharing path.", points:["Share view or edit access","Return approved changes to CAD"]}
      ],
      faqs: [
        {q:"Which devices are supported?", a:"The template is designed for desktop, web and mobile viewing workflows. Confirm the final supported device list for the selected product before launch."},
        {q:"Can drawings be shared for review?", a:"Yes. The template includes a review path for sharing current drawings, collecting markups and returning approved changes to the main CAD workflow."}
      ]
    },
    "AI Applications": {
      badges: [
        {icon:"spark", text:"AI-assisted workflow"},
        {icon:"check", text:"Editable output"},
        {icon:"cloud", text:"Connected to CAD"},
        {icon:"globe", text:"Global availability"}
      ],
      proof: [
        {icon:"spark", title:"Real CAD input", desc:"Work with drawings, models and project requirements rather than toy samples."},
        {icon:"zap", title:"Faster iteration", desc:"Move from a prompt, image or source file to a usable first result faster."},
        {icon:"check", title:"Editable output", desc:"Return results to practical CAD and review workflows."},
        {icon:"cloud", title:"Connected workflow", desc:"Fit AI into the existing Gstarsoft product ecosystem."}
      ],
      bento: [
        {icon:"spark", title:"Start from real project material", desc:"Use requirements, scans, drawings or models as the starting point for AI-assisted work."},
        {icon:"grid", title:"Review every generated result", desc:"Keep a human review step before outputs move into production documentation or delivery."},
        {icon:"refresh", title:"Return to the CAD workflow", desc:"Move useful results back into editable drawings, models or visual review paths."}
      ],
      workflows: [
        {step:"STEP 01 / INPUT", title:"Start with real project material.", desc:"Choose the source that matches the task: a brief, scan, drawing or model.", points:["Use real project context","Define the expected output"]},
        {step:"STEP 02 / GENERATE", title:"Create or refine the first result.", desc:"Let the AI workflow produce a structured starting point for review.", points:["Generate a first draft","Keep source and output traceable"]},
        {step:"STEP 03 / REVIEW", title:"Check and move it into CAD.", desc:"Validate the result, make edits and continue in the connected workflow.", points:["Review geometry and content","Return to editable CAD output"]}
      ],
      faqs: [
        {q:"What inputs does the AI workflow accept?", a:"The prototype supports product-specific inputs such as briefs, images, drawings or models. Confirm the final input list and limits before launch."},
        {q:"Are generated results editable?", a:"The intended workflow is to return useful output to an editable CAD or project format, followed by human review before production use."}
      ]
    }
  };

  var products = [
    {
      slug:"gstarcad-2027", name:"GstarCAD 2027", group:"CAD / BIM Product Matrix", family:"2D CAD",
      icon:"grid", badge:"FLAGSHIP", kicker:"2D CAD / DWG / WINDOWS",
      tagline:"Serious drafting. Familiar workflows.",
      lead:"A professional CAD platform with full DWG compatibility, familiar commands and the performance your team needs for everyday drafting, editing and project delivery.",
      visualFile:"office-tower-plan.dwg", visualStatus:"DWG 2018 | 1:100",
      highlights:highlights(
        "Faster drawing operations|Performance improvements help teams move through large drawings and repeat common editing tasks with less waiting.|CORE PERFORMANCE",
        "Smarter drawing review|Compare revisions and review changes more clearly before drawings move into coordination, approval or delivery.|WORKFLOW HIGHLIGHT",
        "More reliable DWG exchange|Continue working with familiar file structures, external references and plotting standards from existing projects.|COMPATIBILITY HIGHLIGHT"
      ),
      spec:desktopSpec("DWG 2018 / 2013 / 2010 / 2007 / 2004")
    },
    {
      slug:"gstarcad-architecture", name:"GstarCAD Architecture", group:"CAD / BIM Product Matrix", family:"2D CAD",
      icon:"building", badge:"AEC DESIGN", kicker:"ARCHITECTURE / AEC / DWG",
      tagline:"Architectural drafting built on familiar CAD.",
      lead:"A DWG-native architectural drafting workflow for plans, elevations, sections and construction documentation, built on the familiar GstarCAD platform.",
      visualFile:"residential-block-plan.dwg", visualStatus:"DWG 2018 | A1 SHEET",
      highlights:highlights(
        "Architectural drafting tools|Create plans, elevations, sections and details with tools designed for building documentation.|AEC TOOLSET",
        "Consistent construction documentation|Keep drawing standards, annotations and sheet output aligned across the project team.|DOCUMENTATION",
        "AEC workflow continuity|Move between architectural drafting and wider project coordination without leaving the DWG foundation.|WORKFLOW"
      ),
      spec:desktopSpec("DWG + DXF architectural drawings")
    },
    {
      slug:"gstarcad-mechanical", name:"GstarCAD Mechanical", group:"CAD / BIM Product Matrix", family:"2D CAD",
      icon:"factory", badge:"MECHANICAL", kicker:"MECHANICAL / MANUFACTURING / DWG",
      tagline:"Mechanical drafting for production-ready drawings.",
      lead:"A mechanical drafting workflow for parts, assemblies, standard symbols and production documentation, connected to familiar DWG files and commands.",
      visualFile:"gearbox-assembly.dwg", visualStatus:"DWG 2018 | ISO",
      highlights:highlights(
        "Standard parts and symbols|Speed up repetitive drafting with mechanical libraries and consistent annotation tools.|MECHANICAL LIBRARY",
        "Production-ready documentation|Create clear part drawings, assembly views, dimensions and manufacturing notes.|MANUFACTURING",
        "Manufacturing workflow support|Keep mechanical drawings connected to review, procurement and downstream production teams.|WORKFLOW"
      ),
      spec:desktopSpec("DWG + mechanical symbols and parts libraries")
    },
    {
      slug:"gstarcad-3d", name:"GstarCAD 3D", group:"CAD / BIM Product Matrix", family:"3D & BIM",
      icon:"layers", badge:"3D CAD", kicker:"3D CAD / PARAMETRIC / WINDOWS",
      tagline:"Move from 2D drafting into parametric 3D.",
      lead:"A parametric 3D design workflow for parts, assemblies and engineering drawings, connected to the same DWG-oriented design environment.",
      visualFile:"pump-assembly.dwg", visualStatus:"3D MODEL | STEP",
      highlights:highlights(
        "Parametric part modelling|Build reusable 3D parts with dimensions and relationships that stay consistent when the design changes.|3D MODELLING",
        "Assembly design|Combine parts into assemblies and review fit, structure and drawing output in one workflow.|ASSEMBLIES",
        "Engineering drawing output|Generate and refine drawing views from 3D design data for downstream delivery.|DOCUMENTATION"
      ),
      spec:desktopSpec("DWG + STEP / IGES exchange")
    },
    {
      slug:"gstarbim", name:"GstarBIM", group:"CAD / BIM Product Matrix", family:"3D & BIM",
      icon:"building", badge:"BIM", kicker:"BIM / COORDINATION / DWG",
      tagline:"BIM coordination connected to DWG workflows.",
      lead:"A BIM coordination environment for multi-discipline project teams, connecting model review, drawing deliverables and shared project information.",
      visualFile:"campus-coordination.ifc", visualStatus:"IFC + DWG | COORDINATION",
      highlights:highlights(
        "Multi-discipline BIM models|Organise architecture, structure and MEP information in a shared model environment.|BIM CORE",
        "Coordination and review|Surface changes and coordination questions before they become project risks.|REVIEW",
        "Connected documentation|Keep model review and drawing deliverables aligned across the project team.|DELIVERY"
      ),
      spec:desktopSpec("DWG + IFC models")
    },
    {
      slug:"dwg-fastview-365", name:"DWG FastView & 365", group:"CAD / BIM Product Matrix", family:"Viewer & Cloud Collaboration",
      icon:"monitor", badge:"VIEW + CLOUD", kicker:"VIEWER / MOBILE / CLOUD",
      tagline:"View, edit and share drawings across devices.",
      lead:"A combined viewer and cloud workflow for opening drawings on desktop, web and mobile, adding markups and keeping project teams connected to the current file.",
      visualFile:"site-review.dwg", visualStatus:"MOBILE + WEB | SYNCED",
      highlights:highlights(
        "Cross-device DWG access|Open drawings from desktop, web and mobile without converting the source file.|VIEWER",
        "Markup and collaboration|Capture review notes and share changes with project stakeholders in a clear workflow.|REVIEW",
        "Cloud-connected continuity|Keep project files available across devices and return approved changes to CAD.|CLOUD"
      ),
      spec:cloudSpec("Desktop, web and mobile", "DWG 2018 down to 2004")
    },
    {
      slug:"ai-design-agent", name:"AI Design Agent", group:"AI Applications", family:"AI Applications",
      icon:"spark", badge:"AI DESIGN", kicker:"AI / CONCEPT DESIGN / CAD",
      tagline:"Turn project requirements into structured concept layouts.",
      lead:"An AI-assisted concept workflow that turns project requirements into structured layout options, ready for review and further CAD development.",
      visualFile:"concept-options.aiplan", visualStatus:"AI LAYOUT | EDITABLE DWG",
      highlights:highlights(
        "Requirements to concepts|Convert written project requirements into a clear starting point for design discussion.|CONCEPT",
        "Editable CAD output|Move useful ideas into an editable drawing workflow instead of a static image.|OUTPUT",
        "Faster design exploration|Compare alternative layouts earlier and focus manual drafting time on refinement.|PRODUCTIVITY"
      ),
      spec:aiSpec("Text briefs and project requirements")
    },
    {
      slug:"image-to-cad", name:"Image to CAD", group:"AI Applications", family:"AI Applications",
      icon:"grid", badge:"AI VISION", kicker:"AI / IMAGE TO DWG / DRAFTING",
      tagline:"Convert scans and sketches into editable DWG.",
      lead:"An AI-assisted capture workflow for turning scanned drawings, photos and sketches into editable vector content for CAD drafting.",
      visualFile:"scanned-floorplan.png", visualStatus:"SCAN > DWG | EDITABLE",
      highlights:highlights(
        "Image recognition|Detect useful geometry and drawing structure from scans, sketches and reference images.|VISION",
        "Editable vector output|Move recognised content into a CAD editing workflow for cleanup and completion.|OUTPUT",
        "Faster drawing capture|Reduce repetitive tracing work when bringing existing paper drawings into digital projects.|PRODUCTIVITY"
      ),
      spec:aiSpec("Scans, photos, sketches and PDF drawings")
    },
    {
      slug:"ai-assistant", name:"AI Assistant", group:"AI Applications", family:"AI Applications",
      icon:"help", badge:"AI ASSISTANT", kicker:"AI / DRAFTING HELP / CAD",
      tagline:"Drafting help in plain language.",
      lead:"An AI assistant that helps users find commands, understand drafting steps and move through routine CAD tasks using natural-language prompts.",
      visualFile:"drawing-help-session.dwg", visualStatus:"AI ASSIST | CAD COMMANDS",
      highlights:highlights(
        "Command guidance|Ask for the right CAD command or workflow step in plain language.|ASSIST",
        "Workflow automation|Turn repeated simple tasks into guided actions that fit the current drawing context.|AUTOMATION",
        "Context-aware support|Keep help connected to the drawing and task instead of sending users to a separate manual.|SUPPORT"
      ),
      spec:aiSpec("DWG drawings and natural-language prompts")
    },
    {
      slug:"gstarrender", name:"GstarRender", group:"AI Applications", family:"AI Applications",
      icon:"star", badge:"AI RENDERING", kicker:"AI / RENDERING / VISUALIZATION",
      tagline:"Presentation-ready visuals from CAD and BIM.",
      lead:"An AI rendering workflow that turns CAD and BIM models into presentation-ready visuals for design reviews, proposals and client communication.",
      visualFile:"tower-render.cadscene", visualStatus:"CAD > RENDER | 4K",
      highlights:highlights(
        "Model to visual|Use model geometry and materials as the basis for a clear rendered image.|RENDERING",
        "Faster visual iteration|Explore presentation options earlier without rebuilding the whole visual workflow.|ITERATION",
        "Presentation-ready output|Create visuals suitable for design reviews, proposals and stakeholder communication.|OUTPUT"
      ),
      spec:aiSpec("DWG, BIM and 3D model scenes")
    },
    {
      slug:"gstarcad-mechanical-2027", name:"GstarCAD Mechanical 2027", group:"Product Family & Workflow", family:"2D CAD",
      icon:"factory", badge:"MECHANICAL 2027", kicker:"MECHANICAL / 2027 / DWG",
      tagline:"Mechanical drafting for modern manufacturing teams.",
      lead:"Mechanical drafting tools for parts, assemblies, standard symbols and production drawings, connected to the current GstarCAD platform.",
      visualFile:"machine-layout-2027.dwg", visualStatus:"DWG 2018 | BOM",
      highlights:highlights(
        "2027 drafting refinements|Improve repetitive mechanical drafting steps with a consistent command and annotation workflow.|2027 UPDATE",
        "Manufacturing documentation|Create parts, assembly drawings and production notes in a structured DWG workflow.|MANUFACTURING",
        "Team collaboration|Keep mechanical drawings connected to review, procurement and wider engineering teams.|COLLABORATION"
      ),
      spec:desktopSpec("DWG + mechanical parts libraries")
    },
    {
      slug:"gstarcad-point-cloud-2027", name:"GstarCAD Point Cloud 2027", group:"Product Family & Workflow", family:"2D CAD",
      icon:"layers", badge:"POINT CLOUD", kicker:"POINT CLOUD / CAD / AS-BUILT",
      tagline:"Bring scans into editable CAD workflows.",
      lead:"A point-cloud drafting workflow for importing scan data, extracting useful geometry and producing as-built drawings inside a familiar CAD environment.",
      visualFile:"plant-scan-2027.rcp", visualStatus:"POINT CLOUD | DWG",
      highlights:highlights(
        "Point-cloud import|Bring scan data into the drafting environment for inspection and geometry extraction.|IMPORT",
        "As-built drafting|Use scan context to document existing conditions and produce clear CAD deliverables.|AS-BUILT",
        "Connected documentation|Keep point-cloud references, annotations and drawing output in one workflow.|DOCUMENTATION"
      ),
      spec:desktopSpec("DWG + common point-cloud scan formats")
    },
    {
      slug:"gstarcad-cloud", name:"GstarCAD Cloud", group:"Product Family & Workflow", family:"2D CAD",
      icon:"cloud", badge:"CLOUD CAD", kicker:"CLOUD / DRAWING ACCESS / COLLABORATION",
      tagline:"Cloud drawing access without leaving CAD workflows.",
      lead:"Cloud-connected drawing access that helps teams store, open and collaborate on DWG files across devices and project locations.",
      visualFile:"project-cloud.dwg", visualStatus:"CLOUD | SYNCED",
      highlights:highlights(
        "Cloud drawing access|Keep project drawings available through a connected workspace and supported devices.|CLOUD ACCESS",
        "Team collaboration|Share current drawings and review context so teams work from the same project information.|COLLABORATION",
        "Cross-device continuity|Move between office and field work while keeping the drawing workflow connected.|CONTINUITY"
      ),
      spec:cloudSpec("Web and desktop CAD access", "DWG / DXF drawings")
    },
    {
      slug:"gstarbim-2027", name:"GstarBIM 2027", group:"Product Family & Workflow", family:"3D & BIM",
      icon:"building", badge:"BIM 2027", kicker:"BIM / 2027 / COORDINATION",
      tagline:"BIM modelling and coordination for project teams.",
      lead:"A BIM workspace for modelling, coordination and project documentation, connecting multi-discipline teams around shared project data.",
      visualFile:"hospital-coordination-2027.ifc", visualStatus:"IFC + DWG | 2027",
      highlights:highlights(
        "2027 BIM modelling|Refine modelling and coordination workflows across building and MEP project teams.|2027 UPDATE",
        "Multi-discipline coordination|Review changes, clashes and project questions in one shared BIM context.|COORDINATION",
        "Connected documentation|Keep model information aligned with drawing deliverables and project handover.|DOCUMENTATION"
      ),
      spec:desktopSpec("DWG + IFC models")
    },
    {
      slug:"houseplan-2-0", name:"Houseplan 2.0", group:"Product Family & Workflow", family:"3D & BIM",
      icon:"building", badge:"HOUSEPLAN 2.0", kicker:"RESIDENTIAL / FLOOR PLANS / 3D",
      tagline:"Fast residential floor-plan design and documentation.",
      lead:"A focused residential design workflow for creating floor plans, 3D models and presentation-ready output quickly and consistently.",
      visualFile:"family-home-2.0.hp", visualStatus:"PLAN + 3D | 2.0",
      versionLabels:["2.0","1.x","Roadmap"],
      highlights:highlights(
        "Rapid floor-plan layout|Build room layouts and residential plans with a lightweight, approachable design workflow.|2.0 FEATURE",
        "Residential modelling|Turn plans into clear 3D models for design review and client communication.|3D DESIGN",
        "Presentation-ready output|Create visuals and documentation that support design decisions and sales conversations.|OUTPUT"
      ),
      spec:desktopSpec("DWG + 3D model export")
    },
    {
      slug:"gstar3d-cloud", name:"Gstar3D Cloud", group:"Product Family & Workflow", family:"3D & BIM",
      icon:"layers", badge:"3D CLOUD", kicker:"3D / CLOUD REVIEW / COLLABORATION",
      tagline:"Share and review 3D models in the cloud.",
      lead:"A cloud-connected 3D review workflow for sharing models, inspecting geometry and collecting project feedback without requiring a desktop CAD station.",
      visualFile:"assembly-review.ifc", visualStatus:"3D MODEL | CLOUD",
      highlights:highlights(
        "Cloud 3D viewing|Open and inspect 3D models in a browser-based review experience.|VIEWING",
        "Model sharing|Give project stakeholders controlled access to the current 3D model.|SHARING",
        "Review workflows|Capture comments and coordinate feedback around the model being reviewed.|REVIEW"
      ),
      spec:cloudSpec("Web and mobile model review", "DWG, IFC, STEP, IGES")
    },
    {
      slug:"dwg-fastview", name:"DWG FastView", group:"Product Family & Workflow", family:"Viewer & Cloud Collaboration",
      icon:"monitor", badge:"VIEWER", kicker:"DWG VIEWER / MOBILE / DESKTOP",
      tagline:"Fast DWG viewing and markup anywhere.",
      lead:"A fast DWG viewer and lightweight editor for opening drawings, reviewing markups and working across desktop and mobile devices.",
      visualFile:"field-markup.dwg", visualStatus:"DWG | MOBILE READY",
      highlights:highlights(
        "Fast DWG opening|Open and navigate drawings quickly without waiting for a full CAD workstation.|VIEWER",
        "Editing and markup|Make practical changes, add comments and review drawing details on the go.|EDITING",
        "Desktop and mobile access|Keep the same DWG workflow available in the office or on site.|MOBILITY"
      ),
      spec:cloudSpec("Desktop, web and mobile", "DWG 2018 down to 2004")
    },
    {
      slug:"dwg-fastview-plus", name:"DWG FastView Plus", group:"Product Family & Workflow", family:"Viewer & Cloud Collaboration",
      icon:"monitor", badge:"VIEWER PLUS", kicker:"DWG VIEWER / COLLABORATION / PLUS",
      tagline:"Extended viewing and review for project teams.",
      lead:"An upgraded DWG viewing, editing and review experience for teams that need more collaboration and practical drawing tools across devices.",
      visualFile:"review-set-plus.dwg", visualStatus:"DWG | TEAM REVIEW",
      highlights:highlights(
        "Extended review tools|Use a broader set of viewing, editing and markup tools for project review.|PLUS TOOLSET",
        "Team markup|Capture review feedback in a form that is easy to share and act on.|COLLABORATION",
        "Cross-device access|Move between desktop and mobile while keeping the same drawing available.|ACCESS"
      ),
      spec:cloudSpec("Desktop, web and mobile", "DWG 2018 down to 2004")
    },
    {
      slug:"3d-fastview", name:"3D FastView", group:"Product Family & Workflow", family:"Viewer & Cloud Collaboration",
      icon:"layers", badge:"3D VIEWER", kicker:"3D VIEWER / REVIEW / MOBILE",
      tagline:"Lightweight 3D model review for every device.",
      lead:"A lightweight 3D viewing workflow for opening models, checking geometry and sharing review feedback without installing a full design platform.",
      visualFile:"plant-model.stp", visualStatus:"STEP | 3D REVIEW",
      highlights:highlights(
        "3D model viewing|Open and navigate large 3D models with clear visual controls.|VIEWING",
        "Sections and review|Inspect model areas, check details and annotate review findings.|REVIEW",
        "Fast sharing|Make 3D review accessible to stakeholders across devices and office locations.|SHARING"
      ),
      spec:cloudSpec("Desktop, web and mobile", "DWG, STEP and IGES models")
    },
    {
      slug:"gstarcad-365", name:"GstarCAD 365", group:"Product Family & Workflow", family:"Viewer & Cloud Collaboration",
      icon:"cloud", badge:"SUBSCRIPTION CAD", kicker:"CLOUD CAD / SUBSCRIPTION / CROSS-DEVICE",
      tagline:"Subscription CAD with cloud access on any device.",
      lead:"A subscription CAD experience that combines familiar drafting workflows with cloud access and cross-device project continuity.",
      visualFile:"mobile-project.dwg", visualStatus:"DWG | 365 SYNC",
      highlights:highlights(
        "Cloud CAD access|Keep the CAD workspace available through a connected subscription experience.|CLOUD",
        "Cross-device workflows|Review and continue drawing work across supported desktop and mobile environments.|DEVICES",
        "Current subscription value|Keep access, updates and cloud workflow aligned under one subscription model.|SUBSCRIPTION"
      ),
      spec:cloudSpec("Web, desktop and mobile", "DWG / DXF drawings")
    }
  ];

  var bySlug = {};
  products.forEach(function(product){
    bySlug[product.slug] = product;
  });

  products.forEach(function(product){
    var defaults = familyDefaults[product.family];
    product.badges = product.badges || defaults.badges;
    product.proof = product.proof || defaults.proof;
    product.bento = product.bento || defaults.bento;
    product.workflows = product.workflows || defaults.workflows;
    product.faqs = (product.faqs || defaults.faqs || []).concat(commonFaqs);
    product.valueTag = product.valueTag || product.badge + " WORKFLOW";
    product.valueTitle = product.valueTitle || product.tagline;
    product.valueBody = product.valueBody || product.lead;
    product.customerQuote = product.customerQuote || "We tested " + product.name + " with real project files and kept the team moving without rebuilding our standards.";
    product.customerTag = product.family.toUpperCase();
    product.customerName = product.customerName || "Engineering pilot team";
    product.customerRegion = product.customerRegion || "Global customer story placeholder";
    product.finalTitle = product.finalTitle || "Try " + product.name + " with your own project.";
    product.finalBody = product.finalBody || "Start with a practical pilot, test the workflow and compare the result with your current process.";
    product.versionLabels = product.versionLabels || (
      product.name.indexOf("2027") !== -1 ? ["2027", "2026", "2025"] :
      product.family === "AI Applications" ? ["Latest", "Updates", "Roadmap"] :
      ["Current", "Updates", "Roadmap"]
    );

    var candidates = products.filter(function(item){
      return item.slug !== product.slug && item.family === product.family;
    }).concat(products.filter(function(item){
      return item.slug !== product.slug && item.family !== product.family && item.group === product.group;
    }));
    var seen = {};
    product.related = [];
    candidates.forEach(function(item){
      if(product.related.length >= 4 || seen[item.slug]) return;
      seen[item.slug] = true;
      product.related.push(item.slug);
    });
    products.forEach(function(item){
      if(product.related.length >= 4 || seen[item.slug]) return;
      seen[item.slug] = true;
      product.related.push(item.slug);
    });
    product.bySlug = bySlug;
  });

  window.GSTAR_PRODUCTS = products;
})();
