/* Local, shared accessibility preferences. No network requests. */
(function (root) {
  'use strict';
  const KEY = 'deimos-accessibility-v1';
  const defaults = Object.freeze({ size: 100, contrast: false, readable: false, spacing: false, links: false, focus: false, motion: 'system', comfort: 'off', decor: false, symbols: false, simplified: false, tapMove: false, pace: 'normal' });
  const normalize = value => {
    const v = value && typeof value === 'object' ? value : {};
    return {
      size: [100, 115, 130, 150].includes(v.size) ? v.size : 100,
      contrast: v.contrast === true, readable: v.readable === true, spacing: v.spacing === true,
      links: v.links === true, focus: v.focus === true, motion: v.motion === 'reduce' ? 'reduce' : 'system',
      comfort: ['off','soft','warm'].includes(v.comfort) ? v.comfort : 'off', decor: v.decor === true,
      symbols: v.symbols === true, simplified: v.simplified === true, tapMove: v.tapMove === true, pace: ['slow','normal','fast'].includes(v.pace) ? v.pace : 'normal'
    };
  };
  const parse = value => { try { return normalize(JSON.parse(value)); } catch (_) { return normalize(null); } };
  if (typeof module === 'object' && module.exports) { module.exports = { KEY, defaults, normalize, parse }; return; }
  const doc = root.document, html = doc.documentElement;
  const media = root.matchMedia('(prefers-reduced-motion: reduce)');
  let prefs;
  try { prefs = parse(root.localStorage.getItem(KEY)); } catch (_) { prefs = normalize(null); }
  function send(frame) {
    try {
      const url = new URL(frame.src, root.location.href);
      if (url.origin === root.location.origin) frame.contentWindow.postMessage({type:'deimos:accessibility', preferences:prefs}, root.location.origin);
    } catch (_) {}
  }
  function apply(value, persist = false, broadcast = false) {
    prefs = normalize(value);
    html.dataset.a11ySize = String(prefs.size);
    html.style.setProperty('--deimos-text-scale', String(prefs.size / 100));
    for (const key of ['contrast','readable','spacing','links','focus','decor','symbols','simplified','tapMove']) html.toggleAttribute('data-a11y-' + key, prefs[key]);
    html.dataset.a11yComfort = prefs.comfort;
    html.toggleAttribute('data-a11y-motion', prefs.motion === 'reduce' || media.matches);
    if (persist) try { root.localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (_) {}
    doc.querySelectorAll('[data-a11y-setting]').forEach(el => {
      const value = prefs[el.dataset.a11ySetting];
      if (el.type === 'checkbox') el.checked = value; else el.value = String(value);
    });
    if (broadcast) doc.querySelectorAll('iframe').forEach(send);
    root.dispatchEvent(new CustomEvent('deimos:accessibility', {detail:{...prefs}}));
  }
  root.DEIMOSAccessibility = Object.freeze({get:()=>({...prefs}), isReducedMotion:()=>prefs.motion === 'reduce' || media.matches});
  apply(prefs);
  media.addEventListener?.('change', () => apply(prefs));
  root.addEventListener('storage', event => {
    if (event.key === KEY || event.key === null) apply(parse(event.newValue), false, true);
  });
  root.addEventListener('message', event => {
    if (event.origin === root.location.origin && root.parent !== root && event.source === root.parent && event.data?.type === 'deimos:accessibility') apply(event.data.preferences);
  });
  doc.addEventListener('load', event => { if (event.target.tagName === 'IFRAME') send(event.target); }, true);
  function init() {
    const dialog = doc.getElementById('deimos-accessibility');
    if (!dialog) return;
    let opener;
    doc.querySelectorAll('[data-a11y-open]').forEach(button => button.addEventListener('click', () => {
      opener = button;
      if (!dialog.open) dialog.showModal();
      dialog.querySelector('[data-a11y-setting="size"]').focus();
    }));
    dialog.addEventListener('keydown', event => { if (event.key === 'Escape') event.stopPropagation(); });
    dialog.addEventListener('close', () => { opener?.focus({preventScroll:true}); });
    dialog.querySelector('[data-a11y-close]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('change', event => {
      const el = event.target;
      if (!el.matches('[data-a11y-setting]')) return;
      const key = el.dataset.a11ySetting;
      const value = el.type === 'checkbox' ? el.checked : key === 'size' ? Number(el.value) : el.value;
      apply({...prefs, [key]:value}, true, true);
    });
    dialog.querySelector('[data-a11y-reset]').addEventListener('click', () => apply(defaults, true, true));
    apply(prefs);
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})(typeof window === 'object' ? window : globalThis);
