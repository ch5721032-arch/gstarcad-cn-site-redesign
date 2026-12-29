(function(){
  var navItems = Array.prototype.slice.call(document.querySelectorAll(".nav-item.has-mega"));
  var mobileToggle = document.getElementById("mobileToggle");
  var siteHeader = document.getElementById("siteHeader");
  var protoButtons = Array.prototype.slice.call(document.querySelectorAll(".proto-tabs [data-scroll]"));
  var anchorLinks = Array.prototype.slice.call(document.querySelectorAll(".product-anchor a[href^='#']"));
  var sectionIds = ["overview", "why", "whats-new", "licensing", "faq"];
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

  /* ---------- FAQ accordion ---------- */
  Array.prototype.slice.call(document.querySelectorAll(".faq-question")).forEach(function(button){
    button.addEventListener("click", function(){
      var item = button.closest(".faq-item");
      if(!item) return;
      var open = !item.classList.contains("open");
      item.classList.toggle("open", open);
      button.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });

  /* ---------- 02 Why GstarCAD tabs ---------- */
  var whyTabs = Array.prototype.slice.call(document.querySelectorAll("[data-why]"));
  var whyPanels = Array.prototype.slice.call(document.querySelectorAll("[data-why-panel]"));
  whyTabs.forEach(function(tab){
    tab.addEventListener("click", function(){
      var key = tab.getAttribute("data-why");
      whyTabs.forEach(function(item){
        var on = item === tab;
        item.classList.toggle("on", on);
        item.setAttribute("aria-selected", on ? "true" : "false");
      });
      whyPanels.forEach(function(panel){
        panel.classList.toggle("on", panel.getAttribute("data-why-panel") === key);
      });
    });
  });

  /* ---------- 03 Additional Notes (hover or click to expand; close button / Esc to close) ---------- */
  (function(){
    var card = document.querySelector("[data-notes-card]");
    var button = document.getElementById("notesBtn");
    var pop = document.getElementById("perfNotes");
    var closeBtn = document.getElementById("notesClose");
    if(!card || !button || !pop) return;

    var pinned = false;
    var timer = null;

    function open(){
      card.classList.add("notes-open");
      button.setAttribute("aria-expanded", "true");
      pop.setAttribute("aria-hidden", "false");
    }

    function close(){
      pinned = false;
      window.clearTimeout(timer);
      card.classList.remove("notes-open");
      button.setAttribute("aria-expanded", "false");
      pop.setAttribute("aria-hidden", "true");
    }

    function delayedClose(){
      window.clearTimeout(timer);
      timer = window.setTimeout(function(){
        if(!pinned) close();
      }, 170);
    }

    button.addEventListener("mouseenter", function(){
      window.clearTimeout(timer);
      open();
    });
    button.addEventListener("mouseleave", delayedClose);
    pop.addEventListener("mouseenter", function(){
      window.clearTimeout(timer);
    });
    pop.addEventListener("mouseleave", delayedClose);

    button.addEventListener("click", function(event){
      event.stopPropagation();
      if(card.classList.contains("notes-open") && pinned){
        close();
      } else {
        pinned = true;
        open();
      }
    });

    if(closeBtn){
      closeBtn.addEventListener("click", function(event){
        event.stopPropagation();
        close();
      });
    }

    document.addEventListener("click", function(event){
      if(!pop.contains(event.target) && !button.contains(event.target)) close();
    });

    document.addEventListener("keydown", function(event){
      if(event.key === "Escape") close();
    });
  })();

  /* ---------- 04 Release highlights ---------- */
  (function(){
    var data = window.GSTAR_RELEASE_DATA;
    var cdn = window.GSTAR_RELEASE_CDN || "";
    var viewport = document.getElementById("releaseViewport");
    var grid = document.getElementById("releaseGrid");
    var shell = document.getElementById("releaseShell");
    var rail = document.getElementById("releaseRail");
    var railThumb = document.getElementById("releaseThumb");
    var toggle = document.getElementById("releaseToggle");
    var toggleLabel = toggle ? toggle.querySelector(".release-toggle-label") : null;
    var yearTitle = document.getElementById("releaseYearTitle");
    var tabs = Array.prototype.slice.call(document.querySelectorAll(".version-tabs [data-version]"));
    var modal = document.getElementById("releaseModal");
    var modalStage = document.getElementById("releaseModalStage");
    var modalYear = document.getElementById("releaseModalYear");
    var modalTitle = document.getElementById("releaseModalTitle");
    var modalDesc = document.getElementById("releaseModalDesc");
    if(!data || !grid || !viewport) return;

    var state = {year:"2027", expanded:false};
    var currentItems = [];
    var lastFocus = null;

    function esc(value){
      return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    function pad(n){
      return n < 10 ? "0" + n : String(n);
    }

    function cardHtml(item, index){
      var isVideo = !!item.v;
      var thumb = cdn + item.p;
      var icon = isVideo ? "i-play" : "i-image";
      return '' +
        '<article class="release-card" role="button" tabindex="0" data-index="' + index + '" aria-label="' + esc(item.t) + '">' +
          '<span class="release-thumb">' +
            '<img src="' + esc(thumb) + '" alt="" loading="lazy" draggable="false">' +
            '<span class="release-play"><svg class="icon"><use href="#' + icon + '"/></svg></span>' +
            '<span class="release-kind">' + (isVideo ? "VIDEO" : "PREVIEW") + '</span>' +
          '</span>' +
          '<div class="release-body">' +
            '<span class="release-no">' + pad(index + 1) + '</span>' +
            '<h3>' + esc(item.t) + '</h3>' +
            '<p>' + esc(item.d) + '</p>' +
          '</div>' +
        '</article>';
    }

    function resetToggle(){
      state.expanded = false;
      viewport.classList.remove("expanded");
      viewport.style.height = "";
      viewport.scrollTop = 0;
      shell.classList.remove("scrollable");
      if(toggle){
        toggle.classList.remove("on");
        toggle.setAttribute("aria-expanded", "false");
        if(toggleLabel) toggleLabel.textContent = "Show All Updates";
      }
    }

    function render(){
      currentItems = data[state.year] || [];
      grid.innerHTML = currentItems.map(cardHtml).join("");
      if(yearTitle) yearTitle.textContent = state.year;
      resetToggle();
    }

    function visibleColumns(){
      var cols = window.getComputedStyle(grid).gridTemplateColumns;
      return cols && cols !== "none" ? cols.split(" ").filter(Boolean).length : 1;
    }

    function firstSixHeight(){
      var cols = Math.max(1, visibleColumns());
      var cards = grid.children;
      var gap = parseFloat(window.getComputedStyle(grid).rowGap) || 14;
      var rows = Math.ceil(6 / cols);
      var total = 0;
      for(var r = 0; r < rows; r++){
        var rowMax = 0;
        for(var c = 0; c < cols; c++){
          var card = cards[r * cols + c];
          if(card) rowMax = Math.max(rowMax, card.offsetHeight);
        }
        total += rowMax;
        if(r < rows - 1) total += gap;
      }
      return total;
    }

    function railMetrics(){
      var track = rail.clientHeight;
      var th = Math.max(46, Math.round(track * (viewport.clientHeight / viewport.scrollHeight)));
      th = Math.min(th, track);
      return {track:track, thumb:th};
    }

    function updateRail(){
      var scrollable = state.expanded && viewport.scrollHeight > viewport.clientHeight + 2;
      shell.classList.toggle("scrollable", scrollable);
      if(!scrollable) return;
      var m = railMetrics();
      railThumb.style.height = m.thumb + "px";
      var maxTop = Math.max(0, m.track - m.thumb);
      var maxScroll = Math.max(1, viewport.scrollHeight - viewport.clientHeight);
      railThumb.style.top = Math.round((viewport.scrollTop / maxScroll) * maxTop) + "px";
    }

    function expand(){
      viewport.style.height = firstSixHeight() + "px";
      viewport.classList.add("expanded");
      state.expanded = true;
      if(toggle){
        toggle.classList.add("on");
        toggle.setAttribute("aria-expanded", "true");
        if(toggleLabel) toggleLabel.textContent = "Show Less";
      }
      updateRail();
    }

    function collapse(){
      resetToggle();
    }

    if(toggle){
      toggle.addEventListener("click", function(){
        if(state.expanded) collapse(); else expand();
      });
    }

    viewport.addEventListener("scroll", updateRail, {passive:true});

    /* custom draggable scrollbar (far right of the expanded area) */
    (function(){
      if(!rail || !railThumb) return;
      var drag = null;

      railThumb.addEventListener("pointerdown", function(event){
        event.preventDefault();
        event.stopPropagation();
        var m = railMetrics();
        drag = {
          startY: event.clientY,
          startTop: parseFloat(railThumb.style.top) || 0,
          track: Math.max(1, m.track - m.thumb)
        };
        railThumb.classList.add("dragging");
        if(railThumb.setPointerCapture) railThumb.setPointerCapture(event.pointerId);
      });

      railThumb.addEventListener("pointermove", function(event){
        if(!drag) return;
        var top = Math.min(drag.track, Math.max(0, drag.startTop + (event.clientY - drag.startY)));
        var maxScroll = Math.max(1, viewport.scrollHeight - viewport.clientHeight);
        viewport.scrollTop = (top / drag.track) * maxScroll;
        updateRail();
      });

      function endDrag(event){
        if(!drag) return;
        drag = null;
        railThumb.classList.remove("dragging");
        if(event && railThumb.releasePointerCapture && event.pointerId !== undefined){
          try{ railThumb.releasePointerCapture(event.pointerId); }catch(err){}
        }
      }

      railThumb.addEventListener("pointerup", endDrag);
      railThumb.addEventListener("pointercancel", endDrag);

      rail.addEventListener("pointerdown", function(event){
        if(event.target === railThumb) return;
        var m = railMetrics();
        var rect = rail.getBoundingClientRect();
        var track = Math.max(1, m.track - m.thumb);
        var top = Math.min(track, Math.max(0, event.clientY - rect.top - m.thumb / 2));
        var maxScroll = Math.max(1, viewport.scrollHeight - viewport.clientHeight);
        viewport.scrollTop = (top / track) * maxScroll;
        updateRail();
      });
    })();

    window.addEventListener("resize", function(){
      if(state.expanded){
        viewport.style.height = firstSixHeight() + "px";
      }
      updateRail();
    });

    /* year tabs */
    tabs.forEach(function(tab){
      tab.addEventListener("click", function(){
        var year = tab.getAttribute("data-version");
        if(year === state.year) return;
        state.year = year;
        tabs.forEach(function(item){
          var on = item === tab;
          item.classList.toggle("on", on);
          item.setAttribute("aria-selected", on ? "true" : "false");
        });
        render();
      });
    });

    /* in-page media modal */
    function openModal(index){
      var item = currentItems[index];
      if(!item || !modal || !modalStage) return;
      lastFocus = document.activeElement;
      modalStage.innerHTML = "";

      if(item.v){
        var video = document.createElement("video");
        video.src = cdn + item.v;
        video.poster = cdn + item.p;
        video.controls = true;
        video.autoplay = true;
        video.playsInline = true;
        video.preload = "metadata";
        video.setAttribute("playsinline", "");
        video.addEventListener("error", function(){
          modalStage.innerHTML = '<div class="release-media-error"><span>The video could not be loaded here. Watch it on the official GstarCAD feature page.</span><a href="https://www.gstarcad.net/cad/feature-new/" target="_blank" rel="noopener">Open feature page &nearr;</a></div>';
        });
        modalStage.appendChild(video);
      } else {
        var img = document.createElement("img");
        img.src = cdn + item.p;
        img.alt = item.t;
        modalStage.appendChild(img);
      }

      if(modalYear) modalYear.textContent = "GSTARCAD " + state.year + "  \u00b7  RELEASE HIGHLIGHT " + pad(index + 1);
      if(modalTitle) modalTitle.textContent = item.t;
      if(modalDesc) modalDesc.textContent = item.d;
      modal.classList.add("open");
      modal.setAttribute("aria-hidden", "false");
      document.body.classList.add("modal-open");
      var closeButton = modal.querySelector(".release-modal-close");
      if(closeButton) closeButton.focus();
    }

    function closeModal(){
      if(!modal || !modal.classList.contains("open")) return;
      var video = modalStage.querySelector("video");
      if(video){
        try{ video.pause(); }catch(err){}
        video.removeAttribute("src");
        try{ video.load(); }catch(err){}
      }
      modalStage.innerHTML = "";
      modal.classList.remove("open");
      modal.setAttribute("aria-hidden", "true");
      document.body.classList.remove("modal-open");
      if(lastFocus && lastFocus.focus) lastFocus.focus();
    }

    grid.addEventListener("click", function(event){
      var card = event.target.closest(".release-card");
      if(!card) return;
      openModal(parseInt(card.getAttribute("data-index"), 10));
    });

    grid.addEventListener("keydown", function(event){
      if(event.key !== "Enter" && event.key !== " " && event.key !== "Spacebar") return;
      var card = event.target.closest(".release-card");
      if(!card) return;
      event.preventDefault();
      openModal(parseInt(card.getAttribute("data-index"), 10));
    });

    if(modal){
      Array.prototype.slice.call(modal.querySelectorAll("[data-close]")).forEach(function(el){
        el.addEventListener("click", closeModal);
      });
      document.addEventListener("keydown", function(event){
        if(event.key === "Escape") closeModal();
      });
    }

    render();
  })();

  updateActiveSection();
})();
