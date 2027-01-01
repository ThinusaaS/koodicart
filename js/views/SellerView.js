/* VIEW: seller dashboard. */
KC.Views.Seller = (() => {
  const P = KC.Views.Parts, { esc, money, plural, date } = KC.Core.Utils;
  const TABS = [['overview', 'Overview'], ['products', 'Products'], ['orders', 'Orders'], ['requests', 'Customer requests']];
  const IMAGES = [['parcel', 'Parcel'], ['nadu-rice', 'Rice sack'], ['red-lentils', 'Dhal pack'], ['white-sugar', 'Sugar pack'], ['coconut-oil', 'Oil bottle'], ['ceylon-tea', 'Tea box'], ['milk-powder', 'Milk powder'], ['washing-powder', 'Washing powder'], ['dishwash-liquid', 'Dishwash bottle'], ['bath-soap', 'Soap bars'], ['tissue-rolls', 'Tissue rolls'], ['led-bulb', 'Light bulb'], ['exercise-books', 'Exercise books'], ['a4-paper', 'Paper ream'], ['ballpoint-pens', 'Pens'], ['geometry-set', 'Geometry set']];

  const products = ({ products, edit }) => `<div class="split wide-left"><section><h2>Your products</h2>${products.length ? `<div class="scroll"><table><thead><tr><th>Product</th><th>Normal</th><th>Group</th><th>Target</th><th>Stock</th><th><span class="sr">Actions</span></th></tr></thead><tbody>
      ${products.map(p => `<tr><td>${esc(p.name)}</td><td>${money(p.price)}</td><td>${money(p.groupPrice)} <span class="muted small">${p.percent}% off</span></td><td>${p.target}</td><td>${p.stock || '<strong>None</strong>'}</td><td><a href="#/seller/products?edit=${esc(p.id)}">Edit</a> <button class="link" data-delete="${esc(p.id)}">Delete</button></td></tr>`).join('')}</tbody></table></div>` : '<p>Add your first product with the form.</p>'}</section>
    <form id="product" class="card-form" novalidate><h2>${edit ? `Edit ${esc(edit.name)}` : 'Add a product'}</h2><input type="hidden" name="id" value="${edit ? esc(edit.id) : ''}">
      ${P.field({ name: 'name', label: 'Name and size', value: edit?.name })}${P.field({ name: 'category', label: 'Category', value: edit?.category, options: KC.Config.categories.map(c => [c.id, c.name]) })}
      <div class="two">${P.field({ name: 'price', label: 'Normal price (Rs.)', type: 'number', value: edit?.price })}${P.field({ name: 'groupPrice', label: 'Group price (Rs.)', type: 'number', value: edit?.groupPrice })}</div>
      <div class="two">${P.field({ name: 'target', label: 'Group target', type: 'number', value: edit?.target ?? 10 })}${P.field({ name: 'stock', label: 'Stock', type: 'number', value: edit?.stock })}</div>
      <div class="two">${P.field({ name: 'unit', label: 'Sold as', value: edit?.unit, options: ['pack', 'bag', 'bottle', 'box', 'set', 'ream', 'bulb'].map(u => [u, u[0].toUpperCase() + u.slice(1)]) })}${P.field({ name: 'image', label: 'Picture', value: edit?.image, options: IMAGES })}</div>
      ${P.field({ name: 'description', label: 'Description', type: 'textarea', rows: 3, value: edit?.description })}
      <button class="btn">${edit ? 'Save changes' : 'Add product'}</button>${edit ? ' <a href="#/seller/products">Cancel</a>' : ''}</form></div>`;

  const orders = ({ orders, sellerId }) => `<h2>Orders</h2>${orders.length ? `<div class="scroll"><table><thead><tr><th>Order</th><th>Date</th><th>Customer</th><th>Your items</th><th>Value</th><th>Status</th><th><span class="sr">Actions</span></th></tr></thead><tbody>${orders.map(o => {
    const mine = o.lines.filter(l => l.sellerId === sellerId);
    return `<tr><td>${o.id}</td><td>${date(o.at)}</td><td>${esc(o.name)}</td><td>${mine.map(l => `${esc(l.name)} × ${l.qty}`).join('<br>')}</td><td>${money(mine.reduce((t, l) => t + l.qty * l.unitPrice, 0))}</td><td>${KC.Config.orderSteps[o.step]}</td><td>${o.step < 3 ? `<button class="btn quiet" data-advance="${o.id}">Mark as ${KC.Config.orderSteps[o.step + 1].toLowerCase()}</button>` : ''}</td></tr>`;
  }).join('')}</tbody></table></div>` : '<p>Orders for your products appear here after customers pay.</p>'}`;

  const requests = ({ requests, sellerId }) => `<h2>Customer requests</h2><ul class="requests">${requests.filter(r => !r.groupId).map(r => {
    const mine = r.offers.find(o => o.sellerId === sellerId);
    return `<li class="request"><h3>${esc(r.item)}</h3><p>${esc(r.name)} in ${esc(r.area)} wants ${r.qty}, up to ${money(r.budget)} each. ${plural(r.supporters, 'other shopper')} interested.</p><p>${esc(r.details)}</p>
      <form class="offer-form" data-id="${esc(r.id)}" novalidate>${P.field({ name: 'price', label: 'Normal price', type: 'number', value: mine?.price }).replaceAll('f-price', 'f-price-' + r.id)}${P.field({ name: 'groupPrice', label: 'Group price', type: 'number', value: mine?.groupPrice }).replaceAll('f-groupPrice', 'f-gp-' + r.id)}${P.field({ name: 'target', label: 'Group target', type: 'number', value: mine?.target }).replaceAll('f-target', 'f-t-' + r.id)}${P.field({ name: 'note', label: 'Note', value: mine?.note }).replaceAll('f-note', 'f-n-' + r.id)}<button class="btn">${mine ? 'Update offer' : 'Send offer'}</button></form></li>`;
  }).join('') || '<li>No open requests.</li>'}</ul>`;

  const overview = ({ products, orders, requests, sellerId }) => {
    const toDeliver = orders.filter(o => o.step < 3).length;
    const toAnswer = requests.filter(r => !r.groupId && !r.offers.some(o => o.sellerId === sellerId)).length;
    const lowStock = products.filter(p => p.stock <= 10).length;
    const card = (n, title, action, tab) => `<li><a href="#/seller/${tab}"><strong>${n}</strong><span>${title}</span><em>${action}</em></a></li>`;
    return `<h2>Needs your attention</h2><ul class="todo">
      ${card(toDeliver, 'Orders not yet delivered', 'Update orders', 'orders')}
      ${card(toAnswer, 'Customer requests without your offer', 'Send offers', 'requests')}
      ${card(lowStock, 'Products with 10 or fewer in stock', 'Check stock', 'products')}</ul>
      <div class="actions"><a class="btn" href="#/seller/products">Add or edit products</a></div>`;
  };

  function render(d) {
    const s = d.summary;
    return `<div class="wrap seller-shell">${P.pageHead(esc(d.seller.name), d.seller.verified ? 'Verified seller' : 'Verification pending. Your products are listed with this label until we check your documents.')}
      ${d.seller.verified ? '' : `<div class="verify"><p><strong>Demo only:</strong> no documents are checked. This button shows what happens after KoodiCart approves a seller.</p><button type="button" class="btn" data-verify>Verify my account</button></div>`}
      <dl class="stats"><div><dt>Orders</dt><dd>${s.orders}</dd></div><div><dt>Units sold</dt><dd>${s.units}</dd></div><div><dt>Sales</dt><dd>${money(s.sales)}</dd></div><div><dt>KoodiCart fee (${KC.Config.rules.commissionPercent}%)</dt><dd>${money(s.fee)}</dd></div><div><dt>Your payout</dt><dd>${money(s.payout)}</dd></div></dl>
      <div class="dash"><nav class="side" aria-label="Dashboard">${TABS.map(([id, t]) => `<a href="#/seller/${id}" ${id === d.tab ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
      <section class="dash-main">${{ overview, products, orders, requests }[d.tab](d)}</section></div></div>`;
  }
  function bind(root, h) {
    P.onSubmit(root, '#product', h.save);
    P.on(root, 'click', '[data-verify]', h.verify);
    P.on(root, 'click', '[data-delete]', el => { if (el.dataset.sure) h.remove(el.dataset.delete); else { el.dataset.sure = 1; el.textContent = 'Confirm delete'; } });
    P.on(root, 'click', '[data-advance]', el => h.advance(el.dataset.advance));
    P.onSubmit(root, '.offer-form', (v, form) => h.offer(form.dataset.id, v, form));
  }
  return { render, bind };
})();
