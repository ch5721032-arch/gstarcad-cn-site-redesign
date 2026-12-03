(function(){
  var items = Array.prototype.slice.call(document.querySelectorAll(".nav-item.has-mega"));
  var mobileToggle = document.getElementById("mobileToggle");
  var header = document.getElementById("siteHeader");

  function isDesktop(){ return window.matchMedia("(min-width: 992px)").matches; }
  function closeAll(except){
    items.forEach(function(item){
      if(item === except) return;
      item.classList.remove("open");
      var link = item.querySelector(".nav-link");
      if(link) link.setAttribute("aria-expanded","false");
    });
  }
  function openItem(item){
    closeAll(item);
    item.classList.add("open");
    var link = item.querySelector(".nav-link");
    if(link) link.setAttribute("aria-expanded","true");
  }

  items.forEach(function(item){
    var link = item.querySelector(".nav-link");
    var timer = null;
    item.addEventListener("mouseenter", function(){
      if(!isDesktop()) return;
      clearTimeout(timer);
      openItem(item);
    });
    item.addEventListener("mouseleave", function(){
      if(!isDesktop()) return;
      clearTimeout(timer);
      timer = setTimeout(function(){
        item.classList.remove("open");
        if(link) link.setAttribute("aria-expanded","false");
      }, 140);
    });
    if(link){
      link.addEventListener("click", function(e){
        e.preventDefault();
        if(isDesktop()) return;
        if(item.classList.contains("open")){
          item.classList.remove("open");
          link.setAttribute("aria-expanded","false");
        } else {
          openItem(item);
        }
      });
    }
  });

  document.addEventListener("click", function(e){
    if(!e.target.closest(".nav-item.has-mega")) closeAll(null);
  });
  document.addEventListener("keydown", function(e){
    if(e.key === "Escape"){
      closeAll(null);
      document.body.classList.remove("nav-open");
      if(mobileToggle) mobileToggle.setAttribute("aria-expanded","false");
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

  window.addEventListener("scroll", function(){
    if(header) header.classList.toggle("scrolled", window.scrollY > 8);
  }, {passive:true});

  var first = items[0];
  if(first && isDesktop()){
    first.classList.add("open");
    var firstLink = first.querySelector(".nav-link");
    if(firstLink) firstLink.setAttribute("aria-expanded","true");
  }
})();
