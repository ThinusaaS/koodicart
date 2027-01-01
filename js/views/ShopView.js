/* VIEW: product catalogue and product details. */
KC.Views.Shop = (() => {
  const P = KC.Views.Parts, { esc, money, plural } = KC.Core.Utils;

  const results = (list, q) => list.length
    ? `<p class="muted" role="status">${plural(list.length, 'product')}${q ? ` for "${esc(q)}"` : ''}</p><ul class="product-grid">${list.map(P.productTile).join('')}</ul>`
    : P.empty('No products match', 'Clear a filter or try another word. You can also ask sellers for it.', ['Request a product', '#/request']);

  function render({ list, filters: f }) {
    return `<div class="wrap">${P.pageHead('Shop', 'Buy alone at the normal price, or in a group for less.')}
      <form class="filters" id="filters">
        ${P.field({ name: 'q', label: 'Search', type: 'search', value: f.q })}
        ${P.field({ name: 'cat', label: 'Category', value: f.cat, options: [['', 'All categories'], ...KC.Config.categories.map(c => [c.id, c.name])] })}
        ${P.field({ name: 'max', label: 'Group price', value: f.max, options: [['', 'Any price'], ['500', 'Up to Rs. 500'], ['1000', 'Up to Rs. 1,000'], ['1500', 'Up to Rs. 1,500']] })}
        ${P.field({ name: 'sort', label: 'Sort by', value: f.sort, options: [['', 'Newest'], ['discount', 'Biggest discount'], ['low', 'Lowest price'], ['high', 'Highest price'], ['rating', 'Best rated']] })}
        <label class="check"><input type="checkbox" name="stock" value="1" ${f.stock ? 'checked' : ''}> In stock only</label>
      </form><div id="results">${results(list, f.q)}</div></div>`;
  }
  function bind(root, h) {
    const form = root.querySelector('#filters');
    const run = () => { const f = P.values(form); root.querySelector('#results').innerHTML = results(h.filter(f), f.q); };
    form.addEventListener('input', run);
    form.addEventListener('submit', e => { e.preventDefault(); run(); });
  }

  function renderProduct({ p, groups, reviews, canReview, shareUrl }) {
    const out = p.stock < 1;
    return `<div class="wrap"><p class="crumbs"><a href="#/shop">Shop</a> / <a href="#/shop?cat=${p.category}">${esc(KC.Config.categories.find(c => c.id === p.category).name)}</a></p>
      <div class="detail"><div class="detail-pic">${P.img(p)}</div>
      <div><h1>${esc(p.name)}</h1><p class="rating-line">${P.starRow(p.rating, p.reviewCount)}</p>
        <p class="lead">${esc(p.description)}</p>
        <dl class="facts"><dt>Seller</dt><dd>${esc(p.seller.name)} <span class="badge ${p.seller.verified ? '' : 'wait'}">${p.seller.verified ? 'Verified' : 'Verification pending'}</span></dd>
          <dt>Availability</dt><dd>${out ? 'Out of stock' : p.stock < 15 ? `Only ${plural(p.stock, p.unit)} left` : `In stock, ${plural(p.stock, p.unit)}`}</dd></dl>
        <div class="choice">
          <section class="with-group"><h2>In a group</h2>${P.tag(p.groupPrice, 'each')}<p>Save ${money(p.saving)} (${p.percent}%) on every ${esc(p.unit)} when the group reaches ${p.target}.</p>
            ${out ? '<p>New groups open when stock returns.</p>' : `<a class="btn" href="${groups[0] ? `#/group/${groups[0].id}` : `#/create?product=${p.id}`}">${groups[0] ? 'Join the nearest group' : 'Start a group'}</a>`}</section>
          <section><h2>On your own</h2><p class="plain-price">${money(p.price)} <small>each</small></p>
            ${out ? '<p>Out of stock. Check again later.</p>' : `<form id="buy">${P.stepper('qty', 1, Math.min(p.stock, 20), 'Quantity')}<button class="btn quiet">Add to cart</button></form>`}</section></div>
        <p class="share">Share: ${shareLinks(shareUrl, `${p.name} for ${money(p.groupPrice)} in a KoodiCart group`)}</p></div></div>
      <section class="block"><div class="head"><h2>Open groups for this product</h2>${out ? '' : `<a href="#/create?product=${p.id}">Start another group</a>`}</div>
        ${groups.length ? `<ul class="group-list">${groups.map(P.groupRow).join('')}</ul>` : '<p>No group is open for this product right now.</p>'}</section>
      <section class="block" id="reviews"><h2>Reviews</h2>
        ${reviews.length ? `<ul class="reviews">${reviews.map(r => P.review(r)).join('')}</ul>` : '<p>Nobody has reviewed this product yet.</p>'}
        ${canReview ? `<form id="review" class="card-form" novalidate><h3>Write a review</h3>${P.starInput()}${P.field({ name: 'text', label: 'Your review', type: 'textarea', rows: 3 })}<button class="btn">Post review</button></form>` : '<p class="muted">You can review this product once your order is delivered.</p>'}</section></div>`;
  }
  function shareLinks(url, text) {
    const u = encodeURIComponent(url), t = encodeURIComponent(text);
    return `<a href="https://wa.me/?text=${t}%20${u}" target="_blank" rel="noopener">WhatsApp</a>
      <a href="https://www.facebook.com/sharer/sharer.php?u=${u}" target="_blank" rel="noopener">Facebook</a>
      <button type="button" class="link" data-copy="${esc(url)}">Copy link</button>`;
  }
  function bindProduct(root, h) {
    P.onSubmit(root, '#buy', v => h.buy(parseInt(v.qty) || 1));
    P.onSubmit(root, '#review', h.review);
    P.on(root, 'click', '[data-copy]', el => h.copy(el.dataset.copy));
  }
  return { render, bind, renderProduct, bindProduct, shareLinks };
})();
