/* VIEW: nearby groups, one group, and the create-group form. */
KC.Views.Group = (() => {
  const P = KC.Views.Parts, { esc, money, plural } = KC.Core.Utils;

  const results = list => list.length ? `<ul class="group-list">${list.map(P.groupRow).join('')}</ul>`
    : P.empty('No open groups here', 'Widen the distance, or be the first to start one.', ['Start a group', '#/create']);

  function renderList({ list, mine, location }) {
    return `<div class="wrap">${P.pageHead('Nearby groups', `Distances are measured from ${esc(location.name)}.`)}
      ${mine.length ? `<section class="mine"><h2>Your groups</h2><ul>${mine.map(g => `<li><a href="#/group/${esc(g.id)}">${esc(g.product.name)}, ${esc(g.area)}</a><span>${{ open: `${g.remaining} more needed`, unlocked: g.myPaid ? 'Paid' : 'Ready to pay', expired: 'Closed, not charged' }[g.status]}</span></li>`).join('')}</ul></section>` : ''}
      <form class="filters" id="gfilters">
        ${P.field({ name: 'km', label: 'Distance', options: [['', 'Any distance'], ['5', 'Within 5 km'], ['15', 'Within 15 km'], ['50', 'Within 50 km']] })}
        ${P.field({ name: 'cat', label: 'Category', options: [['', 'All categories'], ...KC.Config.categories.map(c => [c.id, c.name])] })}
        ${P.field({ name: 'sort', label: 'Show first', options: [['near', 'Nearest'], ['soon', 'Closing soonest'], ['full', 'Closest to target']] })}
        <button type="button" class="btn quiet" data-act="locate">Use my location</button></form>
      <div id="results">${results(list)}</div></div>`;
  }
  function bindList(root, h) {
    const form = root.querySelector('#gfilters');
    form.addEventListener('change', () => { root.querySelector('#results').innerHTML = results(h.filter(P.values(form))); });
    form.addEventListener('submit', e => e.preventDefault());
    P.on(root, 'click', '[data-act="locate"]', h.locate);
  }

  function statusPanel(g, qty) {
    const mineTotal = money(g.groupPrice * g.myQty);
    if (g.status === 'expired') return `<h2>This group has closed</h2><p>It reached ${g.filled} of ${plural(g.target, g.unit)} before time ran out. Nobody was charged.</p><a class="btn" href="#/create?product=${esc(g.productId)}">Start a new group</a>`;
    if (g.myPaid) return `<h2>You have paid</h2><p>${plural(g.myQty, g.unit)} for ${mineTotal}.</p><a class="btn" href="#/orders">Track my order</a>`;
    const form = label => `<form id="join">${P.stepper('qty', qty, KC.Config.rules.maxPerMember, `Number of ${g.unit}s`)}<button class="btn">${label}</button></form>`;
    if (g.status === 'unlocked') return g.myQty
      ? `<h2>Group price unlocked</h2><p>Your ${plural(g.myQty, g.unit)}: <strong>${mineTotal}</strong>. You save ${money((g.price - g.groupPrice) * g.myQty)}.</p><p>Pay within ${P.timer(g.payBy)} to keep your place.</p><button class="btn" data-act="pay">Pay my share</button>`
      : `<h2>Group price unlocked</h2><p>You can still join at ${money(g.groupPrice)} each.</p>${form('Join group')}`;
    return g.myQty
      ? `<h2>You're in with ${plural(g.myQty, g.unit)}</h2><p>You pay ${mineTotal} once ${g.remaining} more ${g.remaining === 1 ? 'is' : 'are'} taken. Nothing to pay yet.</p>${form('Change quantity')}<button class="link" data-act="leave">Leave group</button>`
      : `<h2>Join this group</h2><p>You pay only if the target is reached.</p>${form('Join group')}`;
  }

  function renderShow({ g, qty, shareUrl }) {
    const done = g.status === 'unlocked';
    return `<div class="wrap"><p class="crumbs"><a href="#/groups">Nearby groups</a></p>
      <div class="group-page"><section class="group-main ${g.status}">
        <div class="group-top">${P.img(g.product)}<div><h1>${esc(g.product.name)}</h1><p>${esc(g.pickup)}, ${esc(g.area)}. ${g.distance.toFixed(1)} km away</p><p><a href="#/product/${esc(g.productId)}">Product details</a></p></div></div>
        ${P.slots(g)}
        <p class="group-state">${done ? `Target reached with ${plural(g.filled, g.unit)}. The price dropped for everyone.` : `${g.filled} of ${plural(g.target, g.unit)} taken`}</p>
        <dl class="price-pair"><div><dt>Normal price</dt><dd>${done ? `<s>${money(g.price)}</s>` : money(g.price)}</dd></div><div><dt>Group price${done ? '' : ` at ${g.target}`}</dt><dd>${P.tag(g.groupPrice, `${g.percent}% off`)}</dd></div>
          <div><dt>${g.status === 'expired' ? 'Status' : 'Closes in'}</dt><dd>${P.timer(g.endsAt)}</dd></div></dl></section>
      <aside><section class="act-panel">${statusPanel(g, qty)}</section>
        <section><h2>Members</h2><ul class="members">${g.members.map(m => `<li><span>${esc(m.name)}</span><span>${plural(m.qty, g.unit)}${m.paid ? ', paid' : ''}</span></li>`).join('')}</ul></section>
        ${g.status === 'expired' ? '' : `<section><h2>Invite others</h2><p class="share">${KC.Views.Shop.shareLinks(shareUrl, `Join my KoodiCart group for ${g.product.name} at ${money(g.groupPrice)}. ${g.remaining ? plural(g.remaining, g.unit) + ' to go.' : ''}`)}</p></section>`}
        <section><h2>Delivery</h2><p>Free pickup at ${esc(g.pickup)}, or ${money(g.deliveryShare)} each to your door with ${plural(g.members.length + (g.myQty ? 0 : 1), 'member')} sharing.</p></section></aside></div>
      ${g.status === 'open' ? `<section class="demo-tools"><h2>Presentation controls</h2><p>Real shoppers would join from their own devices. These buttons stand in for them.</p><button class="btn quiet" data-act="sim-join">Simulate another shopper joining</button><button class="btn quiet" data-act="sim-end">Simulate time running out</button></section>` : ''}</div>`;
  }
  function bindShow(root, h) {
    P.onSubmit(root, '#join', v => h.join(parseInt(v.qty)));
    ['pay', 'leave', 'sim-join', 'sim-end'].forEach(a => P.on(root, 'click', `[data-act="${a}"]`, h[a]));
    P.on(root, 'click', '[data-copy]', el => h.copy(el.dataset.copy));
  }

  const preview = (p, f) => {
    if (!p) return '';
    const target = Math.max(+f.target || p.target, 1), qty = Math.min(Math.max(+f.qty || 1, 1), target);
    return `${P.img(p)}<h2>${esc(p.name)}</h2>${P.slots({ target, filled: 0, unit: p.unit, myQty: 0 }, qty)}
      <p>${P.tag(p.groupPrice, 'each')} <span class="alone">${money(p.price)} alone</span></p><p>Your share: ${money(p.groupPrice * qty)}. You save ${money(p.saving * qty)} when the target is reached.</p>`;
  };
  function renderCreate({ products, product, location }) {
    return `<div class="wrap">${P.pageHead('Start a group', 'Choose a product and a pickup point, then invite people. You pay only when the target is reached.')}
      <div class="split"><form id="create" class="card-form" novalidate>
        ${P.field({ name: 'productId', label: 'Product', value: product && product.id, options: products.map(p => [p.id, `${p.name}, ${money(p.groupPrice)} in a group`]) })}
        <div class="two">${P.field({ name: 'qty', label: 'How many for you', type: 'number', value: 1, attrs: 'min="1" max="10"' })}
        ${P.field({ name: 'target', label: 'Group target', type: 'number', value: product && product.target, hint: product && `At least ${plural(product.target, product.unit)}`, attrs: 'min="2" max="100"' })}</div>
        <div class="two">${P.field({ name: 'area', label: 'Area', value: location.id, options: KC.Config.locations.map(l => [l.id, l.name]) })}
        ${P.field({ name: 'hours', label: 'Keep open for', value: 48, options: [[24, '1 day'], [48, '2 days'], [72, '3 days'], [168, '7 days']] })}</div>
        ${P.field({ name: 'pickup', label: 'Pickup point', hint: 'For example, University main gate' })}
        <button class="btn">Start group</button></form><aside id="preview" class="preview">${preview(product, {})}</aside></div></div>`;
  }
  function bindCreate(root, h) {
    const form = root.querySelector('#create');
    const redraw = () => { root.querySelector('#preview').innerHTML = preview(h.product(form.productId.value), P.values(form)); };
    form.addEventListener('input', e => {
      if (e.target.name === 'productId') {
        const p = h.product(form.productId.value), msg = root.querySelector('#f-target-msg');
        form.elements.target.value = p.target;
        msg.dataset.hint = msg.textContent = `At least ${plural(p.target, p.unit)}`;
      }
      redraw();
    });
    P.onSubmit(root, '#create', h.create);
  }
  return { renderList, bindList, renderShow, bindShow, renderCreate, bindCreate };
})();
