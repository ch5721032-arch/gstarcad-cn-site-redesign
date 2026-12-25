(function(){
  var header = document.getElementById("siteHeader");
  var megaHost = document.getElementById("megaHost");
  var triggers = Array.prototype.slice.call(document.querySelectorAll("[data-menu]"));
  var panels = Array.prototype.slice.call(document.querySelectorAll("[data-menu-panel]"));
  var mobileToggle = document.getElementById("mobileToggle");
  var mobileMount = document.getElementById("mobileMenuMount");
  var langButton = document.getElementById("langButton");
  var langPopover = document.getElementById("langPopover");
  var langLabel = document.getElementById("langLabel");
  var langOptions = Array.prototype.slice.call(document.querySelectorAll(".lang-option"));
  var toast = document.getElementById("toast");
  var menuTimer = null;
  var toastTimer = null;
  var openedByPointer = false;

  function isDesktop(){
    return window.matchMedia("(min-width: 992px)").matches;
  }

  function showToast(message){
    if(!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function(){
      toast.classList.remove("show");
    }, 2600);
  }

  function closeMega(){
    if(!megaHost) return;
    megaHost.classList.remove("open");
    megaHost.setAttribute("aria-hidden", "true");
    panels.forEach(function(panel){ panel.classList.remove("active"); });
    triggers.forEach(function(trigger){ trigger.setAttribute("aria-expanded", "false"); });
    openedByPointer = false;
  }

  function closeLang(){
    if(!langPopover || !langButton) return;
    langPopover.hidden = true;
    langButton.setAttribute("aria-expanded", "false");
  }

  function openMega(name){
    var panel = document.querySelector('[data-menu-panel="' + name + '"]');
    var trigger = document.querySelector('[data-menu="' + name + '"]');
    if(!panel || !megaHost) return;
    panels.forEach(function(item){ item.classList.toggle("active", item === panel); });
    triggers.forEach(function(item){ item.setAttribute("aria-expanded", item === trigger ? "true" : "false"); });
    megaHost.classList.add("open");
    megaHost.setAttribute("aria-hidden", "false");
    closeLang();
  }

  function closeDrawer(){
    document.body.classList.remove("drawer-open");
    if(mobileToggle){
      mobileToggle.setAttribute("aria-expanded", "false");
      mobileToggle.setAttribute("aria-label", "打开导航");
      var use = mobileToggle.querySelector("use");
      if(use) use.setAttribute("href", "#i-menu");
    }
  }

  function openDrawer(){
    document.body.classList.add("drawer-open");
    if(mobileToggle){
      mobileToggle.setAttribute("aria-expanded", "true");
      mobileToggle.setAttribute("aria-label", "关闭导航");
      var use = mobileToggle.querySelector("use");
      if(use) use.setAttribute("href", "#i-close");
    }
    closeMega();
    closeLang();
  }

  function buildMobileMenu(){
    if(!mobileMount) return;
    mobileMount.innerHTML = "";
    triggers.forEach(function(trigger){
      var name = trigger.getAttribute("data-menu");
      var panel = document.querySelector('[data-menu-panel="' + name + '"]');
      if(!panel) return;
      var label = trigger.textContent.trim();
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
        Array.prototype.slice.call(mobileMount.querySelectorAll(".mobile-panel")).forEach(function(item){
          item.classList.remove("open");
        });
        Array.prototype.slice.call(mobileMount.querySelectorAll(".mobile-trigger")).forEach(function(item){
          item.setAttribute("aria-expanded", "false");
        });
        content.classList.toggle("open", willOpen);
        button.setAttribute("aria-expanded", willOpen ? "true" : "false");
      });

      group.appendChild(button);
      group.appendChild(content);
      mobileMount.appendChild(group);
    });
  }

  triggers.forEach(function(trigger){
    var name = trigger.getAttribute("data-menu");
    trigger.addEventListener("pointerenter", function(){
      if(!isDesktop()) return;
      window.clearTimeout(menuTimer);
      openMega(name);
      openedByPointer = true;
    });
    trigger.addEventListener("click", function(event){
      event.preventDefault();
      if(!isDesktop()) return;
      var isOpen = megaHost && megaHost.classList.contains("open") && trigger.getAttribute("aria-expanded") === "true";
      if(isOpen && !openedByPointer){
        closeMega();
      } else {
        openMega(name);
        openedByPointer = false;
      }
    });
  });

  if(header){
    header.addEventListener("pointerenter", function(){
      window.clearTimeout(menuTimer);
    });
    header.addEventListener("pointerleave", function(){
      if(!isDesktop()) return;
      window.clearTimeout(menuTimer);
      menuTimer = window.setTimeout(closeMega, 170);
    });
  }

  if(mobileToggle){
    mobileToggle.addEventListener("click", function(){
      if(document.body.classList.contains("drawer-open")) closeDrawer();
      else openDrawer();
    });
  }

  if(langButton && langPopover){
    langButton.addEventListener("click", function(event){
      event.stopPropagation();
      var willOpen = langPopover.hidden;
      closeMega();
      langPopover.hidden = !willOpen;
      langButton.setAttribute("aria-expanded", willOpen ? "true" : "false");
    });
    langOptions.forEach(function(option){
      option.addEventListener("click", function(){
        var language = option.getAttribute("data-lang") || "";
        langOptions.forEach(function(item){
          var active = item === option;
          item.classList.toggle("active", active);
          item.setAttribute("aria-selected", active ? "true" : "false");
        });
        if(langLabel) langLabel.textContent = language;
        if(langButton){
          langButton.setAttribute("aria-label", "切换语言：" + language);
          langButton.setAttribute("title", "切换语言：" + language);
        }
        closeLang();
        showToast("原型演示：已切换为 " + language + "（页面翻译将在正式站点接入）");
      });
    });
  }

  document.addEventListener("click", function(event){
    if(langPopover && !langPopover.hidden && !event.target.closest(".lang-wrap")) closeLang();

    var link = event.target.closest("[data-link]");
    if(link){
      event.preventDefault();
      var label = link.getAttribute("data-link") || link.textContent.trim();
      showToast("原型演示：跳转到「" + label + "」");
      closeMega();
      closeDrawer();
      return;
    }

    var openButton = event.target.closest("[data-open-menu]");
    if(openButton){
      event.preventDefault();
      var name = openButton.getAttribute("data-open-menu");
      if(isDesktop()){
        openMega(name);
      } else {
        openDrawer();
        var mobileTrigger = Array.prototype.slice.call(document.querySelectorAll(".mobile-trigger")).find(function(item){
          return item.textContent.trim() === document.querySelector('[data-menu="' + name + '"]').textContent.trim();
        });
        if(mobileTrigger) mobileTrigger.click();
      }
      return;
    }

    var demoAction = event.target.closest("[data-demo-action]");
    if(demoAction){
      event.preventDefault();
      showToast("原型演示：" + demoAction.getAttribute("data-demo-action"));
      closeMega();
      closeDrawer();
      return;
    }

    if(header && !event.target.closest("#siteHeader") && !event.target.closest("#mobileDrawer")){
      closeMega();
    }
  });

  document.addEventListener("keydown", function(event){
    if(event.key === "Escape"){
      closeMega();
      closeDrawer();
      closeLang();
    }
  });

  window.addEventListener("resize", function(){
    if(isDesktop()) closeDrawer();
    else closeMega();
  });

  buildMobileMenu();
})();
