(function(){
  var navItems = Array.prototype.slice.call(document.querySelectorAll(".nav-item.has-mega"));
  var mobileToggle = document.getElementById("mobileToggle");
  var siteHeader = document.getElementById("siteHeader");
  var protoButtons = Array.prototype.slice.call(document.querySelectorAll(".proto-tabs [data-scroll]"));
  var anchorLinks = Array.prototype.slice.call(document.querySelectorAll(".product-anchor a[href^='#']"));
  var sectionIds = ["overview", "whats-new", "switch"];
  var slotToggle = document.getElementById("slotToggle");

  function isDesktop(){
    return window.matchMedia("(min-width: 992px)").matches;
  }

  function closeAllMenus(except){
    navItems.forEach(function(item){
      if(item === except) return;
      item.classList.remove("open");
      var link = item.querySelector(".nav-link");
      if(link) link.setAttribute("aria-expanded", "false");
    });
  }

  function openMenu(item){
    closeAllMenus(item);
    item.classList.add("open");
    var link = item.querySelector(".nav-link");
    if(link) link.setAttribute("aria-expanded", "true");
  }

  navItems.forEach(function(item){
    var link = item.querySelector(".nav-link");
    var timer = null;

    item.addEventListener("mouseenter", function(){
      if(!isDesktop()) return;
      clearTimeout(timer);
      openMenu(item);
    });

    item.addEventListener("mouseleave", function(){
      if(!isDesktop()) return;
      clearTimeout(timer);
      timer = setTimeout(function(){
        item.classList.remove("open");
        if(link) link.setAttribute("aria-expanded", "false");
      }, 140);
    });

    if(link){
      link.addEventListener("click", function(event){
        if(isDesktop()) return;
        event.preventDefault();
        if(item.classList.contains("open")){
          item.classList.remove("open");
          link.setAttribute("aria-expanded", "false");
        } else {
          openMenu(item);
        }
      });
    }
  });

  document.addEventListener("click", function(event){
    if(!event.target.closest(".nav-item.has-mega")) closeAllMenus(null);
  });

  document.addEventListener("keydown", function(event){
    if(event.key !== "Escape") return;
    closeAllMenus(null);
    document.body.classList.remove("nav-open");
    if(mobileToggle){
      mobileToggle.setAttribute("aria-expanded", "false");
      var use = mobileToggle.querySelector("use");
      if(use) use.setAttribute("href", "#i-menu");
    }
  });

  if(mobileToggle){
    mobileToggle.addEventListener("click", function(){
      var open = document.body.classList.toggle("nav-open");
      mobileToggle.setAttribute("aria-expanded", open ? "true" : "false");
      var use = mobileToggle.querySelector("use");
      if(use) use.setAttribute("href", open ? "#i-close" : "#i-menu");
    });
  }

  function scrollToTarget(selector){
    var target = document.querySelector(selector);
    if(!target) return;
    target.scrollIntoView({behavior:"smooth", block:"start"});
  }

  protoButtons.forEach(function(button){
    button.addEventListener("click", function(){
      scrollToTarget(button.getAttribute("data-scroll"));
    });
  });

  function updateActiveSection(){
    var offset = 150;
    var currentId = sectionIds[0];

    sectionIds.forEach(function(id){
      var section = document.getElementById(id);
      if(!section) return;
      if(section.getBoundingClientRect().top <= offset){
        currentId = id;
      }
    });

    protoButtons.forEach(function(button){
      button.classList.toggle("on", button.getAttribute("data-scroll") === "#" + currentId);
    });

    anchorLinks.forEach(function(link){
      link.classList.toggle("active", link.getAttribute("href") === "#" + currentId);
    });
  }

  var ticking = false;
  window.addEventListener("scroll", function(){
    if(siteHeader) siteHeader.classList.toggle("scrolled", window.scrollY > 8);
    if(ticking) return;
    ticking = true;
    window.requestAnimationFrame(function(){
      updateActiveSection();
      ticking = false;
    });
  }, {passive:true});

  if(slotToggle){
    slotToggle.addEventListener("click", function(){
      var on = document.body.classList.toggle("show-slots");
      slotToggle.classList.toggle("is-on", on);
      slotToggle.setAttribute("aria-pressed", on ? "true" : "false");
      slotToggle.textContent = on ? "CMS slots on" : "CMS slots";
    });
  }

  document.addEventListener("click", function(event){
    var versionButton = event.target.closest("[data-version]");
    if(versionButton){
      var version = versionButton.getAttribute("data-version");
      var versionGroup = versionButton.closest(".version-tabs") || document;
      Array.prototype.slice.call(versionGroup.querySelectorAll("[data-version]")).forEach(function(item){
        var on = item === versionButton;
        item.classList.toggle("on", on);
        item.setAttribute("aria-selected", on ? "true" : "false");
      });
      Array.prototype.slice.call(document.querySelectorAll("[data-version-panel]")).forEach(function(panel){
        panel.classList.toggle("active", panel.getAttribute("data-version-panel") === version);
      });
      return;
    }

    var faqButton = event.target.closest(".faq-question");
    if(faqButton){
      var item = faqButton.closest(".faq-item");
      if(!item) return;
      var open = !item.classList.contains("open");
      item.classList.toggle("open", open);
      faqButton.setAttribute("aria-expanded", open ? "true" : "false");
    }
  });

  updateActiveSection();
})();
