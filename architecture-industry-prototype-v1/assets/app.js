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

  document.querySelectorAll(".mobile-panel a").forEach((link) => {
    link.addEventListener("click", closeDrawer);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenus();
      closeDrawer();
    }
  });

  /* Hero stage — CAD plan / BIM model / rendering */
  const gbStageData = {
    plan: {
      input: "2D DWG / DXF drawings",
      process: "CAD import & data reuse",
      output: "Concept plans",
    },
    model: {
      input: "2D plans & CAD data",
      process: "Intelligent BIM modeling",
      output: "Data-rich BIM model",
    },
    render: {
      input: "BIM model & materials",
      process: "Lighting & rendering",
      output: "Final presentation",
    },
  };

  const gbViewButtons = [...document.querySelectorAll("[data-gbview]")];
  const gbViewLayers = [...document.querySelectorAll("[data-gbpanel]")];
  gbViewButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const key = button.dataset.gbview;
      gbViewButtons.forEach((item) => {
        const active = item === button;
        item.classList.toggle("on", active);
        item.setAttribute("aria-selected", active ? "true" : "false");
      });
      gbViewLayers.forEach((layer) => layer.classList.toggle("on", layer.dataset.gbpanel === key));
      const data = gbStageData[key];
      if (!data) return;
      document.getElementById("gbStageInput").textContent = data.input;
      document.getElementById("gbStageProcess").textContent = data.process;
      document.getElementById("gbStageOutput").textContent = data.output;
    });
  });

  /* Integrated design solutions tabs */
  const gbDisciplineTabs = [...document.querySelectorAll("[data-gbdiscipline]")];
  const gbDisciplinePanels = [...document.querySelectorAll("[data-gbdiscipline-panel]")];
  gbDisciplineTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const key = tab.dataset.gbdiscipline;
      gbDisciplineTabs.forEach((item) => {
        const active = item === tab;
        item.classList.toggle("on", active);
        item.setAttribute("aria-selected", active ? "true" : "false");
      });
      gbDisciplinePanels.forEach((panel) => {
        panel.classList.toggle("on", panel.dataset.gbdisciplinePanel === key);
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
