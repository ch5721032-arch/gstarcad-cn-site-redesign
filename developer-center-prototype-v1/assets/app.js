(function () {
  const header = document.getElementById("siteHeader");
  const megaHost = document.getElementById("megaHost");
  const triggers = [...document.querySelectorAll(".nav-trigger")];
  const panels = [...document.querySelectorAll("[data-menu-panel]")];
  let closeTimer = null;
  let hoverOpenedTrigger = null;

  function closeMenus() {
    triggers.forEach((btn) => {
      btn.setAttribute("aria-expanded", "false");
      btn.closest(".nav-item")?.classList.remove("is-open");
    });
    panels.forEach((panel) => panel.classList.remove("is-active"));
    megaHost.classList.remove("is-active");
    megaHost.setAttribute("aria-hidden", "true");
    hoverOpenedTrigger = null;
  }

  function openMenu(name) {
    const trigger = triggers.find((btn) => btn.dataset.menu === name);
    const panel = panels.find((item) => item.dataset.menuPanel === name);
    if (!trigger || !panel) return;
    triggers.forEach((btn) => {
      const active = btn === trigger;
      btn.setAttribute("aria-expanded", active ? "true" : "false");
      btn.closest(".nav-item")?.classList.toggle("is-open", active);
    });
    panels.forEach((item) => item.classList.toggle("is-active", item === panel));
    megaHost.classList.add("is-active");
    megaHost.setAttribute("aria-hidden", "false");
  }

  triggers.forEach((btn) => {
    const item = btn.closest(".nav-item");
    btn.addEventListener("click", (event) => {
      event.stopPropagation();
      if (hoverOpenedTrigger === btn) {
        hoverOpenedTrigger = null;
        return;
      }
      btn.getAttribute("aria-expanded") === "true" ? closeMenus() : openMenu(btn.dataset.menu);
    });
    item.addEventListener("mouseenter", () => {
      if (window.innerWidth > 1020) {
        window.clearTimeout(closeTimer);
        hoverOpenedTrigger = btn;
        openMenu(btn.dataset.menu);
      }
    });
  });
  header.addEventListener("mouseenter", () => window.clearTimeout(closeTimer));
  header.addEventListener("mouseleave", () => {
    if (window.innerWidth > 1020) closeTimer = window.setTimeout(closeMenus, 150);
  });
  document.addEventListener("click", (event) => {
    if (!header.contains(event.target)) closeMenus();
  });

  const mobileToggle = document.getElementById("mobileToggle");
  const mobileClose = document.getElementById("mobileClose");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const drawerScrim = document.getElementById("drawerScrim");

  function openDrawer() {
    closeMenus();
    mobileDrawer.classList.add("is-open");
    mobileDrawer.setAttribute("aria-hidden", "false");
    mobileToggle.setAttribute("aria-expanded", "true");
    drawerScrim.hidden = false;
    document.body.classList.add("nav-open");
  }

  function closeDrawer() {
    if (!mobileDrawer) return;
    mobileDrawer.classList.remove("is-open");
    mobileDrawer.setAttribute("aria-hidden", "true");
    mobileToggle.setAttribute("aria-expanded", "false");
    drawerScrim.hidden = true;
    document.body.classList.remove("nav-open");
  }

  mobileToggle?.addEventListener("click", openDrawer);
  mobileClose?.addEventListener("click", closeDrawer);
  drawerScrim?.addEventListener("click", closeDrawer);
  document.querySelectorAll(".mobile-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const group = trigger.closest(".mobile-group");
      const willOpen = !group.classList.contains("open");
      document.querySelectorAll(".mobile-group").forEach((item) => item.classList.remove("open"));
      if (willOpen) group.classList.add("open");
    });
  });
  document.querySelectorAll(".mobile-panel a").forEach((link) => link.addEventListener("click", closeDrawer));

  const toast = document.getElementById("devToast");
  let toastTimer = null;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2800);
  }

  document.querySelectorAll("[data-toast]").forEach((button) => {
    button.addEventListener("click", () => showToast(button.dataset.toast));
  });

  /* Developer interface selector */
  const interfaceData = {
    grx: {
      label: "GRX / C++",
      title: "Native C++ development",
      description: "Create native commands, custom objects, palettes and deep CAD integrations with the GstarCAD GRX interface.",
      uses: ["Custom CAD objects and geometry", "High-performance native commands", "Deep integration with drawing databases"],
      code: "// Register a native GRX command\nvoid gcadHello()\n{\n  acutPrintf(\"Hello GstarCAD\");\n}\n\nGCAD_REGISTER_COMMAND(L\"HELLO\", gcadHello);",
    },
    dotnet: {
      label: ".NET / C#",
      title: "Managed add-ins with .NET",
      description: "Build C# or VB.NET tools with commands, palettes, events and integrations that run inside the GstarCAD workspace.",
      uses: ["Business tools and palettes", "Managed command libraries", "Connections to external systems"],
      code: "[CommandMethod(\"HELLO\")]\npublic void Hello()\n{\n  Editor ed = Application.DocumentManager\n    .MdiActiveDocument.Editor;\n  ed.WriteMessage(\"Hello GstarCAD\");\n}",
    },
    com: {
      label: "COM automation",
      title: "Automate drawings and data",
      description: "Automate repetitive operations and connect CAD data with external business applications through COM interfaces.",
      uses: ["Batch drawing automation", "ERP / PLM data exchange", "Desktop application integration"],
      code: "Set app = CreateObject(\"GstarCAD.Application\")\nSet doc = app.ActiveDocument\nSet model = doc.ModelSpace\n\nmodel.AddCircle [0, 0, 0], 50",
    },
    lisp: {
      label: "AutoLISP",
      title: "Fast command automation",
      description: "Create lightweight tools, command sequences, drawing checks and reusable drafting routines.",
      uses: ["Drafting shortcuts", "Drawing checks and data updates", "Reuse of familiar AutoLISP routines"],
      code: "(defun c:HELLO ()\n  (princ \"\\nHello GstarCAD\")\n  (princ)\n)\n\n; Run with HELLO at the command line",
    },
    python: {
      label: "Python",
      title: "Scripted CAD workflows",
      description: "Prototype data-driven automation, drawing analysis and workflow tools using Python resources.",
      uses: ["Data-driven drawing tasks", "Prototype automation", "External file and service workflows"],
      code: "from gstar import cad\n\ndoc = cad.active_document()\nfor entity in doc.modelspace():\n    if entity.layer == \"ISSUE\":\n        entity.highlight()",
    },
  };

  const interfaceTabs = [...document.querySelectorAll("[data-interface]")];
  const interfaceTitle = document.getElementById("interfaceTitle");
  const interfaceDescription = document.getElementById("interfaceDescription");
  const interfaceUses = document.getElementById("interfaceUses");
  const interfaceLabel = document.getElementById("interfaceLabel");
  const interfaceCode = document.getElementById("interfaceCode");

  interfaceTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const data = interfaceData[tab.dataset.interface];
      interfaceTabs.forEach((item) => item.classList.toggle("on", item === tab));
      interfaceTitle.textContent = data.title;
      interfaceDescription.textContent = data.description;
      interfaceUses.innerHTML = "";
      data.uses.forEach((use) => {
        const li = document.createElement("li");
        li.textContent = use;
        interfaceUses.appendChild(li);
      });
      interfaceLabel.textContent = data.label;
      interfaceCode.textContent = data.code;
    });
  });

  /* Developer program form */
  const developerForm = document.getElementById("developerForm");
  developerForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = document.getElementById("devName").value.trim();
    const email = document.getElementById("devEmail").value.trim();
    showToast(`Prototype: developer inquiry from ${name || "your team"} would be sent to info@gstarcad.net.`);
    if (name && email) developerForm.reset();
  });

  /* FAQ accordion */
  const faqItems = [...document.querySelectorAll(".faq-item")];
  faqItems.forEach((item) => {
    const button = item.querySelector("button");
    item.classList.toggle("open", button.getAttribute("aria-expanded") === "true");
    button.addEventListener("click", () => {
      const willOpen = !item.classList.contains("open");
      faqItems.forEach((other) => {
        other.classList.remove("open");
        other.querySelector("button").setAttribute("aria-expanded", "false");
      });
      if (willOpen) {
        item.classList.add("open");
        button.setAttribute("aria-expanded", "true");
      }
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenus();
      closeDrawer();
    }
  });

  function updateHeader() {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();

  window.addEventListener("resize", () => {
    if (window.innerWidth > 1020) closeDrawer();
  });
})();
