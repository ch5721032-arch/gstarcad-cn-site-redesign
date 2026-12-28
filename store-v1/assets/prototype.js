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
  var cartLines = Array.prototype.slice.call(document.querySelectorAll("#page-cart .cart-line"));
  var cartProductLine = cartLines[0] || null;
  var cartMaintenanceLine = cartLines[1] || null;
  var cartProductName = cartProductLine ? cartProductLine.querySelector("h4") : null;
  var cartProductMeta = cartProductLine ? cartProductLine.querySelector(".info p") : null;
  var cartQtyValue = cartProductLine ? cartProductLine.querySelector(".qty span") : null;
  var cartQtyButtons = cartProductLine ? Array.prototype.slice.call(cartProductLine.querySelectorAll(".qty button")) : [];
  var cartLinePrice = cartProductLine ? cartProductLine.querySelector(".price") : null;
  var cartSummaryLines = Array.prototype.slice.call(document.querySelectorAll("#page-cart .summary-line"));
  var cartSubtotal = cartSummaryLines[0] ? cartSummaryLines[0].querySelector("span:last-child") : null;
  var cartTotal = document.querySelector("#page-cart .summary-line.total span:last-child");
  var activeCart = {productName: "GstarCAD 2027", edition: "Professional", license: "Perpetual", unitPrice: 699, quantity: 1, isUpgrade: false};

  function renderCart(){
    var isUpgrade = !!activeCart.isUpgrade;
    var lineTotal = activeCart.unitPrice * activeCart.quantity;
    var license = activeCart.license || "Perpetual";
    var maintenance = isUpgrade ? 0 : (license === "Perpetual" ? 199 : 0);
    var licenseDetail = license === "Perpetual" ? "1 year maintenance" : license === "Subscription" ? "12 month subscription" : "upgrade license";
    var cartItemName = isUpgrade
      ? activeCart.productName + " · " + activeCart.upgradeFrom + " → " + activeCart.upgradeTo + " Upgrade"
      : activeCart.productName + (activeCart.edition ? " · " + activeCart.edition : "") + (license ? " · " + license : "");
    if(cartCount) cartCount.textContent = isUpgrade ? "1" : String(activeCart.quantity);
    if(cartHint) cartHint.textContent = isUpgrade ? "1 upgrade · digital delivery" : activeCart.quantity + (activeCart.quantity === 1 ? " license" : " licenses") + " · digital delivery";
    if(cartProductName) cartProductName.textContent = cartItemName;
    if(cartProductMeta) cartProductMeta.textContent = isUpgrade
      ? "Edition upgrade · " + activeCart.upgradeFrom + " → " + activeCart.upgradeTo
      : license + " · " + activeCart.quantity + (activeCart.quantity === 1 ? " seat" : " seats") + " · " + licenseDetail;
    if(cartQtyValue) cartQtyValue.textContent = String(activeCart.quantity);
    if(cartLinePrice) cartLinePrice.textContent = formatPrice(lineTotal);
    if(cartSubtotal) cartSubtotal.textContent = lineTotal.toLocaleString("en-US", {minimumFractionDigits: 2, maximumFractionDigits: 2});
    if(cartTotal) cartTotal.textContent = (lineTotal + maintenance).toLocaleString("en-US", {minimumFractionDigits: 2, maximumFractionDigits: 2});
    if(cartMaintenanceLine) cartMaintenanceLine.style.display = maintenance ? "" : "none";
    if(cartSummaryLines[1]) cartSummaryLines[1].style.display = maintenance ? "" : "none";
    if(cartQtyButtons[0]) cartQtyButtons[0].disabled = isUpgrade || activeCart.quantity <= 1;
    if(cartQtyButtons[1]) cartQtyButtons[1].disabled = isUpgrade || activeCart.quantity >= 99;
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
    var licensePicker = card.querySelector(".license-picker");
    var licenseOptions = licensePicker ? Array.prototype.slice.call(licensePicker.querySelectorAll(".license-option")) : [];
    var priceValue = card.querySelector("[data-price-value]");
    var priceNote = card.querySelector("[data-price-note]");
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

    function activeLicense(){
      return licensePicker ? licensePicker.querySelector(".license-option.is-active") : null;
    }

    function currentLicenseType(){
      var license = activeLicense();
      return license ? license.getAttribute("data-license") || "perpetual" : "perpetual";
    }

    function currentLicenseLabel(){
      var license = activeLicense();
      return license ? license.textContent.trim() : "Perpetual";
    }

    function priceAttributeFor(licenseType){
      return licenseType === "perpetual" ? "data-price" : "data-price-" + licenseType;
    }

    function selectedUnitPrice(){
      var option = activeOption();
      if(!option) return parsePrice(priceValue ? priceValue.textContent : "");
      return parsePrice(option.getAttribute(priceAttributeFor(currentLicenseType())));
    }

    function updateQuantity(){
      var unitPrice = selectedUnitPrice();
      if(qtyValue) qtyValue.textContent = String(quantity);
      if(totalPrice) totalPrice.textContent = formatPrice(unitPrice * quantity);
      if(qtyMinus) qtyMinus.disabled = quantity <= 1;
      if(qtyPlus) qtyPlus.disabled = quantity >= 99;
      card.setAttribute("data-quantity", String(quantity));
    }

    function updateVersionButtonPrices(){
      var attr = priceAttributeFor(currentLicenseType());
      options.forEach(function(item){
        var versionPrice = item.querySelector(".version-price");
        if(versionPrice) versionPrice.textContent = formatPrice(parsePrice(item.getAttribute(attr)));
      });
    }

    function updateSelectionDetails(){
      if(priceValue) priceValue.textContent = formatPrice(selectedUnitPrice());
      if(priceNote) priceNote.textContent = currentLicenseLabel() + " · sample";
      updateQuantity();
    }

    function selectVersion(option){
      if(!option) return;
      options.forEach(function(item){
        var active = item === option;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", active ? "true" : "false");
      });
      card.setAttribute("data-selected-version", option.getAttribute("data-version") || "");
      if(versionName) versionName.textContent = option.getAttribute("data-label") || option.querySelector(".version-name").textContent;
      if(versionDesc) versionDesc.textContent = option.getAttribute("data-description") || "";
      updateSelectionDetails();
    }

    function selectLicense(option){
      if(!option) return;
      licenseOptions.forEach(function(item){
        var active = item === option;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", active ? "true" : "false");
      });
      card.setAttribute("data-selected-license", option.getAttribute("data-license") || "");
      updateVersionButtonPrices();
      updateSelectionDetails();
    }

    if(licensePicker){
      selectLicense(licensePicker.querySelector(".license-option.is-active") || licenseOptions[0]);
      licensePicker.addEventListener("click", function(e){
        var option = e.target.closest(".license-option");
        if(!option || !licensePicker.contains(option)) return;
        selectLicense(option);
      });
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
        activeCart.license = currentLicenseLabel();
        activeCart.unitPrice = selectedUnitPrice();
        activeCart.quantity = quantity;
        activeCart.isUpgrade = false;
        activeCart.upgradeFrom = "";
        activeCart.upgradeTo = "";
        activeCart.upgradeOrder = "";
        renderCart();
      }, true);
    });
    updateQuantity();
  });

  var accountTabs = Array.prototype.slice.call(document.querySelectorAll("[data-account-tab]"));
  var accountPanels = Array.prototype.slice.call(document.querySelectorAll("[data-account-panel]"));

  function activateAccountTab(name){
    accountTabs.forEach(function(button){
      var active = button.getAttribute("data-account-tab") === name;
      button.classList.toggle("on", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
    accountPanels.forEach(function(panel){
      panel.hidden = panel.getAttribute("data-account-panel") !== name;
    });
  }

  accountTabs.forEach(function(button){
    button.addEventListener("click", function(){
      activateAccountTab(button.getAttribute("data-account-tab"));
    });
  });
  if(accountTabs.length){
    var activeAccountTab = accountTabs.find(function(button){ return button.classList.contains("on"); }) || accountTabs[0];
    activateAccountTab(activeAccountTab.getAttribute("data-account-tab"));
  }

  var storeToast = document.getElementById("storeToast");
  var storeToastTimer = null;

  function showStoreToast(message){
    if(!storeToast) return;
    storeToast.textContent = message;
    storeToast.classList.add("show");
    window.clearTimeout(storeToastTimer);
    storeToastTimer = window.setTimeout(function(){
      storeToast.classList.remove("show");
    }, 2400);
  }

  document.addEventListener("click", function(e){
    var toastAction = e.target.closest("[data-toast-message]");
    if(!toastAction) return;
    e.preventDefault();
    showStoreToast(toastAction.getAttribute("data-toast-message") || "");
  });

  var profileForm = document.getElementById("profileForm");
  if(profileForm){
    profileForm.addEventListener("submit", function(e){
      e.preventDefault();
      var nameInput = document.getElementById("profileName");
      var emailInput = document.getElementById("profileEmail");
      var sidebarName = document.querySelector(".account-user b");
      var sidebarEmail = document.querySelector(".account-user span");
      if(sidebarName && nameInput && nameInput.value.trim()) sidebarName.textContent = nameInput.value.trim();
      if(sidebarEmail && emailInput && emailInput.value.trim()) sidebarEmail.textContent = emailInput.value.trim();
      var feedback = document.getElementById("profileFeedback");
      if(feedback){
        feedback.classList.add("show");
        window.setTimeout(function(){ feedback.classList.remove("show"); }, 2600);
      }
      showStoreToast("Profile saved (prototype)");
    });
  }

  function completeUpgrade(){
    if(!activeCart.isUpgrade) return;
    var orderId = activeCart.upgradeOrder || "#GS-2027-UPGRADE";

    var licenseRow = document.querySelector('#account-licenses tr[data-license-product="' + activeCart.productName + '"]');
    if(licenseRow){
      var edition = licenseRow.querySelector(".license-edition");
      if(edition) edition.textContent = activeCart.upgradeTo + " · Perpetual";
    }

    var orderHeading = document.getElementById("orderSuccessHeading");
    var orderMessage = document.getElementById("orderSuccessMessage");
    var orderNumber = document.getElementById("orderConfirmationNumber");
    var stepTitle = document.getElementById("orderStep1Title");
    var stepDesc = document.getElementById("orderStep1Desc");
    if(orderHeading) orderHeading.textContent = "Your upgrade is confirmed.";
    if(orderMessage) orderMessage.textContent = "We upgraded your existing license and sent the invoice to your work email.";
    if(orderNumber) orderNumber.textContent = orderId;
    if(stepTitle) stepTitle.textContent = "Upgrade your license";
    if(stepDesc) stepDesc.textContent = "Your existing license has been upgraded from " + activeCart.upgradeFrom + " to " + activeCart.upgradeTo + ".";

    var ordersBody = document.querySelector("#account-orders .account-table tbody");
    if(ordersBody && !ordersBody.querySelector('[data-upgrade-order-row="' + orderId + '"]')){
      var row = document.createElement("tr");
      row.setAttribute("data-upgrade-order-row", orderId);

      var orderCell = document.createElement("td");
      orderCell.textContent = orderId;
      var dateCell = document.createElement("td");
      dateCell.textContent = activeCart.upgradeDate || "2027/01/03";
      var productCell = document.createElement("td");
      productCell.textContent = activeCart.productName + " " + activeCart.upgradeFrom + " → " + activeCart.upgradeTo + " Upgrade";
      var statusCell = document.createElement("td");
      var statusBadge = document.createElement("span");
      statusBadge.className = "account-badge green";
      statusBadge.textContent = "Completed";
      statusCell.appendChild(statusBadge);
      var actionCell = document.createElement("td");
      var actionLink = document.createElement("a");
      actionLink.href = "#order";
      actionLink.textContent = "View";
      actionLink.addEventListener("click", function(e){
        e.preventDefault();
        showPage("order");
      });
      actionCell.appendChild(actionLink);

      row.appendChild(orderCell);
      row.appendChild(dateCell);
      row.appendChild(productCell);
      row.appendChild(statusCell);
      row.appendChild(actionCell);
      ordersBody.insertBefore(row, ordersBody.firstChild);
    }

    Array.prototype.slice.call(document.querySelectorAll("[data-upgrade-product]")).forEach(function(button){
      if(button.getAttribute("data-upgrade-product") === activeCart.productName){
        button.disabled = true;
        button.textContent = "Upgraded";
      }
    });
    activeCart.upgradeCompleted = true;
  }

  Array.prototype.slice.call(document.querySelectorAll("[data-upgrade-product]")).forEach(function(button){
    button.addEventListener("click", function(){
      var product = button.getAttribute("data-upgrade-product") || "";
      var from = button.getAttribute("data-upgrade-from") || "";
      var to = button.getAttribute("data-upgrade-to") || "";
      var amount = parsePrice(button.getAttribute("data-upgrade-price"));
      activeCart = {
        productName: product,
        edition: from + " → " + to,
        license: "Upgrade",
        unitPrice: amount,
        quantity: 1,
        isUpgrade: true,
        upgradeFrom: from,
        upgradeTo: to,
        upgradeOrder: button.getAttribute("data-upgrade-order") || "",
        upgradeDate: button.getAttribute("data-upgrade-date") || "2027/01/03",
        upgradeCompleted: false
      };
      renderCart();
      showPage("cart");
      showStoreToast("Upgrade added to cart: " + product + " " + from + " → " + to + " (+" + formatPrice(amount) + ")");
    });
  });

  var continueToPayment = document.getElementById("continueToPayment");
  if(continueToPayment){
    continueToPayment.addEventListener("click", function(){
      if(activeCart.isUpgrade && !activeCart.upgradeCompleted) completeUpgrade();
    }, true);
  }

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
