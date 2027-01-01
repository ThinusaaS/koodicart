/* CONTROLLER: homepage. */
KC.Controllers.Home = {
  index() {
    const M = KC.Models, user = M.User.current();
    const near = M.Group.nearby(user);
    const hero = near.find(g => g.id === 'g1') || near[0];
    const reviews = M.Product.reviews().filter(r => r.stars >= 4).slice(0, 3).map(r => ({ ...r, productName: M.Product.find(r.productId).name }));
    const page = KC.Controllers.App.show(KC.Views.Home.render({
      hero, reviews, groups: near.slice(0, 4), trending: M.Product.search({ sort: 'discount', stock: '1' }).slice(0, 4), location: M.User.location()
    }), '', 'Join nearby group orders for groceries, household items and stationery in Sri Lanka, and pay less together.');
    KC.Views.Home.bind(page, {
      hero,
      subscribe(v, form) {
        const result = M.User.subscribe(v.email);
        KC.Views.Parts.showErrors(form, result.errors);
        if (result.ok) { form.reset(); KC.Views.Layout.toast('Subscribed. The first email arrives on Friday.'); }
      }
    });
  }
};
