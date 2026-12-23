// Small helper that runs each page: connects elements, buttons and state, and loads background clips only when they come near the screen.
class DCLogic {
  constructor(props) { this.props = props || {}; this.state = {}; }
  setState(next) { Object.assign(this.state, typeof next === 'function' ? next(this.state) : next); this.paint(); }
  paint() {
    if (!this.ready) return;
    const v = this.renderVals(); this.vals = v;
    document.querySelectorAll('[data-text]').forEach((e) => { const t = String(v[e.dataset.text] ?? ''); if (e.textContent !== t) e.textContent = t; });
    document.querySelectorAll('[data-class]').forEach((e) => {
      const c = e.dataset.class.replace(/\[(\w+)\]/g, (_, k) => v[k] || '').trim().replace(/\s+/g, ' ');
      if (e.dcClass !== c) { e.dcClass = c; e.className = c; }
    });
  }
  static start(Page) {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const p = new Page({}); p.ready = true; p.paint();
    document.querySelectorAll('[data-ref]').forEach((e) => { const f = p.vals[e.dataset.ref]; if (f) f(e); });
    document.querySelectorAll('[data-on]').forEach((e) => e.dataset.on.split(' ').forEach((x) => { const [type, key] = x.split(':'); e.addEventListener(type, (ev) => p.vals[key](ev)); }));
    document.querySelectorAll('video[muted]').forEach((v) => { v.muted = true; });
    const clips = document.querySelectorAll('video[data-src]');
    if (still) document.querySelectorAll('video[data-still]').forEach((v) => { v.controls = true; });
    const io = new IntersectionObserver((es) => es.forEach(({ target: v, isIntersecting: on }) => {
      if (on && !v.src) v.src = v.dataset.src;
      if (still || !v.src) return;
      if (on) { const r = v.play(); if (r) r.catch(() => {}); } else v.pause();
    }), { rootMargin: '300px 0px' });
    clips.forEach((v) => io.observe(v));
    if (p.componentDidMount) p.componentDidMount();
  }
}
