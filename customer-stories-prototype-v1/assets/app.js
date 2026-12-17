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
  const pagination = document.getElementById("pagination");
  const pageNumbers = document.getElementById("pageNumbers");
  const prevPage = document.getElementById("prevPage");
  const nextPage = document.getElementById("nextPage");
  const pageSummary = document.getElementById("pageSummary");
  const cards = [...document.querySelectorAll(".collection-card")];
  const pageSize = 6;
  let activeIndustry = "all";
  let currentPage = 1;
  let matchedCards = [];

  function getPageItems(total, current) {
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
    if (current <= 4) return [1, 2, 3, 4, 5, "ellipsis", total];
    if (current >= total - 3) return [1, "ellipsis", total - 4, total - 3, total - 2, total - 1, total];
    return [1, "ellipsis", current - 1, current, current + 1, "ellipsis", total];
  }

  function renderPagination(matchedCount) {
    const totalPages = Math.max(1, Math.ceil(matchedCount / pageSize));
    currentPage = Math.min(currentPage, totalPages);
    pagination.hidden = matchedCount === 0 || totalPages <= 1;
    pageSummary.textContent = `Page ${currentPage} of ${totalPages}`;
    prevPage.disabled = currentPage === 1;
    nextPage.disabled = currentPage === totalPages || matchedCount === 0;
    pageNumbers.innerHTML = "";

    getPageItems(totalPages, currentPage).forEach((item) => {
      if (item === "ellipsis") {
        const span = document.createElement("span");
        span.className = "page-ellipsis";
        span.textContent = "…";
        pageNumbers.appendChild(span);
        return;
      }
      const button = document.createElement("button");
      button.type = "button";
      button.className = `page-btn${item === currentPage ? " on" : ""}`;
      button.dataset.page = String(item);
      button.textContent = String(item);
      button.setAttribute("aria-current", item === currentPage ? "page" : "false");
      pageNumbers.appendChild(button);
    });
  }

  function applyFilters(resetPage = true) {
    const product = productFilter.value;
    const region = regionFilter.value;
    const query = storySearch.value.trim().toLowerCase();
    const hasFilters = activeIndustry !== "all" || product !== "all" || region !== "all" || query !== "";
    matchedCards = cards.filter((card) => {
      const products = (card.dataset.products || "").split(/\s+/);
      const matchesIndustry = activeIndustry === "all" || card.dataset.industry === activeIndustry;
      const matchesProduct = product === "all" || products.includes(product);
      const matchesRegion = region === "all" || card.dataset.region === region;
      const haystack = `${card.dataset.search || ""} ${card.innerText}`.toLowerCase();
      const matchesQuery = !query || haystack.includes(query);
      return matchesIndustry && matchesProduct && matchesRegion && matchesQuery;
    });

    if (resetPage) currentPage = 1;
    const totalPages = Math.max(1, Math.ceil(matchedCards.length / pageSize));
    currentPage = Math.min(currentPage, totalPages);
    const start = (currentPage - 1) * pageSize;
    const end = Math.min(start + pageSize, matchedCards.length);
    const pageSet = new Set(matchedCards.slice(start, end));

    cards.forEach((card) => card.classList.toggle("is-hidden", !pageSet.has(card)));
    emptyState.hidden = matchedCards.length !== 0;

    if (matchedCards.length === 0) {
      resultCount.textContent = "Showing 0 of 9 stories";
    } else if (hasFilters) {
      resultCount.textContent = `Showing ${start + 1}–${end} of ${matchedCards.length} matching stories`;
    } else {
      resultCount.textContent = `Showing ${start + 1}–${end} of ${cards.length} stories`;
    }
    renderPagination(matchedCards.length);
  }

  function goToPage(page) {
    const totalPages = Math.max(1, Math.ceil(matchedCards.length / pageSize));
    if (page < 1 || page > totalPages || page === currentPage) return;
    currentPage = page;
    applyFilters(false);
    document.getElementById("stories").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function resetFilters() {
    activeIndustry = "all";
    industryTabs.forEach((tab) => tab.classList.toggle("on", tab.dataset.industryFilter === "all"));
    productFilter.value = "all";
    regionFilter.value = "all";
    storySearch.value = "";
    currentPage = 1;
    applyFilters(true);
  }

  industryTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      activeIndustry = tab.dataset.industryFilter;
      industryTabs.forEach((item) => item.classList.toggle("on", item === tab));
      applyFilters(true);
    });
  });
  productFilter.addEventListener("change", () => applyFilters(true));
  regionFilter.addEventListener("change", () => applyFilters(true));
  storySearch.addEventListener("input", () => applyFilters(true));
  clearFilters.addEventListener("click", resetFilters);
  emptyReset.addEventListener("click", resetFilters);
  prevPage.addEventListener("click", () => goToPage(currentPage - 1));
  nextPage.addEventListener("click", () => goToPage(currentPage + 1));
  pageNumbers.addEventListener("click", (event) => {
    const button = event.target.closest("[data-page]");
    if (button) goToPage(Number(button.dataset.page));
  });
  applyFilters(true);

  function updateHeader() {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();

  window.addEventListener("resize", () => {
    if (window.innerWidth > 1020) closeDrawer();
  });
})();
