/* VIEW: request a product (reverse selling). */
KC.Views.Request = (() => {
  const P = KC.Views.Parts, { esc, money, plural } = KC.Core.Utils;
  const card = r => `<li class="request"><div class="request-top"><div><h3>${esc(r.item)}</h3>
      <p class="muted">${esc(r.name)} in ${esc(r.area)} wants ${r.qty}, up to ${money(r.budget)} each</p></div>
      ${r.groupId ? '' : r.mine ? '<span class="badge">Your request</span>' : `<button class="btn quiet" data-support="${esc(r.id)}" aria-pressed="${r.supported}">${r.supported ? 'Added' : 'I want this too'}</button>`}</div>
    ${r.details ? `<p>${esc(r.details)}</p>` : ''}<p class="small muted">${r.supporters ? `${r.supporters} ${r.supporters === 1 ? 'other shopper wants' : 'other shoppers want'} this` : 'Be the first to add your interest'}</p>
    ${r.offers.length ? `<ul class="offers">${r.offers.map(o => `<li><div><strong>${esc(o.seller.name)}</strong> offers ${P.tag(o.groupPrice, 'each')}<p class="small">For a group of ${o.target}, or ${money(o.price)} alone. ${esc(o.note)}</p></div>
      ${r.mine && !r.groupId ? `<button class="btn" data-accept="${esc(r.id)}" data-seller="${esc(o.sellerId)}">Accept offer</button>` : ''}</li>`).join('')}</ul>` : '<p class="small">No offers yet.</p>'}
    ${r.groupId ? `<a class="btn" href="#/group/${esc(r.groupId)}">Open the group</a>` : ''}</li>`;

  function render({ requests, user }) {
    return `<div class="wrap">${P.pageHead('Request a product', 'Say what you want and what you would pay. Sellers compete to offer it, and the offer you accept becomes a group.')}
      <div class="split"><form id="request" class="card-form" novalidate>
        ${P.field({ name: 'item', label: 'Product and size', hint: 'For example, Basmati rice 10 kg' })}
        ${P.field({ name: 'category', label: 'Category', options: KC.Config.categories.map(c => [c.id, c.name]) })}
        <div class="two">${P.field({ name: 'qty', label: 'How many', type: 'number', value: 1, attrs: 'min="1" max="10"' })}${P.field({ name: 'budget', label: 'Top price each (Rs.)', type: 'number', attrs: 'min="1"' })}</div>
        ${P.field({ name: 'details', label: 'Details (optional)', type: 'textarea', rows: 3, hint: 'Brand, colour or date needed' })}
        <button class="btn">${user ? 'Post request' : 'Log in to post'}</button></form>
      <section><h2>Open requests</h2><ul class="requests">${requests.map(card).join('')}</ul></section></div></div>`;
  }
  function bind(root, h) {
    P.onSubmit(root, '#request', h.create);
    P.on(root, 'click', '[data-support]', el => h.support(el.dataset.support));
    P.on(root, 'click', '[data-accept]', el => h.accept(el.dataset.accept, el.dataset.seller));
  }
  return { render, bind };
})();
