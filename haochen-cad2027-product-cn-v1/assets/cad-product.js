(function(){
  var body = document.body;
  var header = document.getElementById("siteHeader");
  var mobileToggle = document.getElementById("mobileToggle");
  var mainNav = document.getElementById("mainNav");
  var backTop = document.getElementById("backTop");
  var toast = document.getElementById("toast");
  var toastTimer = null;
  var lastFocused = null;

  function closeMobileNav(){
    body.classList.remove("nav-open");
    if(mobileToggle){
      mobileToggle.setAttribute("aria-expanded", "false");
      var use = mobileToggle.querySelector("use");
      if(use) use.setAttribute("href", "#i-menu");
    }
  }

  if(mobileToggle){
    mobileToggle.addEventListener("click", function(){
      var open = body.classList.toggle("nav-open");
      mobileToggle.setAttribute("aria-expanded", open ? "true" : "false");
      var use = mobileToggle.querySelector("use");
      if(use) use.setAttribute("href", open ? "#i-close" : "#i-menu");
    });
  }
  if(mainNav){
    mainNav.addEventListener("click", function(event){
      if(event.target.closest("a")) closeMobileNav();
    });
  }

  function updateHeader(){
    if(header) header.classList.toggle("scrolled", window.scrollY > 8);
    if(backTop) backTop.classList.toggle("show", window.scrollY > 680);
  }
  window.addEventListener("scroll", updateHeader, {passive:true});
  updateHeader();

  if(backTop){
    backTop.addEventListener("click", function(){
      window.scrollTo({top:0, behavior:"smooth"});
    });
  }

  var anchorLinks = Array.prototype.slice.call(document.querySelectorAll(".anchor-inner a[href^='#']:not(.anchor-cta)"));
  var anchorSections = anchorLinks.map(function(link){
    return document.querySelector(link.getAttribute("href"));
  }).filter(Boolean);

  function updateAnchorNav(){
    var activeId = anchorSections.length ? anchorSections[0].id : "";
    anchorSections.forEach(function(section){
      if(section.getBoundingClientRect().top <= 185) activeId = section.id;
    });
    anchorLinks.forEach(function(link){
      link.classList.toggle("active", link.getAttribute("href") === "#" + activeId);
    });
  }
  window.addEventListener("scroll", updateAnchorNav, {passive:true});
  updateAnchorNav();

  var versionButtons = Array.prototype.slice.call(document.querySelectorAll(".version-tabs [data-version]"));
  var versionPanels = Array.prototype.slice.call(document.querySelectorAll(".version-panel[data-version-panel]"));
  var versionExtras = Array.prototype.slice.call(document.querySelectorAll("[data-version-extra]"));

  function activateVersion(version, focusTab){
    versionButtons.forEach(function(button){
      var active = button.getAttribute("data-version") === version;
      button.classList.toggle("on", active);
      button.setAttribute("aria-selected", active ? "true" : "false");
      button.setAttribute("tabindex", active ? "0" : "-1");
      if(active && focusTab) button.focus();
    });
    versionPanels.forEach(function(panel){
      var active = panel.getAttribute("data-version-panel") === version;
      panel.classList.toggle("active", active);
      panel.hidden = !active;
    });
    versionExtras.forEach(function(extra){
      extra.hidden = extra.getAttribute("data-version-extra") !== version;
    });
  }

  versionButtons.forEach(function(button, index){
    button.addEventListener("click", function(){
      activateVersion(button.getAttribute("data-version"), false);
    });
    button.addEventListener("keydown", function(event){
      var direction = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
      if(direction){
        event.preventDefault();
        var next = (index + direction + versionButtons.length) % versionButtons.length;
        activateVersion(versionButtons[next].getAttribute("data-version"), true);
      } else if(event.key === "Home" || event.key === "End"){
        event.preventDefault();
        var target = event.key === "Home" ? versionButtons[0] : versionButtons[versionButtons.length - 1];
        activateVersion(target.getAttribute("data-version"), true);
      }
    });
  });

  if(versionButtons.length){
    var defaultVersion = versionButtons.find(function(button){ return button.classList.contains("on"); }) || versionButtons[0];
    activateVersion(defaultVersion.getAttribute("data-version"), false);
  }

  var featureTabs = Array.prototype.slice.call(document.querySelectorAll(".feature-tab"));
  var featurePanels = Array.prototype.slice.call(document.querySelectorAll(".feature-panel"));

  function activateFeature(name, focusTab){
    featureTabs.forEach(function(tab){
      var active = tab.getAttribute("data-feature") === name;
      tab.classList.toggle("on", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
      tab.setAttribute("tabindex", active ? "0" : "-1");
      if(active && focusTab) tab.focus();
    });
    featurePanels.forEach(function(panel){
      var active = panel.getAttribute("data-panel") === name;
      panel.classList.toggle("active", active);
      panel.hidden = !active;
    });
  }

  featureTabs.forEach(function(tab, index){
    tab.addEventListener("click", function(){
      activateFeature(tab.getAttribute("data-feature"), false);
    });
    tab.addEventListener("keydown", function(event){
      var direction = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
      if(direction){
        event.preventDefault();
        var next = (index + direction + featureTabs.length) % featureTabs.length;
        activateFeature(featureTabs[next].getAttribute("data-feature"), true);
      } else if(event.key === "Home" || event.key === "End"){
        event.preventDefault();
        var target = event.key === "Home" ? featureTabs[0] : featureTabs[featureTabs.length - 1];
        activateFeature(target.getAttribute("data-feature"), true);
      }
    });
  });

  if(featureTabs.length){
    var defaultFeature = featureTabs.find(function(tab){ return tab.classList.contains("on"); }) || featureTabs[0];
    activateFeature(defaultFeature.getAttribute("data-feature"), false);
  }

  document.addEventListener("click", function(event){
    var faqQuestion = event.target.closest(".faq-question");
    if(faqQuestion){
      var item = faqQuestion.closest(".faq-item");
      var wasOpen = item.classList.contains("open");
      Array.prototype.slice.call(document.querySelectorAll(".faq-item.open")).forEach(function(other){
        other.classList.remove("open");
        var button = other.querySelector(".faq-question");
        if(button) button.setAttribute("aria-expanded", "false");
      });
      if(!wasOpen){
        item.classList.add("open");
        faqQuestion.setAttribute("aria-expanded", "true");
      }
      return;
    }

    var caseButton = event.target.closest(".case-more");
    if(caseButton){
      var caseCard = caseButton.closest(".case-card");
      if(caseCard) openCaseModal(caseCard);
      return;
    }

    var downloadButton = event.target.closest("[data-download]");
    if(downloadButton){
      showToast("原型演示：已触发「" + downloadButton.getAttribute("data-download") + "」下载入口");
      return;
    }

    var demoAction = event.target.closest("[data-demo-action]");
    if(demoAction){
      event.preventDefault();
      showToast("原型演示：" + demoAction.getAttribute("data-demo-action") + " 入口");
      return;
    }
  });

  var videoButton = document.getElementById("videoButton");
  var videoModal = document.getElementById("videoModal");
  var caseModal = document.getElementById("caseModal");
  var caseModalTitle = document.getElementById("caseModalTitle");
  var caseModalSector = document.getElementById("caseModalSector");
  var caseModalBody = document.getElementById("caseModalBody");

  if(videoButton){
    videoButton.addEventListener("click", function(){ openModal(videoModal); });
    videoButton.addEventListener("keydown", function(event){
      if(event.key === "Enter" || event.key === " "){
        event.preventDefault();
        openModal(videoModal);
      }
    });
  }

  function openCaseModal(card){
    if(!caseModal) return;
    if(caseModalTitle) caseModalTitle.textContent = card.getAttribute("data-case-title") || "客户案例";
    if(caseModalSector) caseModalSector.textContent = card.getAttribute("data-case-sector") || "行业案例";
    if(caseModalBody) caseModalBody.textContent = card.getAttribute("data-case-summary") || "";
    openModal(caseModal);
  }

  function openModal(modal){
    if(!modal) return;
    lastFocused = document.activeElement;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    body.classList.add("modal-open");
    var closeButton = modal.querySelector(".modal-close");
    if(closeButton) closeButton.focus();
  }

  function closeModals(){
    Array.prototype.slice.call(document.querySelectorAll(".modal.open")).forEach(function(modal){
      modal.classList.remove("open");
      modal.setAttribute("aria-hidden", "true");
    });
    body.classList.remove("modal-open");
    if(lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
  }

  document.addEventListener("click", function(event){
    if(event.target.closest("[data-close-modal]")) closeModals();
    if(event.target.classList && event.target.classList.contains("modal")) closeModals();
  });

  document.addEventListener("keydown", function(event){
    if(event.key === "Escape"){
      closeModals();
      closeMobileNav();
    }
  });

  function showToast(message){
    if(!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function(){
      toast.classList.remove("show");
    }, 2600);
  }

  var leadForm = document.getElementById("leadForm");
  var formSuccess = document.getElementById("formSuccess");

  function validateField(field){
    var wrapper = field.closest(".form-field");
    if(!wrapper) return true;
    var value = field.value.trim();
    var valid = true;
    if(field.id === "company" || field.id === "contact") valid = value.length > 0;
    if(field.id === "phone") valid = /^[0-9+\-()\s]{6,}$/.test(value);
    wrapper.classList.toggle("invalid", !valid);
    if(field.id === "phone" && !valid){
      var error = wrapper.querySelector(".form-error");
      if(error) error.textContent = value ? "请填写有效的联系电话" : "请填写联系电话";
    }
    return valid;
  }

  if(leadForm){
    Array.prototype.slice.call(leadForm.querySelectorAll("input, select, textarea")).forEach(function(field){
      field.addEventListener("input", function(){
        if(field.closest(".form-field")) field.closest(".form-field").classList.remove("invalid");
        if(formSuccess) formSuccess.classList.remove("show");
      });
      field.addEventListener("change", function(){
        if(field.closest(".form-field")) field.closest(".form-field").classList.remove("invalid");
      });
    });
    leadForm.addEventListener("submit", function(event){
      event.preventDefault();
      var required = ["company", "contact", "phone"].map(function(id){ return document.getElementById(id); }).filter(Boolean);
      var validations = required.map(validateField);
      var valid = validations.every(Boolean);
      if(!valid){
        var firstInvalid = leadForm.querySelector(".form-field.invalid input");
        if(firstInvalid) firstInvalid.focus();
        return;
      }
      leadForm.reset();
      required.forEach(function(field){
        field.closest(".form-field").classList.remove("invalid");
      });
      if(formSuccess) formSuccess.classList.add("show");
      showToast("报价需求已提交（原型演示）");
    });
  }

  var revealItems = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches){
    var observer = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      });
    }, {threshold:.08, rootMargin:"0px 0px -30px 0px"});
    revealItems.forEach(function(item){ observer.observe(item); });
  } else {
    revealItems.forEach(function(item){ item.classList.add("in-view"); });
  }
})();
