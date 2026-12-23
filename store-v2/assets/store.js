(() => {
  'use strict';
  const {products, routes, links, regions, currencies, licenses, byId, maxSeats, params, state,
    restoreSavedState, save, seats, orderUrl, productNameParts, formatPrice, linePrice, orderTotal, addItem} = window.StoreCommerce;
  const grid = document.querySelector('#products');
  const dialog = document.querySelector('#store-dialog');
  const dialogTitle = document.querySelector('#dialog-title');
  const dialogContent = document.querySelector('#dialog-content');
  const closeButton = dialog.querySelector('.icon-button');
  const toast = document.querySelector('#toast');
  const filters = ['all', '2d', '3d', 'industry'];
  let filter = filters.includes(params.get('filter')) ? params.get('filter') : 'all';
  let toastTimer;
  let returnTarget;

  function icon(name) {
    return `<svg class="icon" aria-hidden="true"><use href="#icon-${name}"></use></svg>`;
  }
  function options(entries) {
    return Object.entries(entries).map(([value, label]) => `<option value="${value}">${label.label || label}</option>`).join('');
  }
  function syncMarkets() {
    for (const [key, values] of [['region', regions], ['currency', currencies]]) {
      document.querySelectorAll(`select[data-${key}]`).forEach(select => {
        if (!select.options.length) select.innerHTML = options(values);
        select.value = state[key];
      });
    }
    document.querySelector('#nav-region').textContent = `EN · ${state.currency}`;
    document.querySelector('.locale-trigger').setAttribute('aria-label', `Region and currency, EN · ${state.currency}`);
    const featured = document.querySelector('#featured-price');
    if (featured) featured.textContent = formatPrice(byId.pro.price);
  }
  function productCard(item) {
    const [family, edition] = productNameParts(item);
    const direct = item.route === 'direct';
    const button = direct
      ? `<button type="button" class="button primary" data-add="${item.id}">Add to Cart${icon('cart')}</button>`
      : `<button type="button" class="button secondary" data-route="${item.id}">${item.action}${icon('external')}</button>`;
    const price = direct
      ? `<span class="product-price">${formatPrice(item.price)}<small>per seat · sample</small></span>`
      : `<span class="product-note">${item.note}</span>`;
    return `
      <article class="product" data-product="${item.id}" id="title-${item.id}" tabindex="-1">
        <div class="product-cover">
          <div class="product-artwork" aria-hidden="true">
            <img src="assets/products/${item.id}.webp" width="1080" height="720" alt="" loading="lazy" decoding="async">
          </div>
          <h3><span class="product-family">${family}</span> <span class="product-edition">${edition}</span></h3>
          <span class="product-state ${item.route}"><i></i>${routes[item.route]}</span>
        </div>
        <div class="product-body">
          <p>${item.description}</p>
          <div class="product-meta">${item.kind}<span></span>${item.sku}</div>
          <div class="product-actions">${price}${button}</div>
        </div>
      </article>`;
  }
  function renderGrid() {
    if (!grid) return;
    const selection = products.filter(product => filter === 'all' || product.categories.includes(filter));
    grid.innerHTML = selection.map(productCard).join('');
    document.querySelector('#result-count').textContent = `${selection.length} ${selection.length === 1 ? 'product' : 'products'}`;
    document.querySelectorAll('.filters [data-filter]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
    });
  }
  function updateCartCount() {
    const count = state.items.reduce((sum, item) => sum + item.quantity, 0);
    document.querySelector('#cart-count').textContent = count;
    document.querySelector('.cart-button').setAttribute('aria-label', `Cart, ${count} ${count === 1 ? 'seat' : 'seats'}`);
  }
  function syncCatalogLinks() {
    document.querySelectorAll('a[data-return-home]').forEach(link => {
      link.href = grid ? '#top' : orderUrl('index.html', '#top');
    });
    document.querySelectorAll('a[data-filter], a[data-show-product], a[data-return-to-store]').forEach(link => {
      const category = link.dataset.filter || 'all';
      const anchor = link.dataset.showProduct ? `#title-${link.dataset.showProduct}` : '#catalog';
      link.href = grid ? anchor : orderUrl('index.html', anchor, category);
    });
  }
  function refresh() {
    syncMarkets();
    updateCartCount();
    syncCatalogLinks();
    document.dispatchEvent(new Event('store:state'));
  }
  function commit() {
    save();
    if (params.has('cart') || !grid) {
      const flowPage = document.body.dataset.flowPage;
      const page = grid ? 'index.html' : (flowPage ? `${flowPage}.html` : 'product.html');
      try { history.replaceState(null, '', orderUrl(page, location.hash, grid ? filter : '')); }
      catch { /* Some browsers block history URL updates for local files. */ }
    }
    refresh();
  }
  function announce(message) {
    clearTimeout(toastTimer);
    toast.textContent = message;
    toastTimer = setTimeout(() => { toast.textContent = ''; }, 3400);
  }
  function showDialog(title, markup, view) {
    dialogTitle.textContent = title;
    dialogContent.innerHTML = markup;
    dialog.dataset.view = view;
    if (!dialog.open) {
      returnTarget = document.activeElement;
      dialog.showModal();
    }
  }
  function externalLink(url, label) {
    return `<a class="button secondary" href="${url}" target="_blank" rel="noopener">${label}${icon('external')}</a>`;
  }
  function browseLink(label) {
    return `<a href="${grid ? '#catalog' : orderUrl('index.html', '#catalog', 'all')}" class="button secondary" data-browse>${label}</a>`;
  }
  function cartRow(item) {
    const {id, quantity, license} = item;
    const product = byId[id];
    return `<li class="order-cart-row" data-cart-row="${id}">
      <img src="assets/products/${id}.webp" width="1080" height="720" alt="" decoding="async">
      <div class="cart-product"><strong>${product.name}</strong><small>${licenses[license]} · <span data-line-price>${formatPrice(linePrice(item), true)}</span></small></div>
      <div class="seat-control">
        <button type="button" data-cart-step="-1" aria-label="Decrease ${product.name} seats" ${quantity <= 1 ? 'disabled' : ''}>−</button>
        <input type="number" data-cart-quantity min="1" max="${maxSeats}" step="1" value="${quantity}" inputmode="numeric" aria-label="${product.name} seats">
        <button type="button" data-cart-step="1" aria-label="Increase ${product.name} seats" ${quantity >= maxSeats ? 'disabled' : ''}>+</button>
      </div>
      <button class="cart-remove" type="button" data-remove="${id}" aria-label="Remove ${product.name}">Remove</button>
    </li>`;
  }
  function showCart() {
    const hasItems = state.items.length > 0;
    showDialog('Your Cart', `<p class="cart-market">Digital licenses <span>·</span> ${regions[state.region]} <span>·</span> ${state.currency}</p>
      ${hasItems ? `<ul class="order-cart-list">${state.items.map(cartRow).join('')}</ul>
        <div class="dialog-total"><span>${state.items.some(item => linePrice(item) === null) ? 'Priced items subtotal' : 'Sample subtotal'} · ${state.currency}</span><strong id="cart-total" aria-live="polite">${formatPrice(orderTotal(), true)}</strong></div>
        <div class="dialog-actions cart-actions">${browseLink('Continue shopping')}<a id="cart-checkout" class="button primary" href="${orderUrl('product.html')}">Open official purchase site</a></div>`
      : `<div class="cart-empty">${icon('cart')}<p>Your cart is empty.</p>${browseLink('Browse products')}</div>`}`, 'cart');
  }
  function updateCartRow(row, quantity) {
    const item = state.items.find(line => line.id === row.dataset.cartRow);
    if (!item) return;
    item.quantity = quantity;
    commit();
    row.querySelector('[data-cart-step="-1"]').disabled = quantity <= 1;
    row.querySelector('[data-cart-step="1"]').disabled = quantity >= maxSeats;
    row.querySelector('[data-line-price]').textContent = formatPrice(linePrice(item), true);
    document.querySelector('#cart-total').textContent = formatPrice(orderTotal(), true);
    document.querySelector('#cart-checkout').href = orderUrl('product.html');
  }
  function showPreferences() {
    showDialog('Region & currency', `<div class="dialog-fields">
      <label>Ship to<select data-region></select></label><label>Display currency<select data-currency></select></label>
      </div><p>Catalog prices are estimates in the selected currency.</p>
      <div class="dialog-actions"><button class="button primary" type="button" data-close>Done</button></div>`, 'preferences');
    syncMarkets();
  }
  function showPrivacy() {
    showDialog('Cookie Preferences', `<p>The store saves your cart on this device. You can choose whether to remember your shipping region and currency for future visits.</p>
      <label class="preference-option"><input type="checkbox" data-remember-market ${state.rememberMarket ? 'checked' : ''}> Remember my region and currency</label>
      <div class="dialog-actions"><button class="button primary" type="button" data-close>Done</button></div>`, 'preferences');
  }
  function showConfigure(id) {
    const product = byId[id];
    showDialog(product.name, `<p>Perpetual license · ${formatPrice(product.price)} per seat, sample pricing</p>
      <form id="configure-form" data-id="${id}">
        <div class="dialog-fields"><label>Number of seats<input name="seats" type="number" min="1" max="${maxSeats}" value="1" step="1" required></label></div>
        <div class="dialog-total"><span>Sample total</span><output name="total">${formatPrice(product.price)}</output></div>
        <div class="dialog-actions"><button class="button primary" type="submit">Add to Cart${icon('cart')}</button></div>
      </form>`, 'configure');
  }
  function showRoute(id) {
    const product = byId[id];
    const reseller = product.route === 'reseller';
    showDialog(product.name, `<p>${reseller
      ? `Purchase through an authorized Gstarsoft reseller. Confirm availability for ${regions[state.region]} with the reseller.`
      : 'Contact Gstarsoft for pricing, network licensing, or deployment requirements.'}</p>
      <div class="dialog-actions">${externalLink(reseller ? links.reseller : links.quote, reseller ? 'Find a reseller' : 'Contact sales')}
      <button class="button primary" type="button" data-add="${id}" data-view-cart>Add to Quote ${icon('file')}</button></div>`, 'route');
  }
  function updateSearch(query) {
    const terms = query.trim().toLowerCase().split(/\s+/);
    const matches = products.filter(product => terms.every(term => `${product.name} ${product.sku} ${product.kind} ${product.description}`.toLowerCase().includes(term)));
    document.querySelector('#brand-search-results').innerHTML = matches.length
      ? matches.map(item => `<li><a href="${grid ? `#title-${item.id}` : orderUrl('index.html', `#title-${item.id}`)}" data-show-product="${item.id}">${item.name}<small>${item.kind}</small></a></li>`).join('')
      : '<li>No matching products.</li>';
  }
  function showSearch() {
    showDialog('Search', `<div class="dialog-fields"><label>Search store products<input id="brand-search" type="search" autocomplete="off" placeholder="Product name, category or workflow"></label></div>
      <ul class="brand-search-results" id="brand-search-results" aria-live="polite"></ul>`, 'search');
    updateSearch('');
    document.querySelector('#brand-search').focus();
  }
  function selectFilter(next) {
    filter = filters.includes(next) ? next : 'all';
    renderGrid();
  }
  function goToCatalog(product) {
    if (product && filter !== 'all' && !product.categories.includes(filter)) selectFilter('all');
    const section = document.getElementById(product ? `title-${product.id}` : 'catalog');
    const hash = `#${section.id}`;
    if (dialog.open) dialog.close();
    if (location.hash !== hash) {
      try { history.pushState(null, '', hash); } catch { location.hash = hash; }
    }
    if (product) {
      returnTarget = section;
      section.focus({preventScroll: true});
    }
    section.scrollIntoView({block: 'start'});
  }
  function add(id, quantity) {
    if (state.items.find(item => item.id === id)?.quantity >= maxSeats) {
      announce(`This edition already has ${maxSeats} seats in your cart.`);
      return;
    }
    addItem(id, quantity);
    commit();
    announce(`${byId[id].name} added to cart.`);
  }
  const openViews = {
    cart: showCart, preferences: showPreferences, search: showSearch, privacy: showPrivacy,
    signin: () => showDialog('Sign In', `<p>Access your account through the Gstarsoft sign-in page.</p><div class="dialog-actions">${externalLink(links.signin, 'Go to Gstarsoft sign-in')}</div>`, 'signin'),
    trial: () => showDialog('Free Trial', `<p>Visit Gstarsoft for trial downloads, or browse editions in the store.</p><div class="dialog-actions">${browseLink('Browse products')}${externalLink(links.official, 'Visit Gstarsoft')}</div>`, 'trial')
  };
  document.addEventListener('click', event => {
    const control = event.target.closest('button, a');
    if (!control || (control.tagName === 'A' && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey))) return;
    const {filter: nextFilter, showProduct, add: addId, route, configure, open, cartStep, remove} = control.dataset;
    if (grid && (nextFilter || showProduct || 'browse' in control.dataset)) {
      event.preventDefault();
      if (nextFilter) selectFilter(nextFilter);
      if (showProduct || control.tagName === 'A') goToCatalog(byId[showProduct]);
    }
    if (addId && Object.hasOwn(byId, addId)) {
      add(addId, 1);
      if ('viewCart' in control.dataset) showCart();
    }
    if (route) showRoute(route);
    if (configure) showConfigure(configure);
    if (openViews[open]) openViews[open]();
    if (cartStep) {
      const row = control.closest('[data-cart-row]');
      const field = row.querySelector('[data-cart-quantity]');
      const quantity = seats(seats(field.value) + Number(cartStep));
      field.value = quantity;
      updateCartRow(row, quantity);
      if (control.disabled) field.focus();
    }
    if (remove) {
      state.items = state.items.filter(item => item.id !== remove);
      commit();
      showCart();
      (dialogContent.querySelector('[data-remove], [data-browse]') || closeButton).focus();
    }
    if ('close' in control.dataset) dialog.close();
  });
  document.addEventListener('change', event => {
    const field = event.target;
    if (field.matches('select[data-region]')) state.region = field.value;
    else if (field.matches('select[data-currency]')) state.currency = field.value;
    else if (field.matches('[data-remember-market]')) state.rememberMarket = field.checked;
    else if (field.matches('[data-cart-quantity]')) {
      field.value = seats(field.value);
      updateCartRow(field.closest('[data-cart-row]'), Number(field.value));
      return;
    } else return;
    commit();
    renderGrid();
  });
  dialogContent.addEventListener('input', event => {
    const field = event.target;
    if (field.id === 'brand-search') updateSearch(field.value);
    if (field.matches('[data-cart-quantity]') && field.value !== '' && field.validity.valid) {
      updateCartRow(field.closest('[data-cart-row]'), field.valueAsNumber);
    }
    const form = field.closest('#configure-form');
    if (form) {
      const input = form.elements.seats;
      form.elements.total.value = input.validity.valid ? formatPrice(byId[form.dataset.id].price * input.valueAsNumber) : '—';
    }
  });
  dialogContent.addEventListener('submit', event => {
    const form = event.target;
    if (form.id !== 'configure-form') return;
    event.preventDefault();
    add(form.dataset.id, form.elements.seats.valueAsNumber);
    showCart();
    closeButton.focus();
  });
  dialog.addEventListener('close', () => {
    if (returnTarget?.isConnected) returnTarget.focus({preventScroll: true});
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  document.addEventListener('store:configuration', () => {
    updateCartCount();
    syncCatalogLinks();
  });
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    const saved = restoreSavedState();
    if (saved) Object.assign(state, saved);
    refresh();
    renderGrid();
    if (dialog.open && dialog.dataset.view === 'cart') showCart();
  });

  const pointerEffects = matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)');
  let activeCard = null;
  function resetPointerEffects() {
    if (!activeCard) return;
    activeCard.style.removeProperty('--shine-x');
    activeCard.style.removeProperty('--shine-y');
    activeCard = null;
  }
  document.addEventListener('pointermove', event => {
    if (!pointerEffects.matches || event.pointerType === 'touch') return;
    const card = event.target.closest('.feature');
    if (card !== activeCard) resetPointerEffects();
    if (!card) return;
    activeCard = card;
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    card.style.setProperty('--shine-x', x * 100 + '%');
    card.style.setProperty('--shine-y', y * 100 + '%');
  }, {passive: true});
  document.addEventListener('pointerout', event => {
    if (activeCard && !activeCard.contains(event.relatedTarget)) resetPointerEffects();
  });
  window.addEventListener('blur', resetPointerEffects);
  pointerEffects.addEventListener('change', resetPointerEffects);
  refresh();
  renderGrid();
  const requested = location.hash.startsWith('#title-') && byId[location.hash.slice(7)];
  if (grid && requested) requestAnimationFrame(() => goToCatalog(requested));
})();
