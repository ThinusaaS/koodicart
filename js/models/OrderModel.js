/* MODEL: simulated payment, orders and tracking. No money moves and no card number is ever saved. */
KC.Models.Order = (() => {
  const S = KC.Core.Store, U = KC.Core.Utils;
  const raw = () => S.get('orders', []);

  function validate(f) {
    const e = {};
    if (f.name.trim().length < 2) e.name = 'Enter the name of the person receiving the order.';
    if (f.delivery === 'home' && f.address.trim().length < 8) e.address = 'Enter your house number, street and town.';
    if (f.payment === 'card') {
      const num = f.cardNumber.replace(/\D/g, '');
      if (num.length !== 16) e.cardNumber = 'Enter a 16-digit card number.';
      const m = f.expiry.match(/^(\d{2})\s*\/\s*(\d{2})$/);
      if (!m || +m[1] < 1 || +m[1] > 12 || new Date(2000 + +m[2], +m[1], 1) <= new Date()) e.expiry = 'Enter a future date as MM/YY.';
      if (!/^\d{3,4}$/.test(f.cvv)) e.cvv = 'Enter the 3 digits.';
    }
    return e;
  }

  /* Stands in for the payment gateway. Cards ending 0002 are declined, to demonstrate failure. */
  function authorise(f) {
    return new Promise(resolve => setTimeout(() =>
      resolve(!(f.payment === 'card' && f.cardNumber.replace(/\D/g, '').endsWith('0002'))), 1400));
  }

  /* A message if the cart asks for more than is in stock, otherwise ''. Lines for the same product are added together. */
  function stockProblem(user) {
    const wanted = {};
    KC.Models.Cart.lines(user).forEach(l => {
      const w = wanted[l.productId] || (wanted[l.productId] = { name: l.product.name, stock: l.product.stock, qty: 0 });
      w.qty += l.qty;
    });
    const short = Object.values(wanted).find(w => w.qty > w.stock);
    if (!short) return '';
    return short.stock
      ? `Only ${short.stock} of ${short.name} left in stock. Change or remove it in your cart.`
      : `${short.name} is out of stock. Remove it from your cart to continue.`;
  }

  /* Returns the order, { error } if stock ran short, or null for an empty cart */
  function place(f, user) {
    const Cart = KC.Models.Cart;
    const lines = Cart.lines(user), totals = Cart.totals(user, f.delivery);
    if (!lines.length) return null;
    const error = stockProblem(user);
    if (error) return { error };
    const order = {
      id: 'KC-' + (1001 + raw().length), userId: user.id, at: Date.now(), step: 0, history: [Date.now()], ...totals,
      name: f.name.trim(), mobile: user.mobile, delivery: f.delivery, deliveryFee: totals.delivery,
      address: f.delivery === 'home' ? f.address.trim() : 'Pickup point',
      payment: f.payment === 'card' ? `Card ending ${f.cardNumber.replace(/\D/g, '').slice(-4)}` : 'Apple Pay',
      lines: lines.map(l => ({
        productId: l.productId, name: l.product.name, image: l.product.image, unit: l.product.unit, sellerId: l.product.sellerId,
        qty: l.qty, unitPrice: l.unitPrice, retail: l.retail, groupId: l.groupId || null, pickup: l.group ? `${l.group.pickup}, ${l.group.area}` : ''
      }))
    };
    S.set('orders', [order, ...raw()]);
    lines.forEach(l => {
      KC.Models.Product.reduceStock(l.productId, l.qty);
      if (l.groupId) KC.Models.Group.markPaid(l.groupId, user);
    });
    Cart.clear();
    return order;
  }

  const find = id => raw().find(o => o.id === id) || null;
  const forUser = user => raw().filter(o => o.userId === user.id);
  /* Notifications: one for each step an order has reached. The number already read is remembered per user. */
  const messageCount = user => forUser(user).reduce((t, o) => t + o.history.length, 0);
  const unread = user => user ? Math.max(0, messageCount(user) - (S.get('seen', {})[user.id] || 0)) : 0;
  const markSeen = user => { if (unread(user)) S.set('seen', { ...S.get('seen', {}), [user.id]: messageCount(user) }); };

  const forSeller = sellerId => raw().filter(o => o.lines.some(l => l.sellerId === sellerId));

  function advance(id) {
    S.set('orders', raw().map(o => o.id === id && o.step < KC.Config.orderSteps.length - 1
      ? { ...o, step: o.step + 1, history: [...o.history, Date.now()] } : o));
    return find(id);
  }

  /* Moves every order on once its waiting time is over. The times come from the order history,
     so steps that fell due while the website was closed are filled in on the next visit.
     Returns the orders that moved. */
  function autoAdvance() {
    const wait = KC.Config.rules.orderStepMinutes * 60000, last = KC.Config.orderSteps.length - 1, moved = [];
    const orders = raw().map(o => {
      let { step, history } = o;
      while (step < last && Date.now() >= history[step] + wait) { history = [...history, history[step] + wait]; step++; }
      if (step === o.step) return o;
      const next = { ...o, step, history };
      moved.push(next);
      return next;
    });
    if (moved.length) S.set('orders', orders);
    return moved;
  }

  const hasReceived = (user, productId) => !!user && forUser(user).some(o => o.step === 3 && o.lines.some(l => l.productId === productId));

  function sellerSummary(sellerId) {
    const mine = forSeller(sellerId).flatMap(o => o.lines.filter(l => l.sellerId === sellerId));
    const sales = mine.reduce((t, l) => t + l.unitPrice * l.qty, 0);
    const fee = Math.round(sales * KC.Config.rules.commissionPercent / 100);
    return { orders: forSeller(sellerId).length, units: mine.reduce((t, l) => t + l.qty, 0), sales, fee, payout: sales - fee };
  }

  return { validate, authorise, stockProblem, place, find, forUser, unread, markSeen, forSeller, advance, autoAdvance, hasReceived, sellerSummary };
})();
