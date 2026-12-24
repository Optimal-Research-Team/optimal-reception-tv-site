/* Motion for the pieces painted on the track (clay-*): the words rise out of their own line, one after another, and leave the same way;
   the camera is never quite still; paint can run along a lane. Everything sits on the piece's one paused timeline, so it seeks. */
(function () {
  var IN = 'cubic-bezier(.16,1,.3,1)', gs = window.gsap;
  function split(el) {
    var out = [];
    (function walk(n) {
      [].slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 1) { walk(c); return; }
        if (c.nodeType !== 3) return;
        var f = document.createDocumentFragment();
        c.nodeValue.split(/( +)/).forEach(function (t) {
          if (!t) return;
          if (/^[.,;:!?)\u2019\u201d]+$/.test(t) && out.length && !/ $/.test((c.previousSibling || {}).textContent || '')) { out[out.length - 1].textContent += t; return; }   // a full stop stays with its word
          if (/^ +$/.test(t)) { f.appendChild(document.createTextNode(t)); return; }
          var o = document.createElement('span'), i = document.createElement('span'); o.className = 'cw'; i.textContent = t; o.appendChild(i); f.appendChild(o); out.push(i);
        });
        c.parentNode.replaceChild(f, c);
      });
    })(el);
    return out;
  }
  /** A statement: its .cl-say word by word, its .cl-sub just after. */
  function beat(tl, el, at, out) {
    var say = el.querySelector('.cl-say'), sub = el.querySelector('.cl-sub'), w = split(say);
    tl.set(el, { opacity: 0 }, 0); tl.set(el, { opacity: 1 }, at + 0.34);   // a line that isn't up is not there at all
    tl.fromTo(w, { yPercent: 124, rotation: 3, transformOrigin: '0 100%' }, { yPercent: 0, rotation: 0, duration: 0.95, ease: 'expo.out', stagger: 0.046 }, at + 0.36);
    if (sub) tl.fromTo(sub, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, at + 0.75);
    if (out == null) return;
    tl.to(w, { yPercent: -130, rotation: -2, duration: 0.34, ease: 'power2.in', stagger: 0.009 }, out);
    if (sub) tl.to(sub, { opacity: 0, y: -14, duration: 0.3, ease: 'power2.in' }, out);
    tl.set(el, { opacity: 0 }, out + 0.36 + w.length * 0.009);
  }
  /** The view wanders over its ground: a slow sway, and a slow lean in. o: { x, y, s0, s1, t } */
  function roam(tl, els, dur, o) {
    var n = Math.max(1, Math.round(dur / (o.t || 6.4))), d = dur / n;
    tl.fromTo(els, { x: -o.x }, { x: o.x, duration: d, ease: 'sine.inOut', yoyo: true, repeat: n - 1 }, 0);
    if (o.y) tl.fromTo(els, { y: o.y }, { y: -o.y, duration: dur / 3, ease: 'sine.inOut', yoyo: true, repeat: 2 }, 0);
    tl.fromTo(els, { scale: o.s0 }, { scale: o.s1, duration: dur, ease: 'none' }, 0);
  }
  /** A lane that goes by at a pace, px a second: streaks over one stripe. They lie beside it, not inside its paint mask, which keeps them cheap. */
  function flow(tl, bar, speed, dur, from) {
    var P = 1440, w = document.createElement('div'), f = document.createElement('b'), one = P / speed; w.className = 'cl-run'; f.className = 'cl-flow'; w.appendChild(f);
    ['left', 'top', 'width', 'height'].forEach(function (k) { w.style[k] = bar.style[k]; }); bar.after(w);
    tl.fromTo(w, { opacity: 0 }, { opacity: 0.8, duration: 0.6 }, from);
    tl.fromTo(f, { x: -P }, { x: 0, duration: one, ease: 'none', repeat: Math.ceil(dur / one) }, 0);
  }
  window.CL = { split: split, beat: beat, roam: roam, flow: flow };
})();
