/* VIEW: reusable pieces of HTML (prices, group meter, forms, rows) used by several screens.
   Views only turn data into HTML and report clicks. They never call a model. */
KC.Views.Parts = (() => {
  const { esc, money, plural, countdown } = KC.Core.Utils;

  const icon = name => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const img = (p, cls = '') => `<img class="photo ${cls}" src="assets/images/products/photos/${esc(p.image)}.jpg" alt="${esc(p.name)}" width="200" height="200" loading="lazy">`;

  /* One small bag per unit in the group: filled = taken, lime = yours, outline = still needed */
  function slots(g, preview = 0) {
    const per = Math.ceil(g.target / 25), n = Math.ceil(g.target / per);
    const taken = Math.min(n, Math.floor((g.filled + preview) / per));
    const yours = Math.min(taken, Math.ceil(((g.myQty || 0) + preview) / per));
    let html = '';
    for (let i = 0; i < n; i++) html += `<svg class="slot ${i < taken - yours ? 'taken' : i < taken ? 'yours' : ''}"><use href="#i-slot"/></svg>`;
    return `<div class="slots" role="img" aria-label="${g.filled + preview} of ${plural(g.target, g.unit)} taken">${html}</div>`;
  }

  const tag = (amount, small = '') => `<span class="tag">${money(amount)}${small ? `<small>${small}</small>` : ''}</span>`;
  const timer = ts => `<span class="timer" data-ends="${ts}">${countdown(ts)}</span>`;
  const starRow = (n, count) => `<span class="stars" role="img" aria-label="${n.toFixed(1)} out of 5 stars">${[1, 2, 3, 4, 5].map(i => `<svg class="${n >= i - .5 ? 'on' : ''}"><use href="#i-star"/></svg>`).join('')}</span>${count === undefined ? '' : `<span class="muted small">${count ? `${n.toFixed(1)} (${count})` : 'No reviews yet'}</span>`}`;

  /* Form field. The message under it is filled in by showErrors(). */
  function field({ name, label, type = 'text', value = '', hint = '', options, attrs = '', rows = 4 }) {
    const id = 'f-' + name;
    const common = `id="${id}" name="${name}" aria-describedby="${id}-msg" ${attrs}`;
    const input = options
      ? `<select ${common}>${options.map(([v, t]) => `<option value="${esc(v)}" ${String(v) === String(value) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`
      : type === 'textarea' ? `<textarea ${common} rows="${rows}">${esc(value)}</textarea>`
      : `<input type="${type}" ${common} value="${esc(value)}">`;
    return `<div class="field"><label for="${id}">${label}</label>${input}<p class="msg" id="${id}-msg" data-hint="${esc(hint)}">${esc(hint)}</p></div>`;
  }

  const starInput = () => `<fieldset class="star-input" data-field="stars"><legend>Your rating</legend><div>${[5, 4, 3, 2, 1].map(i =>
    `<input type="radio" name="stars" id="star${i}" value="${i}"><label for="star${i}" title="${plural(i, 'star')}"><svg><use href="#i-star"/></svg><span class="sr">${plural(i, 'star')}</span></label>`).join('')}</div><p class="msg"></p></fieldset>`;

  function showErrors(form, errors = {}) {
    form.querySelectorAll('.msg').forEach(m => { m.textContent = m.dataset.hint || ''; m.classList.remove('error'); });
    form.querySelectorAll('[aria-invalid]').forEach(i => i.removeAttribute('aria-invalid'));
    let first = null;
    Object.entries(errors).forEach(([name, text]) => {
      const input = form.elements[name] && (form.elements[name].length && !form.elements[name].options ? form.elements[name][0] : form.elements[name]);
      if (!input) return;
      const msg = input.closest('.field, .star-input').querySelector('.msg');
      msg.textContent = text; msg.classList.add('error');
      input.setAttribute('aria-invalid', 'true');
      first = first || input;
    });
    if (first) first.focus();
  }

  const values = form => Object.fromEntries(new FormData(form));

  const stepper = (name, value, max, label) => `<div class="stepper" data-max="${max}">
    <button type="button" data-step="-1" aria-label="Decrease">−</button>
    <input type="number" name="${name}" value="${value}" min="1" max="${max}" aria-label="${esc(label)}">
    <button type="button" data-step="1" aria-label="Increase">+</button></div>`;

  const productTile = p => `<li class="product">
    <a href="#/product/${esc(p.id)}" class="product-link">
      <span class="shelf">${img(p)}${p.stock < 1 ? '<span class="flag">Out of stock</span>' : ''}</span>
      <span class="product-name">${esc(p.name)}</span></a>
    <div class="prices">${tag(p.groupPrice)}<span class="alone">${money(p.price)} alone</span></div>
    <p class="muted small">Group price from ${plural(p.target, p.unit)}</p></li>`;

  const groupRow = g => `<li class="group-row">
    <a class="group-pic" href="#/group/${esc(g.id)}" tabindex="-1" aria-hidden="true">${img(g.product)}</a>
    <div class="group-what"><h3><a href="#/group/${esc(g.id)}">${esc(g.product.name)}</a></h3>
      <p class="muted">${esc(g.pickup)}, ${esc(g.area)}</p><p class="muted small">${g.distance.toFixed(1)} km away${g.myQty ? `. <strong>You have ${plural(g.myQty, g.unit)}</strong>` : ''}</p></div>
    <div class="group-meter">${slots(g)}<p class="small"><strong>${g.remaining} more</strong> to reach ${g.target}. Closes in ${timer(g.endsAt)}</p></div>
    <div class="group-price">${tag(g.groupPrice)}<span class="alone">${money(g.price)} alone</span></div>
    <a class="btn ${g.myQty ? 'quiet' : ''}" href="#/group/${esc(g.id)}">${g.myQty ? 'View' : 'Join'}</a></li>`;

  const review = (r, product) => `<li class="review">${starRow(r.stars)}<p>${esc(r.text)}</p>
    <p class="muted small">${esc(r.name)}, ${KC.Core.Utils.date(r.at)}${product ? `, on ${esc(product)}` : ''}${r.sample ? ' (sample review)' : ''}</p></li>`;

  const empty = (title, text, link) => `<div class="empty"><h2>${title}</h2><p>${text}</p>${link ? `<a class="btn" href="${link[1]}">${link[0]}</a>` : ''}</div>`;
  const pageHead = (title, text = '') => `<div class="page-head"><h1>${title}</h1>${text ? `<p>${text}</p>` : ''}</div>`;

  /* Listen for an event on any matching element inside root */
  const on = (root, type, selector, fn) => root.addEventListener(type, e => { const el = e.target.closest(selector); if (el && root.contains(el)) fn(el, e); });
  /* Submit handler that hands the controller plain values */
  const onSubmit = (root, selector, fn) => on(root, 'submit', selector, (form, e) => { e.preventDefault(); fn(values(form), form); });

  return { icon, img, slots, tag, timer, starRow, field, starInput, showErrors, values, stepper, productTile, groupRow, review, empty, pageHead, on, onSubmit };
})();
