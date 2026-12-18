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

  /* Key milestones */
  const milestones = {
    2024: {
      title: "100 million users worldwide",
      text: "Gstarsoft released GstarCAD 365 and the first English version of GstarCAD for Linux. Users of DWG FastView and GstarCAD exceeded 100 million worldwide.",
    },
    2023: {
      title: "Listed on the SSE STAR Market",
      text: "Gstarsoft Co., Ltd. was listed on the Shanghai Stock Exchange STAR Market.",
    },
    2020: {
      title: "GstarCAD 3D released",
      text: "Gstarsoft released GstarCAD 3D, expanding the product family into 3D design workflows.",
    },
    2018: {
      title: "GstarCAD Collaboration launched",
      text: "Gstarsoft released GstarCAD Collaboration to support connected project workflows.",
    },
    2016: {
      title: "Cloud and architecture products",
      text: "Gstarsoft launched the DWG FastView cloud service, My Cloud, and released GstarCAD Architecture.",
    },
    2014: {
      title: "DWG FastView and Mechanical",
      text: "Gstarsoft released the DWG FastView series for mobile, PC and Web, and introduced GstarCAD Mechanical, an ACM-compatible mechanical CAD product.",
    },
    2011: {
      title: "First CAD mobile app",
      text: "Gstarsoft released GstarCAD MC, its first CAD mobile application.",
    },
    2010: {
      title: "WIPO intellectual property award",
      text: "Gstarsoft won the WIPO Award for Protection of Intellectual Property.",
    },
    2009: {
      title: "CMMI Level 3",
      text: "Gstarsoft qualified for CMMI Level 3.",
    },
    2007: {
      title: "International business begins",
      text: "Gstarsoft released the first English version of GstarCAD and started its international business.",
    },
    2003: {
      title: "First GstarCAD release",
      text: "Gstarsoft released the first version of GstarCAD.",
    },
    2001: {
      title: "Gstarsoft incorporated",
      text: "Gstarsoft Co., Ltd. was incorporated and established a software park dedicated to independent development of platform software.",
    },
    1992: {
      title: "The beginning in Beijing",
      text: "The predecessor of Gstarsoft was established in Beijing.",
    },
  };

  /* History timeline — vertical scroll with synced year display */
  const timelineScroll = document.getElementById("timelineScroll");
  const timelineItems = [...document.querySelectorAll(".timeline-item")];
  const timelineYear = document.getElementById("timelineYear");
  const timelineCount = document.getElementById("timelineCount");

  if (timelineScroll && timelineItems.length) {
    const pad2 = (n) => String(n).padStart(2, "0");
    const setActive = (item) => {
      timelineItems.forEach((el) => el.classList.toggle("is-active", el === item));
      if (timelineYear) timelineYear.textContent = item.dataset.year || "";
      if (timelineCount) {
        timelineCount.textContent = pad2(timelineItems.indexOf(item) + 1) + " / " + pad2(timelineItems.length);
      }
    };
    let ticking = false;
    const spy = () => {
      ticking = false;
      const box = timelineScroll.getBoundingClientRect();
      const limit = box.top + 64;
      let current = timelineItems[0];
      timelineItems.forEach((item) => {
        if (item.getBoundingClientRect().top <= limit) current = item;
      });
      if (timelineScroll.scrollTop + timelineScroll.clientHeight >= timelineScroll.scrollHeight - 4) {
        current = timelineItems[timelineItems.length - 1];
      }
      setActive(current);
    };
    timelineScroll.addEventListener("scroll", () => {
      if (!ticking) { ticking = true; window.requestAnimationFrame(spy); }
    }, { passive: true });
    timelineItems.forEach((item) => {
      const go = () => {
        const top = item.getBoundingClientRect().top - timelineScroll.getBoundingClientRect().top + timelineScroll.scrollTop - 12;
        timelineScroll.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
        setActive(item);
      };
      item.addEventListener("click", go);
      item.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") { event.preventDefault(); go(); }
      });
    });
    setActive(timelineItems[0]);
  }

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
