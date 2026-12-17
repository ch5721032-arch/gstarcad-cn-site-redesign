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
      const isOpen = btn.getAttribute("aria-expanded") === "true";
      isOpen ? closeMenus() : openMenu(btn.dataset.menu);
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
    if (window.innerWidth > 1020) {
      closeTimer = window.setTimeout(closeMenus, 150);
    }
  });

  document.addEventListener("click", (event) => {
    if (!header.contains(event.target)) closeMenus();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenus();
      closeDrawer();
    }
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

  document.querySelectorAll(".mobile-panel a").forEach((link) => {
    link.addEventListener("click", closeDrawer);
  });

  /* Hero visual stage */
  const stageData = {
    plan: {
      source: "GstarCAD Mechanical 2027",
      target: "GstarCAD 2027",
      status: "Production drawing set",
    },
    model: {
      source: "GstarCAD 2027 · 3D",
      target: "Part & assembly model",
      status: "BOM linked",
    },
    review: {
      source: "DWG FastView",
      target: "GstarCAD Mechanical 2027",
      status: "2 open comments",
    },
  };

  const stageButtons = [...document.querySelectorAll("[data-stage]")];
  const stageLayers = [...document.querySelectorAll("[data-layer]")];
  stageButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const key = button.dataset.stage;
      stageButtons.forEach((item) => {
        const active = item === button;
        item.classList.toggle("on", active);
        item.setAttribute("aria-selected", active ? "true" : "false");
      });
      stageLayers.forEach((layer) => layer.classList.toggle("on", layer.dataset.layer === key));
      const data = stageData[key];
      document.getElementById("stageSource").textContent = data.source;
      document.getElementById("stageTarget").textContent = data.target;
      document.getElementById("stageStatus").textContent = data.status;
    });
  });

  /* Workflow tabs */
  const workflowData = {
    draft: {
      kicker: "01 / PREPARE",
      title: "Define part & requirements",
      description:
        "Specify part geometry, design intent, templates and production requirements before detailed drafting begins.",
      output: "Controlled design inputs",
      tools: "GstarCAD 2027",
      team: "Product design engineers",
    },
    model: {
      kicker: "02 / DETAIL",
      title: "Draft & detail",
      description:
        "Build mechanical drawings with dimensions, tolerances, standard parts, annotations and bill-of-materials data.",
      output: "Production drawing set",
      tools: "GstarCAD Mechanical 2027",
      team: "Mechanical designers",
    },
    review: {
      kicker: "03 / VALIDATE",
      title: "Standardize & check",
      description:
        "Check layers, title blocks, revision notes and output rules before drawings are released for production.",
      output: "Checked manufacturing package",
      tools: "Templates + LISP automation",
      team: "Drawing checker · Project lead",
    },
    deliver: {
      kicker: "04 / RELEASE",
      title: "Release & review",
      description:
        "Publish the current drawing set and collect shop-floor comments against the same revision.",
      output: "Released revision + review trail",
      tools: "DWG FastView + GstarCAD 365",
      team: "Production · Quality · Suppliers",
    },
  };

  const workflowTabs = [...document.querySelectorAll("[data-workflow]")];
  workflowTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const data = workflowData[tab.dataset.workflow];
      workflowTabs.forEach((item) => {
        const active = item === tab;
        item.classList.toggle("on", active);
        item.setAttribute("aria-selected", active ? "true" : "false");
      });
      document.getElementById("workflowKicker").textContent = data.kicker;
      document.getElementById("workflowTitle").textContent = data.title;
      document.getElementById("workflowDescription").textContent = data.description;
      document.getElementById("workflowOutput").textContent = data.output;
      document.getElementById("workflowTools").textContent = data.tools;
      document.getElementById("workflowTeam").textContent = data.team;
    });
  });

  /* Story filters */
  const filterButtons = [...document.querySelectorAll("[data-filter]")];
  const stories = [...document.querySelectorAll(".story-card")];
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      filterButtons.forEach((item) => item.classList.toggle("on", item === button));
      stories.forEach((card) => {
        const visible = filter === "all" || card.dataset.focus === filter;
        card.classList.toggle("is-hidden", !visible);
      });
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

  /* Sticky header shadow */
  function updateHeader() {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();

  window.addEventListener("resize", () => {
    if (window.innerWidth > 1020) closeDrawer();
  });
})();
