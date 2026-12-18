/* DEIMOS — browser language and local interface localization. */
(function (root) {
  'use strict';
  const KEY = 'deimos-language';
  const supported = ['auto', 'es', 'en'];
  const normalize = input => supported.includes(input) ? input : 'auto';
  const resolve = (mode, languages) => {
    if (mode !== 'auto') return mode;
    for (const value of languages || []) {
      const short = String(value).toLowerCase().split(/[-_]/)[0];
      if (short === 'es' || short === 'en') return short;
    }
    return 'en';
  };
  const clean = value => String(value).trim().replace(/\s+/g, ' ');
  const patterns = {
    'en-es': [
      [/^(\d+) module\(s\) need attention$/, '$1 módulo(s) requieren atención'],
      [/^Mission: (.+)$/, 'Misión: $1'],
      [/^Instrument: (.+)$/, 'Instrumento: $1'],
      [/^Resolution: (.+)$/, 'Resolución: $1'],
      [/^Selected: (.+)$/, 'Seleccionado: $1'],
      [/^Category: (.+)$/, 'Categoría: $1'],
      [/^Latitude: (.+)$/, 'Latitud: $1'],
      [/^Longitude: (.+)$/, 'Longitud: $1'],
      [/^Route (\d+)$/, 'Ruta $1'],
      [/^Waypoint (\d+) registered\.$/, 'Punto $1 registrado.'],
      [/^Retrieving (\d+) terrain samples\.\.\.$/, 'Recuperando $1 muestras del terreno...'],
      [/^Samples: (\d+)$/, 'Muestras: $1'],
      [/^Outbound: (.+) days$/, 'Ida: $1 días'],
      [/^Surface: (.+) days$/, 'Superficie: $1 días'],
      [/^Return: (.+) days$/, 'Regreso: $1 días'],
      [/^(\d+) days$/, '$1 días'],
    ],
    'es-en': [
      [/^Hielo: (\d+) · Regolito: (\d+) · Metal: (\d+)$/, 'Ice: $1 · Regolith: $2 · Metal: $3'],
      [/^Tiempo en EVA: (.+)$/, 'EVA time: $1'],
      [/^Exterior: (.+)$/, 'Outside: $1'],
      [/^Pendiente aquí: (.+)$/, 'Local slope: $1'],
      [/^Distancia a la base principal: (.+)$/, 'Distance to main base: $1'],
      [/^Exploración: (\d+) sectores · P · Ruta · M · Waypoint$/, 'Exploration: $1 sectors · P · Route · M · Waypoint'],
      [/^(\d+) activa\(s\)$/, '$1 active'],
      [/^Bases desplegadas: (\d+)$/, 'Deployed bases: $1'],
      [/^Muestras: (.+) · Puntaje: (.+)$/, 'Samples: $1 · Score: $2'],
      [/^(\d+) min de aire$/, '$1 min of air'],
      [/^(\d+) rover\(s\) desplegado\(s\) · Kits RAD (\d+) · Selección: Explorador$/, '$1 rover(s) deployed · RAD kits $2 · Selection: Explorer'],
      [/^(\d+) rover\(s\) desplegado\(s\) · Kits RAD (\d+) · Selección: Carga$/, '$1 rover(s) deployed · RAD kits $2 · Selection: Cargo'],
      [/^Radiación ahora: (.+) · blindaje (.+)$/, 'Radiation now: $1 · shielding $2'],
    ],
  };
  function translate(value, source, target, dictionaries) {
    if (source === target || !value || !String(value).trim()) return value;
    const text = clean(value), key = source + '-' + target;
    const table = dictionaries?.[key] || {};
    let translated = Object.prototype.hasOwnProperty.call(table, text) ? table[text] : null;
    if (translated === null) {
      for (const [pattern, replacement] of patterns[key] || []) {
        if (pattern.test(text)) { translated = text.replace(pattern, replacement); break; }
      }
    }
    if (translated === null) return value;
    return String(value).match(/^\s*/)[0] + translated + String(value).match(/\s*$/)[0];
  }
  if (typeof module === 'object' && module.exports) {
    module.exports = { resolve, normalize, translate, clean };
    return;
  }
  const doc = root.document;
  const source = doc.documentElement.dataset.sourceLanguage === 'es' ? 'es' : 'en';
  const dictionaries = root.DEIMOS_TRANSLATIONS || {};
  const browserLanguages = () => root.navigator.languages?.length ? root.navigator.languages : [root.navigator.language || 'en'];
  const read = () => {
    try { return normalize(root.localStorage.getItem(KEY)); } catch (_) { return 'auto'; }
  };
  let mode = read(), lang = resolve(mode, browserLanguages());
  const textRecords = new WeakMap(), attributeRecords = new WeakMap();
  const attrs = ['title', 'aria-label', 'placeholder', 'alt'];
  // Never modify user-entered content, transcriptions, third-party credits, or code.
  const ignore = 'script,style,code,pre,[contenteditable], [data-i18n-ignore], #voice-transcript, .cesium-viewer, .cesium-widget, .cesium-credit-container';
  const shouldSkip = el => !el || !!el.closest(ignore);
  function updateRecord(map, key, current, set) {
    let record = map.get(key);
    if (!record || record.applied !== current) record = { original: current, applied: current };
    const result = translate(record.original, source, lang, dictionaries);
    record.applied = result;
    map.set(key, record);
    if (result !== current) set(result);
  }
  function textNode(node) {
    if (node.nodeType !== 3 || shouldSkip(node.parentElement) || node.parentElement?.closest('textarea') || !node.nodeValue.trim()) return;
    updateRecord(textRecords, node, node.nodeValue, value => { node.nodeValue = value; });
  }
  function element(el) {
    if (el.nodeType !== 1 || shouldSkip(el)) return;
    let records = attributeRecords.get(el);
    if (!records) { records = new Map(); attributeRecords.set(el, records); }
    for (const attr of attrs) if (el.hasAttribute(attr)) {
      updateRecord(records, attr, el.getAttribute(attr), value => el.setAttribute(attr, value));
    }
  }
  function visit(node) {
    if (node.nodeType === 3) return textNode(node);
    if (node.nodeType !== 1 || shouldSkip(node)) return;
    element(node);
    const walker = doc.createTreeWalker(node, 5, {
      acceptNode(child) {
        if (child.nodeType === 1 && shouldSkip(child)) return 2;
        return 1;
      }
    });
    while (walker.nextNode()) {
      const child = walker.currentNode;
      if (child.nodeType === 3) textNode(child); else element(child);
    }
  }
  function syncVoice() {
    const select = doc.getElementById('voice-language');
    if (!select) return;
    const next = lang === 'es' ? 'es-MX' : 'en-US';
    if (select.value !== next) {
      select.value = next;
      select.dispatchEvent(new Event('change'));
    }
  }
  function refresh() {
    doc.documentElement.lang = lang;
    visit(doc.documentElement);
    doc.querySelectorAll('[data-deimos-language]').forEach(select => {
      select.value = mode;
      select.setAttribute('aria-label', lang === 'es' ? 'Idioma' : 'Language');
    });
  }
  function setMode(next, persist = false, broadcast = false) {
    const previous = lang;
    mode = normalize(next);
    lang = resolve(mode, browserLanguages());
    if (persist) try { root.localStorage.setItem(KEY, mode); } catch (_) {}
    refresh();
    if (previous !== lang) syncVoice();
    if (broadcast) doc.querySelectorAll('iframe').forEach(frame => {
      try { frame.contentWindow.postMessage({ type: 'deimos:language', mode }, root.location.origin); } catch (_) {}
    });
  }
  doc.documentElement.lang = lang;
  function init() {
    refresh();
    syncVoice();
    doc.addEventListener('change', event => {
      if (event.target.matches('[data-deimos-language]')) setMode(event.target.value, true, true);
    });
    const observer = new MutationObserver(records => {
      for (const mutation of records) {
        if (mutation.type === 'characterData') textNode(mutation.target);
        else if (mutation.type === 'attributes') element(mutation.target);
        else for (const node of mutation.addedNodes) visit(node);
      }
    });
    observer.observe(doc.documentElement, {
      subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: attrs
    });
    root.addEventListener('storage', event => {
      if (event.key === KEY) setMode(event.newValue);
    });
    root.addEventListener('languagechange', () => { if (mode === 'auto') setMode(mode, false, true); });
    root.addEventListener('message', event => {
      if (event.origin === root.location.origin && root.parent !== root && event.source === root.parent && event.data?.type === 'deimos:language') {
        setMode(event.data.mode);
      }
    });
    // A newly mounted same-origin module receives the current choice even if storage is unavailable.
    doc.addEventListener('load', event => {
      if (event.target.tagName === 'IFRAME') {
        try { event.target.contentWindow.postMessage({ type: 'deimos:language', mode }, root.location.origin); } catch (_) {}
      }
    }, true);
  }
  root.DEIMOS_I18N = Object.freeze({ get language() { return lang; }, get mode() { return mode; }, setMode: value => setMode(value, true, true), t: value => translate(value, source, lang, dictionaries) });
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof window === 'object' ? window : globalThis);

