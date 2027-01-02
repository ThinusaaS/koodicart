/* VIEW: cart, checkout, order confirmation, my orders and tracking. */
KC.Views.Checkout = (() => {
  const P = KC.Views.Parts, { esc, money, plural, date } = KC.Core.Utils;

  const summary = t => `<dl class="sums"><dt>Items</dt><dd>${money(t.subtotal)}</dd>
    ${t.couponOff ? `<dt class="off">Voucher ${esc(t.coupon)}</dt><dd class="off">−${money(t.couponOff)}</dd>` : ''}
    <dt>Delivery</dt><dd>${t.delivery ? money(t.delivery) : 'Free'}</dd><dt class="total">Total</dt><dd class="total">${t.couponOff ? `<s>${money(t.total + t.couponOff)}</s> ` : ''}${money(t.total)}</dd></dl>
    ${t.groupSaving ? `<p class="saved">You save ${money(t.groupSaving)} by buying together.</p>` : ''}`;

  /* Shows only the code in use. Buttons only, so this can sit inside the payment form. */
  const tickets = list => list.filter(c => c.applied).map(c => `<p class="applied"><span><strong>${c.code}</strong> applied. You save ${money(c.off)}</span>
      <button type="button" class="link" data-voucher="${c.code}">Remove</button></p>`).join('');
  const voucherBox = list => `<div class="vouchers"><h3>Promo or voucher code</h3>
      <div class="promo"><input name="voucher" aria-label="Promo code" placeholder="Enter promo code" autocomplete="off" maxlength="20"><button type="button" class="btn quiet" data-act="promo">Apply</button></div>
      <p class="msg error" id="promo-error" role="alert"></p><div id="tickets">${tickets(list)}</div></div>`;
  function bindVouchers(root, h) {
    const input = () => root.querySelector('[name="voucher"]');
    const apply = code => {
      const error = h.apply(code);
      root.querySelector('#promo-error').textContent = error || '';
    };
    P.on(root, 'click', '[data-voucher]', () => h.unapply());
    P.on(root, 'click', '[data-act="promo"]', () => apply(input().value));
    /* Enter must apply the code, not submit the payment form */
    P.on(root, 'keydown', '[name="voucher"]', (el, e) => { if (e.key === 'Enter') { e.preventDefault(); apply(el.value); } });
  }

  const steps = now => `<ol class="steps">${['Cart', 'Payment', 'Confirmed'].map((s, i) => `<li class="${i < now ? 'done' : i === now ? 'now' : ''}" ${i === now ? 'aria-current="step"' : ''}>${s}</li>`).join('')}</ol>`;

  /* Accepted payment marks, drawn here so no image files are needed */
  const mark = (label, w, shapes) => `<svg class="pay-logo" viewBox="0 0 ${w} 30" role="img" aria-label="${label}"><rect x=".5" y=".5" width="${w - 1}" height="29" rx="5" fill="#fff" stroke="#C9DED1"/>${shapes}</svg>`;
  const LOGOS = {
    visa: mark('Visa', 50, '<text x="25" y="21" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="900" font-style="italic" fill="#1A1F71">VISA</text>'),
    mastercard: mark('Mastercard', 46, '<circle cx="18" cy="15" r="9" fill="#EB001B"/><circle cx="28" cy="15" r="9" fill="#F79E1B"/><path d="M23 7.5a9 9 0 0 1 0 15 9 9 0 0 1 0-15z" fill="#FF5F00"/>'),
    apple: mark('Apple Pay', 58, '<path transform="translate(8 6) scale(.75)" d="M16.4 12.7c0-2.6 2.100-3.800 2.200-3.900-1.200-1.800-3.100-2-3.700-2-1.600-.2-3.100.9-3.900.9s-2-.9-3.300-.9c-1.700 0-3.300 1-4.200 2.500-1.800 3.100-.5 7.700 1.300 10.200.9 1.200 1.900 2.600 3.200 2.600 1.300-.1 1.800-.8 3.300-.8s2 .8 3.300.8c1.400 0 2.300-1.200 3.100-2.500 1-1.400 1.400-2.800 1.400-2.900-.1 0-2.700-1-2.700-4zM13.9 5.1c.7-.9 1.200-2 1.100-3.100-1 0-2.300.7-3 1.500-.7.8-1.2 1.900-1.100 3 1.100.1 2.300-.6 3-1.4z"/><text x="24" y="20.500" font-family="Arial, sans-serif" font-size="14" font-weight="700">Pay</text>')
  };

  /* A picture of a bank card that fills in as the shopper types */
  const bankCard = name => `<div class="bank-card" aria-hidden="true"><div class="chip"></div><span class="brand">KoodiPay</span>
      <div class="digits" data-card="number">•••• •••• •••• ••••</div>
      <div class="holder"><span data-card="name">${esc(name)}</span><span data-card="expiry">MM/YY</span></div></div>`;

  function renderCart({ lines, totals, vouchers }) {
    if (!lines.length) return `<div class="wrap">${P.pageHead('Cart')}${P.empty('Your cart is empty', 'Join a group for the best price, or add items to buy on your own.', ['See nearby groups', '#/groups'])}</div>`;
    return `<div class="wrap">${P.pageHead('Cart')}<div class="split wide-left"><ul class="lines">${lines.map(l => `<li>
        ${P.img(l.product)}<div><h2><a href="#/product/${esc(l.productId)}">${esc(l.product.name)}</a></h2><p class="muted">${money(l.unitPrice)} each${l.group ? `, group at ${esc(l.group.pickup)}` : ''}</p>
        ${l.group ? `<p>${plural(l.qty, l.product.unit)}</p>` : `<div data-line="${esc(l.key)}">${P.stepper('qty', l.qty, Math.min(20, l.product.stock), 'Quantity of ' + l.product.name)}</div>`}
        <button class="link" data-remove="${esc(l.key)}">Remove</button></div><strong>${money(l.unitPrice * l.qty)}</strong></li>`).join('')}</ul>
      <aside class="act-panel"><h2>Summary</h2>${summary(totals)}
        ${voucherBox(vouchers)}
        <a class="btn full" href="#/checkout">Go to checkout</a></aside></div></div>`;
  }
  function bindCart(root, h) {
    P.on(root, 'change', '[data-line] input', el => h.qty(el.closest('[data-line]').dataset.line, parseInt(el.value) || 1));
    P.on(root, 'click', '[data-remove]', el => h.remove(el.dataset.remove));
    bindVouchers(root, h);
  }

  function renderCheckout({ lines, totals, user, vouchers }) {
    const radio = (name, value, title, text, checked) => `<label class="option"><input type="radio" name="${name}" value="${value}" ${checked ? 'checked' : ''}><span><strong>${title}</strong>${text}</span></label>`;
    return `<div class="wrap checkout">${steps(1)}${P.pageHead('Secure checkout', 'Enter your promo code, choose how to pay and confirm.')}<form id="pay" class="split wide-left" novalidate><div>
      <fieldset class="card-form delivery"><legend>Delivery</legend>
        ${P.field({ name: 'name', label: 'Name', value: user.name, attrs: 'autocomplete="name"' })}
        <div class="options">${radio('delivery', 'home', 'Home delivery', '', true)}${radio('delivery', 'pickup', 'Pickup point', ' (free)')}</div>
        <div data-show="home">${P.field({ name: 'address', label: 'Address', attrs: 'autocomplete="street-address"' })}</div></fieldset>
      <fieldset class="card-form"><legend>Payment</legend>
        <p class="notice">Demo payment: no money is taken. Do not enter a real card.</p>
        <div class="options">${radio('payment', 'card', 'Credit or debit card', `<span class="pay-logos">${LOGOS.visa}${LOGOS.mastercard}</span>`, true)}${radio('payment', 'wallet', 'Apple Pay', `<span class="pay-logos">${LOGOS.apple}</span>`)}</div>
        <div data-show="card">${bankCard(user.name)}
          ${P.field({ name: 'cardNumber', label: 'Card number', attrs: 'inputmode="numeric" maxlength="19" autocomplete="off"' })}
          <div class="two">${P.field({ name: 'expiry', label: 'Expiry', attrs: 'inputmode="numeric" maxlength="7" autocomplete="off"' })}${P.field({ name: 'cvv', label: 'Security code', attrs: 'inputmode="numeric" maxlength="4" autocomplete="off"' })}</div></div>
        <div data-show="wallet" hidden><p class="muted">Press Pay to approve with Apple Pay.</p></div></fieldset></div>
      <aside class="act-panel"><h2>Your order</h2><ul class="mini">${lines.map(l => `<li><span>${esc(l.product.name)} × ${l.qty}</span><span>${money(l.unitPrice * l.qty)}</span></li>`).join('')}</ul>
        ${voucherBox(vouchers)}
        <div id="sums">${summary(totals)}</div><p class="msg error" id="pay-error" role="alert"></p><button class="btn full" id="pay-btn">Pay ${money(totals.total)}</button></aside></form></div>`;
  }
  function bindCheckout(root, h) {
    const form = root.querySelector('#pay'), btn = root.querySelector('#pay-btn');
    form.addEventListener('change', e => {
      const v = P.values(form);
      root.querySelector('[data-show="home"]').hidden = v.delivery !== 'home';
      root.querySelector('[data-show="card"]').hidden = v.payment !== 'card';
      root.querySelector('[data-show="wallet"]').hidden = v.payment !== 'wallet';
      if (e.target.name === 'delivery') refresh();
    });
    /* Redraw only the prices and vouchers, so typed details are kept */
    function refresh() {
      const method = P.values(form).delivery, t = h.totals(method);
      root.querySelector('#sums').innerHTML = summary(t);
      root.querySelector('#tickets').innerHTML = tickets(h.vouchers(method));
      root.querySelector('#promo-error').textContent = '';
      btn.textContent = `Pay ${money(t.total)}`;
    }
    bindVouchers(root, {
      apply(code) {
        if (btn.disabled) return;
        const r = h.apply(code, P.values(form).delivery);
        if (r.error) return r.error;
        form.elements.voucher.value = ''; refresh();
      },
      unapply() { if (!btn.disabled) { h.unapply(); refresh(); } }
    });
    const drawCard = () => {
      const set = (key, text) => { root.querySelector(`[data-card="${key}"]`).textContent = text; };
      set('number', form.cardNumber.value || '•••• •••• •••• ••••');
      set('name', form.elements['name'].value);
      set('expiry', form.expiry.value || 'MM/YY');
    };
    form.addEventListener('input', e => {
      if (e.target.name === 'cardNumber') e.target.value = e.target.value.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
      if (e.target.name === 'expiry' && e.inputType !== 'deleteContentBackward') e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4).replace(/^(\d{2})/, '$1/');
      drawCard();
    });
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (btn.disabled) return;
      const label = btn.textContent, error = root.querySelector('#pay-error');
      error.textContent = '';
      await h.pay(P.values(form), form, busy => { btn.disabled = busy; btn.textContent = busy ? 'Processing payment' : label; }, text => { error.textContent = text; });
    });
  }

  const track = o => `<ol class="track">${KC.Config.orderSteps.map((s, i) => `<li class="${i <= o.step ? 'done' : ''}" ${i === o.step ? 'aria-current="step"' : ''}><span>${s}</span>${o.history[i] ? `<small>${date(o.history[i])}</small>` : ''}</li>`).join('')}</ol>`;
  const orderCard = (o, demo) => `<li class="order"><div class="order-top"><h2>${o.id}</h2><p class="muted">${date(o.at)}, ${esc(o.payment)}</p><strong>${money(o.total)}</strong></div>${track(o)}
      <ul class="mini">${o.lines.map(l => `<li><span>${esc(l.name)} × ${l.qty}${o.delivery === 'pickup' && l.pickup ? `, collect at ${esc(l.pickup)}` : ''}</span><span>${o.step === 3 ? `<a href="#/product/${esc(l.productId)}?review=1">Write a review</a>` : money(l.unitPrice * l.qty)}</span></li>`).join('')}</ul>
      ${demo && o.step < 3 ? `<button class="link" data-advance="${o.id}">Simulate next delivery step</button>` : ''}</li>`;

  const renderDone = o => `<div class="wrap narrow">${steps(3)}<div class="receipt"><svg class="tick" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M15 27l8 8 15-17"/></svg><h1>Payment successful</h1><p>Order <strong>${o.id}</strong> is confirmed. ${o.delivery === 'home' ? `We will deliver to ${esc(o.address)}.` : 'We will message you when it is ready to collect.'}</p>
      <ul class="mini">${o.lines.map(l => `<li><span>${esc(l.name)} × ${l.qty}</span><span>${money(l.unitPrice * l.qty)}</span></li>`).join('')}</ul>
      ${summary({ ...o, delivery: o.deliveryFee })}<p class="muted">Paid by ${esc(o.payment)} (simulated)</p></div><div class="actions"><a class="btn" href="#/orders">Track my order</a><a class="btn quiet" href="#/groups">Find another group</a></div></div>`;

  /* One message for each thing that has happened to an order, newest first.
     They are built from the order history, so they appear without any extra step. */
  const inbox = orders => {
    const text = [
      o => `Payment successful. We received ${money(o.total)} and order ${o.id} is confirmed.`,
      o => `Order ${o.id} is packed.`,
      o => `Order ${o.id} is on the way.`,
      o => `Order ${o.id} is delivered. Thank you for shopping together.`
    ];
    const list = orders.flatMap(o => o.history.map((at, step) => ({ at, step, text: text[step](o) }))).sort((a, b) => b.at - a.at || b.step - a.step);
    const time = at => new Date(at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    return list.length ? `<section class="inbox" aria-label="Messages"><h2>Messages</h2><ul>${list.map(m => `<li><p>${m.text}</p><small>${date(m.at)}, ${time(m.at)}</small></li>`).join('')}</ul></section>` : '';
  };

  const renderOrders = ({ orders, groups }) => `<div class="wrap">${P.pageHead('My orders')}
      ${groups.length ? `<section class="mine"><h2>Groups you're in</h2><ul>${groups.map(g => `<li><a href="#/group/${esc(g.id)}">${esc(g.product.name)}, ${esc(g.area)}</a><span>${{ open: `${g.remaining} more needed`, unlocked: 'Ready to pay', expired: 'Closed, not charged' }[g.status]}</span></li>`).join('')}</ul></section>` : ''}
      ${inbox(orders)}
      ${orders.length ? `<ul class="orders">${orders.map(o => orderCard(o, true)).join('')}</ul>` : P.empty('No orders yet', 'Orders appear here after you pay.', ['See nearby groups', '#/groups'])}</div>`;
  const bindOrders = (root, h) => P.on(root, 'click', '[data-advance]', el => h.advance(el.dataset.advance));

  return { renderCart, bindCart, renderCheckout, bindCheckout, renderDone, renderOrders, bindOrders };
})();
