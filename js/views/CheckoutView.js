/* VIEW: cart, checkout, order confirmation, my orders and tracking. */
KC.Views.Checkout = (() => {
  const P = KC.Views.Parts, { esc, money, plural, date } = KC.Core.Utils;

  const summary = t => `<dl class="sums"><dt>Items</dt><dd>${money(t.subtotal)}</dd>
    ${t.couponOff ? `<dt class="off">Voucher ${esc(t.coupon)}</dt><dd class="off">−${money(t.couponOff)}</dd>` : ''}
    <dt>Delivery</dt><dd>${t.delivery ? money(t.delivery) : 'Free'}</dd><dt class="total">Total</dt><dd class="total">${t.couponOff ? `<s>${money(t.total + t.couponOff)}</s> ` : ''}${money(t.total)}</dd></dl>
    ${t.groupSaving ? `<p class="saved">You save ${money(t.groupSaving)} by buying together.</p>` : ''}`;

  /* Voucher tickets. Buttons only, so this can sit inside the payment form. */
  const tickets = list => `<ul class="tickets">${list.map(c => `<li class="ticket ${c.applied ? 'on' : c.off ? '' : 'locked'}">
      <div class="stub">${c.title}</div><div class="ticket-text"><strong>${c.code}</strong><span>${c.label}</span>
      <em>${c.applied ? `Applied. You save ${money(c.off)}` : c.off ? `Saves ${money(c.off)}` : c.short ? `Add ${money(c.short)} more to use` : 'Delivery is already free'}</em></div>
      <button type="button" data-voucher="${c.code}" data-on="${c.applied}" ${c.applied || c.off ? '' : 'disabled'}>${c.applied ? 'Remove' : 'Apply'}</button></li>`).join('')}</ul>`;
  const voucherBox = list => `<div class="vouchers"><h3>Vouchers and promo codes</h3>
      <div class="promo"><input name="voucher" aria-label="Promo code" placeholder="Enter promo code" autocomplete="off" maxlength="20"><button type="button" class="btn quiet" data-act="promo">Apply</button></div>
      <p class="msg error" id="promo-error" role="alert"></p><div id="tickets">${tickets(list)}</div></div>`;
  function bindVouchers(root, h) {
    const input = () => root.querySelector('[name="voucher"]');
    const apply = code => {
      const error = h.apply(code);
      root.querySelector('#promo-error').textContent = error || '';
    };
    P.on(root, 'click', '[data-voucher]', el => el.dataset.on === 'true' ? h.unapply() : apply(el.dataset.voucher));
    P.on(root, 'click', '[data-act="promo"]', () => apply(input().value));
    /* Enter must apply the code, not submit the payment form */
    P.on(root, 'keydown', '[name="voucher"]', (el, e) => { if (e.key === 'Enter') { e.preventDefault(); apply(el.value); } });
  }

  const steps = now => `<ol class="steps">${['Cart', 'Payment', 'Confirmed'].map((s, i) => `<li class="${i < now ? 'done' : i === now ? 'now' : ''}" ${i === now ? 'aria-current="step"' : ''}>${s}</li>`).join('')}</ol>`;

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
    return `<div class="wrap checkout">${steps(1)}${P.pageHead('Secure checkout', 'Add a voucher, choose how to pay and confirm.')}<form id="pay" class="split wide-left" novalidate><div>
      <fieldset class="card-form"><legend>Delivery</legend>
        ${P.field({ name: 'name', label: 'Name', value: user.name, attrs: 'autocomplete="name"' })}${P.field({ name: 'mobile', label: 'Mobile number', type: 'tel', value: user.mobile, attrs: 'autocomplete="tel"' })}
        <div class="options">${radio('delivery', 'home', 'Deliver to my home', 'Group members share one delivery fee', true)}${radio('delivery', 'pickup', 'Collect from pickup point', 'Free')}</div>
        <div data-show="home">${P.field({ name: 'address', label: 'Delivery address', type: 'textarea', rows: 2, attrs: 'autocomplete="street-address"' })}</div></fieldset>
      <fieldset class="card-form"><legend>Payment</legend>
        <p class="notice">This is a simulation. No money moves and card details are not saved. Do not enter a real card.</p>
        <div class="options">${radio('payment', 'card', 'Credit or debit card', 'Visa, Mastercard and other cards', true)}${radio('payment', 'wallet', 'Digital wallet', 'Approve on your phone')}</div>
        <div data-show="card">${bankCard(user.name)}<button type="button" class="btn quiet" data-act="test-card">Fill in test card</button>
          ${P.field({ name: 'cardNumber', label: 'Card number', attrs: 'inputmode="numeric" maxlength="23" autocomplete="off"' })}
          <div class="two">${P.field({ name: 'expiry', label: 'Expiry', attrs: 'inputmode="numeric" maxlength="7" placeholder="MM/YY" autocomplete="off"' })}${P.field({ name: 'cvv', label: 'Security code', attrs: 'inputmode="numeric" maxlength="4" autocomplete="off"' })}</div></div>
        <div data-show="wallet" hidden>${P.field({ name: 'walletMobile', label: 'Wallet mobile number', type: 'tel', value: user.mobile, hint: 'A real wallet would send an approval request to this number' })}</div></fieldset></div>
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
      if (e.target.name === 'cardNumber') e.target.value = e.target.value.replace(/\D/g, '').slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 ');
      if (e.target.name === 'expiry' && e.inputType !== 'deleteContentBackward') e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4).replace(/^(\d{2})/, '$1/');
      drawCard();
    });
    P.on(root, 'click', '[data-act="test-card"]', () => {
      form.cardNumber.value = '4242 4242 4242 4242'; form.cvv.value = '123';
      form.expiry.value = '12/' + String(new Date().getFullYear() + 2).slice(-2);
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

  const renderDone = o => `<div class="wrap narrow">${steps(3)}<div class="receipt"><h1>Order ${o.id} is confirmed</h1><p>${o.delivery === 'home' ? `We will deliver to ${esc(o.address)}.` : 'We will message you when it is ready to collect.'}</p>
      <ul class="mini">${o.lines.map(l => `<li><span>${esc(l.name)} × ${l.qty}</span><span>${money(l.unitPrice * l.qty)}</span></li>`).join('')}</ul>
      ${summary({ ...o, delivery: o.deliveryFee })}<p class="muted">Paid by ${esc(o.payment)} (simulated)</p></div><div class="actions"><a class="btn" href="#/orders">Track my order</a><a class="btn quiet" href="#/groups">Find another group</a></div></div>`;

  const renderOrders = ({ orders, groups }) => `<div class="wrap">${P.pageHead('My orders')}
      ${groups.length ? `<section class="mine"><h2>Groups you're in</h2><ul>${groups.map(g => `<li><a href="#/group/${esc(g.id)}">${esc(g.product.name)}, ${esc(g.area)}</a><span>${{ open: `${g.remaining} more needed`, unlocked: 'Ready to pay', expired: 'Closed, not charged' }[g.status]}</span></li>`).join('')}</ul></section>` : ''}
      ${orders.length ? `<ul class="orders">${orders.map(o => orderCard(o, true)).join('')}</ul>` : P.empty('No orders yet', 'Orders appear here after you pay.', ['See nearby groups', '#/groups'])}</div>`;
  const bindOrders = (root, h) => P.on(root, 'click', '[data-advance]', el => h.advance(el.dataset.advance));

  return { renderCart, bindCart, renderCheckout, bindCheckout, renderDone, renderOrders, bindOrders };
})();
