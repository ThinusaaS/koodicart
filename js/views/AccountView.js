/* VIEW: log in and create account. */
KC.Views.Account = (() => {
  const P = KC.Views.Parts, { esc } = KC.Core.Utils;
  const renderLogin = ({ next }) => `<div class="wrap narrow">${P.pageHead('Log in')}
    <form id="login" class="card-form" novalidate>${P.field({ name: 'email', label: 'Email', type: 'email', attrs: 'autocomplete="email"' })}${P.field({ name: 'password', label: 'Password', type: 'password', attrs: 'autocomplete="current-password"' })}
    <button class="btn full">Log in</button></form><p>New to KoodiCart? <a href="#/register?next=${encodeURIComponent(next)}">Create an account</a></p></div>`;
  const renderRegister = ({ role, location }) => `<div class="wrap narrow">${P.pageHead('Create an account')}
    <form id="register" class="card-form" novalidate>
    ${P.field({ name: 'role', label: 'I want to', value: role, options: [['customer', 'Shop with groups'], ['seller', 'Sell products']] })}
    ${P.field({ name: 'name', label: 'Name or shop name', attrs: 'autocomplete="name"' })}${P.field({ name: 'email', label: 'Email', type: 'email', attrs: 'autocomplete="email"' })}
    ${P.field({ name: 'mobile', label: 'Mobile number', type: 'tel', hint: 'For example, 0771234567', attrs: 'autocomplete="tel"' })}${P.field({ name: 'area', label: 'Your area', value: location.id, options: KC.Config.locations.map(l => [l.id, l.name]) })}
    ${P.field({ name: 'password', label: 'Password', type: 'password', hint: 'At least 8 characters. This is a demo, so do not reuse a real password.', attrs: 'autocomplete="new-password"' })}
    <button class="btn full">Create account</button></form><p>Already registered? <a href="#/login">Log in</a></p></div>`;
  function bind(root, h) {
    P.onSubmit(root, '#login', h.login);
    P.onSubmit(root, '#register', h.register);
  }
  return { renderLogin, renderRegister, bind };
})();
