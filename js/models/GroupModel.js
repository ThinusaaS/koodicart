/* MODEL: group buying, KoodiCart's main feature.
   A group is always in one of three states:
     open      target not reached yet, time left
     unlocked  target reached, every member gets the group price
     expired   time ran out below target, nobody is charged */
KC.Models.Group = (() => {
  const S = KC.Core.Store, U = KC.Core.Utils, HOUR = 3600000;

  const raw = () => S.get('groups', []);
  const saveAll = list => S.set('groups', list);
  const units = g => g.members.reduce((t, m) => t + m.qty, 0);

  function status(g) {
    if (g.unlockedAt) return 'unlocked';
    return Date.now() >= g.endsAt ? 'expired' : 'open';
  }

  /* THE GROUP DISCOUNT RULE: normal price until the target is met, then the group price. */
  const priceFor = (g, filled) => filled >= g.target || g.unlockedAt ? g.groupPrice : g.price;

  /* A member's pay time starts when the group unlocks, or when they join if that is later */
  const payByFor = (g, member) => Math.max(g.unlockedAt, (member && member.joinedAt) || 0) + KC.Config.rules.payWithinHours * HOUR;

  function describe(g, user) {
    const filled = units(g);
    const mine = user && g.members.find(m => m.userId === user.id);
    const product = KC.Models.Product.find(g.productId);
    return {
      ...g, product, filled, status: status(g),
      remaining: Math.max(0, g.target - filled),
      currentPrice: priceFor(g, filled),
      percent: Math.round((g.price - g.groupPrice) / g.price * 100),
      distance: U.distanceKm(KC.Models.User.location(), g),
      myQty: mine ? mine.qty : 0,
      myPaid: !!(mine && mine.paid),
      payBy: g.unlockedAt ? payByFor(g, mine) : null,
      deliveryShare: Math.ceil(KC.Config.rules.groupDelivery / Math.max(1, g.members.length + (mine ? 0 : 1)))
    };
  }

  const find = (id, user) => { const g = raw().find(x => x.id === id); return g ? describe(g, user) : null; };
  const all = user => raw().map(g => describe(g, user));

  /* Joinable groups, nearest first */
  function nearby(user, { cat = '', km = '', sort = 'near' } = {}) {
    const list = all(user).filter(g => g.status === 'open'
      && (!cat || g.product.category === cat) && (!km || g.distance <= +km));
    const sorts = { near: (a, b) => a.distance - b.distance, soon: (a, b) => a.endsAt - b.endsAt, full: (a, b) => a.remaining - b.remaining };
    return list.sort(sorts[sort] || sorts.near);
  }

  const forProduct = (productId, user) => nearby(user).filter(g => g.productId === productId);
  const forUser = user => all(user).filter(g => g.myQty > 0).sort((a, b) => b.createdAt - a.createdAt);

  function update(id, change) {
    saveAll(raw().map(g => {
      if (g.id !== id) return g;
      const next = change({ ...g, members: g.members.map(m => ({ ...m })) });
      if (!next.unlockedAt && units(next) >= next.target) next.unlockedAt = Date.now();
      return next;
    }));
  }

  /* Join, or change the quantity if already a member */
  function join(id, user, qty) {
    const g = find(id, user);
    const max = KC.Config.rules.maxPerMember;
    if (!g) return { error: 'This group no longer exists.' };
    if (g.status === 'expired') return { error: 'This group has closed. Start a new one for the same product.' };
    if (g.myPaid) return { error: 'You have already paid for this group.' };
    if (!Number.isInteger(qty) || qty < 1 || qty > max) return { error: `Choose between 1 and ${max}.` };
    /* Paid units have already left the stock, so only count what is still waiting to be paid */
    const waiting = g.members.filter(m => !m.paid && m.userId !== user.id).reduce((t, m) => t + m.qty, 0);
    if (waiting + qty > g.product.stock) return { error: 'The seller does not have enough stock for that quantity.' };
    const wasOpen = g.status === 'open';
    /* Changing the quantity keeps the first join time, so it cannot be used to gain more time to pay */
    const before = g.members.find(m => m.userId === user.id);
    const joinedAt = before ? before.joinedAt : Date.now();
    update(id, x => {
      x.members = x.members.filter(m => m.userId !== user.id);
      x.members.push({ userId: user.id, name: user.name, qty, joinedAt });
      return x;
    });
    const group = find(id, user);
    return { group, justUnlocked: wasOpen && group.status === 'unlocked' };
  }

  function leave(id, user) {
    const g = find(id, user);
    if (!g || g.status !== 'open') return { error: 'You can only leave while the group is still open.' };
    update(id, x => ({ ...x, members: x.members.filter(m => m.userId !== user.id) }));
    return { ok: true };
  }

  function create(f, user) {
    const errors = {};
    const product = KC.Models.Product.find(f.productId);
    const place = KC.Config.locations.find(l => l.id === f.area);
    const qty = +f.qty, target = +f.target;
    if (!product) errors.productId = 'Choose a product.';
    else {
      if (!Number.isInteger(target) || target < product.target) errors.target = `The seller needs at least ${U.plural(product.target, product.unit)} for the group price.`;
      else if (target > product.stock) errors.target = `Only ${U.plural(product.stock, product.unit)} in stock.`;
    }
    if (!Number.isInteger(qty) || qty < 1 || qty > KC.Config.rules.maxPerMember) errors.qty = `Choose between 1 and ${KC.Config.rules.maxPerMember}.`;
    if (f.pickup.trim().length < 3) errors.pickup = 'Enter a place that is easy to find, like a junction or gate.';
    if (Object.keys(errors).length) return { errors };

    const group = {
      id: U.uid('g'), productId: product.id, area: place.name, pickup: f.pickup.trim(), lat: place.lat, lng: place.lng,
      price: product.price, groupPrice: product.groupPrice, unit: product.unit, target,
      createdAt: Date.now(), endsAt: Date.now() + f.hours * HOUR,
      members: [{ userId: user.id, name: user.name, qty }]
    };
    saveAll([group, ...raw()]);
    return { group: find(group.id, user) };
  }

  const markPaid = (id, user) => update(id, g => { g.members.forEach(m => { if (m.userId === user.id) m.paid = true; }); return g; });

  /* Members who do not pay in time lose their place. Others keep the group price. */
  function releaseUnpaid() {
    const late = (g, m) => !!g.unlockedAt && !m.sample && !m.paid && Date.now() > payByFor(g, m);
    if (raw().some(g => g.members.some(m => late(g, m)))) {
      saveAll(raw().map(g => ({ ...g, members: g.members.filter(m => !late(g, m)) })));
    }
  }

  /* ---- Presentation helpers: stand in for other shoppers, who would need a shared server ---- */
  const NAMES = ['Sanduni', 'Aslam', 'Mithun', 'Rashmi', 'Praveen', 'Nuha', 'Dineth', 'Keshani'];
  function simulateJoin(id) {
    const g = find(id);
    if (!g || g.status !== 'open') return null;
    const qty = Math.min(g.remaining, 1 + Math.floor(Math.random() * 3));
    const name = NAMES[g.members.length % NAMES.length];
    update(id, x => { x.members.push({ name, qty, sample: true }); return x; });
    return { name, qty };
  }
  const simulateExpiry = id => update(id, g => ({ ...g, endsAt: Date.now() - 1000 }));

  function seed() {
    const build = ([id, productId, area, pickup, lat, lng, hours, members]) => {
      const p = KC.Seed.products.find(x => x.id === productId);
      return {
        id, productId, area, pickup, lat, lng, target: p.target, unit: p.unit, price: p.price, groupPrice: p.groupPrice, seed: true,
        createdAt: Date.now() - 86400000, endsAt: Date.now() + hours * HOUR,
        members: members.map(([name, qty]) => ({ name, qty, sample: true }))
      };
    };
    const saved = S.get('groups', null);
    if (!saved) return saveAll(KC.Seed.groups.map(build));
    /* Sample groups nobody has joined get fresh closing times, so the site never looks empty on demo day */
    const stale = g => g.seed && g.id !== 'g10' && !g.unlockedAt && Date.now() > g.endsAt && g.members.every(m => m.sample);
    if (saved.some(stale)) saveAll(saved.map(g => stale(g) ? build(KC.Seed.groups.find(s => s[0] === g.id)) : g));
  }

  return { seed, all, find, nearby, forProduct, forUser, join, leave, create, markPaid, releaseUnpaid, simulateJoin, simulateExpiry };
})();
