const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const base=path.resolve(__dirname,'../Downloads/DEIMOS-integrado-con-simulador/Deimos-integrado');
const read=p=>fs.readFileSync(path.join(base,p),'utf8');
function element(hidden=false){
 const attrs={},events={},classes=new Set();
 return {hidden,dataset:{},textContent:'',attrs,events,classList:{contains:k=>classes.has(k),add:k=>classes.add(k),remove:k=>classes.delete(k)},setAttribute:(k,v)=>attrs[k]=v,addEventListener:(k,v)=>(events[k]??=[]).push(v),click(){(events.click||[]).forEach(fn=>fn())},focus(){}};
}
const ids=['science-layers','mission-panel','region-panel','map-mobile-layers','map-mobile-plan','map-mobile-voice','close-mission','close-panel','toggle-layers','open-mission','map-layers-close','voice-details'];
const nodes=Object.fromEntries(ids.map(id=>[id,element(id==='mission-panel')]));
nodes['region-panel'].classList.add('hidden');
let compact={matches:true,addEventListener:(_,fn)=>compact.change=fn};
const body={dataset:{}},doc={body,getElementById:id=>nodes[id],addEventListener(){}},win={matchMedia:()=>compact};
nodes['close-mission'].addEventListener('click',()=>{win.DEIMOS_MOBILE_MAP.dismissPanel('planner');nodes['mission-panel'].hidden=true;});
nodes['close-panel'].addEventListener('click',()=>nodes['region-panel'].classList.add('hidden'));
nodes['open-mission'].addEventListener('click',()=>{win.DEIMOS_MOBILE_MAP.showPanel('planner');nodes['mission-panel'].hidden=false;});
vm.runInNewContext(read('mars-explorer/js/mobile-ui.js'),{document:doc,window:win});
assert.equal(body.dataset.mapMobilePanel,'');
nodes['map-mobile-layers'].click();assert.equal(body.dataset.mapMobilePanel,'layers');
nodes['map-mobile-plan'].click();assert.equal(body.dataset.mapMobilePanel,'planner');assert.equal(nodes['mission-panel'].hidden,false);
nodes['map-mobile-voice'].click();assert.equal(body.dataset.mapMobilePanel,'voice');assert.equal(nodes['mission-panel'].hidden,true);
nodes['map-mobile-voice'].click();assert.equal(body.dataset.mapMobilePanel,'');
win.DEIMOS_MOBILE_MAP.showPanel('region');nodes['region-panel'].classList.remove('hidden');nodes['map-mobile-layers'].click();assert(nodes['region-panel'].classList.contains('hidden'));
nodes['map-layers-close'].click();assert.equal(body.dataset.mapMobilePanel,'');
compact.matches=false;compact.change();nodes['map-mobile-layers'].click();assert.equal(body.dataset.mapMobilePanel,'');
const mapHtml=read('mars-explorer/index.html'),mapCss=read('mars-explorer/css/map.css');
assert.match(mapHtml,/js\/mobile-ui\.js\?v=mapmobile3/);
assert.match(mapCss,/#science-layers,#voice-control\{display:none\}/);
assert.match(read('js/integration.js'),/mars-explorer\/index\.html\?v=mapmobile3/);
// Four eager official embeds are created only when the About us view becomes active.
const newsButtons=[],newsPanels={},docEvents={};
for(let i=0;i<4;i++){
 const b=element();b.dataset.post='https://www.facebook.com/123/posts/'+(456+i)+'/';b.getAttribute=()=>String(i);
 const p={hidden:true,clientWidth:320,frame:null,querySelector(){return this.frame},append(frame){this.frame=frame;frame.remove=()=>{this.frame=null}}};
 newsButtons.push(b);newsPanels[i]=p;
}
let view='mission-control';
const newsDoc={readyState:'complete',querySelectorAll:()=>newsButtons,getElementById:id=>newsPanels[id],createElement:()=>element(),addEventListener:(k,v)=>docEvents[k]=v};
vm.runInNewContext(read('js/news.js'),{document:newsDoc,window:{DEIMOS:{getCurrentView:()=>view}},URL});
assert(Object.values(newsPanels).every(p=>p.frame===null));
docEvents['deimos:viewchange']({detail:{view:'our-team'}});
assert(Object.values(newsPanels).every(p=>p.frame?.loading==='eager'&&!p.hidden));
const first=newsPanels[0].frame;
docEvents['deimos:viewchange']({detail:{view:'our-team'}});assert.equal(first,newsPanels[0].frame);
newsButtons[0].click();assert.notEqual(first,newsPanels[0].frame);
docEvents['deimos:viewchange']({detail:{view:'mission-control'}});
assert(Object.values(newsPanels).every(p=>!p.frame&&p.hidden));
docEvents['deimos:viewchange']({detail:{view:'our-team'}});
assert(Object.values(newsPanels).every(p=>p.frame?.loading==='eager'&&!p.hidden));
const data={window:{}};vm.runInNewContext(read('js/team-data.js'),data);
assert.match(data.window.DEIMOS_TEAM_DATA.members[0].contribution,/helped Gael program.*Israel/);
assert.match(read('index.html'),/Pink Floyd — Time/);assert.match(read('js/i18n-dictionary.js'),/La banda sonora de nuestra misión/);
console.log('PASS · menús móviles exclusivos, carga automática de cuatro noticias, créditos y traducciones');

