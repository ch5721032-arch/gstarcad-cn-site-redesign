(() => {
  'use strict';

  const StoreCommerce = window.StoreCommerce;
  if (!StoreCommerce) return;

  const {
    byId, state, regions, licenses, maxSeats, seats, save, orderUrl,
    formatPrice, linePrice, orderTotal
  } = StoreCommerce;
  const page = document.body.dataset.flowPage;
  const params = new URLSearchParams(location.search);
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  let toastTimer;

  function announce(message) {
    const toast = $('#toast');
    if (!toast) return;
    toast.textContent = message;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.textContent = ''; }, 3200);
  }

  function downloadPdf(title, lines, filename) {
    const escapePdf = value => String(value).replace(/[\\()]/g, '\\$&');
    const stream = `BT /F1 27 Tf 48 780 Td (Gstarsoft Store) Tj /F1 16 Tf 0 -38 Td (${escapePdf(title)}) Tj /F1 11 Tf\n${lines.map(line => `0 -20 Td (${escapePdf(line)}) Tj`).join('\n')}\nET`;
    const objects = [
      '<< /Type /Catalog /Pages 2 0 R >>',
      '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
      `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`
    ];
    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    for (const [index, body] of objects.entries()) {
      offsets.push(pdf.length);
      pdf += `${index + 1} 0 obj\n${body}\nendobj\n`;
    }
    const xref = pdf.length;
    pdf += `xref\n0 ${offsets.length}\n0000000000 65535 f \n${offsets.slice(1).map(offset => `${String(offset).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
    const url = URL.createObjectURL(new Blob([pdf], { type: 'application/pdf' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function withMaintenance(url, extended) {
    if (!extended) return url;
    return `${url}${url.includes('?') ? '&' : '?'}maintenance=extended`;
  }

  function priceOrQuote(value, cents = true) {
    return value === null ? StoreCommerce.quoteRequired : formatPrice(value, cents);
  }

  function checkoutItemMarkup(item) {
    const product = byId[item.id];
    if (!product) return '';
    const price = linePrice(item);
    return `
      <li class="flow-cart-item" data-flow-item="${product.id}">
        <img src="assets/products/${product.id}.webp" width="1080" height="720" alt="" decoding="async">
        <div class="flow-cart-copy">
          <strong>${product.name}</strong>
          <small>${licenses[item.license] || 'Perpetual'} · ${product.sku}</small>
        </div>
        <span class="flow-cart-price">${priceOrQuote(price)}</span>
        <div class="flow-cart-actions">
          <div class="seat-control" role="group" aria-label="Quantity for ${product.name}">
            <button type="button" data-flow-step="-1" aria-label="Decrease ${product.name} seats" ${item.quantity <= 1 ? 'disabled' : ''}>−</button>
            <input type="number" data-flow-quantity min="1" max="${maxSeats}" value="${item.quantity}" inputmode="numeric" aria-label="${product.name} seats">
            <button type="button" data-flow-step="1" aria-label="Increase ${product.name} seats" ${item.quantity >= maxSeats ? 'disabled' : ''}>+</button>
          </div>
          <button class="flow-remove" type="button" data-flow-remove="${product.id}">Remove</button>
        </div>
      </li>`;
  }

  function persistCheckout() {
    save();
    try {
      history.replaceState(null, '', orderUrl('checkout.html'));
    } catch { /* URLs still carry the order between local files. */ }
    document.dispatchEvent(new Event('store:configuration'));
    renderCheckout();
  }

  function renderCheckout() {
    const items = state.items;
    const count = items.reduce((sum, item) => sum + item.quantity, 0);
    const list = $('#checkoutItems');
    const empty = $('#checkoutEmpty');
    if (!list || !empty) return;

    $('#cartItemCount').textContent = `${count} ${count === 1 ? 'Item' : 'Items'} · Digital Delivery`;
    list.innerHTML = items.map(checkoutItemMarkup).join('');
    list.hidden = items.length === 0;
    empty.hidden = items.length > 0;
    $('#editConfiguration').hidden = items.length === 0;
    $('#editConfiguration').href = orderUrl('product.html');

    const region = $('#billingRegion');
    if (region) region.value = regions[state.region] || 'United States';

    const priced = items.filter(item => linePrice(item) !== null);
    const hasPriced = priced.length > 0;
    const maintenanceRow = $('#maintenanceRow');
    const maintenanceToggle = $('#extendMaintenance');
    if (maintenanceRow) maintenanceRow.hidden = !hasPriced;
    if (!hasPriced && maintenanceToggle) maintenanceToggle.checked = false;
    const extended = Boolean(maintenanceToggle?.checked && hasPriced);
    const subtotal = orderTotal(items);
    const total = extended && subtotal !== null ? subtotal + 199 : subtotal;

    $('#maintenancePrice').textContent = `+${formatPrice(199, true)}`;
    $('#maintenanceLine').hidden = !extended;
    $('#checkoutMaintenance').textContent = `+${formatPrice(199, true)}`;
    $('#subtotalLabel').textContent = items.some(item => linePrice(item) === null) ? 'Priced items subtotal' : 'Subtotal';
    $('#checkoutSubtotal').textContent = priceOrQuote(subtotal);
    $('#checkoutTotal').textContent = priceOrQuote(total);
    $('#checkoutCurrency').textContent = state.currency;
    $('#quoteNote').hidden = !items.some(item => linePrice(item) === null);

    const continueButton = $('#continueToConfirmation');
    const disabled = items.length === 0 || total === null;
    continueButton.classList.toggle('is-disabled', disabled);
    continueButton.setAttribute('aria-disabled', String(disabled));
    if (disabled) continueButton.setAttribute('tabindex', '-1');
    else continueButton.removeAttribute('tabindex');
    continueButton.href = withMaintenance(orderUrl('order-confirmation.html'), extended);
  }

  function initCheckout() {
    const list = $('#checkoutItems');
    const maintenanceToggle = $('#extendMaintenance');
    const continueButton = $('#continueToConfirmation');
    if (!list) return;

    list.addEventListener('click', event => {
      const itemNode = event.target.closest('[data-flow-item]');
      if (!itemNode) return;
      const productId = itemNode.dataset.flowItem;
      const item = state.items.find(line => line.id === productId);
      if (!item) return;
      const step = event.target.closest('[data-flow-step]');
      if (step) {
        item.quantity = seats(item.quantity + Number(step.dataset.flowStep));
        persistCheckout();
        return;
      }
      const remove = event.target.closest('[data-flow-remove]');
      if (remove) {
        state.items = state.items.filter(line => line.id !== productId);
        persistCheckout();
      }
    });

    list.addEventListener('change', event => {
      const input = event.target.closest('[data-flow-quantity]');
      if (!input) return;
      const itemNode = input.closest('[data-flow-item]');
      const item = itemNode && state.items.find(line => line.id === itemNode.dataset.flowItem);
      if (!item) return;
      input.value = seats(input.value);
      item.quantity = Number(input.value);
      persistCheckout();
    });

    maintenanceToggle?.addEventListener('change', renderCheckout);
    continueButton?.addEventListener('click', event => {
      if (continueButton.getAttribute('aria-disabled') === 'true') {
        event.preventDefault();
        announce('Add a priced product to continue to checkout.');
      }
    });
    document.addEventListener('store:state', renderCheckout);
    renderCheckout();
  }

  function renderConfirmation() {
    const list = $('#confirmationItems');
    if (!list) return;
    let items = state.items;
    if (!items.length) {
      items = [{ id: 'pro', license: 'perpetual', quantity: 1 }];
    }
    const extended = params.get('maintenance') === 'extended';
    const subtotal = orderTotal(items);
    const total = extended && subtotal !== null ? subtotal + 199 : subtotal;
    const rows = items.map(item => {
      const product = byId[item.id];
      if (!product) return '';
      return `<li>
        <span><strong>${product.name}</strong><small>${licenses[item.license] || 'Perpetual'} · ${item.quantity} ${item.quantity === 1 ? 'Seat' : 'Seats'} · 1-Year Maintenance</small></span>
        <span>${priceOrQuote(linePrice(item))}</span>
      </li>`;
    });
    if (extended) {
      rows.push(`<li>
        <span><strong>Maintenance &amp; Updates</strong><small>Extended coverage to 3 years</small></span>
        <span>+${formatPrice(199, true)}</span>
      </li>`);
    }
    list.innerHTML = rows.join('');
    $('#confirmationCurrency').textContent = state.currency;
    $('#confirmationTotal').textContent = priceOrQuote(total);

    $('#downloadInvoice')?.addEventListener('click', () => {
      const lines = [`Invoice #GS-2027-04821`, `Date: 2027-01-03`, `Market: ${regions[state.region] || regions.US}`, ''];
      items.forEach(item => {
        const product = byId[item.id];
        if (!product) return;
        lines.push(`${product.name} (${product.sku})`);
        lines.push(`${licenses[item.license] || 'Perpetual'} · ${item.quantity} seat(s) · ${priceOrQuote(linePrice(item))}`);
      });
      if (extended) lines.push(`Maintenance extension: +${formatPrice(199, true)}`);
      lines.push('', `Total: ${priceOrQuote(total)}`, 'Sample invoice for prototype review.');
      downloadPdf('Invoice #GS-2027-04821', lines, 'Gstarsoft-Invoice.pdf');
    });
  }

  function initAccount() {
    const licenseDialog = $('#license-dialog');
    const licenseContent = $('#license-content');
    if (licenseDialog && licenseContent) {
      $$('[data-view-license]').forEach(button => {
        button.addEventListener('click', () => {
          const product = button.dataset.licenseProduct || 'GstarCAD 2027 Pro';
          const order = button.dataset.licenseOrder || 'GS-2027-04821';
          $('#license-title').textContent = 'License details';
          licenseContent.innerHTML = `
            <div class="flow-license-content">
              <p><strong>${product}</strong> · Order #${order}</p>
              <div class="flow-license-key">GSCD-2027-XXXX-XXXX</div>
              <dl class="flow-license-meta">
                <div><dt>Status</dt><dd>Active</dd></div>
                <div><dt>License type</dt><dd>Perpetual · 1 seat</dd></div>
                <div><dt>Maintenance</dt><dd>1 year included</dd></div>
                <div><dt>Delivery</dt><dd>Email and Gstarsoft ID</dd></div>
              </dl>
            </div>`;
          licenseDialog.showModal();
        });
      });
      licenseDialog.addEventListener('click', event => {
        if (event.target === licenseDialog) licenseDialog.close();
      });
    }

    $('#accountQuoteDownload')?.addEventListener('click', () => {
      downloadPdf(
        'PDF Quote — GstarCAD Architecture',
        ['Quote #GS-2026-03477', 'Date: 2026-10-07', 'GstarCAD Architecture', 'Perpetual · 1 seat', 'Status: Sample PDF quote', '', 'Sample quote for prototype review.'],
        'Gstarsoft-Quote.pdf'
      );
    });

    $('#accountInvoiceDownload')?.addEventListener('click', () => {
      downloadPdf(
        'Invoice #GS-2027-04821',
        ['Date: 2027-01-03', 'GstarCAD 2027 Pro', 'Perpetual · 1 Seat · 1-Year Maintenance', 'Total: $699.00', '', 'Sample invoice for prototype review.'],
        'Gstarsoft-Invoice.pdf'
      );
    });
  }

  if (page === 'checkout') initCheckout();
  if (page === 'order-confirmation') renderConfirmation();
  if (page === 'account') initAccount();
})();
