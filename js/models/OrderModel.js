/* MODEL: simulated payment, orders and tracking. No money moves and no card number is ever saved. */
KC.Models.Order = (() => {
  const S = KC.Core.Store, U = KC.Core.Utils;
  const raw = () => S.get('orders', []);

  /* Luhn check: the checksum every real card number follows */
  function luhn(num) {
    return [...num].reverse().reduce((t, d, i) => {
      let n = +d;
      if (i % 2) { n *= 2; if (n > 9) n -= 9; }
      return t + n;
    }, 0) % 10 === 0;
  }

  function validate(f) {
    const e = {};
    if (f.name.trim().length < 2) e.name = 'Enter the name of the person receiving the order.';
    if (!U.isMobile(f.mobile)) e.mobile = 'Enter a mobile number like 0771234567.';
    if (f.delivery === 'home' && f.address.trim().length < 8) e.address = 'Enter your house number, street and town.';
    if (f.payment === 'card') {
      const num = f.cardNumber.replace(/\D/g, '');
      if (num.length < 13 || !luhn(num)) e.cardNumber = 'This card number is not valid. Use the test card.';
      const m = f.expiry.match(/^(\d{2})\s*\/\s*(\d{2})$/);
      if (!m || +m[1] < 1 || +m[1] > 12 || new Date(2000 + +m[2], +m[1], 1) <= new Date()) e.expiry = 'Enter a future date as MM/YY.';
      if (!/^\d{3,4}$/.test(f.cvv)) e.cvv = 'Enter the 3 digits.';
    } else if (!U.isMobile(f.walletMobile)) e.walletMobile = 'Enter the mobile number linked to your wallet.';
    return e;
  }

  /* Stands in for the payment gateway. Cards ending 0002 are declined, to demonstrate failure. */
  function authorise(f) {
    return new Promise(resolve => setTimeout(() =>
      resolve(!(f.payment === 'card' && f.cardNumber.replace(/\D/g, '').endsWith('0002'))), 1400));
  }

  function place(f, user) {
    const Cart = KC.Models.Cart;
    const lines = Cart.lines(user), totals = Cart.totals(user, f.delivery);
    if (!lines.length) return null;
    const order = {
      id: 'KC-' + (1001 + raw().length), userId: user.id, at: Date.now(), step: 0, history: [Date.now()], ...totals,
      name: f.name.trim(), mobile: f.mobile.trim(), delivery: f.delivery, deliveryFee: totals.delivery,
      address: f.delivery === 'home' ? f.address.trim() : 'Pickup point',
      payment: f.payment === 'card' ? `Card ending ${f.cardNumber.replace(/\D/g, '').slice(-4)}` : 'Digital wallet',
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
  const forSeller = sellerId => raw().filter(o => o.lines.some(l => l.sellerId === sellerId));

  function advance(id) {
    S.set('orders', raw().map(o => o.id === id && o.step < KC.Config.orderSteps.length - 1
      ? { ...o, step: o.step + 1, history: [...o.history, Date.now()] } : o));
    return find(id);
  }

  const hasReceived = (user, productId) => !!user && forUser(user).some(o => o.step === 3 && o.lines.some(l => l.productId === productId));

  function sellerSummary(sellerId) {
    const mine = forSeller(sellerId).flatMap(o => o.lines.filter(l => l.sellerId === sellerId));
    const sales = mine.reduce((t, l) => t + l.unitPrice * l.qty, 0);
    const fee = Math.round(sales * KC.Config.rules.commissionPercent / 100);
    return { orders: forSeller(sellerId).length, units: mine.reduce((t, l) => t + l.qty, 0), sales, fee, payout: sales - fee };
  }

  return { validate, authorise, place, find, forUser, forSeller, advance, hasReceived, sellerSummary };
})();
