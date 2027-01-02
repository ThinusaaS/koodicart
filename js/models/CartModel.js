/* MODEL: shopping cart and all price calculations at checkout.
   A line is either an individual item or a member's share of an unlocked group. */
KC.Models.Cart = (() => {
  const S = KC.Core.Store;
  /* Each account has its own cart. 'cart' on its own belongs to a visitor who has not logged in. */
  const keyFor = userId => userId ? 'cart.' + userId : 'cart';
  const empty = () => ({ lines: [], coupon: '' });
  const key = () => keyFor(S.get('session', null));
  const raw = () => S.get(key(), empty());
  const save = cart => S.set(key(), cart);

  /* Items picked before logging in move into that customer's own cart */
  function adopt(user) {
    const guest = S.get('cart', empty());
    if (user.role !== 'customer' || (!guest.lines.length && !guest.coupon)) return;
    const mine = S.get(keyFor(user.id), empty());
    const kept = mine.lines.filter(l => !guest.lines.some(x => x.key === l.key));
    S.set(keyFor(user.id), { lines: [...kept, ...guest.lines], coupon: guest.coupon || mine.coupon });
    S.set('cart', empty());
  }

  function lines(user) {
    return raw().lines.map(l => {
      const product = KC.Models.Product.find(l.productId);
      if (l.groupId) {
        const g = KC.Models.Group.find(l.groupId, user);
        if (!g || g.status !== 'unlocked' || !g.myQty || g.myPaid) return null;
        return { ...l, product, group: g, qty: g.myQty, unitPrice: g.groupPrice, retail: g.price };
      }
      if (!product || product.removed || product.stock < 1) return null;
      return { ...l, product, qty: Math.min(l.qty, product.stock), unitPrice: product.price, retail: product.price };
    }).filter(Boolean);
  }

  function addItem(productId, qty) {
    const cart = raw();
    const p = KC.Models.Product.find(productId);
    if (!p || p.stock < 1) return { error: 'This product is out of stock.' };
    const line = cart.lines.find(l => l.productId === productId && !l.groupId);
    const next = Math.min(p.stock, (line ? line.qty : 0) + qty);
    const others = cart.lines.filter(l => l !== line);
    save({ ...cart, lines: [...others, { key: productId, productId, qty: next }] });
    return { qty: next };
  }

  function addGroup(group) {
    const cart = raw();
    if (cart.lines.some(l => l.groupId === group.id)) return;
    save({ ...cart, lines: [...cart.lines, { key: group.id, productId: group.productId, groupId: group.id }] });
  }

  const setQty = (key, qty) => save({ ...raw(), lines: raw().lines.map(l => l.key === key ? { ...l, qty: Math.max(1, qty) } : l) });
  const remove = key => save({ ...raw(), lines: raw().lines.filter(l => l.key !== key) });
  const clear = () => save({ lines: [], coupon: '' });

  /* Rupees a voucher takes off this order. 0 if the order does not qualify. */
  function discount(coupon, subtotal, delivery) {
    if (!coupon || !subtotal || subtotal < coupon.min) return 0;
    if (coupon.freeDelivery) return delivery;
    const off = coupon.percent ? Math.min(coupon.max, Math.round(subtotal * coupon.percent / 100)) : coupon.amount;
    return Math.min(off, subtotal);
  }

  function totals(user, method = 'home') {
    const items = lines(user), rules = KC.Config.rules;
    const sum = fn => items.reduce((t, l) => t + fn(l), 0);
    const subtotal = sum(l => l.unitPrice * l.qty);
    const groupSaving = sum(l => (l.retail - l.unitPrice) * l.qty);
    const solo = items.some(l => !l.groupId) ? rules.soloDelivery : 0;
    const shared = sum(l => l.groupId ? l.group.deliveryShare : 0);
    const delivery = method === 'pickup' ? 0 : solo + shared;
    const code = raw().coupon;
    const couponOff = discount(KC.Config.coupons[code], subtotal, delivery);
    return { subtotal, groupSaving, delivery, coupon: couponOff ? code : '', couponOff, total: subtotal + delivery - couponOff };
  }

  /* Every voucher, with what it would save on the current order */
  function vouchers(user, method = 'home') {
    const t = totals(user, method);
    return Object.entries(KC.Config.coupons).map(([code, c]) => ({
      code, title: c.title, label: c.label, off: discount(c, t.subtotal, t.delivery),
      short: Math.max(0, c.min - t.subtotal), applied: t.coupon === code
    }));
  }

  const removeCoupon = () => save({ ...raw(), coupon: '' });

  function applyCoupon(code, user, method = 'home') {
    code = code.trim().toUpperCase();
    const coupon = KC.Config.coupons[code];
    if (!coupon) return { error: 'That code is not valid. Check the spelling.' };
    const t = totals(user, method);
    if (t.subtotal < coupon.min) return { error: `This code needs an order of ${KC.Core.Utils.money(coupon.min)} or more.` };
    if (!discount(coupon, t.subtotal, t.delivery)) return { error: 'Delivery is already free for this order.' };
    save({ ...raw(), coupon: code });
    return { ok: true };
  }

  return { adopt, lines, addItem, addGroup, setQty, remove, clear, totals, vouchers, applyCoupon, removeCoupon, count: user => lines(user).length };
})();
