const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname,'../Downloads/DEIMOS-integrado-con-simulador/Deimos-integrado');
const read = name => fs.readFileSync(path.join(root,name),'utf8');
const html = read('index.html');
const section = html.match(/<section class="dmx-creditos-fuentes"[\s\S]*?<\/section>/)[0];
const context = {window:{}};
vm.runInNewContext(read('js/i18n-dictionary.js'), context);
const dictionary = context.window.DEIMOS_TRANSLATIONS['en-es'];
for(const text of ['Scientific data and imagery','Software licenses','Project authorship and media','Original PDS archive','Mars Trek catalog','RAD instrument reference','Space Apps terms']) {
  assert.ok(section.includes(text),text);
  assert.ok(dictionary[text],text);
}
for(const [,href] of section.matchAll(/href="(\.\/[^"]+)"/g)) {
  assert.ok(fs.existsSync(path.join(root,href)),href);
}
assert.match(section,/megt00n090hb, version 1\.1/);
assert.match(section,/MSL_RAD_OBS-L2/);
assert.match(section,/Dr\. Don Hassler/);
assert.match(section,/AI-edited background/);
assert.match(section,/not an official NASA site/);
assert.match(section,/generated demonstration terrain/);
assert.match(section,/Cesium ion service terms/);
assert.match(read('mars-explorer/js/radiation.js'),/Dr\. Don Hassler/);
assert.match(read('mars-explorer/data/rad/radiation.csv'),/ACKNOWLEDGEMENT\s+Please acknowledge the RAD Principal Investigator Dr\. Hassler/);
const layers=read('mars-explorer/js/layers.js');
for(const name of ['MGS MOLA Science Team','Viking Orbiters','Murray Lab, Caltech']) assert.ok(layers.includes(name),name);
assert.match(layers,/credit: dataset\.credit/);
console.log('PASS · fuentes, traducciones, licencias locales y créditos específicos MOLA/RAD/CTX');
