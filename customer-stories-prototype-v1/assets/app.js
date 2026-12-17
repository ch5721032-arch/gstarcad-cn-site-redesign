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

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenus();
      closeDrawer();
    }
  });

  /* Story collection filters */
  const industryTabs = [...document.querySelectorAll("[data-industry-filter]")];
  const productFilter = document.getElementById("productFilter");
  const regionFilter = document.getElementById("regionFilter");
  const storySearch = document.getElementById("storySearch");
  const clearFilters = document.getElementById("clearFilters");
  const emptyReset = document.getElementById("emptyReset");
  const resultCount = document.getElementById("resultCount");
  const emptyState = document.getElementById("emptyState");
  const cards = [...document.querySelectorAll(".collection-card")];
  let activeIndustry = "all";

  function applyFilters() {
    const product = productFilter.value;
    const region = regionFilter.value;
    const query = storySearch.value.trim().toLowerCase();
    let visible = 0;

    cards.forEach((card) => {
      const products = (card.dataset.products || "").split(/\s+/);
      const matchesIndustry = activeIndustry === "all" || card.dataset.industry === activeIndustry;
      const matchesProduct = product === "all" || products.includes(product);
      const matchesRegion = region === "all" || card.dataset.region === region;
      const haystack = `${card.dataset.search || ""} ${card.innerText}`.toLowerCase();
      const matchesQuery = !query || haystack.includes(query);
      const show = matchesIndustry && matchesProduct && matchesRegion && matchesQuery;
      card.classList.toggle("is-hidden", !show);
      if (show) visible += 1;
    });

    resultCount.textContent = `Showing ${visible} of ${cards.length} stories`;
    emptyState.hidden = visible !== 0;
  }

  function resetFilters() {
    activeIndustry = "all";
    industryTabs.forEach((tab) => tab.classList.toggle("on", tab.dataset.industryFilter === "all"));
    productFilter.value = "all";
    regionFilter.value = "all";
    storySearch.value = "";
    applyFilters();
  }

  industryTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      activeIndustry = tab.dataset.industryFilter;
      industryTabs.forEach((item) => item.classList.toggle("on", item === tab));
      applyFilters();
    });
  });
  productFilter.addEventListener("change", applyFilters);
  regionFilter.addEventListener("change", applyFilters);
  storySearch.addEventListener("input", applyFilters);
  clearFilters.addEventListener("click", resetFilters);
  emptyReset.addEventListener("click", resetFilters);
  applyFilters();

  function updateHeader() {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();

  window.addEventListener("resize", () => {
    if (window.innerWidth > 1020) closeDrawer();
  });
})();
