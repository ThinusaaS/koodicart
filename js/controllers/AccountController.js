/* CONTROLLER: log in and register. */
KC.Controllers.Account = (() => {
  const M = KC.Models;
  /* Only paths inside this site are allowed as the page to return to */
  const safe = next => next && next.startsWith('/') && !next.startsWith('/login') ? next : null;

  function finish(user, next) {
    M.Cart.adopt(user);
    KC.Views.Layout.toast(`Welcome, ${user.name}.`);
    KC.Core.Router.go(safe(next) || (user.role === 'seller' ? '/seller' : '/groups'));
  }
  function handle(result, form, next) {
    if (result.errors) return KC.Views.Parts.showErrors(form, result.errors);
    finish(result.user, next);
  }
  function handlers(next) {
    return {
      login: (v, form) => handle(M.User.login(v.email, v.password), form, next),
      register: (v, form) => handle(M.User.register(v), form, next)
    };
  }
  return {
    login(params, { next = '' }) { KC.Views.Account.bind(KC.Controllers.App.show(KC.Views.Account.renderLogin({ next }), 'Log in'), handlers(next)); },
    register(params, { next = '', role = 'customer' }) { KC.Views.Account.bind(KC.Controllers.App.show(KC.Views.Account.renderRegister({ role, location: M.User.location() }), 'Create an account'), handlers(next)); }
  };
})();
