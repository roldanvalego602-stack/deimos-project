const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {pathToFileURL}=require('node:url');
const base=process.env.DEIMOS_TEST_SOURCE||path.resolve(__dirname,'../Downloads/DEIMOS-integrado-con-simulador/Deimos-integrado');
const read=p=>fs.readFileSync(path.join(base,p),'utf8');
(async()=>{
 const {createInputState}=await import(pathToFileURL(path.join(base,'simulator/web/src/eva/touch-input.js')));
 const s=createInputState();
 s.hold(10,'W');s.hold(11,'D');assert(s.down('W'));assert(s.down('D'));
 s.release(10);assert(!s.down('W'));assert(s.down('D'));
 s.press('E');s.press('E');assert(s.take('E'));assert(!s.take('E'));
 s.press('N');s.clear();assert(!s.down('D'));assert(!s.take('N'));
 const eva=read('simulator/web/eva.html'), scene=read('simulator/web/src/eva/scene.js');
 for(const key of ['W','A','S','D']){assert(eva.includes('data-eva-hold="'+key+'"'));assert(scene.includes('touchInput?.down("'+key+'")'))}
 for(const key of ['E','M','SPACE','P','DELETE','Q','B','T','Y','C','H','ONE','TWO','V','F','R','N']){
   assert(eva.includes('data-eva-action="'+key+'"'));assert(scene.includes("this.pressed('"+key+"')"));
 }
 for(const key of ['ZOOM_IN','ZOOM_OUT']){assert(eva.includes('data-eva-action="'+key+'"'));assert(scene.includes("take('"+key+"')"))}
 const map=read('mars-explorer/index.html'), mission=read('mars-explorer/js/mission.js');
 assert(map.includes('id="map-touch-finish"'));assert(mission.includes('touchFinish.hidden=false'));assert(mission.includes('stopMapping();openPlanner();'));
 const host=read('index.html');
 for(const id of ['mini-bar-o2','mini-bar-stamina','mini-bar-temp','mini-bar-rad'])assert(eva.includes('id="'+id+'"'));
 const css=read('simulator/web/src/styles/eva.css');assert(css.includes('inset:var(--eva-top) 0 var(--eva-bottom)'));assert(css.includes('html:not(.eva-touch-mode)'));
 assert.match(read('js/integration.js'),/eva\.html\?v=mobile2/);
 assert.equal((host.match(/data-post="https:\/\/www\.facebook\.com\/\d+\/posts\/\d+\//g)||[]).length,4);
 assert.match(read('js/news.js'),/facebook\.com\/plugins\/post\.php/);assert.equal((host.match(/https:\/\/www\.facebook\.com\/share\//g)||[]).length,4);
 assert.equal((host.match(/value="ares"/g)||[]).length,2);
 for(const f of ['index.html','mars-explorer/index.html','simulator/web/eva.html','mission-archives/index.html'])assert.match(read(f),/js\/theme\.js/);
 // Theme persistence, all three modes, unknown fallback and cross-frame message validation.
 let current='',saved='light',events={},docEvents={},sent=[];
 const root={getAttribute:()=>current,setAttribute:(_,v)=>current=v};
 const selector={value:''};
 const frame={contentWindow:{postMessage:(v,origin)=>sent.push([v,origin])}};
 const win={parent:null,addEventListener:(n,cb)=>events[n]=cb};win.parent=win;
 const doc={documentElement:root,readyState:'complete',querySelectorAll:q=>q==='iframe'?[frame]:[selector],addEventListener:(n,cb)=>docEvents[n]=cb};
 vm.runInNewContext(read('js/theme.js'),{window:win,document:doc,localStorage:{getItem:()=>saved,setItem:(_,v)=>saved=v},location:{origin:'https://example.test'}});
 assert.equal(current,'light');win.DEIMOSTheme.set('ares');assert.equal(current,'ares');assert.equal(saved,'ares');assert.equal(selector.value,'ares');assert.equal(sent[0][0].theme,'ares');
 win.DEIMOSTheme.set('invalid');assert.equal(current,'dark');win.DEIMOSTheme.toggle();assert.equal(current,'light');
 const env={window:{}};vm.runInNewContext(read('js/i18n-dictionary.js'),env);const tr=env.window.DEIMOS_TRANSLATIONS;
 assert.equal(tr['en-es']['News and coverage'],'Noticias y cobertura');assert.equal(tr['es-en']['Controles táctiles'],'Touch controls');
 console.log('PASS · controles virtuales, acciones EVA, mapa táctil, tres temas, cuatro enlaces y traducciones');
})().catch(e=>{console.error(e);process.exitCode=1});
