/* MODEL: shopping cart and all price calculations at checkout.
   A line is either an individual item or a member's share of an unlocked group. */
KC.Models.Cart = (() => {
  const S = KC.Core.Store;
  const raw = () => S.get('cart', { lines: [], coupon: '' });
  const save = cart => S.set('cart', cart);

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

  function totals(user, method = 'home') {
    const items = lines(user), rules = KC.Config.rules;
    const sum = fn => items.reduce((t, l) => t + fn(l), 0);
    const subtotal = sum(l => l.unitPrice * l.qty);
    const groupSaving = sum(l => (l.retail - l.unitPrice) * l.qty);
    const solo = items.some(l => !l.groupId) ? rules.soloDelivery : 0;
    const shared = sum(l => l.groupId ? l.group.deliveryShare : 0);
    const delivery = method === 'pickup' ? 0 : solo + shared;
    const code = raw().coupon, coupon = KC.Config.coupons[code];
    const couponOff = coupon && subtotal >= coupon.min ? coupon.amount : 0;
    return { subtotal, groupSaving, delivery, coupon: couponOff ? code : '', couponOff, total: subtotal + delivery - couponOff };
  }

  function applyCoupon(code, user) {
    code = code.trim().toUpperCase();
    const coupon = KC.Config.coupons[code];
    if (!coupon) return { error: 'That code is not valid. Check the spelling.' };
    if (totals(user).subtotal < coupon.min) return { error: `This code needs an order of ${KC.Core.Utils.money(coupon.min)} or more.` };
    save({ ...raw(), coupon: code });
    return { ok: true };
  }

  return { lines, addItem, addGroup, setQty, remove, clear, totals, applyCoupon, count: user => lines(user).length };
})();
