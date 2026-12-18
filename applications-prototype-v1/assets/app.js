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

  /* Application filters and sort */
  const categoryTabs = [...document.querySelectorAll("[data-app-category-filter]")];
  const appSearch = document.getElementById("appSearch");
  const appSort = document.getElementById("appSort");
  const clearAppFilters = document.getElementById("clearAppFilters");
  const appEmptyReset = document.getElementById("appEmptyReset");
  const appCount = document.getElementById("appCount");
  const appEmpty = document.getElementById("appEmpty");
  const appGrid = document.getElementById("appGrid");
  const appCards = [...document.querySelectorAll("#appGrid .application-card")];
  let activeCategory = "all";

  function sortCards(cards) {
    if (appSort.value === "popular") {
      cards.sort((a, b) => Number(b.dataset.popularity) - Number(a.dataset.popularity));
    } else if (appSort.value === "alphabetical") {
      cards.sort((a, b) => a.dataset.name.localeCompare(b.dataset.name));
    } else {
      cards.sort((a, b) => b.dataset.date.localeCompare(a.dataset.date));
    }
  }

  function applyAppFilters() {
    const query = appSearch.value.trim().toLowerCase();
    const visibleCards = [];

    appCards.forEach((card) => {
      const matchesCategory = activeCategory === "all" || card.dataset.category === activeCategory;
      const haystack = `${card.dataset.search || ""} ${card.innerText}`.toLowerCase();
      const matchesQuery = !query || haystack.includes(query);
      const show = matchesCategory && matchesQuery;
      card.classList.toggle("is-hidden", !show);
      if (show) visibleCards.push(card);
    });

    sortCards(visibleCards);
    visibleCards.forEach((card) => appGrid.appendChild(card));
    appCount.textContent = `Showing ${visibleCards.length} of ${appCards.length} applications`;
    appEmpty.hidden = visibleCards.length !== 0;
  }

  function resetAppFilters() {
    activeCategory = "all";
    categoryTabs.forEach((tab) => tab.classList.toggle("on", tab.dataset.appCategoryFilter === "all"));
    appSearch.value = "";
    appSort.value = "recent";
    applyAppFilters();
  }

  categoryTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      activeCategory = tab.dataset.appCategoryFilter;
      categoryTabs.forEach((item) => item.classList.toggle("on", item === tab));
      applyAppFilters();
    });
  });
  appSearch.addEventListener("input", applyAppFilters);
  appSort.addEventListener("change", applyAppFilters);
  clearAppFilters.addEventListener("click", resetAppFilters);
  appEmptyReset.addEventListener("click", resetAppFilters);
  applyAppFilters();

  /* Application detail modal */
  const modalBackdrop = document.getElementById("appModalBackdrop");
  const modalClose = document.getElementById("appModalClose");
  const modalCategory = document.getElementById("appModalCategory");
  const modalName = document.getElementById("appModalName");
  const modalDescription = document.getElementById("appModalDescription");
  const modalFeatures = document.getElementById("appModalFeatures");
  const modalCompatibility = document.getElementById("appModalCompatibility");
  const modalAction = document.getElementById("appModalAction");
  const toast = document.getElementById("appToast");
  let toastTimer = null;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2600);
  }

  document.querySelectorAll("[data-toast]").forEach((button) => {
    button.addEventListener("click", () => showToast(button.dataset.toast));
  });

  function openAppModal(button) {
    modalCategory.textContent = `${button.dataset.category} Application`;
    modalName.textContent = button.dataset.name;
    modalDescription.textContent = button.dataset.description;
    modalCompatibility.textContent = button.dataset.compatibility;
    modalFeatures.innerHTML = "";
    (button.dataset.features || "").split("|").filter(Boolean).forEach((feature) => {
      const item = document.createElement("li");
      item.textContent = feature;
      modalFeatures.appendChild(item);
    });
    modalBackdrop.hidden = false;
    modalClose.focus();
  }

  function closeAppModal() {
    modalBackdrop.hidden = true;
  }

  document.querySelectorAll("[data-app-detail]").forEach((button) => {
    button.addEventListener("click", () => openAppModal(button));
  });
  modalClose?.addEventListener("click", closeAppModal);
  modalBackdrop?.addEventListener("click", (event) => {
    if (event.target === modalBackdrop) closeAppModal();
  });
  modalAction?.addEventListener("click", () => {
    const name = modalName.textContent;
    closeAppModal();
    showToast(`Prototype action: connect the ${name} application page in the partner CMS.`);
  });

  /* Developer API tabs */
  const apiData = {
    grx: {
      label: "GRX / C++",
      title: "Native C++ integration",
      description: "Build high-performance commands, custom objects and deep CAD integrations with the native GRX interface.",
      code: "// Register a native GRX command\nvoid gcadHello()\n{\n  acutPrintf(\"Hello GstarCAD\");\n}\n\nGCAD_REGISTER_COMMAND(L\"HELLO\", gcadHello);",
    },
    dotnet: {
      label: ".NET / C#",
      title: "Managed add-ins",
      description: "Create C# or VB.NET tools with commands, palettes and event-driven interaction across the GstarCAD workspace.",
      code: "[CommandMethod(\"HELLO\")]\npublic void Hello()\n{\n  Editor ed = Application.DocumentManager\n    .MdiActiveDocument.Editor;\n  ed.WriteMessage(\"Hello GstarCAD\");\n}",
    },
    com: {
      label: "COM automation",
      title: "Application automation",
      description: "Automate drawings and connect external business systems through COM/ActiveX automation interfaces.",
      code: "Set app = CreateObject(\"GstarCAD.Application\")\nSet doc = app.ActiveDocument\nSet model = doc.ModelSpace\n\nmodel.AddCircle [0, 0, 0], 50",
    },
    lisp: {
      label: "AutoLISP",
      title: "Fast workflow automation",
      description: "Package repetitive drafting routines, command sequences and rule checks in lightweight AutoLISP tools.",
      code: "(defun c:HELLO ()\n  (princ \"\\nHello GstarCAD\")\n  (princ)\n)\n\n; Run with HELLO at the command line",
    },
    python: {
      label: "Python",
      title: "Scripted CAD workflows",
      description: "Prototype automation and data-driven drawing workflows with Python resources and the GstarCAD API environment.",
      code: "from gstar import cad\n\ndoc = cad.active_document()\nfor entity in doc.modelspace():\n    if entity.layer == \"ISSUE\":\n        entity.highlight()",
    },
  };
  const apiTabs = [...document.querySelectorAll("[data-api-tab]")];
  const apiTitle = document.getElementById("apiTitle");
  const apiDescription = document.getElementById("apiDescription");
  const apiLabel = document.getElementById("apiLabel");
  const apiCode = document.getElementById("apiCode");

  apiTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const data = apiData[tab.dataset.apiTab];
      apiTabs.forEach((item) => item.classList.toggle("on", item === tab));
      apiTitle.textContent = data.title;
      apiDescription.textContent = data.description;
      apiLabel.textContent = data.label;
      apiCode.textContent = data.code;
    });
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
      closeAppModal();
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
