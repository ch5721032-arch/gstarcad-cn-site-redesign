(function () {
  /* ---------- About Our Company modal ---------- */
  var modal = document.getElementById("aboutCompanyModal");
  var openBtn = document.getElementById("aboutCompanyBtn");
  var lastFocus = null;

  function openModal() {
    if (!modal) return;
    lastFocus = document.activeElement;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("about-modal-open");
    var closeBtn = modal.querySelector(".about-modal-close");
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    if (!modal || !modal.classList.contains("is-open")) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("about-modal-open");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  if (openBtn) openBtn.addEventListener("click", openModal);
  if (modal) {
    Array.prototype.slice.call(modal.querySelectorAll("[data-about-close]")).forEach(function (el) {
      el.addEventListener("click", closeModal);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeModal();
    });
  }

  /* ---------- Global events (all event stories from gstarcad.net/news/) ---------- */
  var events = window.GSTAR_EVENTS || [];
  var grid = document.getElementById("eventsGrid");
  var filters = document.getElementById("eventFilters");
  var countEl = document.getElementById("eventsCount");
  if (!grid || !filters || !events.length) return;

  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var activeYear = "all";
  var cards = [];

  function esc(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function dateBits(iso) {
    var parts = iso.split("-");
    return {
      day: parts[2],
      label: MONTHS[parseInt(parts[1], 10) - 1] + " " + parts[0],
      year: parts[0]
    };
  }

  function cardHtml(e) {
    var d = dateBits(e.date);
    var img = esc(encodeURI(e.img));
    var link = esc(e.link);
    return '' +
      '<article class="event-card" data-year="' + esc(e.year) + '">' +
        '<a class="event-thumb" href="' + link + '" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true">' +
          '<img src="' + img + '" alt="" loading="lazy" draggable="false">' +
          '<span class="event-date"><b>' + esc(d.day) + '</b><span>' + esc(d.label) + '</span></span>' +
          '<span class="event-type">EVENT</span>' +
        '</a>' +
        '<div class="event-body">' +
          '<div class="event-meta">' +
            '<span class="event-loc"><svg class="icon"><use href="#i-pin"/></svg>' + esc(e.location) + '</span>' +
            '<span>' + esc(d.year) + '</span>' +
          '</div>' +
          '<h3><a href="' + link + '" target="_blank" rel="noopener">' + esc(e.title) + '</a></h3>' +
          '<p>' + esc(e.excerpt) + '</p>' +
          '<a class="event-link" href="' + link + '" target="_blank" rel="noopener">Read the event story <svg class="icon"><use href="#i-arrow"/></svg></a>' +
        '</div>' +
      '</article>';
  }

  grid.innerHTML = events.map(cardHtml).join("");
  cards = Array.prototype.slice.call(grid.querySelectorAll(".event-card"));
  Array.prototype.slice.call(grid.querySelectorAll(".event-thumb img")).forEach(function (img) {
    img.addEventListener("error", function () { img.style.display = "none"; });
  });

  /* year filter buttons, newest first */
  var years = [];
  events.forEach(function (e) {
    if (years.indexOf(e.year) === -1) years.push(e.year);
  });

  function buildFilter(value, label) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "event-filter" + (value === "all" ? " is-active" : "");
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", value === "all" ? "true" : "false");
    btn.setAttribute("data-year", value);
    btn.textContent = label;
    btn.addEventListener("click", function () {
      activeYear = value;
      applyFilter();
    });
    return btn;
  }

  filters.appendChild(buildFilter("all", "All events"));
  years.forEach(function (y) { filters.appendChild(buildFilter(y, y)); });

  function applyFilter() {
    var shown = 0;
    cards.forEach(function (card) {
      var hide = activeYear !== "all" && card.getAttribute("data-year") !== activeYear;
      card.classList.toggle("is-hidden", hide);
      if (!hide) shown += 1;
    });
    Array.prototype.slice.call(filters.querySelectorAll(".event-filter")).forEach(function (btn) {
      var on = btn.getAttribute("data-year") === activeYear;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-selected", on ? "true" : "false");
    });
    if (countEl) {
      countEl.textContent = activeYear === "all"
        ? events.length + " events · " + years[years.length - 1] + "–" + years[0]
        : shown + (shown === 1 ? " event" : " events") + " in " + activeYear;
    }
  }

  applyFilter();
})();
