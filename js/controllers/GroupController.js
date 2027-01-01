/* CONTROLLER: nearby groups, joining, creating, and moving to payment. */
KC.Controllers.Group = {
  index() {
    const M = KC.Models, App = KC.Controllers.App, user = M.User.current();
    const page = App.show(KC.Views.Group.renderList({ list: M.Group.nearby(user), mine: user ? M.Group.forUser(user) : [], location: M.User.location() }), 'Nearby groups', 'Open group orders near you, sorted by distance.');
    KC.Views.Group.bindList(page, {
      filter: f => M.Group.nearby(user, f),
      locate() {
        const fail = () => KC.Views.Layout.toast('Location is not available. Choose your area at the top of the page.');
        if (!navigator.geolocation) return fail();
        navigator.geolocation.getCurrentPosition(pos => {
          const place = M.User.nearestLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          M.User.setLocation(place.id); KC.Core.Router.dispatch();
          KC.Views.Layout.toast(`Showing groups near ${place.name}.`);
        }, fail, { timeout: 8000 });
      }
    });
  },

  show({ id }, query) {
    const M = KC.Models, App = KC.Controllers.App, Router = KC.Core.Router, toast = KC.Views.Layout.toast;
    M.Group.releaseUnpaid();
    const user = M.User.current(), g = M.Group.find(id, user);
    if (!g) return KC.Controllers.Page.notFound('Group not found', 'In this prototype, a group you start is saved only in the browser that started it.', ['See nearby groups', '#/groups']);
    const max = KC.Config.rules.maxPerMember;
    const page = App.show(KC.Views.Group.renderShow({ g, qty: g.myQty || Math.min(max, Math.max(1, parseInt(query.qty) || 1)), shareUrl: App.shareUrl('/group/' + id) }), `${g.product.name} group in ${g.area}`);

    KC.Views.Group.bindShow(page, {
      copy: App.copy,
      join(qty) {
        const member = App.requireUser(`/group/${id}?qty=${qty || 1}`);
        if (!member) return;
        const r = M.Group.join(id, member, qty);
        toast(r.error || (r.justUnlocked ? 'Target reached. The group price is unlocked.' : g.myQty ? 'Quantity changed.' : 'You joined the group.'));
        Router.dispatch();
      },
      leave() { const r = M.Group.leave(id, user); toast(r.error || 'You left the group.'); Router.dispatch(); },
      pay() { M.Cart.addGroup(g); Router.go('/checkout'); },
      'sim-join'() { const r = M.Group.simulateJoin(id); if (r) toast(`${r.name} joined with ${KC.Core.Utils.plural(r.qty, g.unit)}.`); Router.dispatch(); },
      'sim-end'() { M.Group.simulateExpiry(id); Router.dispatch(); }
    });
  },

  create(params, query) {
    const M = KC.Models, App = KC.Controllers.App;
    if (!App.requireUser()) return;
    const products = M.Product.all().filter(p => p.stock >= p.target);
    const product = products.find(p => p.id === query.product) || products[0];
    const page = App.show(KC.Views.Group.renderCreate({ products, product, location: M.User.location() }), 'Start a group');
    KC.Views.Group.bindCreate(page, {
      product: id => M.Product.find(id),
      create(v, form) {
        const r = M.Group.create(v, M.User.current());
        if (r.errors) return KC.Views.Parts.showErrors(form, r.errors);
        KC.Views.Layout.toast('Group started. Invite others to fill it.');
        KC.Core.Router.go('/group/' + r.group.id);
      }
    });
  }
};
