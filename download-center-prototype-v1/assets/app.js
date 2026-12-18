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

  /* Download filters */
  const categoryTabs = [...document.querySelectorAll("[data-category-filter]")];
  const yearFilter = document.getElementById("yearFilter");
  const platformFilter = document.getElementById("platformFilter");
  const downloadSearch = document.getElementById("downloadSearch");
  const clearDownloadFilters = document.getElementById("clearDownloadFilters");
  const downloadEmptyReset = document.getElementById("downloadEmptyReset");
  const downloadCount = document.getElementById("downloadCount");
  const downloadEmpty = document.getElementById("downloadEmpty");
  const cards = [...document.querySelectorAll("#downloadGrid .download-card")];
  let activeCategory = "all";

  cards.forEach((card) => {
    const label = card.querySelector(".version-label");
    const button = card.querySelector("[data-download]");
    if (label) card.dataset.latestLabel = label.textContent;
    if (button) card.dataset.latestVersion = button.dataset.version;
  });

  function applyDownloadFilters() {
    const year = yearFilter.value;
    const platform = platformFilter.value;
    const query = downloadSearch.value.trim().toLowerCase();
    let visible = 0;

    cards.forEach((card) => {
      const years = (card.dataset.years || "").split(/\s+/);
      const platforms = (card.dataset.platforms || "").split(/\s+/);
      const matchesCategory = activeCategory === "all" || card.dataset.category === activeCategory;
      const matchesYear = year === "all" || years.includes(year);
      const matchesPlatform = platform === "all" || platforms.includes(platform);
      const haystack = `${card.dataset.search || ""} ${card.innerText}`.toLowerCase();
      const matchesQuery = !query || haystack.includes(query);
      const label = card.querySelector(".version-label");
      const button = card.querySelector("[data-download]");
      if (label) label.textContent = year === "all" ? card.dataset.latestLabel : `${year} release`;
      if (button) button.dataset.version = year === "all" ? card.dataset.latestVersion : `Version ${year}`;
      const show = matchesCategory && matchesYear && matchesPlatform && matchesQuery;
      card.classList.toggle("is-hidden", !show);
      if (show) visible += 1;
    });

    downloadCount.textContent = `Showing ${visible} of ${cards.length} products${year === "all" ? "" : ` · ${year} releases`}`;
    downloadEmpty.hidden = visible !== 0;
  }

  function resetDownloadFilters() {
    activeCategory = "all";
    categoryTabs.forEach((tab) => tab.classList.toggle("on", tab.dataset.categoryFilter === "all"));
    yearFilter.value = "all";
    platformFilter.value = "all";
    downloadSearch.value = "";
    applyDownloadFilters();
  }

  categoryTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      activeCategory = tab.dataset.categoryFilter;
      categoryTabs.forEach((item) => item.classList.toggle("on", item === tab));
      applyDownloadFilters();
    });
  });
  yearFilter.addEventListener("change", applyDownloadFilters);
  platformFilter.addEventListener("change", applyDownloadFilters);
  downloadSearch.addEventListener("input", applyDownloadFilters);
  clearDownloadFilters.addEventListener("click", resetDownloadFilters);
  downloadEmptyReset.addEventListener("click", resetDownloadFilters);
  applyDownloadFilters();

  /* Download modal + prototype feedback */
  const modalBackdrop = document.getElementById("downloadModalBackdrop");
  const modalClose = document.getElementById("downloadModalClose");
  const modalProduct = document.getElementById("modalProduct");
  const modalMeta = document.getElementById("modalMeta");
  const modalPlatforms = document.getElementById("modalPlatforms");
  const modalAction = document.getElementById("modalAction");
  const toast = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2600);
  }

  function openDownloadModal(button) {
    const platformLabels = {
      windows: "Windows",
      macos: "macOS",
      linux: "Linux",
      ios: "iOS",
      android: "Android",
      mobile: "Mobile",
      browser: "Browser",
    };
    modalProduct.textContent = button.dataset.name;
    modalMeta.textContent = `${button.dataset.version} · ${button.dataset.type}`;
    modalPlatforms.innerHTML = "";
    (button.dataset.platforms || "").split(" ").filter(Boolean).forEach((item) => {
      const platform = document.createElement("span");
      platform.textContent = platformLabels[item] || item;
      modalPlatforms.appendChild(platform);
    });
    modalBackdrop.hidden = false;
    modalClose.focus();
  }

  function closeDownloadModal() {
    modalBackdrop.hidden = true;
  }

  document.querySelectorAll("[data-download]").forEach((button) => {
    button.addEventListener("click", () => openDownloadModal(button));
  });
  modalClose?.addEventListener("click", closeDownloadModal);
  modalBackdrop?.addEventListener("click", (event) => {
    if (event.target === modalBackdrop) closeDownloadModal();
  });
  modalAction?.addEventListener("click", () => {
    const name = modalProduct.textContent;
    closeDownloadModal();
    showToast(`Prototype action: connect the ${name} installer URL in CMS.`);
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
      closeDownloadModal();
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
