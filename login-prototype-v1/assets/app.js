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
    if (megaHost) {
      megaHost.classList.remove("is-active");
      megaHost.setAttribute("aria-hidden", "true");
    }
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
  header?.addEventListener("mouseenter", () => window.clearTimeout(closeTimer));
  header?.addEventListener("mouseleave", () => {
    if (window.innerWidth > 1020) closeTimer = window.setTimeout(closeMenus, 150);
  });
  document.addEventListener("click", (event) => {
    if (header && !header.contains(event.target)) closeMenus();
  });

  const mobileToggle = document.getElementById("mobileToggle");
  const mobileClose = document.getElementById("mobileClose");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const drawerScrim = document.getElementById("drawerScrim");

  function openDrawer() {
    closeMenus();
    mobileDrawer?.classList.add("is-open");
    mobileDrawer?.setAttribute("aria-hidden", "false");
    mobileToggle?.setAttribute("aria-expanded", "true");
    if (drawerScrim) drawerScrim.hidden = false;
    document.body.classList.add("nav-open");
  }

  function closeDrawer() {
    if (!mobileDrawer) return;
    mobileDrawer.classList.remove("is-open");
    mobileDrawer.setAttribute("aria-hidden", "true");
    mobileToggle?.setAttribute("aria-expanded", "false");
    if (drawerScrim) drawerScrim.hidden = true;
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

  /* Sign-in return destination */
  const allowedReturnHosts = new Set(["www.gstarsoft.com", "store.gstarsoft.com", "enweb.gstarcad.net"]);
  const query = new URLSearchParams(window.location.search);
  const rawReturnUrl = (query.get("returnUrl") || "").trim();

  function resolveReturnTarget(raw) {
    if (!raw) return { value: "/account/", blocked: false, fallback: true };

    if (raw.startsWith("/") && !raw.startsWith("//")) {
      return { value: raw, blocked: false, fallback: false };
    }

    try {
      const parsed = new URL(raw);
      if (parsed.protocol === "https:" && allowedReturnHosts.has(parsed.hostname)) {
        return { value: parsed.href, blocked: false, fallback: false };
      }
    } catch (error) {
      return { value: "/account/", blocked: true, fallback: true };
    }

    return { value: "/account/", blocked: true, fallback: true };
  }

  const returnInfo = resolveReturnTarget(rawReturnUrl);
  const returnBanner = document.getElementById("returnBanner");
  const returnTarget = document.getElementById("returnTarget");
  const successTarget = document.getElementById("successTarget");
  const successNote = document.getElementById("successNote");

  if (returnInfo.blocked) {
    returnBanner?.classList.add("is-blocked");
    const iconUse = returnBanner?.querySelector("use");
    iconUse?.setAttribute("href", "#i-alert");
  }
  if (returnTarget) {
    returnTarget.textContent = returnInfo.blocked
      ? "/account/ (external returnUrl blocked)"
      : returnInfo.value;
  }
  if (successTarget) successTarget.textContent = returnInfo.value;
  if (successNote) {
    successNote.textContent = returnInfo.blocked
      ? "The supplied returnUrl was outside trusted Gstarsoft hosts, so the safe fallback /account/ is used."
      : "In production, the browser would now redirect to this destination. No real redirect occurs in this prototype.";
  }

  /* Auth tabs */
  const authTabs = [...document.querySelectorAll("[data-auth-tab]")];
  const panelEmail = document.getElementById("panelEmail");
  const panelQr = document.getElementById("panelQr");

  function activateTab(name) {
    authTabs.forEach((tab) => {
      const active = tab.dataset.authTab === name;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    if (panelEmail) panelEmail.hidden = name !== "email";
    if (panelQr) panelQr.hidden = name !== "qr";
  }

  authTabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activateTab(tab.dataset.authTab));
    tab.addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      const direction = event.key === "ArrowRight" ? 1 : -1;
      const next = authTabs[(index + direction + authTabs.length) % authTabs.length];
      activateTab(next.dataset.authTab);
      next.focus();
    });
  });

  /* Shared UI helpers */
  const liveRegion = document.getElementById("authLive");
  const authMainView = document.getElementById("authMainView");
  const forgotView = document.getElementById("forgotView");
  const successView = document.getElementById("successView");

  function announce(message) {
    if (!liveRegion) return;
    liveRegion.textContent = "";
    window.setTimeout(() => {
      liveRegion.textContent = message;
    }, 30);
  }

  function showOnly(view) {
    if (authMainView) authMainView.hidden = view !== "main";
    if (forgotView) forgotView.hidden = view !== "forgot";
    if (successView) successView.hidden = view !== "success";
  }

  function setFieldError(fieldId, invalid) {
    const field = document.getElementById(fieldId);
    if (!field) return;
    field.classList.toggle("has-error", invalid);
    const input = field.querySelector("input");
    if (input) input.setAttribute("aria-invalid", String(invalid));
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  /* Email and password */
  const loginForm = document.getElementById("loginForm");
  const loginEmail = document.getElementById("loginEmail");
  const loginPassword = document.getElementById("loginPassword");
  const signInSubmit = document.getElementById("signInSubmit");
  const togglePassword = document.getElementById("togglePassword");

  togglePassword?.addEventListener("click", () => {
    const showing = loginPassword.type === "text";
    loginPassword.type = showing ? "password" : "text";
    togglePassword.setAttribute("aria-pressed", String(!showing));
    togglePassword.setAttribute("aria-label", showing ? "Show password" : "Hide password");
    togglePassword.querySelector("use")?.setAttribute("href", showing ? "#i-eye" : "#i-eye-off");
  });
  loginEmail?.addEventListener("input", () => setFieldError("emailField", false));
  loginPassword?.addEventListener("input", () => setFieldError("passwordField", false));

  let loginTimer = null;

  function showSuccess(method, identity) {
    showOnly("success");
    const title = document.getElementById("successTitle");
    const copy = document.getElementById("successCopy");
    if (title) title.textContent = "You're signed in";
    if (copy) {
      copy.textContent = identity
        ? `Signed in with ${method} as ${identity}.`
        : `Signed in with ${method}.`;
    }
    announce(`Signed in with ${method}. Production redirect target ${returnInfo.value}.`);
  }

  loginForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const emailValid = emailPattern.test(loginEmail.value.trim());
    const passwordValid = loginPassword.value.length > 0;
    setFieldError("emailField", !emailValid);
    setFieldError("passwordField", !passwordValid);
    if (!emailValid) {
      loginEmail.focus();
      return;
    }
    if (!passwordValid) {
      loginPassword.focus();
      return;
    }

    if (loginTimer) window.clearTimeout(loginTimer);
    signInSubmit.classList.add("is-loading");
    signInSubmit.querySelector("span").textContent = "Signing in...";
    announce("Signing in. This is a prototype.");
    loginTimer = window.setTimeout(() => {
      signInSubmit.classList.remove("is-loading");
      signInSubmit.querySelector("span").textContent = "Sign in";
      showSuccess("email and password", loginEmail.value.trim());
    }, 650);
  });

  /* Third-party sign-in */
  const providerButtons = [...document.querySelectorAll(".auth-provider")];
  providerButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (button.classList.contains("is-loading")) return;
      const provider = button.dataset.provider;
      providerButtons.forEach((item) => {
        item.classList.add("is-loading");
        item.disabled = true;
      });
      button.classList.remove("is-loading");
      button.setAttribute("aria-busy", "true");
      announce(`Connecting to ${provider}. This is a prototype.`);
      window.setTimeout(() => {
        providerButtons.forEach((item) => {
          item.classList.remove("is-loading");
          item.disabled = false;
          item.removeAttribute("aria-busy");
        });
        showSuccess(provider);
      }, 650);
    });
  });

  /* QR sign-in */
  const qrGrid = document.getElementById("qrGrid");
  let qrSeed = Math.floor(Date.now() % 100000) + 17;

  function buildQr(seed) {
    if (!qrGrid) return;
    qrGrid.innerHTML = "";
    const size = 21;
    let state = seed || 17;
    const random = () => {
      state = (state * 1664525 + 1013904223) % 4294967296;
      return state / 4294967296;
    };
    const finderValue = (x, y) => {
      for (const [ox, oy] of [[0, 0], [14, 0], [0, 14]]) {
        if (x >= ox && x < ox + 7 && y >= oy && y < oy + 7) {
          const lx = x - ox;
          const ly = y - oy;
          const outer = lx === 0 || lx === 6 || ly === 0 || ly === 6;
          const inner = lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4;
          return outer || inner;
        }
      }
      return null;
    };
    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) {
        const cell = document.createElement("i");
        const fixed = finderValue(x, y);
        const on = fixed === null ? random() > 0.54 : fixed;
        if (on) cell.className = "on";
        qrGrid.appendChild(cell);
      }
    }
  }
  buildQr(qrSeed);

  document.getElementById("refreshQr")?.addEventListener("click", () => {
    qrSeed += 1;
    buildQr(qrSeed);
    announce("Demo QR code refreshed.");
  });
  document.getElementById("simulateQr")?.addEventListener("click", () => {
    showSuccess("DWG FastView QR");
  });

  /* Password recovery */
  const forgotLink = document.getElementById("forgotLink");
  const forgotBack = document.getElementById("forgotBack");
  const forgotForm = document.getElementById("forgotForm");
  const forgotEmail = document.getElementById("forgotEmail");
  const forgotSuccess = document.getElementById("forgotSuccess");
  const forgotSubmit = document.getElementById("forgotSubmit");

  forgotLink?.addEventListener("click", () => {
    showOnly("forgot");
    if (forgotEmail && loginEmail?.value.trim()) forgotEmail.value = loginEmail.value.trim();
    setFieldError("forgotField", false);
    if (forgotSuccess) forgotSuccess.hidden = true;
    window.setTimeout(() => forgotEmail?.focus(), 0);
  });
  forgotBack?.addEventListener("click", () => {
    showOnly("main");
    activateTab("email");
    window.setTimeout(() => loginEmail?.focus(), 0);
  });
  forgotEmail?.addEventListener("input", () => setFieldError("forgotField", false));
  forgotForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const valid = emailPattern.test(forgotEmail.value.trim());
    setFieldError("forgotField", !valid);
    if (!valid) {
      forgotEmail.focus();
      return;
    }
    forgotSubmit.classList.add("is-loading");
    announce("Sending reset link. This is a prototype.");
    window.setTimeout(() => {
      forgotSubmit.classList.remove("is-loading");
      if (forgotSuccess) {
        forgotSuccess.hidden = false;
        forgotSuccess.textContent =
          `If an account exists for ${forgotEmail.value.trim()}, a reset link would be sent. The original return path remains attached.`;
      }
      announce("Reset link prepared. Return path retained.");
    }, 500);
  });

  /* Registration information dialog */
  const registerModal = document.getElementById("registerModal");
  const openRegister = document.getElementById("openRegister");
  const closeRegister = document.getElementById("closeRegister");
  const registerDemo = document.getElementById("registerDemo");
  const registerSuccess = document.getElementById("registerSuccess");
  let returnFocus = null;

  function openRegisterModal() {
    if (!registerModal) return;
    returnFocus = document.activeElement;
    if (registerSuccess) registerSuccess.hidden = true;
    registerModal.hidden = false;
    closeRegister?.focus();
  }

  function closeRegisterModal() {
    if (!registerModal || registerModal.hidden) return;
    registerModal.hidden = true;
    returnFocus?.focus?.();
  }

  openRegister?.addEventListener("click", openRegisterModal);
  closeRegister?.addEventListener("click", closeRegisterModal);
  registerModal?.addEventListener("click", (event) => {
    if (event.target === registerModal) closeRegisterModal();
  });
  registerDemo?.addEventListener("click", () => {
    if (!registerSuccess) return;
    registerSuccess.hidden = false;
    registerSuccess.textContent =
      `Prototype: registration would open with returnUrl=${returnInfo.value} retained through the flow.`;
    announce("Registration flow prepared with the return path retained.");
  });
  registerModal?.addEventListener("keydown", (event) => {
    if (event.key !== "Tab") return;
    const focusable = [...registerModal.querySelectorAll("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])")]
      .filter((el) => !el.disabled && !el.hidden && el.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  /* Reset demo state */
  document.getElementById("startOver")?.addEventListener("click", () => {
    loginForm?.reset();
    setFieldError("emailField", false);
    setFieldError("passwordField", false);
    setFieldError("forgotField", false);
    if (loginPassword) loginPassword.type = "password";
    if (togglePassword) {
      togglePassword.setAttribute("aria-pressed", "false");
      togglePassword.setAttribute("aria-label", "Show password");
      togglePassword.querySelector("use")?.setAttribute("href", "#i-eye");
    }
    if (forgotSuccess) forgotSuccess.hidden = true;
    showOnly("main");
    activateTab("email");
    window.setTimeout(() => loginEmail?.focus(), 0);
  });

  /* Global escape and scroll header */
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (registerModal && !registerModal.hidden) {
        closeRegisterModal();
        return;
      }
      closeMenus();
      closeDrawer();
    }
  });

  function updateHeader() {
    header?.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();

  window.addEventListener("resize", () => {
    if (window.innerWidth > 1020) closeDrawer();
  });

  /* Ensure the current Sign In link does not reload the page */
  document.querySelectorAll(".signin-btn.is-current").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (window.location.pathname.endsWith("/login-prototype-v1/")) {
        event.preventDefault();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  });
})();
