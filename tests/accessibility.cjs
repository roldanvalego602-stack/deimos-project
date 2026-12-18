const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const base = process.env.DEIMOS_TEST_SOURCE || path.resolve(__dirname, '../Downloads/DEIMOS-integrado-con-simulador/Deimos-integrado');
const read = name => fs.readFileSync(path.join(base, name), 'utf8');
const { translate } = require(path.join(base, 'js/i18n.js'));
const sandbox = { window: {} };
vm.runInNewContext(read('js/i18n-dictionary.js'), sandbox);
const dict = sandbox.window.DEIMOS_TRANSLATIONS;
const archive = read('mission-archives/app.js');
const narratives = [...archive.matchAll(/(?:bubble|sub): '([^']+)'/g)].map(m => m[1]);
for (const [, story] of archive.matchAll(/story: \[([\s\S]*?)\]/g)) {
  for (const [, paragraph] of story.matchAll(/'([^']+)'/g)) narratives.push(paragraph);
}
assert.equal(narratives.length, 45);
for (const phrase of narratives) assert.notEqual(translate(phrase, 'es', 'en', dict), phrase, phrase);
let count = 0;
for (const file of ['index.html', 'js/operations.js', 'js/comparison.js', 'js/risk.js', 'js/radiation.js']) {
  const content = read('mars-explorer/' + file);
  for (const [, id] of content.matchAll(/<label for="([^"]+)"/g)) {
    assert.ok(content.includes('id="' + id + '"'), file + ': ' + id);
    count++;
  }
}
assert.ok(count >= 20, String(count));
const dashboard = read('mars-explorer/js/dashboard.js');
for (const expected of ['"tablist"', 'role="tab"', 'aria-controls=', '"tabpanel"', 'aria-selected', 'button.tabIndex', 'ArrowRight', 'ArrowLeft']) assert.ok(dashboard.includes(expected), expected);
const archiveHtml = read('mission-archives/index.html');
assert.match(archiveHtml, /role="tabpanel" aria-labelledby="tabH"/);
assert.equal((archiveHtml.match(/aria-controls="storyBody"/g) || []).length, 2);
assert.match(archive, /ITEMS\[prior\]\.btn\.focus/);
assert.match(archive, /tabH\.tabIndex/);
assert.match(read('mars-explorer/css/map.css'), /:focus-visible/);
assert.match(read('simulator/web/eva.html'), /id="interaction" role="status"/);
assert.equal(translate('Waypoint 4 registered.', 'en', 'es', dict), 'Punto 4 registrado.');
assert.equal(translate('Tiempo en EVA: 12:30', 'es', 'en', dict), 'EVA time: 12:30');
console.log('PASS · 45 textos narrativos, ' + count + ' etiquetas asociadas, semántica de pestañas y estados');
