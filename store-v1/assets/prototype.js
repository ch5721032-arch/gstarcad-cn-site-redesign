(function(){
  var pages = Array.prototype.slice.call(document.querySelectorAll(".page"));
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".proto-tabs button"));
  var header = document.getElementById("siteHeader");
  var navItems = Array.prototype.slice.call(document.querySelectorAll(".nav-item.has-mega"));
  var mobileToggle = document.getElementById("mobileToggle");

  function showPage(id, pushHash){
    var target = document.getElementById("page-" + id);
    if(!target) return;
    pages.forEach(function(p){ p.classList.toggle("active", p === target); });
    tabs.forEach(function(b){ b.classList.toggle("on", b.getAttribute("data-target") === id); });
    if(pushHash !== false){ history.replaceState(null, "", "#" + id); }
    window.scrollTo(0, 0);
    closeAll(null);
  }

  tabs.forEach(function(btn){
    btn.addEventListener("click", function(){ showPage(btn.getAttribute("data-target")); });
  });

  Array.prototype.slice.call(document.querySelectorAll("[data-page]")).forEach(function(el){
    el.addEventListener("click", function(e){
      e.preventDefault();
      var targetPage = el.getAttribute("data-page");
      showPage(targetPage);
      var scrollTarget = el.getAttribute("data-scroll");
      if(scrollTarget){
        setTimeout(function(){
          var node = document.getElementById(scrollTarget);
          if(node) node.scrollIntoView({behavior:"smooth", block:"start"});
        }, 60);
      }
    });
  });

  var productFilterButtons = Array.prototype.slice.call(document.querySelectorAll("[data-product-filter]"));
  var storeCards = Array.prototype.slice.call(document.querySelectorAll(".store-card[data-product-type]"));
  function applyProductFilter(filter){
    productFilterButtons.forEach(function(button){
      var active = button.getAttribute("data-product-filter") === filter;
      button.classList.toggle("pill-blue", active);
      button.classList.toggle("pill-light", !active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
    storeCards.forEach(function(card){
      card.hidden = !(filter === "all" || card.getAttribute("data-product-type") === filter);
    });
  }
  productFilterButtons.forEach(function(button){
    button.addEventListener("click", function(){
      applyProductFilter(button.getAttribute("data-product-filter"));
    });
  });

  function parsePrice(value){
    var numeric = String(value || "").replace(/[^0-9.]/g, "");
    return numeric ? Number(numeric) : 0;
  }

  function formatPrice(value){
    return "$" + Number(value || 0).toLocaleString("en-US", {maximumFractionDigits: 0});
  }

  var cartCount = document.querySelector(".store-cart .cart-count");
  var cartHint = document.querySelector("#page-cart .checkout-panel .hint");
  var cartProductLine = document.querySelector("#page-cart .cart-line");
  var cartProductName = cartProductLine ? cartProductLine.querySelector("h4") : null;
  var cartProductMeta = cartProductLine ? cartProductLine.querySelector(".info p") : null;
  var cartQtyValue = cartProductLine ? cartProductLine.querySelector(".qty span") : null;
  var cartQtyButtons = cartProductLine ? Array.prototype.slice.call(cartProductLine.querySelectorAll(".qty button")) : [];
  var cartLinePrice = cartProductLine ? cartProductLine.querySelector(".price") : null;
  var cartSummaryLines = Array.prototype.slice.call(document.querySelectorAll("#page-cart .summary-line"));
  var cartSubtotal = cartSummaryLines[0] ? cartSummaryLines[0].querySelector("span:last-child") : null;
  var cartTotal = document.querySelector("#page-cart .summary-line.total span:last-child");
  var activeCart = {productName: "GstarCAD 2027", edition: "Professional", unitPrice: 699, quantity: 1};

  function renderCart(){
    var lineTotal = activeCart.unitPrice * activeCart.quantity;
    var maintenance = 199;
    if(cartCount) cartCount.textContent = String(activeCart.quantity);
    if(cartHint) cartHint.textContent = activeCart.quantity + (activeCart.quantity === 1 ? " license" : " licenses") + " · digital delivery";
    if(cartProductName) cartProductName.textContent = activeCart.productName + (activeCart.edition ? " · " + activeCart.edition : "");
    if(cartProductMeta) cartProductMeta.textContent = "Perpetual · " + activeCart.quantity + (activeCart.quantity === 1 ? " seat" : " seats") + " · 1 year maintenance";
    if(cartQtyValue) cartQtyValue.textContent = String(activeCart.quantity);
    if(cartLinePrice) cartLinePrice.textContent = formatPrice(lineTotal);
    if(cartSubtotal) cartSubtotal.textContent = lineTotal.toLocaleString("en-US", {minimumFractionDigits: 2, maximumFractionDigits: 2});
    if(cartTotal) cartTotal.textContent = (lineTotal + maintenance).toLocaleString("en-US", {minimumFractionDigits: 2, maximumFractionDigits: 2});
    if(cartQtyButtons[0]) cartQtyButtons[0].disabled = activeCart.quantity <= 1;
    if(cartQtyButtons[1]) cartQtyButtons[1].disabled = activeCart.quantity >= 99;
  }

  if(cartQtyButtons[0]){
    cartQtyButtons[0].addEventListener("click", function(){
      if(activeCart.quantity > 1){ activeCart.quantity -= 1; renderCart(); }
    });
  }
  if(cartQtyButtons[1]){
    cartQtyButtons[1].addEventListener("click", function(){
      if(activeCart.quantity < 99){ activeCart.quantity += 1; renderCart(); }
    });
  }
  renderCart();

  storeCards.forEach(function(card){
    var picker = card.querySelector(".version-picker");
    var options = picker ? Array.prototype.slice.call(picker.querySelectorAll(".version-option")) : [];
    var priceValue = card.querySelector("[data-price-value]");
    var versionName = card.querySelector("[data-version-name]");
    var versionDesc = card.querySelector("[data-version-desc]");
    var qtyMinus = card.querySelector(".qty-minus");
    var qtyPlus = card.querySelector(".qty-plus");
    var qtyValue = card.querySelector("[data-quantity-value]");
    var totalPrice = card.querySelector("[data-total-price]");
    var quantity = 1;

    function activeOption(){
      return picker ? picker.querySelector(".version-option.is-active") : null;
    }

    function updateQuantity(){
      var option = activeOption();
      var unitPrice = parsePrice(option ? option.getAttribute("data-price") : priceValue ? priceValue.textContent : "");
      if(qtyValue) qtyValue.textContent = String(quantity);
      if(totalPrice) totalPrice.textContent = formatPrice(unitPrice * quantity);
      if(qtyMinus) qtyMinus.disabled = quantity <= 1;
      if(qtyPlus) qtyPlus.disabled = quantity >= 99;
      card.setAttribute("data-quantity", String(quantity));
    }

    function selectVersion(option){
      if(!option) return;
      options.forEach(function(item){
        var active = item === option;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", active ? "true" : "false");
      });
      card.setAttribute("data-selected-version", option.getAttribute("data-version") || "");
      if(priceValue) priceValue.textContent = option.getAttribute("data-price") || "";
      if(versionName) versionName.textContent = option.getAttribute("data-label") || option.querySelector(".version-name").textContent;
      if(versionDesc) versionDesc.textContent = option.getAttribute("data-description") || "";
      updateQuantity();
    }

    if(picker){
      selectVersion(picker.querySelector(".version-option.is-active") || options[0]);
      picker.addEventListener("click", function(e){
        var option = e.target.closest(".version-option");
        if(!option || !picker.contains(option)) return;
        selectVersion(option);
      });
    }
    if(qtyMinus){
      qtyMinus.addEventListener("click", function(){
        if(quantity > 1){ quantity -= 1; updateQuantity(); }
      });
    }
    if(qtyPlus){
      qtyPlus.addEventListener("click", function(){
        if(quantity < 99){ quantity += 1; updateQuantity(); }
      });
    }
    Array.prototype.slice.call(card.querySelectorAll(".card-action .btn")).forEach(function(button){
      button.addEventListener("click", function(){
        var option = activeOption();
        activeCart.productName = card.querySelector("h3").textContent.trim();
        activeCart.edition = option ? option.getAttribute("data-label") || "" : "";
        activeCart.unitPrice = parsePrice(option ? option.getAttribute("data-price") : priceValue ? priceValue.textContent : "");
        activeCart.quantity = quantity;
        renderCart();
      }, true);
    });
    updateQuantity();
  });

  var initial = location.hash ? location.hash.replace("#","") : "home";
  showPage(initial, false);

  function isDesktop(){ return window.matchMedia("(min-width: 992px)").matches; }
  function closeAll(except){
    navItems.forEach(function(item){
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

  navItems.forEach(function(item){
    var link = item.querySelector(".nav-link");
    var timer = null;
    item.addEventListener("mouseenter", function(){
      if(isDesktop()){ clearTimeout(timer); openItem(item); }
    });
    item.addEventListener("mouseleave", function(){
      if(isDesktop()){
        clearTimeout(timer);
        timer = setTimeout(function(){
          item.classList.remove("open");
          if(link) link.setAttribute("aria-expanded","false");
        }, 140);
      }
    });
    if(link){
      link.addEventListener("click", function(e){
        if(isDesktop()) return;
        e.preventDefault();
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

  var form = document.getElementById("leadForm");
  var success = document.getElementById("formSuccess");
  if(form){
    form.addEventListener("submit", function(e){
      e.preventDefault();
      var required = ["name","company","phone"];
      var ok = true;
      required.forEach(function(id){
        var el = document.getElementById(id);
        if(!el) return;
        if(!el.value.trim()){ el.style.borderColor = "#C0392B"; ok = false; }
        else { el.style.borderColor = ""; }
      });
      if(!ok) return;
      if(success){
        success.classList.add("show");
        success.scrollIntoView({behavior:"smooth", block:"center"});
      }
      form.reset();
    });
  }
})();
