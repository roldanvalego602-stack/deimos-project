const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const {pathToFileURL}=require('node:url');
const base=process.env.DEIMOS_TEST_SOURCE||path.resolve(__dirname,'../Downloads/DEIMOS-integrado-con-simulador/Deimos-integrado');
const read=file=>fs.readFileSync(path.join(base,file),'utf8');
const {normalize}=require(path.join(base,'js/accessibility.js'));
const {chunks}=require(path.join(base,'js/reading.js'));
assert.equal(normalize({comfort:'warm',decor:true,symbols:true,simplified:true,tapMove:true,pace:'slow'}).comfort,'warm');
assert.equal(normalize({comfort:'unknown',pace:'unknown',tapMove:'true'}).comfort,'off');
assert.equal(normalize({pace:'unknown'}).pace,'normal');
assert.equal(normalize({tapMove:'true'}).tapMove,false);
const sentence='one two three four five six seven eight nine ten';
assert.equal(chunks(sentence,12).join(' '),sentence);
assert.ok(chunks(sentence,12).every(x=>x.length<=12));
assert.deepEqual(chunks(' '),[]);
function luminance(hex){
 const rgb=hex.match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
 return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
}
function ratio(a,b){let x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
for(const [foreground,background] of [['e1e5e6','232c31'],['bec9cc','232c31'],['a9d4d7','192126'],['eee1ce','302720'],['cfc0ab','302720'],['e4c28e','251e19'],['ffffff','000000'],['fff173','000000']]){
 const value=ratio(foreground,background);assert.ok(value>=4.5,foreground+': '+value);console.log(foreground+'/'+background,value.toFixed(2)+':1');
}
const map=read('mars-explorer/js/mission.js');
assert.match(map,/lat < -90 \|\| lat > 90 \|\| lon < -180 \|\| lon > 180/);
assert.match(map,/appendWaypoint\(position, coordinates, "reference", feedback\)/);
assert.match(map,/point.source === "reference" \? null/);
assert.match(read('index.html'),/id="deimos-region-directory"/);
assert.match(read('js/integration.js'),/Map unavailable\. Region details remain available above/);
assert.match(read('mars-explorer/js/map-labels.js'),/regionText\(region\)/);
assert.match(read('simulator/web/src/eva/hud.js'),/!! Crítico/);
assert.match(read('js/reading.js'),/visibilitychange/);
(async()=>{
 const {createInputState,createMovementPulse}=await import(pathToFileURL(path.join(base,'simulator/web/src/eva/touch-input.js')));
 const state=createInputState();let cb, ms, cancelled=0;
 const pulse=createMovementPulse(state,(fn,time)=>{cb=fn;ms=time;return 1;},()=>cancelled++);
 pulse.move('W');assert(state.down('W'));assert.equal(ms,450);
 pulse.move('A');assert(!state.down('W'));assert(state.down('A'));assert.equal(cancelled,1);
 cb();assert(!state.down('A'));
 pulse.move('D');pulse.clear();assert(!state.down('D'));
 console.log('PASS · confort, contrastes de paleta, lectura, coordenadas, símbolos y pulsaciones EVA');
})().catch(error=>{console.error(error);process.exitCode=1});
