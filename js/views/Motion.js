/* VIEW: scroll effects only. Nothing here reads or changes data. */
KC.Views.Motion = (() => {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const ITEMS = '.cats a, .head, .block > h2, .company-intro, .company .two-col > div, .ticks li, .who > div, .group-row, .product, .how li, .ask, .review, .news .wrap, .request, .order, .stats > div, .faqs details, .lines li';
  let watcher = null;

  /* Animate items in as they scroll into view. Without support, they are simply visible. */
  function enter(page) {
    if (watcher) watcher.disconnect();
    if (calm.matches || !('IntersectionObserver' in window)) return;
    page.classList.add('enter');
    watcher = new IntersectionObserver(entries => {
      entries.filter(e => e.isIntersecting).forEach((e, i) => {
        const el = e.target;
        watcher.unobserve(el);
        el.style.setProperty('--delay', `${Math.min(i, 6) * 80}ms`);
        el.classList.replace('reveal', 'rise');
        /* Remove the class afterwards so hover effects work normally */
        el.addEventListener('animationend', function done(ev) {
          if (ev.target !== el) return;
          el.classList.remove('rise'); el.removeEventListener('animationend', done);
        });
      });
    }, { rootMargin: '0px 0px -40px' });
    page.querySelectorAll(ITEMS).forEach(el => { el.classList.add('reveal'); watcher.observe(el); });
  }

  /* Progress line at the top, and a smaller header after scrolling down */
  function start() {
    const line = document.body.appendChild(document.createElement('div'));
    line.id = 'progress'; line.setAttribute('aria-hidden', 'true');
    const update = () => {
      const y = window.scrollY, max = document.documentElement.scrollHeight - window.innerHeight;
      line.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      /* Two different limits stop the header flickering between sizes */
      if (y > 180) document.body.classList.add('scrolled');
      else if (y < 10) document.body.classList.remove('scrolled');
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  return { enter, start };
})();
