/* CONTROLLER: product requests (reverse selling). */
KC.Controllers.Request = {
  index() {
    const M = KC.Models, App = KC.Controllers.App, user = M.User.current(), again = () => KC.Core.Router.dispatch(), toast = KC.Views.Layout.toast;
    const page = App.show(KC.Views.Request.render({ requests: M.Request.all(user), user }), 'Request a product', 'Ask for a product and let sellers compete to offer it.');
    KC.Views.Request.bind(page, {
      create(v, form) {
        if (!App.requireUser()) return;
        const r = M.Request.create(v, user);
        if (r.errors) return KC.Views.Parts.showErrors(form, r.errors);
        toast('Request posted. Sellers can now send offers.'); again();
      },
      support(id) { if (App.requireUser()) { M.Request.support(id, user); again(); } },
      accept(id, sellerId) {
        const group = M.Request.accept(id, sellerId, user);
        if (group) { toast('Offer accepted. Your group is open.'); KC.Core.Router.go('/group/' + group.id); }
      }
    });
  }
};
