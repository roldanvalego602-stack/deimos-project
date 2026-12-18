const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const base=path.resolve(__dirname,'../Downloads/DEIMOS-integrado-con-simulador/Deimos-integrado');
const {normalize,imagePath}=require(path.join(base,'js/team.js'));
const empty=normalize({});
assert.deepEqual(empty,{members:[],photos:[],acknowledgements:[]});
const d=normalize({
 members:[{name:'Example',role:'Design',contribution:'Interface',photo:'assets/team/test.webp'},{name:'Incomplete'}],
 photos:[{src:'./assets/team/process-1.webp',alt:'Team working',caption:'Session'}, {src:'https://example.com/stock.jpg',alt:'Wrong',caption:'Wrong'}, {src:'assets/team/image.png',caption:'Missing alt'}],
 acknowledgements:['Thanks','']
});
assert.equal(d.members.length,1);
assert.equal(d.photos.length,1);
assert.equal(d.acknowledgements.length,1);
assert.equal(imagePath('../assets/team/private.png'),'');
assert.equal(imagePath('assets/team/../../secret.jpg'),'');
assert.equal(imagePath('assets/team/test.svg'),'');
assert.equal(imagePath('assets/team/team-photo.webp'),'assets/team/team-photo.webp');
const html=fs.readFileSync(path.join(base,'index.html'),'utf8');
assert.match(html,/data-dmx-nav="our-team"/);
assert.match(html,/data-dmx-view="our-team"/);
assert.match(html,/id="dmx-team-lightbox"/);
assert.match(html,/js\/team-data\.js/);
assert.match(html,/js\/team\.js/);
assert.match(html,/css\/team\.css/);
assert.match(fs.readFileSync(path.join(base,'js/navigation.js'),'utf8'),/"our-team": "About us"/);
const sandbox={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(base,'js/i18n-dictionary.js'),'utf8'),sandbox);
const dictionary=sandbox.window.DEIMOS_TRANSLATIONS['en-es'];
assert.equal(dictionary['About us'],'Sobre nosotros');
assert.equal(dictionary['Acknowledgements'],'Agradecimientos');
assert.equal(dictionary['Previous photo'],'Foto anterior');
console.log('PASS · navegación, traducciones, datos reales y galería');
