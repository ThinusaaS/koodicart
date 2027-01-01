/* MODEL: reverse selling. Customers ask for a product, sellers answer with offers,
   and accepting an offer creates the product and its first group. */
KC.Models.Request = (() => {
  const S = KC.Core.Store, U = KC.Core.Utils;
  const raw = () => S.get('requests', []);

  const describe = (r, user) => ({
    ...r, mine: !!user && r.userId === user.id, supported: !!user && (r.supportedBy || []).includes(user.id),
    offers: r.offers.map(o => ({ ...o, seller: KC.Models.Product.seller(o.sellerId) }))
  });
  const all = user => raw().map(r => describe(r, user));
  const update = (id, fn) => S.set('requests', raw().map(r => r.id === id ? fn(r) : r));

  function create(f, user) {
    const errors = {};
    if (f.item.trim().length < 3) errors.item = 'Enter the product and size, like Basmati rice 10 kg.';
    if (!(Number.isInteger(+f.qty) && +f.qty >= 1 && +f.qty <= KC.Config.rules.maxPerMember)) errors.qty = `Enter a whole number from 1 to ${KC.Config.rules.maxPerMember}.`;
    if (!(+f.budget > 0)) errors.budget = 'Enter the most you would pay for one.';
    if (Object.keys(errors).length) return { errors };
    const request = { id: U.uid('r'), userId: user.id, name: user.name, item: f.item.trim(), category: f.category, details: f.details.trim(), qty: +f.qty, budget: +f.budget, area: KC.Models.User.location().name, supporters: 0, at: Date.now(), offers: [] };
    S.set('requests', [request, ...raw()]);
    return { request };
  }

  function support(id, user) {
    update(id, r => {
      const by = r.supportedBy || [];
      const on = by.includes(user.id);
      return { ...r, supporters: r.supporters + (on ? -1 : 1), supportedBy: on ? by.filter(x => x !== user.id) : [...by, user.id] };
    });
  }

  function addOffer(id, sellerId, f) {
    const errors = {};
    const price = +f.price, groupPrice = +f.groupPrice, target = +f.target;
    if (!(price > 0)) errors.price = 'Enter a price above 0.';
    if (!(groupPrice > 0 && groupPrice < price)) errors.groupPrice = 'Must be lower than the normal price.';
    if (!(Number.isInteger(target) && target >= 2 && target <= 100)) errors.target = 'Enter 2 to 100.';
    if (Object.keys(errors).length) return { errors };
    update(id, r => ({ ...r, offers: [...r.offers.filter(o => o.sellerId !== sellerId), { sellerId, price, groupPrice, target, note: f.note.trim() }] }));
    return { ok: true };
  }

  function accept(id, sellerId, user) {
    const r = raw().find(x => x.id === id);
    const o = r && !r.groupId && r.userId === user.id && r.offers.find(x => x.sellerId === sellerId);
    if (!o) return null;
    const { product } = KC.Models.Product.save({ name: r.item, category: r.category, description: r.details, price: o.price, groupPrice: o.groupPrice, target: o.target, stock: Math.max(50, o.target * 3), unit: 'pack', image: 'parcel', sellerId });
    const area = KC.Config.locations.find(l => l.name === r.area);
    const { group } = KC.Models.Group.create({ productId: product.id, area: area.id, pickup: `${r.area} town centre`, qty: r.qty, target: o.target, hours: 72 }, user);
    update(id, x => ({ ...x, groupId: group.id }));
    return group;
  }

  function seed() {
    if (S.get('requests', null)) return;
    S.set('requests', KC.Seed.requests.map(({ hoursAgo, ...r }) => ({ ...r, at: Date.now() - hoursAgo * 3600000 })));
  }

  return { seed, all, create, support, addOffer, accept };
})();
