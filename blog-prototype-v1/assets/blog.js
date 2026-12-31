(function () {
  "use strict";

  var PAGE_SIZE = 5;
  var categories = ["All", "GstarCAD", "GstarBIM", "GstarRender", "DWG FastView", "Industry Insights"];
  var posts = [
    { id: "1", title: "GstarCAD 2027: Faster by Core, Smarter by AI", category: "GstarCAD", date: "Dec 29, 2026", readTime: 6, theme: "cad", word: "CAD", excerpt: "A closer look at the drafting, automation and AI-assisted workflows that make GstarCAD 2027 our fastest release yet." },
    { id: "2", title: "10 AutoCAD Alternatives for Design Teams in 2026 (Free & Paid)", category: "Industry Insights", date: "Dec 23, 2026", readTime: 9, theme: "insight", word: "10", excerpt: "Compare DWG compatibility, licensing, collaboration and total cost across ten CAD options for professional teams." },
    { id: "3", title: "GstarBIM 2027: From Concept Model to Construction Documentation", category: "GstarBIM", date: "Dec 18, 2026", readTime: 7, theme: "bim", word: "BIM", excerpt: "How an integrated BIM workflow keeps architecture, structure and documentation connected from day one." },
    { id: "4", title: "DWG Compatibility Checklist for Distributed Engineering Teams", category: "GstarCAD", date: "Dec 12, 2026", readTime: 5, theme: "cad", word: "DWG", excerpt: "Practical checks for sharing drawings across offices, suppliers and older CAD versions without losing data." },
    { id: "5", title: "How AI Rendering Speeds Up Design Reviews", category: "GstarRender", date: "Dec 8, 2026", readTime: 5, theme: "render", word: "AI", excerpt: "Turn sketches and reference images into photorealistic visuals that help stakeholders decide faster." },
    { id: "6", title: "IFC Interoperability: A Practical Guide for Model Exchange", category: "GstarBIM", date: "Dec 2, 2026", readTime: 6, theme: "bim", word: "IFC", excerpt: "What to verify before exchanging IFC models between architecture, engineering and construction teams." },
    { id: "7", title: "Point Cloud to CAD: A Workflow for Renovation Projects", category: "GstarCAD", date: "Nov 26, 2026", readTime: 6, theme: "cad", word: "3D", excerpt: "A step-by-step approach to turning site scans into accurate as-built drawings for renovation work." },
    { id: "8", title: "DWG Viewing on Site: Tips for Mobile and Web Collaboration", category: "DWG FastView", date: "Nov 20, 2026", readTime: 4, theme: "dwg", word: "WEB", excerpt: "Give project teams fast access to drawings, markups and revisions wherever the work happens." },
    { id: "9", title: "Mechanical Drafting Standards: What to Automate First", category: "GstarCAD", date: "Nov 14, 2026", readTime: 5, theme: "cad", word: "MECH", excerpt: "From layers and title blocks to parts libraries, here is where automation delivers the fastest payback." },
    { id: "10", title: "Perpetual vs Subscription CAD Licensing: A Buyer's Guide", category: "Industry Insights", date: "Nov 8, 2026", readTime: 5, theme: "insight", word: "ROI", excerpt: "Understand cash flow, upgrade paths and team flexibility before choosing a CAD licensing model." },
    { id: "11", title: "BIM World Munich 2026: Key Takeaways from Gstarsoft", category: "Industry Insights", date: "Nov 2, 2026", readTime: 4, theme: "insight", word: "BIM", excerpt: "Highlights from our conversations on connected CAD, BIM, AI visualization and cloud collaboration." },
    { id: "12", title: "From Sketch to Presentation: A Faster Rendering Workflow", category: "GstarRender", date: "Oct 27, 2026", readTime: 5, theme: "render", word: "AI", excerpt: "How designers can explore more options and produce client-ready visuals earlier in the project." },
    { id: "13", title: "DWG FastView Plus: Comparing Drawing Revisions at a Glance", category: "DWG FastView", date: "Oct 20, 2026", readTime: 4, theme: "dwg", word: "DWG", excerpt: "Use side-by-side comparison to spot changed geometry, dimensions and annotations before construction." },
    { id: "14", title: "GstarCAD Cloud: Real-Time Collaboration for Project Teams", category: "GstarCAD", date: "Oct 14, 2026", readTime: 5, theme: "cad", word: "CLOUD", excerpt: "What changes when reviewers, engineers and drafters work from the same browser-based drawing?" },
    { id: "15", title: "Building a BIM Standards Library That Teams Actually Use", category: "GstarBIM", date: "Oct 6, 2026", readTime: 6, theme: "bim", word: "BIM", excerpt: "A practical framework for templates, families, naming rules and quality checks in everyday BIM projects." }
  ];

  var state = { category: "All", query: "", page: 1 };
  var $ = function (id) { return document.getElementById(id); };
  var articleList = $("articleList");
  var emptyState = $("emptyState");
  var pagination = $("pagination");
  var resultCount = $("resultCount");
  var clearFilter = $("clearFilter");
  var categoryList = $("categoryList");
  var searchInput = $("searchInput");
  var pageNumbers = $("pageNumbers");
  var pagePrev = $("pagePrev");
  var pageNext = $("pageNext");
  var paginationTotal = $("paginationTotal");
  var toast = $("toast");
  var toastTimer = null;
  var mobileDrawer = $("mobileDrawer");
  var mobileToggle = $("mobileToggle");

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function catClass(category) {
    return "cat-" + category.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toast.classList.remove("show"); }, 2800);
  }

  function countFor(category) {
    return category === "All" ? posts.length : posts.filter(function (p) { return p.category === category; }).length;
  }

  function renderCategories() {
    categoryList.innerHTML = categories.map(function (category) {
      var active = state.category === category ? " active" : "";
      return '<button type="button" class="category-btn' + active + '" data-category="' + esc(category) + '" aria-pressed="' + (state.category === category ? "true" : "false") + '"><span>' + esc(category) + '</span><span class="category-count">' + countFor(category) + '</span></button>';
    }).join("");
  }

  function filteredPosts() {
    var q = state.query.trim().toLowerCase();
    return posts.filter(function (post) {
      var matchesCategory = state.category === "All" || post.category === state.category;
      var haystack = (post.title + " " + post.excerpt + " " + post.category).toLowerCase();
      return matchesCategory && (!q || haystack.indexOf(q) !== -1);
    });
  }

  function postCard(post) {
    var title = esc(post.title);
    var cat = esc(post.category);
    var catCls = catClass(post.category);
    return '<article class="post-card">' +
      '<div class="post-content">' +
        '<div class="post-top"><span class="cat-pill ' + catCls + '">' + cat + '</span><span class="post-date">' + esc(post.date) + '</span></div>' +
        '<h3><a class="js-article" href="#article-' + post.id + '" data-title="' + title + '">' + title + '</a></h3>' +
        '<p class="post-excerpt">' + esc(post.excerpt) + '</p>' +
        '<div class="post-meta"><span>By Gstarsoft Editorial</span><span>' + post.readTime + ' min read</span>' +
          '<a class="read-link js-article" href="#article-' + post.id + '" data-title="' + title + '">Read article <svg class="icon"><use href="#i-arrow"/></svg></a>' +
        '</div>' +
      '</div>' +
      '<a class="post-thumb thumb-' + post.theme + ' js-article" href="#article-' + post.id + '" data-title="' + title + '" aria-label="Read ' + title + '">' +
        '<span class="thumb-label">' + cat + '</span><span class="thumb-word">' + esc(post.word) + '</span>' +
      '</a>' +
    '</article>';
  }

  function renderPagination(totalPages, totalItems) {
    pageNumbers.innerHTML = "";
    for (var i = 1; i <= totalPages; i += 1) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "page-number" + (i === state.page ? " active" : "");
      btn.setAttribute("data-page", String(i));
      btn.setAttribute("aria-label", "Page " + i);
      if (i === state.page) btn.setAttribute("aria-current", "page");
      btn.textContent = String(i);
      pageNumbers.appendChild(btn);
    }
    pagePrev.disabled = state.page <= 1;
    pageNext.disabled = state.page >= totalPages;
    paginationTotal.textContent = "Total: " + totalItems;
  }

  function render() {
    var list = filteredPosts();
    var totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    if (state.page > totalPages) state.page = totalPages;
    var start = (state.page - 1) * PAGE_SIZE;
    var pageItems = list.slice(start, start + PAGE_SIZE);

    articleList.innerHTML = pageItems.map(postCard).join("");
    resultCount.textContent = "Showing " + list.length + " article" + (list.length === 1 ? "" : "s");
    var isFiltered = state.category !== "All" || state.query.trim() !== "";
    clearFilter.hidden = !isFiltered;

    var hasItems = list.length > 0;
    articleList.hidden = !hasItems;
    emptyState.hidden = hasItems;
    pagination.hidden = !hasItems;
    if (hasItems) renderPagination(totalPages, list.length);
    renderCategories();
  }

  function resetFilters() {
    state.category = "All";
    state.query = "";
    state.page = 1;
    if (searchInput) searchInput.value = "";
    render();
  }

  function applySearch() {
    state.query = searchInput ? searchInput.value.trim() : "";
    state.category = "All";
    state.page = 1;
    render();
  }

  /* Category filter */
  categoryList.addEventListener("click", function (event) {
    var btn = event.target.closest("[data-category]");
    if (!btn) return;
    state.category = btn.getAttribute("data-category");
    state.page = 1;
    render();
  });

  /* Search */
  $("searchForm").addEventListener("submit", function (event) {
    event.preventDefault();
    applySearch();
    showToast(state.query ? 'Search results for "' + state.query + '"' : "Showing all articles");
    var target = document.getElementById("latestTitle");
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  searchInput.addEventListener("input", function () {
    if (searchInput.value.trim() === "" && state.query !== "") {
      state.query = "";
      state.page = 1;
      render();
    }
  });
  Array.prototype.slice.call(document.querySelectorAll("[data-search]")).forEach(function (btn) {
    btn.addEventListener("click", function () {
      searchInput.value = btn.getAttribute("data-search");
      applySearch();
      document.getElementById("latestTitle").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
  clearFilter.addEventListener("click", resetFilters);
  $("emptyReset").addEventListener("click", resetFilters);
  $("headerSearch").addEventListener("click", function () {
    document.querySelector(".blog-hero").scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(function () { searchInput.focus(); }, 250);
  });

  /* Pagination */
  pagePrev.addEventListener("click", function () {
    if (state.page > 1) {
      state.page -= 1;
      render();
      document.getElementById("latestTitle").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
  pageNext.addEventListener("click", function () {
    var totalPages = Math.max(1, Math.ceil(filteredPosts().length / PAGE_SIZE));
    if (state.page < totalPages) {
      state.page += 1;
      render();
      document.getElementById("latestTitle").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
  pageNumbers.addEventListener("click", function (event) {
    var btn = event.target.closest("[data-page]");
    if (!btn) return;
    state.page = Number(btn.getAttribute("data-page"));
    render();
    document.getElementById("latestTitle").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  /* Article cards: listing prototype has no detail template yet */
  document.addEventListener("click", function (event) {
    var link = event.target.closest(".js-article");
    if (!link) return;
    event.preventDefault();
    var title = link.getAttribute("data-title") || "this article";
    showToast('Article detail template is a separate page: "' + title + '"');
  });

  /* Newsletter form */
  var newsletterForm = $("newsletterForm");
  var workEmail = $("workEmail");
  var formError = $("formError");
  var newsletterSuccess = $("newsletterSuccess");
  newsletterForm.addEventListener("submit", function (event) {
    event.preventDefault();
    var valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(workEmail.value.trim());
    workEmail.classList.toggle("invalid", !valid);
    formError.hidden = valid;
    if (!valid) {
      workEmail.focus();
      return;
    }
    newsletterForm.hidden = true;
    newsletterSuccess.hidden = false;
    showToast("Thank you! You are now subscribed to the Gstarsoft newsletter.");
  });
  workEmail.addEventListener("input", function () {
    workEmail.classList.remove("invalid");
    formError.hidden = true;
  });

  /* Mobile drawer */
  function closeDrawer() {
    mobileDrawer.classList.remove("open");
    document.body.classList.remove("drawer-open");
    mobileToggle.setAttribute("aria-expanded", "false");
  }
  function openDrawer() {
    mobileDrawer.classList.add("open");
    document.body.classList.add("drawer-open");
    mobileToggle.setAttribute("aria-expanded", "true");
  }
  mobileToggle.addEventListener("click", function () {
    if (mobileDrawer.classList.contains("open")) closeDrawer(); else openDrawer();
  });
  $("mobileClose").addEventListener("click", closeDrawer);
  Array.prototype.slice.call(mobileDrawer.querySelectorAll("a")).forEach(function (link) {
    link.addEventListener("click", closeDrawer);
  });
  document.addEventListener("click", function (event) {
    if (!mobileDrawer.classList.contains("open")) return;
    if (mobileDrawer.contains(event.target) || mobileToggle.contains(event.target)) return;
    closeDrawer();
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeDrawer();
  });

  render();
})();
