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

  /* News filters and pagination */
  const categoryTabs = [...document.querySelectorAll("[data-news-category]")];
  const cards = [...document.querySelectorAll("#newsGrid .news-card")];
  const pagination = document.getElementById("newsPagination");
  const pageNumbers = document.getElementById("newsPageNumbers");
  const prevPage = document.getElementById("newsPrevPage");
  const nextPage = document.getElementById("newsNextPage");
  const pageSummary = document.getElementById("newsPageSummary");
  const resultCount = document.getElementById("newsResultCount");
  const emptyState = document.getElementById("newsEmpty");
  const pageSize = 6;
  let activeCategory = "all";
  let currentPage = 1;
  let matchedCards = [];

  function getPageItems(total, current) {
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
    if (current <= 4) return [1, 2, 3, 4, 5, "ellipsis", total];
    if (current >= total - 3) return [1, "ellipsis", total - 4, total - 3, total - 2, total - 1, total];
    return [1, "ellipsis", current - 1, current, current + 1, "ellipsis", total];
  }

  function renderPagination() {
    const totalPages = Math.max(1, Math.ceil(matchedCards.length / pageSize));
    currentPage = Math.min(currentPage, totalPages);
    pagination.hidden = matchedCards.length === 0 || totalPages <= 1;
    pageSummary.textContent = `Page ${currentPage} of ${totalPages}`;
    prevPage.disabled = currentPage === 1;
    nextPage.disabled = currentPage === totalPages || matchedCards.length === 0;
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
      button.className = `news-page-btn${item === currentPage ? " on" : ""}`;
      button.dataset.page = String(item);
      button.textContent = String(item);
      button.setAttribute("aria-current", item === currentPage ? "page" : "false");
      pageNumbers.appendChild(button);
    });
  }

  function applyNewsFilters(resetPage = true) {
    matchedCards = cards.filter((card) => activeCategory === "all" || card.dataset.category === activeCategory);
    if (resetPage) currentPage = 1;
    const totalPages = Math.max(1, Math.ceil(matchedCards.length / pageSize));
    currentPage = Math.min(currentPage, totalPages);
    const start = (currentPage - 1) * pageSize;
    const end = Math.min(start + pageSize, matchedCards.length);
    const pageSet = new Set(matchedCards.slice(start, end));
    cards.forEach((card) => card.classList.toggle("is-hidden", !pageSet.has(card)));
    emptyState.hidden = matchedCards.length !== 0;
    resultCount.textContent = matchedCards.length === 0
      ? "Showing 0 news articles"
      : `Showing ${start + 1}–${end} of ${matchedCards.length} articles`;
    renderPagination();
  }

  function goToPage(page) {
    const totalPages = Math.max(1, Math.ceil(matchedCards.length / pageSize));
    if (page < 1 || page > totalPages || page === currentPage) return;
    currentPage = page;
    applyNewsFilters(false);
    document.getElementById("latest-news").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  categoryTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      activeCategory = tab.dataset.newsCategory;
      categoryTabs.forEach((item) => item.classList.toggle("on", item === tab));
      applyNewsFilters(true);
    });
  });
  prevPage.addEventListener("click", () => goToPage(currentPage - 1));
  nextPage.addEventListener("click", () => goToPage(currentPage + 1));
  pageNumbers.addEventListener("click", (event) => {
    const button = event.target.closest("[data-page]");
    if (button) goToPage(Number(button.dataset.page));
  });
  applyNewsFilters(true);

  /* Sample article feedback */
  const toast = document.getElementById("newsToast");
  let toastTimer = null;
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2600);
  }
  document.querySelectorAll("[data-news-sample]").forEach((button) => {
    button.addEventListener("click", () => showToast(`Prototype: sample article “${button.dataset.newsSample}” will connect to the news CMS.`));
  });

  /* Newsletter form */
  const subscribeForm = document.getElementById("newsSubscribeForm");
  const subscribeSuccess = document.getElementById("newsSubscribeSuccess");
  subscribeForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    subscribeSuccess.hidden = false;
    subscribeSuccess.textContent = "Prototype: subscription email captured. Connect this form to the news platform before launch.";
    subscribeForm.reset();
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
