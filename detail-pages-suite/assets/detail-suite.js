(function(){
  var pages = Array.prototype.slice.call(document.querySelectorAll(".page"));
  var pageTabs = Array.prototype.slice.call(document.querySelectorAll("[data-page-tab]"));
  var pageLinks = Array.prototype.slice.call(document.querySelectorAll("[data-page]"));
  var mobileToggle = document.getElementById("mobileToggle");
  var siteHeader = document.getElementById("siteHeader");
  var slotToggle = document.getElementById("slotToggle");

  function showPage(id, updateHash){
    var target = document.getElementById("page-" + id) || document.getElementById("page-industry");
    if(!target) return;
    pages.forEach(function(page){
      page.classList.toggle("active", page === target);
    });
    pageTabs.forEach(function(button){
      button.classList.toggle("on", button.getAttribute("data-page-tab") === target.id.replace("page-", ""));
    });
    if(updateHash !== false){
      history.replaceState(null, "", "#" + target.id.replace("page-", ""));
    }
    document.body.classList.remove("nav-open");
    if(mobileToggle){
      mobileToggle.setAttribute("aria-expanded", "false");
      var menuUse = mobileToggle.querySelector("use");
      if(menuUse) menuUse.setAttribute("href", "#i-menu");
    }
    window.scrollTo({top:0, behavior:updateHash === false ? "auto" : "smooth"});
  }

  pageTabs.forEach(function(button){
    button.addEventListener("click", function(){
      showPage(button.getAttribute("data-page-tab"));
    });
  });

  pageLinks.forEach(function(link){
    link.addEventListener("click", function(event){
      var page = link.getAttribute("data-page");
      if(!page) return;
      event.preventDefault();
      showPage(page);
    });
  });

  if(mobileToggle){
    mobileToggle.addEventListener("click", function(){
      var open = document.body.classList.toggle("nav-open");
      mobileToggle.setAttribute("aria-expanded", open ? "true" : "false");
      var use = mobileToggle.querySelector("use");
      if(use) use.setAttribute("href", open ? "#i-close" : "#i-menu");
    });
  }

  document.addEventListener("keydown", function(event){
    if(event.key !== "Escape") return;
    document.body.classList.remove("nav-open");
    if(mobileToggle){
      mobileToggle.setAttribute("aria-expanded", "false");
      var use = mobileToggle.querySelector("use");
      if(use) use.setAttribute("href", "#i-menu");
    }
  });

  window.addEventListener("scroll", function(){
    if(siteHeader) siteHeader.classList.toggle("scrolled", window.scrollY > 8);
  }, {passive:true});

  if(slotToggle){
    slotToggle.addEventListener("click", function(){
      var on = document.body.classList.toggle("show-slots");
      slotToggle.classList.toggle("is-on", on);
      slotToggle.setAttribute("aria-pressed", on ? "true" : "false");
      slotToggle.textContent = on ? "CMS slots on" : "CMS slots";
    });
  }

  Array.prototype.slice.call(document.querySelectorAll(".copy")).forEach(function(button){
    button.addEventListener("click", function(){
      var code = button.parentElement.querySelector("code");
      if(!code) return;
      var text = code.textContent;
      function showCopied(){
        var original = button.textContent;
        button.textContent = "Copied";
        setTimeout(function(){ button.textContent = original; }, 1200);
      }
      if(navigator.clipboard && navigator.clipboard.writeText){
        navigator.clipboard.writeText(text).then(showCopied).catch(showCopied);
      } else {
        showCopied();
      }
    });
  });

  Array.prototype.slice.call(document.querySelectorAll(".feedback button")).forEach(function(button){
    button.addEventListener("click", function(){
      var group = button.closest(".feedback");
      var result = group.parentElement.querySelector(".feedback-result");
      Array.prototype.slice.call(group.querySelectorAll("button")).forEach(function(item){
        item.classList.toggle("selected", item === button);
      });
      if(result){
        result.textContent = button.getAttribute("data-feedback") === "yes"
          ? "Thanks. Your feedback helps us improve this article."
          : "Thanks. We will use your feedback to improve this article.";
      }
    });
  });

  Array.prototype.slice.call(document.querySelectorAll(".chapter")).forEach(function(chapter){
    chapter.addEventListener("click", function(){
      Array.prototype.slice.call(document.querySelectorAll(".chapter")).forEach(function(item){
        item.classList.toggle("active", item === chapter);
      });
    });
  });

  var initial = location.hash ? location.hash.replace("#", "") : "industry";
  showPage(initial, false);
})();
