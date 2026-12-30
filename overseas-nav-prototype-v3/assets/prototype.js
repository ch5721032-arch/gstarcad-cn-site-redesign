(function(){
  var screens = Array.prototype.slice.call(document.querySelectorAll(".screen[data-screen]"));
  var picker = document.getElementById("screenPicker");
  var header = document.getElementById("siteHeader");
  var megaHost = document.getElementById("megaHost");
  var navTriggers = Array.prototype.slice.call(document.querySelectorAll("[data-menu]"));
  var panels = Array.prototype.slice.call(document.querySelectorAll("[data-menu-panel]"));
  var mobileToggle = document.getElementById("mobileToggle");
  var mobileDrawer = document.getElementById("mobileDrawer");
  var langButton = document.getElementById("langButton");
  var langPopover = document.getElementById("langPopover");
  var toastEl = document.getElementById("toast");
  var modal = document.getElementById("modal");
  var modalCard = document.getElementById("modalCard");
  var cookieBanner = document.getElementById("cookieBanner");
  var menuTimer = null;
  var toastTimer = null;
  var pricingMode = "perpetual";
  var pricingCurrency = "USD";
  var tcoYears = 3;

  function showToast(message){
    if(!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ toastEl.classList.remove("show"); }, 2800);
  }

  function closeMega(){
    if(!megaHost) return;
    megaHost.classList.remove("open");
    megaHost.setAttribute("aria-hidden", "true");
    panels.forEach(function(panel){ panel.classList.remove("active"); });
    navTriggers.forEach(function(trigger){ trigger.setAttribute("aria-expanded", "false"); });
  }

  function openMega(name){
    var panel = document.querySelector('[data-menu-panel="' + name + '"]');
    var trigger = document.querySelector('[data-menu="' + name + '"]');
    if(!panel || !megaHost) return;
    if(name === "industries"){
      var hostBox = megaHost.getBoundingClientRect();
      var triggerBox = trigger.getBoundingClientRect();
      panel.style.marginLeft = Math.max(0, Math.round(triggerBox.left - hostBox.left)) + "px";
    }
    panels.forEach(function(item){ item.classList.toggle("active", item === panel); });
    navTriggers.forEach(function(item){ item.setAttribute("aria-expanded", item === trigger ? "true" : "false"); });
    megaHost.classList.add("open");
    megaHost.setAttribute("aria-hidden", "false");
  }

  function closeDrawer(){
    document.body.classList.remove("drawer-open");
    if(mobileToggle){
      mobileToggle.setAttribute("aria-expanded", "false");
      var use = mobileToggle.querySelector("use");
      if(use) use.setAttribute("href", "#i-menu");
    }
  }

  function closeLang(){
    if(langPopover) langPopover.hidden = true;
  }

  function go(screenId, options){
    var target = document.getElementById("screen-" + screenId);
    if(!target){ closeMega(); closeDrawer(); closeLang(); return; }
    screens.forEach(function(screen){ screen.hidden = screen !== target; });
    document.body.setAttribute("data-screen", screenId);
    if(picker) picker.value = screenId;
    closeMega();
    closeDrawer();
    closeLang();
    if(!options || options.scroll !== false) window.scrollTo({top:0, behavior:"auto"});
    if(!options || options.hash !== false){
      try{ window.history.replaceState(null, "", "#" + screenId); }
      catch(error){ window.location.hash = screenId; }
    }
    if(screenId === "os05") updateAnchorActive();
  }

  function buildMobileMenu(){
    var mount = document.getElementById("mobileMenuMount");
    if(!mount) return;
    mount.innerHTML = "";
    panels.forEach(function(panel, index){
      var name = panel.getAttribute("data-menu-panel");
      var trigger = document.querySelector('[data-menu="' + name + '"]');
      var label = trigger ? trigger.textContent.replace(/[^\w\s&]/g, "").trim() : name;
      var group = document.createElement("div");
      group.className = "mobile-group";
      var button = document.createElement("button");
      button.type = "button";
      button.className = "mobile-trigger";
      button.setAttribute("aria-expanded", "false");
      button.innerHTML = "<span>" + label + "</span><svg class=\"icon\"><use href=\"#i-chevron\"/></svg>";
      var content = document.createElement("div");
      content.className = "mobile-panel";
      content.innerHTML = panel.innerHTML;
      button.addEventListener("click", function(){
        var willOpen = !content.classList.contains("open");
        Array.prototype.slice.call(mount.querySelectorAll(".mobile-panel")).forEach(function(item){ item.classList.remove("open"); });
        Array.prototype.slice.call(mount.querySelectorAll(".mobile-trigger")).forEach(function(item){ item.setAttribute("aria-expanded", "false"); });
        content.classList.toggle("open", willOpen);
        button.setAttribute("aria-expanded", willOpen ? "true" : "false");
      });
      group.appendChild(button);
      group.appendChild(content);
      mount.appendChild(group);
    });
  }

  function showModal(html){
    if(!modal || !modalCard) return;
    modalCard.innerHTML = html;
    modal.hidden = false;
    document.body.classList.add("no-scroll");
  }

  function closeModal(){
    if(!modal) return;
    modal.hidden = true;
    document.body.classList.remove("no-scroll");
  }

  function partnerModal(name, contact){
    var profile = {
      "NorthCAD Systems": {city:"Warsaw, Poland", region:"Europe", level:"Gold partner", languages:"Polish, English", services:"Sales · Implementation · Training", products:"GstarCAD · GstarBIM · Industry modules"},
      "IberCAD Solutions": {city:"Madrid, Spain", region:"Europe", level:"Silver partner", languages:"Spanish, English", services:"Sales · Training", products:"GstarCAD · Industry modules"},
      "APAC Design Tech": {city:"Singapore", region:"APAC", level:"Gold partner", languages:"English, Chinese", services:"Sales · Implementation · Custom development", products:"GstarCAD · 3D · Industry modules"},
      "Pacific CAD Partners": {city:"Melbourne, Australia", region:"APAC", level:"Gold partner", languages:"English", services:"Sales · Training", products:"GstarCAD · GstarBIM"},
      "Andes Engineering Tools": {city:"Santiago, Chile", region:"LATAM", level:"Silver partner", languages:"Spanish, Portuguese", services:"Sales · Training", products:"GstarCAD · Industry modules"},
      "Gulf CAD Systems": {city:"Dubai, UAE", region:"MEA", level:"Gold partner", languages:"Arabic, English", services:"Sales · Implementation", products:"GstarCAD · GstarBIM"},
      "Northern Design Systems": {city:"Toronto, Canada", region:"North America", level:"Gold partner", languages:"English, French", services:"Sales · Implementation · Training", products:"GstarCAD · 3D · GstarBIM"}
    }[name] || {};
    var title = name + " · Authorized partner";
    var html = '<div class="modal-head"><div><span class="tag green">' + (profile.level || "Authorized partner") + '</span><h2 style="margin-top:10px">' + title + '</h2></div><button class="modal-close" type="button" data-modal-close><svg class="icon"><use href="#i-close"/></svg></button></div>' +
      '<p style="margin:0;color:var(--muted);font-size:11px;line-height:1.6">Authorized local partner providing sales, implementation and support for GstarCAD customers.</p>' +
      '<div class="modal-meta"><div><b>Location</b>' + (profile.city || "") + '</div><div><b>Region</b>' + (profile.region || "") + '</div><div><b>Languages</b>' + (profile.languages || "") + '</div><div><b>Services</b>' + (profile.services || "") + '</div><div><b>Products</b>' + (profile.products || "") + '</div><div><b>Website</b>Partner website ↗</div></div>' +
      '<div class="card card-blue" style="margin-top:15px"><h3 style="font-size:14px">Contact this partner</h3><form data-demo-form="' + name + ' inquiry" style="margin-top:12px"><div class="form-grid"><div class="field"><label>Name</label><input type="text" placeholder="Your name"></div><div class="field"><label>Business email</label><input type="email" placeholder="name@company.com"></div><div class="field"><label>Country / region</label><input type="text" placeholder="Country"></div><div class="field"><label>Product interest</label><input type="text" placeholder="GstarCAD"></div></div><div class="field" style="margin-top:9px"><label>Message</label><textarea placeholder="Tell the partner what you need"></textarea></div><div class="form-actions"><button class="btn btn-primary" type="submit">Send inquiry</button><span class="prototype-note">Prototype only — no form data is submitted.</span></div></form></div>';
    showModal(html);
    if(contact){
      setTimeout(function(){
        var input = modalCard.querySelector("input");
        if(input) input.focus();
      }, 40);
    }
  }

  var pricingData = {
    perpetual: {standard:349, professional:524, term:"one-time · perpetual"},
    subscription: {standard:229, professional:329, term:"per year · subscription"},
    education: {standard:149, professional:229, term:"academic licence"}
  };
  var currencyRates = {USD:{rate:1, symbol:"$"}, EUR:{rate:0.92, symbol:"€"}, BRL:{rate:5.1, symbol:"R$"}};

  function formatMoney(amount, currency){
    var info = currencyRates[currency] || currencyRates.USD;
    var value = Math.round(amount * info.rate);
    return info.symbol + " " + value.toLocaleString("en-US");
  }

  function updatePricing(){
    var data = pricingData[pricingMode] || pricingData.perpetual;
    Array.prototype.slice.call(document.querySelectorAll("[data-plan]")).forEach(function(card){
      var key = card.getAttribute("data-plan");
      if(!data[key]) return;
      var valueEl = card.querySelector(".price-value");
      var termEl = card.querySelector(".price-term");
      if(valueEl) valueEl.textContent = formatMoney(data[key], pricingCurrency).replace(/^[^\d]+/, "");
      var priceEl = card.matches(".plan-price") ? card : card.querySelector(".plan-price");
      if(priceEl){
        var symbol = currencyRates[pricingCurrency].symbol;
        priceEl.firstChild.textContent = symbol;
      }
      if(termEl) termEl.textContent = data.term;
    });
    Array.prototype.slice.call(document.querySelectorAll("[data-pricing-mode]")).forEach(function(button){
      button.setAttribute("aria-pressed", button.getAttribute("data-pricing-mode") === pricingMode ? "true" : "false");
    });
    Array.prototype.slice.call(document.querySelectorAll("[data-currency]")).forEach(function(button){
      button.setAttribute("aria-pressed", button.getAttribute("data-currency") === pricingCurrency ? "true" : "false");
    });
  }

  function updateTco(){
    var maintenance = 85 * Math.max(0, tcoYears - 1);
    var perpetualTotal = 524 + maintenance;
    var subscriptionTotal = 1650 * tcoYears;
    var maint = document.querySelector("[data-tco-maint]");
    var maintBar = document.querySelector("[data-tco-maint-bar]");
    var total = document.querySelector("[data-tco-total]");
    var subs = document.querySelector("[data-tco-subs]");
    var subsBar = document.querySelector("[data-tco-subs-bar]");
    var subsTotal = document.querySelector("[data-tco-subs-total]");
    if(maint) maint.textContent = "$" + maintenance.toLocaleString("en-US");
    if(maintBar) maintBar.style.width = Math.min(90, maintenance / 9) + "%";
    if(total) total.textContent = "$" + perpetualTotal.toLocaleString("en-US");
    if(subs) subs.textContent = "$" + subscriptionTotal.toLocaleString("en-US");
    if(subsBar) subsBar.style.width = Math.min(94, subscriptionTotal / 85) + "%";
    if(subsTotal) subsTotal.textContent = "$" + subscriptionTotal.toLocaleString("en-US");
    Array.prototype.slice.call(document.querySelectorAll("[data-tco-years]")).forEach(function(button){
      button.setAttribute("aria-pressed", Number(button.getAttribute("data-tco-years")) === tcoYears ? "true" : "false");
    });
  }

  function updateAnchorActive(){
    var screen = document.getElementById("screen-os05");
    if(!screen || screen.hidden) return;
    var sections = ["pd-compatibility", "pd-whats-new", "pd-features", "pd-industries", "pd-pricing", "pd-specs", "pd-faq"];
    var current = sections[0];
    sections.forEach(function(id){
      var el = document.getElementById(id);
      if(el && el.getBoundingClientRect().top <= 240) current = id;
    });
    Array.prototype.slice.call(screen.querySelectorAll("[data-scroll-target]")).forEach(function(button){
      button.classList.toggle("active", button.getAttribute("data-scroll-target") === current && button.classList.contains("anchor-link"));
    });
  }

  function updateDownloadButton(){
    var product = document.getElementById("downloadProduct");
    var os = document.getElementById("downloadOS");
    var button = document.getElementById("mainDownloadButton");
    var detect = document.querySelector(".os-detect");
    if(!button || !product || !os) return;
    var shortOS = os.value.replace("64-bit", "").trim();
    button.innerHTML = '<svg class="icon"><use href="#i-download"/></svg> Download ' + product.value + ' (' + shortOS + ')';
    if(detect) detect.textContent = "We detected " + os.value;
  }

  function updateSelector(){
    var design = document.getElementById("selectorDesign");
    var industry = document.getElementById("selectorIndustry");
    var team = document.getElementById("selectorTeam");
    var result = document.getElementById("selectorResult");
    if(!design || !industry || !team || !result) return;
    var product = {
      "2d":"GstarCAD 2027",
      "3d":"GstarCAD 3D",
      "bim":"GstarBIM",
      "view":"DWG FastView / GstarCAD 365"
    }[design.value];
    var industryLabel = {aec:"AEC", mfg:"Manufacturing", other:"Engineering"}[industry.value];
    var teamLabel = {small:"1–9 seats", team:"10–49 seats", enterprise:"50+ seats"}[team.value];
    result.innerHTML = '<strong>Recommended starting point: ' + product + '</strong><br>For ' + industryLabel + ' teams with ' + teamLabel + '. ' +
      (team.value === "small" ? "Start with a direct trial or online Store purchase." : "Start with a trial, then request a team quote for volume and deployment support.") +
      ' <button class="text-link" type="button" data-go="' + (design.value === "view" ? "os03" : "os05") + '">View recommendation →</button>';
    result.classList.add("show");
  }

  function filterResellers(){
    var region = document.getElementById("resellerRegion");
    var service = document.getElementById("resellerService");
    var product = document.getElementById("resellerProduct");
    var keyword = document.getElementById("resellerKeyword");
    var empty = document.getElementById("emptyReseller");
    if(!region || !service || !product || !keyword) return;
    var cards = Array.prototype.slice.call(document.querySelectorAll("#resellerGrid .partner-card"));
    var shown = 0;
    if(region.value === "Other"){
      cards.forEach(function(card){ card.hidden = true; });
      if(empty) empty.hidden = false;
      return;
    }
    cards.forEach(function(card){
      var matchRegion = region.value === "all" || card.getAttribute("data-region") === region.value;
      var matchService = service.value === "all" || (card.getAttribute("data-service") || "").indexOf(service.value) !== -1;
      var matchProduct = product.value === "all" || (card.getAttribute("data-product") || "").indexOf(product.value) !== -1;
      var text = (card.textContent + " " + (card.getAttribute("data-keywords") || "")).toLowerCase();
      var matchKeyword = !keyword.value.trim() || text.indexOf(keyword.value.trim().toLowerCase()) !== -1;
      var visible = matchRegion && matchService && matchProduct && matchKeyword;
      card.hidden = !visible;
      if(visible) shown++;
    });
    if(empty) empty.hidden = shown > 0;
  }

  function updateSeats(value){
    var input = document.getElementById("seatCount");
    if(!input) return;
    var seats = Math.max(1, Math.min(250, Number(value) || 1));
    input.value = seats;
    updateStoreSummary();
  }

  function updateStoreSummary(){
    function money(value){ return Number(value).toLocaleString("en-US"); }
    var edition = document.querySelector('input[name="storeEdition"]:checked');
    var model = document.querySelector('input[name="storeLicenseModel"]:checked');
    var seatInput = document.getElementById("seatCount");
    if(!edition || !model || !seatInput) return;
    var seats = Math.max(1, Math.min(250, Number(seatInput.value) || 1));
    var perpetual = {standard:349, professional:524};
    var sub1 = {standard:229, professional:329};
    var sub3 = {standard:599, professional:859};
    var baseMap = model.value === "perpetual" ? perpetual : model.value === "subscription1" ? sub1 : sub3;
    var base = baseMap[edition.value] || 524;
    var addons = 0;
    Array.prototype.slice.call(document.querySelectorAll("[data-addon]")).forEach(function(input){
      if(input.checked) addons += Number(input.getAttribute("data-price") || 0);
    });
    var perSeat = base + addons;
    var total = perSeat * seats;
    var label = edition.value.charAt(0).toUpperCase() + edition.value.slice(1);
    var modelLabel = model.value === "perpetual" ? "Perpetual" : model.value === "subscription1" ? "Subscription 1-year" : "Subscription 3-year";
    document.getElementById("summaryConfigLabel").textContent = label + " · " + modelLabel;
    document.getElementById("summarySeats").textContent = seats + " seat" + (seats === 1 ? "" : "s");
    document.getElementById("summaryBase").textContent = "$ " + money(base * seats);
    document.getElementById("summarySeatsTotal").textContent = "$ " + money(base * seats);
    document.getElementById("summaryAddons").textContent = "$ " + money(addons * seats);
    document.getElementById("summaryPerSeat").textContent = "$ " + money(perSeat);
    document.getElementById("summaryTotal").textContent = "$ " + money(total);
    var volume = document.getElementById("volumeNote");
    if(volume) volume.classList.toggle("show", seats >= 10);
  }

  function filterApps(category){
    Array.prototype.slice.call(document.querySelectorAll("#appGrid .app-card")).forEach(function(card){
      card.hidden = category !== "all" && card.getAttribute("data-app-category") !== category;
    });
    Array.prototype.slice.call(document.querySelectorAll("[data-app-filter]")).forEach(function(button){
      button.setAttribute("aria-pressed", button.getAttribute("data-app-filter") === category ? "true" : "false");
    });
  }

  function filterStories(){
    var industry = document.getElementById("storyIndustry");
    var product = document.getElementById("storyProduct");
    var region = document.getElementById("storyRegion");
    var search = document.getElementById("storySearch");
    var empty = document.getElementById("emptyStories");
    if(!industry || !product || !region || !search) return;
    var shown = 0;
    Array.prototype.slice.call(document.querySelectorAll("#storyLibraryGrid .library-card")).forEach(function(card){
      var matchIndustry = industry.value === "all" || card.getAttribute("data-industry") === industry.value;
      var matchProduct = product.value === "all" || (card.getAttribute("data-product") || "").indexOf(product.value) !== -1;
      var matchRegion = region.value === "all" || card.getAttribute("data-region") === region.value;
      var text = (card.textContent + " " + (card.getAttribute("data-keywords") || "")).toLowerCase();
      var matchSearch = !search.value.trim() || text.indexOf(search.value.trim().toLowerCase()) !== -1;
      var visible = matchIndustry && matchProduct && matchRegion && matchSearch;
      card.hidden = !visible;
      if(visible) shown++;
    });
    if(empty) empty.hidden = shown > 0;
  }

  var apiSamples = {
    GRX:"// GRX C++ sample\nGcad::Application app;\nGcad::Database db = app.getDatabase();\n// Load a project drawing and query entities",
    ".NET":"// .NET sample\nusing Gcad.ApplicationServices;\nvar doc = Application.DocumentManager.MdiActiveDocument;\n// Extend commands and document workflows",
    COM:"' COM sample\nDim app As Object\nSet app = CreateObject(\"GstarCAD.Application\")\n' Automate drawing and document tasks",
    LISP:";; AutoLISP sample\n(defun c:HELLO () (princ \"Hello from GstarCAD\") (princ))\n;; Load existing routines with APPLOAD",
    Python:"# Python sample\nimport gcad\napp = gcad.Application()\n# Script drawing checks and document automation"
  };

  function setApiSample(api){
    var code = document.getElementById("apiCodeWindow");
    if(code) code.textContent = apiSamples[api] || apiSamples.GRX;
    Array.prototype.slice.call(document.querySelectorAll("[data-api]")).forEach(function(button){
      button.setAttribute("aria-pressed", button.getAttribute("data-api") === api ? "true" : "false");
    });
  }

  function addMapDots(){
    Array.prototype.slice.call(document.querySelectorAll("[data-map-dots]")).forEach(function(map){
      var count = Number(map.getAttribute("data-map-dots")) || 96;
      var fragment = document.createDocumentFragment();
      for(var i = 0; i < count; i++){
        var dot = document.createElement("span");
        dot.className = "map-dot" + (i % 13 === 0 || i % 17 === 0 ? " hot" : "");
        fragment.appendChild(dot);
      }
      map.insertBefore(fragment, map.firstChild);
    });
  }

  document.addEventListener("click", function(event){
    var goButton = event.target.closest("[data-go]");
    if(goButton){
      event.preventDefault();
      go(goButton.getAttribute("data-go"));
      return;
    }

    var scrollButton = event.target.closest("[data-scroll-to],[data-scroll-target]");
    if(scrollButton){
      var targetId = scrollButton.getAttribute("data-scroll-target") || scrollButton.getAttribute("data-scroll-to");
      var target = document.getElementById(targetId);
      if(target){
        event.preventDefault();
        target.scrollIntoView({behavior:"smooth", block:"start"});
        if(scrollButton.classList.contains("anchor-link")){
          Array.prototype.slice.call(document.querySelectorAll(".anchor-link.active")).forEach(function(link){ link.classList.remove("active"); });
          scrollButton.classList.add("active");
        }
      }
      return;
    }

    var openMenuButton = event.target.closest("[data-open-menu]");
    if(openMenuButton){
      openMega(openMenuButton.getAttribute("data-open-menu"));
      return;
    }

    var aiButton = event.target.closest("[data-ai-mode]");
    if(aiButton){
      var mode = aiButton.getAttribute("data-ai-mode");
      document.body.setAttribute("data-ai-mode", mode === "full" ? "full" : "single");
      Array.prototype.slice.call(document.querySelectorAll("[data-ai-mode]")).forEach(function(button){
        button.setAttribute("aria-pressed", button.getAttribute("data-ai-mode") === mode ? "true" : "false");
      });
      return;
    }

    var pricingButton = event.target.closest("[data-pricing-mode]");
    if(pricingButton){
      pricingMode = pricingButton.getAttribute("data-pricing-mode");
      updatePricing();
      return;
    }

    var currencyButton = event.target.closest("[data-currency]");
    if(currencyButton){
      pricingCurrency = currencyButton.getAttribute("data-currency");
      updatePricing();
      return;
    }

    var tcoButton = event.target.closest("[data-tco-years]");
    if(tcoButton){
      tcoYears = Number(tcoButton.getAttribute("data-tco-years"));
      updateTco();
      return;
    }

    var appFilter = event.target.closest("[data-app-filter]");
    if(appFilter){
      filterApps(appFilter.getAttribute("data-app-filter"));
      return;
    }

    var apiButton = event.target.closest("[data-api]");
    if(apiButton){
      setApiSample(apiButton.getAttribute("data-api"));
      return;
    }

    var partnerButton = event.target.closest("[data-partner],[data-partner-contact]");
    if(partnerButton){
      var name = partnerButton.getAttribute("data-partner") || partnerButton.getAttribute("data-partner-contact");
      partnerModal(name, partnerButton.hasAttribute("data-partner-contact"));
      return;
    }

    var toastButton = event.target.closest("[data-toast]");
    if(toastButton){
      showToast(toastButton.getAttribute("data-toast"));
      return;
    }

    var faqButton = event.target.closest(".faq-question");
    if(faqButton){
      var item = faqButton.closest(".faq-item");
      if(item){
        var open = !item.classList.contains("open");
        item.classList.toggle("open", open);
        faqButton.setAttribute("aria-expanded", open ? "true" : "false");
      }
      return;
    }

    var cookieButton = event.target.closest("[data-cookie]");
    if(cookieButton){
      if(cookieBanner) cookieBanner.hidden = true;
      showToast("Cookie preference saved for this prototype session.");
      return;
    }

    var openCookie = event.target.closest("[data-open-cookie]");
    if(openCookie){
      event.preventDefault();
      if(cookieBanner) cookieBanner.hidden = false;
      return;
    }

    var modalClose = event.target.closest("[data-modal-close]");
    if(modalClose || event.target === modal){
      closeModal();
      return;
    }

    var langItem = event.target.closest("[data-lang]");
    if(langItem){
      var lang = langItem.getAttribute("data-lang");
      if(langButton) langButton.textContent = lang + " ▾";
      var footerLanguage = document.getElementById("footerLanguage");
      if(footerLanguage) footerLanguage.textContent = lang;
      closeLang();
      showToast("Language switched to " + lang + " in this prototype session.");
    }
  });

  document.addEventListener("submit", function(event){
    var form = event.target.closest("[data-demo-form]");
    if(!form) return;
    event.preventDefault();
    showToast(form.getAttribute("data-demo-form") + " captured in prototype only — no data was submitted.");
  });

  if(header){
    header.addEventListener("pointerleave", function(){
      if(window.matchMedia("(min-width:992px)").matches){
        clearTimeout(menuTimer);
        menuTimer = setTimeout(closeMega, 160);
      }
    });
    header.addEventListener("pointerenter", function(){
      if(megaHost && megaHost.classList.contains("open")) clearTimeout(menuTimer);
    });
  }

  navTriggers.forEach(function(trigger){
    var name = trigger.getAttribute("data-menu");
    trigger.addEventListener("pointerenter", function(){
      if(window.matchMedia("(min-width:992px)").matches) openMega(name);
    });
    trigger.addEventListener("click", function(event){
      event.preventDefault();
      if(trigger.getAttribute("aria-expanded") === "true") closeMega();
      else openMega(name);
    });
  });

  if(mobileToggle){
    mobileToggle.addEventListener("click", function(){
      var open = !document.body.classList.contains("drawer-open");
      document.body.classList.toggle("drawer-open", open);
      mobileToggle.setAttribute("aria-expanded", open ? "true" : "false");
      var use = mobileToggle.querySelector("use");
      if(use) use.setAttribute("href", open ? "#i-close" : "#i-menu");
      closeMega();
    });
  }

  if(langButton){
    langButton.addEventListener("click", function(event){
      event.stopPropagation();
      if(langPopover) langPopover.hidden = !langPopover.hidden;
      closeMega();
    });
  }

  document.addEventListener("click", function(event){
    if(langPopover && !langPopover.hidden && !event.target.closest("#langPopover,#langButton")) closeLang();
    if(header && !event.target.closest("#siteHeader,[data-open-menu]")) closeMega();
  });

  document.addEventListener("keydown", function(event){
    if(event.key !== "Escape") return;
    closeMega();
    closeDrawer();
    closeLang();
    closeModal();
  });

  var selectors = ["selectorDesign", "selectorIndustry", "selectorTeam"];
  selectors.forEach(function(id){
    var select = document.getElementById(id);
    if(select) select.addEventListener("change", updateSelector);
  });
  var selectorButton = document.getElementById("selectorButton");
  if(selectorButton) selectorButton.addEventListener("click", updateSelector);

  var downloadProduct = document.getElementById("downloadProduct");
  var downloadOS = document.getElementById("downloadOS");
  if(downloadProduct) downloadProduct.addEventListener("change", updateDownloadButton);
  if(downloadOS) downloadOS.addEventListener("change", updateDownloadButton);
  var mainDownloadButton = document.getElementById("mainDownloadButton");
  if(mainDownloadButton){
    mainDownloadButton.addEventListener("click", function(){
      var success = document.getElementById("downloadSuccess");
      if(success) success.classList.add("show");
      showToast("Prototype: full-feature trial download started.");
    });
  }

  var resellerControls = ["resellerRegion", "resellerService", "resellerProduct", "resellerKeyword"];
  resellerControls.forEach(function(id){
    var el = document.getElementById(id);
    if(el){
      el.addEventListener("change", filterResellers);
      el.addEventListener("input", filterResellers);
    }
  });

  var storyControls = ["storyIndustry", "storyProduct", "storyRegion", "storySearch"];
  storyControls.forEach(function(id){
    var el = document.getElementById(id);
    if(el){
      el.addEventListener("change", filterStories);
      el.addEventListener("input", filterStories);
    }
  });

  var storeFilters = ["storeFilterLine", "storeFilterLicense", "storeFilterPlatform"];
  storeFilters.forEach(function(id){
    var el = document.getElementById(id);
    if(!el) return;
    el.addEventListener("change", function(){
      var line = document.getElementById("storeFilterLine").value;
      var license = document.getElementById("storeFilterLicense").value;
      var platform = document.getElementById("storeFilterPlatform").value;
      Array.prototype.slice.call(document.querySelectorAll("#storeGrid .store-card")).forEach(function(card){
        var matchLine = !line || card.getAttribute("data-line") === line;
        var matchLicense = !license || card.getAttribute("data-license") === license;
        var matchPlatform = !platform || (card.getAttribute("data-platform") || "").indexOf(platform) !== -1;
        card.hidden = !(matchLine && matchLicense && matchPlatform);
      });
    });
  });

  var storeShipTo = document.getElementById("storeShipTo");
  if(storeShipTo){
    storeShipTo.addEventListener("change", function(){
      var note = document.querySelector(".store-region-note strong");
      var location = storeShipTo.value.replace("Ship to: ", "");
      if(note) note.textContent = "Showing availability for " + location + ".";
      showToast("Store region switched to " + location + " in prototype.");
    });
  }
  var changeRegionLink = document.getElementById("changeRegionLink");
  if(changeRegionLink){
    changeRegionLink.addEventListener("click", function(event){
      event.preventDefault();
      if(storeShipTo) storeShipTo.focus();
    });
  }

  Array.prototype.slice.call(document.querySelectorAll("[data-add-cart]")).forEach(function(button){
    button.addEventListener("click", function(){
      var count = document.getElementById("storeCartCount");
      if(count) count.textContent = Number(count.textContent) + 1;
    });
  });

  var seatMinus = document.getElementById("seatMinus");
  var seatPlus = document.getElementById("seatPlus");
  var seatCount = document.getElementById("seatCount");
  if(seatMinus) seatMinus.addEventListener("click", function(){ updateSeats(Number(seatCount.value) - 1); });
  if(seatPlus) seatPlus.addEventListener("click", function(){ updateSeats(Number(seatCount.value) + 1); });
  if(seatCount) seatCount.addEventListener("input", function(){ updateSeats(seatCount.value); });
  Array.prototype.slice.call(document.querySelectorAll('input[name="storeLicenseModel"],input[name="storeEdition"],[data-addon]')).forEach(function(input){
    input.addEventListener("change", updateStoreSummary);
  });
  var addToCartButton = document.getElementById("addToCartButton");
  if(addToCartButton){
    addToCartButton.addEventListener("click", function(){
      var counts = [document.getElementById("storeCartCount"), document.getElementById("storeCartCountDetail")];
      counts.forEach(function(count){ if(count) count.textContent = Number(count.textContent) + 1; });
      showToast("Added the configured licence to cart in this prototype.");
    });
  }
  var quoteButton = document.getElementById("quoteButton");
  if(quoteButton){
    quoteButton.addEventListener("click", function(){
      var output = document.getElementById("quoteOutput");
      var total = document.getElementById("summaryTotal");
      var seats = document.getElementById("seatCount");
      if(!output || !total || !seats) return;
      output.innerHTML = "<strong>Quote preview QT-2026-0418</strong><br>Configuration: " + document.getElementById("summaryConfigLabel").textContent + " · " + seats.value + " seat(s).<br>Estimated total: " + total.textContent + ". A PDF quote is generated for procurement review in the live Store.";
      output.classList.add("show");
      showToast("Prototype: formal PDF quote preview generated.");
    });
  }

  var compareToggle = document.getElementById("compareToggle");
  if(compareToggle){
    compareToggle.addEventListener("click", function(){
      var expanded = compareToggle.getAttribute("aria-expanded") === "true";
      var next = !expanded;
      Array.prototype.slice.call(document.querySelectorAll(".extra-row")).forEach(function(row){ row.hidden = !next; });
      compareToggle.setAttribute("aria-expanded", next ? "true" : "false");
      compareToggle.textContent = next ? "Collapse rows" : "Expand all rows";
    });
  }

  /* Header search prototype */
  var searchButton = document.getElementById("searchButton");
  var searchOverlay = document.getElementById("searchOverlay");
  var searchClose = document.getElementById("searchClose");
  var searchForm = document.getElementById("searchForm");
  var searchInput = document.getElementById("searchInput");
  var searchHint = document.getElementById("searchHint");
  var searchResults = document.getElementById("searchResults");
  var searchItems = [
    { title: "GstarCAD 2027", desc: "Flagship 2D/3D DWG CAD", type: "Product", go: "os05", keywords: "cad dwg 2d 3d product flagship" },
    { title: "GstarBIM 2027", desc: "BIM modelling and documentation", type: "Product", go: "os05", keywords: "bim architecture product" },
    { title: "GstarCAD Mechanical 2027", desc: "Professional mechanical drafting", type: "Product", go: "os05", keywords: "mechanical manufacturing product" },
    { title: "GstarCAD Point Cloud 2027", desc: "Point cloud processing and drafting", type: "Product", go: "os05", keywords: "point cloud product" },
    { title: "GstarCAD Cloud", desc: "Browser-based CAD editing", type: "Product", go: "os05", keywords: "cloud cad product" },
    { title: "GstarRender", desc: "AI rendering for designers", type: "AI", go: "os05", keywords: "ai render gstarrender" },
    { title: "AI Design Agent", desc: "Intent-aware drafting", type: "AI", go: "os05", keywords: "ai design agent" },
    { title: "AI Pic2CAD", desc: "Image and PDF to CAD", type: "AI", go: "os05", keywords: "ai picture image cad" },
    { title: "Download Center", desc: "Installers, trials and earlier versions", type: "Download", go: "os04", keywords: "download trial installer version" },
    { title: "Pricing & licensing", desc: "Compare licence and purchase options", type: "Product", go: "os06", keywords: "pricing licence license buy" },
    { title: "Gstarsoft Store", desc: "Configure a licence and check buying options", type: "Store", go: "os07", keywords: "store shop buy cart checkout" },
    { title: "Architecture industry", desc: "Architectural design and BIM coordination", type: "Industry", go: "os13", keywords: "architecture aec bim" },
    { title: "Manufacturing industry", desc: "Mechanical design and drafting", type: "Industry", go: "os12", keywords: "manufacturing mechanical mfg" },
    { title: "All customer stories", desc: "Explore real-world customer success stories", type: "Customers", go: "os12", keywords: "customer stories cases proof" },
    { title: "Find a Local Reseller", desc: "Local purchasing and technical support", type: "Partner", go: "os09", keywords: "reseller partner local distributor" },
    { title: "Browse Applications", desc: "Third-party applications for GstarCAD", type: "Partner", go: "os10", keywords: "applications apps isv solutions" },
    { title: "Developer Center", desc: "APIs, SDKs and developer documentation", type: "Developer", go: "os10", keywords: "developer api sdk docs" },
    { title: "Become a Developer", desc: "Join the Gstarsoft developer network", type: "Developer", go: "os10", keywords: "developer partner apply" },
    { title: "Join Our Partner Network", desc: "Become a reseller or solution partner", type: "Partner", go: "os15", keywords: "partner reseller application" },
    { title: "Installation & Activation", desc: "Installation guides and licence activation", type: "Support", go: "os04", keywords: "install setup activation license" },
    { title: "User Guides", desc: "Product documentation and feature guides", type: "Support", go: "os04", keywords: "guide manual help documentation" },
    { title: "Video Tutorials", desc: "Step-by-step CAD tutorials", type: "Support", go: "os10", keywords: "video tutorial learn training" },
    { title: "Tips & Tricks", desc: "Practical CAD workflow tips", type: "Support", go: "os05", keywords: "tips tricks workflow" },
    { title: "Contact Technical Support", desc: "Get help directly from Gstarsoft", type: "Support", go: "os15", keywords: "support contact help" },
    { title: "Contact Sales", desc: "Product inquiries and enterprise licensing", type: "Contact", go: "os15", keywords: "sales contact quote enterprise" },
    { title: "About Gstarsoft", desc: "Company, history and vision", type: "About", go: "os02", keywords: "about company history" },
    { title: "News", desc: "Product releases and company updates", type: "About", go: "os02", keywords: "news updates press" },
    { title: "DWG FastView", desc: "Open the external DWG FastView site", type: "External", href: "https://en.dwgfastview.com/", keywords: "dwg fastview viewer mobile external" },
    { title: "Gstarsoft Blog", desc: "Technical articles and product updates", type: "External", href: "https://blog.gstarcad.net/", keywords: "blog articles news external" }
  ];

  function renderSearchResults(query){
    if(!searchResults) return;
    var trimmed = (query || "").trim().toLowerCase();
    var terms = trimmed ? trimmed.split(/\s+/) : [];
    var matches = searchItems.filter(function(item){
      if(!terms.length) return true;
      var haystack = (item.title + " " + item.desc + " " + item.keywords).toLowerCase();
      return terms.every(function(term){ return haystack.indexOf(term) !== -1; });
    });
    if(!terms.length) matches = matches.slice(0, 6);
    matches = matches.slice(0, 10);

    if(searchHint) searchHint.hidden = !!terms.length;
    searchResults.innerHTML = "";
    searchResults.hidden = false;

    if(!matches.length){
      var empty = document.createElement("div");
      empty.className = "search-empty-state";
      empty.textContent = "No matches for “" + query.trim() + "”. Try a product name, topic or support term.";
      searchResults.appendChild(empty);
      return;
    }

    matches.forEach(function(entry){
      var result;
      if(entry.href){
        result = document.createElement("a");
        result.href = entry.href;
        result.target = "_blank";
        result.rel = "noopener noreferrer";
      }else{
        result = document.createElement("button");
        result.type = "button";
        result.setAttribute("data-go", entry.go);
      }
      result.className = "search-result";
      var copy = document.createElement("span");
      copy.className = "search-result-copy";
      var title = document.createElement("strong");
      title.textContent = entry.title;
      var desc = document.createElement("small");
      desc.textContent = entry.desc;
      copy.appendChild(title);
      copy.appendChild(desc);
      var type = document.createElement("span");
      type.className = "search-result-type";
      type.textContent = entry.type;
      result.appendChild(copy);
      result.appendChild(type);
      result.insertAdjacentHTML("beforeend", '<svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg>');
      searchResults.appendChild(result);
    });
  }

  function openSearch(){
    if(!searchOverlay) return;
    closeMega();
    closeDrawer();
    closeLang();
    searchOverlay.hidden = false;
    document.body.classList.add("search-open");
    searchButton.setAttribute("aria-expanded", "true");
    if(searchInput){
      searchInput.value = "";
      renderSearchResults("");
      window.setTimeout(function(){ searchInput.focus(); }, 0);
    }
  }

  function closeSearch(restoreFocus){
    if(!searchOverlay || searchOverlay.hidden) return;
    searchOverlay.hidden = true;
    document.body.classList.remove("search-open");
    if(searchButton) searchButton.setAttribute("aria-expanded", "false");
    if(restoreFocus !== false && searchButton) searchButton.focus();
  }

  if(searchButton){
    searchButton.addEventListener("click", openSearch);
  }
  if(searchClose){
    searchClose.addEventListener("click", function(){ closeSearch(); });
  }
  if(searchOverlay){
    searchOverlay.addEventListener("click", function(event){
      if(event.target === searchOverlay) closeSearch();
    });
    searchOverlay.addEventListener("keydown", function(event){
      if(event.key !== "Tab") return;
      var focusable = Array.prototype.slice.call(searchOverlay.querySelectorAll("button:not([disabled]), input, a[href]"))
        .filter(function(element){ return element.offsetParent !== null; });
      if(!focusable.length) return;
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if(event.shiftKey && document.activeElement === first){
        event.preventDefault();
        last.focus();
      }else if(!event.shiftKey && document.activeElement === last){
        event.preventDefault();
        first.focus();
      }
    });
  }
  if(searchInput){
    searchInput.addEventListener("input", function(){ renderSearchResults(searchInput.value); });
  }
  if(searchForm){
    searchForm.addEventListener("submit", function(event){
      event.preventDefault();
      renderSearchResults(searchInput ? searchInput.value : "");
    });
  }
  if(searchResults){
    searchResults.addEventListener("click", function(event){
      if(event.target.closest(".search-result")) closeSearch(false);
    });
  }
  document.addEventListener("keydown", function(event){
    if(event.key === "Escape") closeSearch();
  });

  if(picker){
    picker.addEventListener("change", function(){ go(picker.value); });
  }

  window.addEventListener("hashchange", function(){
    var id = window.location.hash.replace("#", "");
    if(id && document.getElementById("screen-" + id)) go(id, {hash:false});
  });

  var scrollTicking = false;
  window.addEventListener("scroll", function(){
    if(scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(function(){
      updateAnchorActive();
      scrollTicking = false;
    });
  }, {passive:true});

  buildMobileMenu();
  addMapDots();
  updatePricing();
  updateTco();
  updateDownloadButton();
  updateSelector();
  filterResellers();
  filterStories();
  filterApps("all");
  setApiSample("GRX");
  updateStoreSummary();

  var initial = window.location.hash.replace("#", "");
  go(document.getElementById("screen-" + initial) ? initial : "os02", {scroll:false, hash:false});
})();
