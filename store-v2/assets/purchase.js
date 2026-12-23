(() => {
  'use strict';
  const {state, params, regions, licenses, routes, byId, links, maxSeats, seats, unitPrice,
    linePrice, orderTotal, formatPrice, productNameParts, downloadQuote, addItem, orderUrl, save} = window.StoreCommerce;
  const grid = document.querySelector('#purchase-grid');
  const empty = document.querySelector('#purchase-empty');
  const form = document.querySelector('#product-config');
  const selector = form.querySelector('#order-item');
  const quantityField = form.elements.seats;
  const detailImage = document.querySelector('#detail-art');
  const showcase = document.querySelector('#detail-showcase');
  const review = document.querySelector('#order-review');
  let selected = state.items[0]?.id;

  if (!selected && !params.has('cart')) {
    addItem('pro', 1);
    selected = 'pro';
  }

  function setText(selector, value) {
    document.querySelector(selector).textContent = value;
  }
  function updateValues(item) {
    setText('[data-unit-price]', formatPrice(unitPrice(item), state.currency !== 'USD'));
    setText('[data-unit-suffix]', item.license === 'annual' ? ' / seat / year' : ' / seat');
    setText('[data-purchase-total]', formatPrice(linePrice(item), true));
    form.querySelector('[data-quantity-step="-1"]').disabled = item.quantity <= 1;
    form.querySelector('[data-quantity-step="1"]').disabled = item.quantity >= maxSeats;
  }
  function render() {
    const item = state.items.find(line => line.id === selected) || state.items[0];
    grid.hidden = !item;
    empty.hidden = Boolean(item);
    if (!item) return;
    selected = item.id;
    const product = byId[item.id];
    const [brand, edition] = productNameParts(product);
    const direct = product.route === 'direct';
    setText('[data-purchase-region]', `Ship to · ${regions[state.region]}`);
    setText('[data-purchase-category]', product.kind);
    setText('[data-product-status]', routes[product.route]);
    setText('[data-purchase-brand]', brand);
    setText('[data-purchase-edition]', edition);
    setText('[data-purchase-sku]', product.sku);
    setText('[data-purchase-description]', product.description);
    setText('[data-purchase-currency]', state.currency);
    setText('[data-line-label]', state.items.length > 1 ? 'Estimated item total' : 'Estimated total');
    setText('[data-quote-note]', direct ? 'Sample pricing. Your PDF includes every item in the cart.' : 'Final pricing is confirmed by Gstarsoft or your reseller. Your PDF includes every item in the cart.');
    document.querySelector('[data-unit-suffix]').hidden = !direct;
    document.querySelector('.purchase-maintenance').hidden = !direct;
    document.querySelector('[data-pro-features]').hidden = item.id !== 'pro';
    document.querySelector('#review-order').hidden = !state.items.some(line => unitPrice(line) !== null);
    const contact = document.querySelector('#quote-contact');
    contact.hidden = direct;
    contact.classList.toggle('secondary', !document.querySelector('#review-order').hidden);
    contact.classList.toggle('primary', document.querySelector('#review-order').hidden);
    contact.firstChild.textContent = product.route === 'reseller' ? 'Find a Reseller' : 'Contact Sales';
    contact.href = product.route === 'reseller' ? links.reseller : links.quote;
    selector.replaceChildren(...state.items.map(line => new Option(byId[line.id].name, line.id)));
    selector.value = selected;
    document.querySelector('[data-product-select]').hidden = state.items.length < 2;
    form.elements.license.value = item.license;
    quantityField.value = item.quantity;
    if (showcase.dataset.product !== selected || !detailImage.getAttribute('src')) {
      showcase.dataset.product = selected;
      detailImage.src = `assets/products/${selected}.webp`;
    }
    updateValues(item);
  }
  function applyConfiguration() {
    const item = state.items.find(line => line.id === selected);
    if (!item || !quantityField.validity.valid) return false;
    item.quantity = seats(quantityField.value);
    item.license = form.elements.license.value;
    updateValues(item);
    save();
    try { history.replaceState(null, '', orderUrl('product.html')); }
    catch { /* Purchase links still include the configuration on local files. */ }
    document.dispatchEvent(new Event('store:configuration'));
    return true;
  }
  function reviewOrder() {
    const needsQuote = state.items.some(item => linePrice(item) === null);
    setText('[data-review-market]', `${regions[state.region]} · ${state.currency}`);
    setText('[data-review-label]', needsQuote ? 'Priced items subtotal' : 'Sample subtotal');
    setText('[data-review-total]', formatPrice(orderTotal(), true));
    document.querySelector('[data-review-lines]').innerHTML = state.items.map(item => `<li>
      <span><strong>${byId[item.id].name}</strong><small>${licenses[item.license]} · ${item.quantity} ${item.quantity === 1 ? 'seat' : 'seats'}</small></span>
      <span>${formatPrice(linePrice(item), true)}</span></li>`).join('');
    const link = document.querySelector('[data-official-link]');
    link.href = links.official;
    const checkoutLink = document.querySelector('[data-checkout-link]');
    if (checkoutLink) checkoutLink.href = orderUrl('checkout.html');
    review.showModal();
  }
  selector.addEventListener('change', () => { selected = selector.value; render(); });
  form.addEventListener('input', event => { if (event.target !== selector) applyConfiguration(); });
  quantityField.addEventListener('change', () => {
    quantityField.value = seats(quantityField.value);
    applyConfiguration();
  });
  form.addEventListener('click', event => {
    const button = event.target.closest('[data-quantity-step]');
    if (!button) return;
    quantityField.value = seats(seats(quantityField.value) + Number(button.dataset.quantityStep));
    applyConfiguration();
    if (button.disabled) quantityField.focus();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (applyConfiguration()) reviewOrder();
  });
  document.querySelector('#download-quote').addEventListener('click', () => {
    if (applyConfiguration()) downloadQuote();
    else quantityField.reportValidity();
  });
  review.addEventListener('click', event => { if (event.target === review) review.close(); });
  document.addEventListener('store:state', render);
  document.dispatchEvent(new Event('store:configuration'));
  render();
})();
