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

  /* Partner directory filters */
  const resellerSearch = document.getElementById("resellerSearch");
  const regionFilter = document.getElementById("regionFilter");
  const productFilter = document.getElementById("productFilter");
  const serviceFilter = document.getElementById("serviceFilter");
  const clearResellerFilters = document.getElementById("clearResellerFilters");
  const partnerEmptyReset = document.getElementById("partnerEmptyReset");
  const partnerCount = document.getElementById("partnerCount");
  const partnerEmpty = document.getElementById("partnerEmpty");
  const partnerCards = [...document.querySelectorAll("#partnerGrid .partner-card")];

  function applyResellerFilters() {
    const query = resellerSearch.value.trim().toLowerCase();
    const region = regionFilter.value;
    const product = productFilter.value;
    const service = serviceFilter.value;
    let visible = 0;

    partnerCards.forEach((card) => {
      const products = (card.dataset.products || "").split(/\s+/);
      const services = (card.dataset.services || "").split(/\s+/);
      const matchesRegion = region === "all" || card.dataset.region === region;
      const matchesProduct = product === "all" || products.includes(product);
      const matchesService = service === "all" || services.includes(service);
      const haystack = `${card.dataset.search || ""} ${card.innerText}`.toLowerCase();
      const matchesQuery = !query || haystack.includes(query);
      const show = matchesRegion && matchesProduct && matchesService && matchesQuery;
      card.classList.toggle("is-hidden", !show);
      if (show) visible += 1;
    });

    partnerCount.textContent = `Showing ${visible} of ${partnerCards.length} sample partners`;
    partnerEmpty.hidden = visible !== 0;
  }

  function resetResellerFilters() {
    resellerSearch.value = "";
    regionFilter.value = "all";
    productFilter.value = "all";
    serviceFilter.value = "all";
    applyResellerFilters();
  }

  resellerSearch.addEventListener("input", applyResellerFilters);
  regionFilter.addEventListener("change", applyResellerFilters);
  productFilter.addEventListener("change", applyResellerFilters);
  serviceFilter.addEventListener("change", applyResellerFilters);
  clearResellerFilters.addEventListener("click", resetResellerFilters);
  partnerEmptyReset.addEventListener("click", resetResellerFilters);
  applyResellerFilters();

  /* Partner profile modal */
  const modalBackdrop = document.getElementById("partnerModalBackdrop");
  const modalClose = document.getElementById("partnerModalClose");
  const modalTier = document.getElementById("partnerModalTier");
  const modalName = document.getElementById("partnerModalName");
  const modalLocation = document.getElementById("partnerModalLocation");
  const modalLanguages = document.getElementById("partnerModalLanguages");
  const modalProducts = document.getElementById("partnerModalProducts");
  const modalServices = document.getElementById("partnerModalServices");
  const modalContact = document.getElementById("partnerModalContact");
  const modalWebsite = document.getElementById("partnerModalWebsite");
  const toast = document.getElementById("partnerToast");
  let toastTimer = null;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2600);
  }

  function openPartnerModal(button) {
    modalTier.textContent = button.dataset.tier;
    modalName.textContent = button.dataset.name;
    modalLocation.textContent = button.dataset.location;
    modalLanguages.textContent = button.dataset.languages;
    modalProducts.textContent = button.dataset.productsLabel;
    modalServices.textContent = button.dataset.servicesLabel;
    modalBackdrop.hidden = false;
    modalClose.focus();
  }

  function closePartnerModal() {
    modalBackdrop.hidden = true;
  }

  document.querySelectorAll("[data-profile]").forEach((button) => {
    button.addEventListener("click", () => openPartnerModal(button));
  });
  modalClose?.addEventListener("click", closePartnerModal);
  modalBackdrop?.addEventListener("click", (event) => {
    if (event.target === modalBackdrop) closePartnerModal();
  });
  modalContact?.addEventListener("click", () => {
    const name = modalName.textContent;
    closePartnerModal();
    showToast(`Prototype action: send an inquiry to ${name} through the partner CMS.`);
  });
  modalWebsite?.addEventListener("click", () => {
    const name = modalName.textContent;
    closePartnerModal();
    showToast(`Prototype action: connect the ${name} partner website in CMS.`);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenus();
      closeDrawer();
      closePartnerModal();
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
