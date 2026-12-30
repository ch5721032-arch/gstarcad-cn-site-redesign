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

  function updateHeader() {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();

  window.addEventListener("resize", () => {
    if (window.innerWidth > 1020) closeDrawer();
  });


  /* ================= Developer application form prototype ================= */
  (function () {
    var form = document.getElementById("developerApplyForm");
    if (!form) return;
    var toast = document.getElementById("applyToast");
    var success = document.getElementById("applySuccess");
    var toastTimer = null;
    var suppressReset = false;

    function showToast(message) {
      if (!toast) return;
      toast.textContent = message;
      toast.classList.add("show");
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(function () { toast.classList.remove("show"); }, 3200);
    }

    function fieldWrap(name) {
      return form.querySelector('[data-field="' + name + '"]');
    }

    function setError(name, message) {
      var wrap = fieldWrap(name);
      if (!wrap) return;
      wrap.classList.add("has-error");
      var msg = wrap.querySelector(".apply-error-msg");
      if (msg && message) msg.textContent = message;
    }

    function clearError(name) {
      var wrap = fieldWrap(name);
      if (wrap) wrap.classList.remove("has-error");
    }

    function clearAllErrors() {
      Array.prototype.slice.call(form.querySelectorAll(".has-error")).forEach(function (el) { el.classList.remove("has-error"); });
      var consentMsg = form.querySelector(".apply-consent-msg");
      if (consentMsg) consentMsg.classList.remove("show");
    }

    /* platform multi-select */
    var pills = Array.prototype.slice.call(form.querySelectorAll(".platform-pill"));
    var platformInput = document.getElementById("selectedPlatforms");
    function syncPlatforms() {
      var chosen = [];
      pills.forEach(function (pill) {
        if (pill.classList.contains("active")) chosen.push(pill.getAttribute("data-platform"));
      });
      if (platformInput) platformInput.value = chosen.join(", ");
    }
    pills.forEach(function (pill) {
      pill.addEventListener("click", function () {
        var active = pill.classList.toggle("active");
        pill.setAttribute("aria-pressed", active ? "true" : "false");
        syncPlatforms();
      });
    });
    syncPlatforms();

    /* clear errors as user edits */
    ["companyName", "companyWebsite", "country", "businessEmail", "phoneNumber", "industry", "applyPrivacy"].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      var evt = el.tagName === "SELECT" || el.type === "checkbox" ? "change" : "input";
      el.addEventListener(evt, function () {
        var wrap = el.closest("[data-field]");
        if (wrap) wrap.classList.remove("has-error");
        if (id === "applyPrivacy") {
          var consentMsg = form.querySelector(".apply-consent-msg");
          if (consentMsg) consentMsg.classList.remove("show");
        }
        if (success) success.hidden = true;
      });
    });

    function validate() {
      clearAllErrors();
      var firstInvalid = null;
      var company = document.getElementById("companyName");
      var country = document.getElementById("country");
      var email = document.getElementById("businessEmail");
      var phone = document.getElementById("phoneNumber");
      var industry = document.getElementById("industry");
      var privacy = document.getElementById("applyPrivacy");
      var website = document.getElementById("companyWebsite");

      function fail(el, name, message) {
        setError(name, message);
        if (!firstInvalid) firstInvalid = el;
      }

      if (!company.value.trim()) fail(company, "company", "Please enter your company / institute correctly.");
      else if (website.value.trim() && !/^(https?:\/\/)?[\w\-]+(\.[\w\-]+)+([\/\w\-._~:?#[\]@!$&'()*+,;=%]*)?$/.test(website.value.trim())) fail(website, "website", "Please enter a valid website URL.");
      if (!country.value.trim()) fail(country, "country", "Please select your country or region.");
      if (!email.value.trim() || !/^[\w\-.]+@[\w\-.]+(\.\w+)+$/.test(email.value.trim())) fail(email, "email", "Please enter your email address correctly.");
      if (!phone.value.trim()) fail(phone, "phone", "Please enter your phone number correctly.");
      if (!industry.value.trim()) fail(industry, "industry", "Please select your industry.");
      if (!privacy.checked) {
        var wrap = fieldWrap("privacy");
        if (wrap) wrap.classList.add("has-error");
        var consentMsg = form.querySelector(".apply-consent-msg");
        if (consentMsg) consentMsg.classList.add("show");
        if (!firstInvalid) firstInvalid = privacy;
      }

      if (firstInvalid) {
        var msgEl = firstInvalid.closest("[data-field]") ? firstInvalid.closest("[data-field]").querySelector(".apply-error-msg") : null;
        showToast(msgEl ? msgEl.textContent : "Please check the highlighted fields.");
        if (firstInvalid.focus) firstInvalid.focus();
        return false;
      }
      return true;
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!validate()) return;
      var company = document.getElementById("companyName").value.trim();
      var appName = document.getElementById("applicationName").value.trim();
      if (success) {
        success.hidden = false;
        success.textContent = "Submit Successfully. Application captured for prototype review: " + company + (appName ? " · " + appName : "") + ". Our developer team will follow up by email.";
        success.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      showToast("Submit Successfully.");
      suppressReset = true;
      form.reset();
      suppressReset = false;
      pills.forEach(function (pill, index) {
        var active = index === 0; // reset: GstarCAD selected by default (same as ZWSOFT's ZWCAD default)
        pill.classList.toggle("active", active);
        pill.setAttribute("aria-pressed", active ? "true" : "false");
      });
      syncPlatforms();
      clearAllErrors();
    });

    form.addEventListener("reset", function () {
      if (suppressReset) return;
      window.setTimeout(function () {
        clearAllErrors();
        pills.forEach(function (pill, index) {
          var active = index === 0;
          pill.classList.toggle("active", active);
          pill.setAttribute("aria-pressed", active ? "true" : "false");
        });
        syncPlatforms();
      }, 0);
      if (success) success.hidden = true;
    });
  })();
})();
