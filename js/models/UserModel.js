/* MODEL: accounts, login session, chosen location and newsletter/contact messages.
   DEMONSTRATION ONLY: a real site must check passwords on a server, never in the browser. */
KC.Models.User = (() => {
  const S = KC.Core.Store, U = KC.Core.Utils;

  /* Scrambles the password so it is not stored as plain text. This is not real security. */
  function scramble(text) {
    let h = 5381;
    for (const c of 'koodi:' + text) h = (h * 33 ^ c.charCodeAt(0)) >>> 0;
    return h.toString(16);
  }

  const all = () => S.get('users', []);
  const current = () => all().find(u => u.id === S.get('session', null)) || null;

  function login(email, password) {
    const user = all().find(u => u.email === email.trim().toLowerCase() && u.pass === scramble(password));
    if (!user) return { errors: { password: 'Email or password is incorrect. Check both and try again.' } };
    S.set('session', user.id);
    return { user };
  }

  function register(f) {
    const errors = {};
    const email = f.email.trim().toLowerCase();
    if (f.name.trim().length < 2) errors.name = 'Enter your name.';
    if (!U.isEmail(email)) errors.email = 'Enter an email address like name@example.com.';
    else if (all().some(u => u.email === email)) errors.email = 'This email already has an account. Log in instead.';
    if (!U.isMobile(f.mobile)) errors.mobile = 'Enter a mobile number like 0771234567.';
    if (f.password.length < 8) errors.password = 'Use at least 8 characters.';
    if (Object.keys(errors).length) return { errors };

    const user = { id: U.uid('u'), name: f.name.trim(), email, mobile: f.mobile.trim(), area: f.area, role: f.role, pass: scramble(f.password) };
    if (f.role === 'seller') {
      user.sellerId = U.uid('s');
      S.set('sellers', { ...S.get('sellers', {}), [user.sellerId]: { name: user.name, verified: false } });
    }
    S.set('users', [...all(), user]);
    S.set('session', user.id);
    setLocation(f.area);
    return { user };
  }

  const logout = () => S.set('session', null);

  /* The place used to work out which groups are nearby */
  const location = () => KC.Config.locations.find(l => l.id === S.get('location', 'peradeniya')) || KC.Config.locations[0];
  function setLocation(id) { S.set('location', id); }
  function nearestLocation(point) {
    return [...KC.Config.locations].sort((a, b) => U.distanceKm(point, a) - U.distanceKm(point, b))[0];
  }

  function subscribe(email) {
    if (!U.isEmail(email.trim())) return { errors: { email: 'Enter an email address like name@example.com.' } };
    const list = S.get('subscribers', []);
    if (!list.includes(email.trim())) S.set('subscribers', [...list, email.trim()]);
    return { ok: true };
  }

  function sendMessage(f) {
    const errors = {};
    if (f.name.trim().length < 2) errors.name = 'Enter your name.';
    if (!U.isEmail(f.email.trim())) errors.email = 'Enter an email address like name@example.com.';
    if (f.message.trim().length < 10) errors.message = 'Write at least 10 characters so we can help.';
    if (Object.keys(errors).length) return { errors };
    S.set('messages', [...S.get('messages', []), { ...f, at: Date.now() }]);
    return { ok: true };
  }

  function seed() {
    if (S.get('users', null)) return;
    S.set('users', KC.Seed.users.map(({ password, ...u }) => ({ ...u, pass: scramble(password) })));
  }

  return { seed, current, login, register, logout, location, setLocation, nearestLocation, subscribe, sendMessage };
})();
