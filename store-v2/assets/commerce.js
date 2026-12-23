(() => {
  'use strict';
  const products = [
    {
      id: 'pro', name: 'GstarCAD 2027 Pro', sku: 'GC-2027-PRO', categories: ['2d'], kind: '2D CAD',
      route: 'direct', price: 699, description: 'Professional 2D/3D CAD with full DWG support, familiar commands and APIs.'
    },
    {
      id: 'standard', name: 'GstarCAD 2027 Standard', sku: 'GC-2027-STD', categories: ['2d'], kind: '2D CAD',
      route: 'direct', price: 399, description: 'Essential 2D drafting, editing and plotting for individual designers and small teams.'
    },
    {
      id: 'architecture', name: 'GstarCAD Architecture', sku: 'GC-ARCH', categories: ['industry'], kind: 'Industry',
      route: 'reseller', action: 'Buy from Reseller', note: 'Authorized reseller',
      description: 'Architectural drafting and documentation, supplied through an authorized local partner.'
    },
    {
      id: 'mechanical', name: 'GstarCAD Mechanical', sku: 'GC-MECH', categories: ['industry'], kind: 'Industry',
      route: 'reseller', action: 'Find Reseller', note: 'Local options',
      description: 'Parts, assemblies and bill-of-materials workflows for mechanical design.'
    },
    {
      id: 'modeling', name: 'GstarCAD 3D', sku: 'GC-3D', categories: ['3d'], kind: '3D / BIM',
      route: 'direct', price: 899, description: 'Parametric 3D modeling, assemblies and engineering drawings for product teams.'
    },
    {
      id: 'bim', name: 'GstarBIM / Enterprise SDK', sku: 'GC-BIM-ENT', categories: ['3d', 'industry'], kind: '3D / BIM',
      route: 'quote', action: 'Request a Quote', note: 'Custom quote',
      description: 'Enterprise BIM coordination, floating network licenses and custom SDK deployment.'
    }
  ];
  const routes = {direct: 'Buy Online', reseller: 'Partner Purchase', quote: 'Enterprise Quote'};
  const links = {
    reseller: 'https://www.gstarcad.net/partner/reseller/',
    quote: 'https://www.gstarcad.net/partner/request',
    official: 'https://www.gstarcad.net/',
    signin: 'https://enweb.gstarcad.net/login/ep-pc.html?returnUrl=https%3A%2F%2Fenweb.gstarcad.net%2Fgstarcad365'
  };
  const regions = {
    US: 'United States', CA: 'Canada', GB: 'United Kingdom', DE: 'Germany', FR: 'France',
    JP: 'Japan', AU: 'Australia', SG: 'Singapore', OTHER: 'Other region'
  };
  // Fixed rates for prototype sample prices.
  const currencies = {
    USD: {label: 'USD ($)', rate: 1},
    EUR: {label: 'EUR (€)', rate: .92},
    GBP: {label: 'GBP (£)', rate: .79},
    JPY: {label: 'JPY (¥)', rate: 151}
  };

  const byId = Object.fromEntries(products.map(product => [product.id, product]));

  const licenses = {perpetual: 'Perpetual', annual: 'Annual subscription'};
  const maxSeats = 99;
  const storageKey = 'gstarsoft-store-home-v1';
  const marketKey = 'gstarsoft-store-market';
  const quoteRequired = 'Quote required';
  const params = new URLSearchParams(location.search);

  function readStorage(storage, key) {
    try { return JSON.parse(window[storage].getItem(key)) || {}; }
    catch { return {}; }
  }
  function writeStorage(storage, key, value) {
    try { window[storage].setItem(key, JSON.stringify(value)); }
    catch { /* URLs still carry the order between local files. */ }
  }
  function seats(value) {
    const amount = Number(value);
    return Number.isFinite(amount) ? Math.min(maxSeats, Math.max(1, Math.floor(amount))) : 1;
  }
  function validLicense(value) {
    return Object.hasOwn(licenses, value) ? value : 'perpetual';
  }
  function storedItems(saved) {
    return Object.entries(saved.cart || {}).flatMap(([id, quantity]) =>
      Object.hasOwn(byId, id) && Number.isInteger(quantity) && quantity > 0
        ? [{id, license: validLicense(saved.licenses?.[id]), quantity: seats(quantity)}] : []);
  }
  function parseItems(value) {
    const parsed = new Map();
    for (const token of value.split(',')) {
      const [id, license, quantity] = token.split(':');
      if (Object.hasOwn(byId, id) && Object.hasOwn(licenses, license) && /^[1-9]\d{0,2}$/.test(quantity) && !parsed.has(id)) {
        parsed.set(id, {id, license, quantity: seats(quantity)});
      }
    }
    return [...parsed.values()];
  }
  function readState(fromUrl = true, saved = readStorage('localStorage', storageKey)) {
    const remembered = readStorage('sessionStorage', marketKey);
    const region = (fromUrl && params.get('region')) || saved.region || remembered.region;
    const currency = (fromUrl && params.get('currency')) || saved.currency || remembered.currency;
    const inUrl = fromUrl && params.has('cart');
    return {
      region: Object.hasOwn(regions, region) ? region : 'US',
      currency: Object.hasOwn(currencies, currency) ? currency : 'USD',
      rememberMarket: saved.rememberMarket !== false,
      items: inUrl ? parseItems(params.get('cart')) : storedItems(saved)
    };
  }
  function restoreSavedState() {
    const saved = readStorage('localStorage', storageKey);
    return Object.hasOwn(saved, 'cart') ? readState(false, saved) : null;
  }
  const state = readState();
  function save() {
    const {region, currency, rememberMarket, items} = state;
    const cart = Object.fromEntries(items.map(({id, quantity}) => [id, quantity]));
    const choices = Object.fromEntries(items.map(({id, license}) => [id, license]));
    writeStorage('sessionStorage', marketKey, {region, currency});
    writeStorage('localStorage', storageKey, {cart, licenses: choices, rememberMarket, ...(rememberMarket && {region, currency})});
  }
  function orderUrl(page, hash = '', filter = '') {
    const {items, region, currency} = state;
    const cart = items.map(({id, license, quantity}) => `${id}:${license}:${quantity}`).join(',');
    const query = new URLSearchParams({cart, region, currency});
    if (filter) query.set('filter', filter);
    return `${page}?${query}${hash}`;
  }
  function productNameParts(product) {
    const slash = product.name.indexOf(' / ');
    const split = slash < 0 ? product.name.indexOf(' ') : slash + 2;
    return [product.name.slice(0, split), product.name.slice(split + 1)];
  }
  function formatPrice(usd, cents = false) {
    if (usd === null) return quoteRequired;
    const {currency} = state;
    const digits = cents && currency !== 'JPY' ? 2 : 0;
    return new Intl.NumberFormat('en-US', {
      style: 'currency', currency, minimumFractionDigits: digits, maximumFractionDigits: digits
    }).format(usd * currencies[currency].rate);
  }
  function unitPrice({id, license}) {
    const price = byId[id].price;
    return price === undefined ? null : license === 'annual' ? Math.round(price * .4) : price;
  }
  function linePrice(line) {
    const unit = unitPrice(line);
    return unit === null ? null : unit * line.quantity;
  }
  function orderTotal(items = state.items) {
    const priced = items.map(linePrice).filter(value => value !== null);
    return priced.length ? priced.reduce((total, value) => total + value, 0) : null;
  }
  function addItem(id, quantity) {
    const existing = state.items.find(line => line.id === id);
    if (existing) existing.quantity = seats(existing.quantity + quantity);
    else state.items.push({id, quantity: seats(quantity), license: 'perpetual'});
  }

  function downloadPdf(title, lines, filename) {
    const escapePdf = value => value.replace(/[\\()]/g, '\\$&');
    const stream = `BT /F1 27 Tf 48 780 Td (Gstarsoft Store) Tj /F1 16 Tf 0 -38 Td (${escapePdf(title)}) Tj /F1 11 Tf\n${lines.map(line => `0 -20 Td (${escapePdf(line)}) Tj`).join('\n')}\nET`;
    const objects = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>', `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`];
    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    for (const [i, body] of objects.entries()) {
      offsets.push(pdf.length);
      pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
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

  function downloadQuote() {
    const {currency, region, items} = state;
    const amount = value => value === null ? quoteRequired :
      `${currency} ${(value * currencies[currency].rate).toFixed(currency === 'JPY' ? 0 : 2)}`;
    const lines = [`Market: ${regions[region]}`, ''];
    for (const item of items) {
      const product = byId[item.id];
      lines.push(`${product.name} (${product.sku})`,
        `${licenses[item.license]} | Seats: ${item.quantity} | Line subtotal: ${amount(linePrice(item))}`);
    }
    lines.push('', `Priced items subtotal: ${amount(orderTotal())}`, 'Sample estimate for procurement review.');
    downloadPdf('Sample license quote', lines, 'Gstarsoft-Quote.pdf');
  }
  window.StoreCommerce = {
    products, routes, links, regions, currencies, licenses, byId, maxSeats, quoteRequired, params, state,
    restoreSavedState, save, seats, orderUrl, productNameParts, formatPrice, unitPrice, linePrice, orderTotal, addItem, downloadQuote
  };
})();
