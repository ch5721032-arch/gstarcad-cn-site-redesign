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

  /* Return destination */
  const allowedReturnHosts = new Set(["www.gstarsoft.com", "store.gstarsoft.com", "enweb.gstarcad.net"]);
  const query = new URLSearchParams(window.location.search);
  const rawReturnUrl = (query.get("returnUrl") || "").trim();
  const presetEmail = (query.get("email") || "").trim();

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
  const verifyTarget = document.getElementById("verifyTarget");
  const registerSuccessTarget = document.getElementById("registerSuccessTarget");

  if (returnInfo.blocked) {
    returnBanner?.classList.add("is-blocked");
    returnBanner?.querySelector("use")?.setAttribute("href", "#i-alert");
  }
  if (returnTarget) {
    returnTarget.textContent = returnInfo.blocked
      ? "/account/ (external returnUrl blocked)"
      : returnInfo.value;
  }
  if (verifyTarget) verifyTarget.textContent = returnInfo.value;
  if (registerSuccessTarget) registerSuccessTarget.textContent = returnInfo.value;

  function buildLoginHref(email) {
    const params = new URLSearchParams();
    if (!returnInfo.fallback && !returnInfo.blocked) params.set("returnUrl", returnInfo.value);
    if (email) params.set("email", email);
    const search = params.toString();
    return `../login-prototype-v1/${search ? `?${search}` : ""}`;
  }

  const headerSignIn = document.querySelector(".header-actions .signin-btn");
  const mobileSignIn = document.querySelector('.mobile-actions a[href="../login-prototype-v1/"]');
  const backToLogin = document.getElementById("backToLogin");
  const continueAfterRegister = document.getElementById("continueAfterRegister");
  if (headerSignIn) headerSignIn.href = buildLoginHref("");
  if (mobileSignIn) mobileSignIn.href = buildLoginHref("");
  if (backToLogin) backToLogin.href = buildLoginHref("");
  if (continueAfterRegister) continueAfterRegister.href = buildLoginHref("");

  const liveRegion = document.getElementById("authLive");
  const registerMainView = document.getElementById("registerMainView");
  const verifyView = document.getElementById("verifyView");
  const registerSuccessView = document.getElementById("registerSuccessView");

  function announce(message) {
    if (!liveRegion) return;
    liveRegion.textContent = "";
    window.setTimeout(() => {
      liveRegion.textContent = message;
    }, 30);
  }

  function showView(view) {
    if (registerMainView) registerMainView.hidden = view !== "form";
    if (verifyView) verifyView.hidden = view !== "verify";
    if (registerSuccessView) registerSuccessView.hidden = view !== "success";
  }

  function setFieldError(fieldId, invalid) {
    const field = document.getElementById(fieldId);
    if (!field) return;
    field.classList.toggle("has-error", invalid);
    const control = field.querySelector("input, select");
    if (control) control.setAttribute("aria-invalid", String(invalid));
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  function passwordIsValid(password) {
    if (password.length < 8 || password.length > 21) return false;
    const categories = [/[A-Za-z]/, /\d/, /[^A-Za-z0-9]/].filter((pattern) => pattern.test(password)).length;
    return categories >= 2;
  }

  const registerForm = document.getElementById("registerForm");
  const registerRegion = document.getElementById("registerRegion");
  const registerName = document.getElementById("registerName");
  const registerEmail = document.getElementById("registerEmail");
  const registerPassword = document.getElementById("registerPassword");
  const registerConfirmPassword = document.getElementById("registerConfirmPassword");
  const agreeTerms = document.getElementById("agreeTerms");
  const termsError = document.getElementById("termsError");
  const registerSubmit = document.getElementById("registerSubmit");
  const resendEmail = document.getElementById("resendEmail");
  const resendCountdown = document.getElementById("resendCountdown");
  const verifyEmail = document.getElementById("verifyEmail");
  const changeEmail = document.getElementById("changeEmail");
  const simulateVerify = document.getElementById("simulateVerify");

  if (presetEmail && emailPattern.test(presetEmail)) {
    registerEmail.value = presetEmail;
    if (backToLogin) backToLogin.href = buildLoginHref(presetEmail);
    if (continueAfterRegister) continueAfterRegister.href = buildLoginHref(presetEmail);
  }

  function bindPasswordToggle(buttonId, inputId) {
    const button = document.getElementById(buttonId);
    const input = document.getElementById(inputId);
    if (!button || !input) return;
    button.addEventListener("click", () => {
      const showing = input.type === "text";
      input.type = showing ? "password" : "text";
      button.setAttribute("aria-pressed", String(!showing));
      button.setAttribute("aria-label", showing ? `Show ${input.id.replace("register", "").replace(/([A-Z])/g, " $1").trim().toLowerCase()}` : `Hide ${input.id.replace("register", "").replace(/([A-Z])/g, " $1").trim().toLowerCase()}`);
      button.querySelector("use")?.setAttribute("href", showing ? "#i-eye" : "#i-eye-off");
    });
  }

  bindPasswordToggle("toggleRegisterPassword", "registerPassword");
  bindPasswordToggle("toggleConfirmPassword", "registerConfirmPassword");

  [
    [registerRegion, "regionField", "change"],
    [registerName, "nameField", "input"],
    [registerEmail, "emailField", "input"],
    [registerPassword, "registerPasswordField", "input"],
    [registerConfirmPassword, "confirmPasswordField", "input"],
  ].forEach(([control, fieldId, eventName]) => {
    control?.addEventListener(eventName, () => setFieldError(fieldId, false));
  });
  registerEmail?.addEventListener("input", () => {
    const email = registerEmail.value.trim();
    const href = buildLoginHref(emailPattern.test(email) ? email : "");
    if (backToLogin) backToLogin.href = href;
    if (continueAfterRegister) continueAfterRegister.href = href;
  });
  agreeTerms?.addEventListener("change", () => {
    if (agreeTerms.checked) {
      agreeTerms.setAttribute("aria-invalid", "false");
      termsError?.classList.remove("is-visible");
    }
  });

  function updateResendButton(seconds) {
    if (!resendEmail || !resendCountdown) return;
    resendEmail.disabled = seconds > 0;
    resendCountdown.textContent = seconds > 0 ? `in ${seconds}s` : "";
    resendCountdown.hidden = seconds <= 0;
  }

  let resendTimer = null;
  let resendSeconds = 0;

  function clearResendTimer() {
    if (resendTimer) {
      window.clearInterval(resendTimer);
      resendTimer = null;
    }
  }

  function startResendCountdown() {
    clearResendTimer();
    resendSeconds = 30;
    updateResendButton(resendSeconds);
    resendTimer = window.setInterval(() => {
      resendSeconds -= 1;
      updateResendButton(resendSeconds);
      if (resendSeconds <= 0) clearResendTimer();
    }, 1000);
  }

  registerForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const regionValid = registerRegion.value !== "";
    const nameValid = registerName.value.trim().length > 0;
    const emailValid = emailPattern.test(registerEmail.value.trim());
    const passwordValid = passwordIsValid(registerPassword.value);
    const confirmValid = registerConfirmPassword.value.length > 0 && registerConfirmPassword.value === registerPassword.value;
    const termsValid = agreeTerms.checked;

    setFieldError("regionField", !regionValid);
    setFieldError("nameField", !nameValid);
    setFieldError("emailField", !emailValid);
    setFieldError("registerPasswordField", !passwordValid);
    setFieldError("confirmPasswordField", !confirmValid);
    termsError?.classList.toggle("is-visible", !termsValid);
    agreeTerms?.setAttribute("aria-invalid", String(!termsValid));

    if (!regionValid) return registerRegion.focus();
    if (!nameValid) return registerName.focus();
    if (!emailValid) return registerEmail.focus();
    if (!passwordValid) return registerPassword.focus();
    if (!confirmValid) return registerConfirmPassword.focus();
    if (!termsValid) return agreeTerms.focus();

    registerSubmit.classList.add("is-loading");
    registerSubmit.querySelector("span").textContent = "Creating account...";
    announce("Creating account. This is a prototype.");
    window.setTimeout(() => {
      registerSubmit.classList.remove("is-loading");
      registerSubmit.querySelector("span").textContent = "Create account";
      const email = registerEmail.value.trim();
      if (verifyEmail) verifyEmail.textContent = email;
      if (backToLogin) backToLogin.href = buildLoginHref(email);
      if (continueAfterRegister) continueAfterRegister.href = buildLoginHref(email);
      showView("verify");
      startResendCountdown();
      simulateVerify?.focus();
      announce(`Prototype account submitted. An activation link would be sent to ${email}.`);
    }, 650);
  });

  resendEmail?.addEventListener("click", () => {
    if (resendSeconds > 0) return;
    startResendCountdown();
    announce("Activation email resent in prototype.");
  });

  changeEmail?.addEventListener("click", () => {
    clearResendTimer();
    updateResendButton(0);
    showView("form");
    window.setTimeout(() => {
      registerEmail.focus();
      registerEmail.select();
    }, 0);
  });

  simulateVerify?.addEventListener("click", () => {
    clearResendTimer();
    const email = registerEmail.value.trim();
    if (continueAfterRegister) continueAfterRegister.href = buildLoginHref(email);
    showView("success");
    announce(`Prototype email verified. Continue with ${email} or return to the saved destination.`);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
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
})();
