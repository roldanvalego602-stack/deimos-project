const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const base=path.resolve(__dirname,'../Downloads/DEIMOS-integrado-con-simulador/Deimos-integrado');
const read=p=>fs.readFileSync(path.join(base,p),'utf8');
const events={},windowEvents={},logs=[],elements={};
function element(){return {dataset:{},value:'es-MX',textContent:'',events:{},classList:{toggle(){},remove(){}},setAttribute(){},addEventListener(k,v){this.events[k]=v}}}
for(const key of ['voice-button','voice-status','voice-transcript','voice-language'])elements[key]=element();
let sessions=[];
class Recognition {constructor(){sessions.push(this)}start(){this.started=true;this.onstart?.()}stop(){}abort(){this.aborted=true;this.onend?.()}}
const doc={hidden:false,getElementById:id=>elements[id],addEventListener:(k,v)=>events[k]=v};
const win={SpeechRecognition:Recognition,addEventListener:(k,v)=>windowEvents[k]=v,speechSynthesis:{cancel(){}}};
const ctx={window:win,document:doc,console:{log:(...args)=>logs.push(args)},setTimeout:()=>1,clearTimeout(){},clearInterval(){}};
vm.runInNewContext(read('mars-explorer/js/voice.js')+'\nenableVoiceControls({},{});',ctx);
assert.equal(sessions.length,0);
elements['voice-button'].events.click();
assert.equal(sessions.length,1);assert(sessions[0].started);
const result=[{transcript:'private test transcript'}];result.isFinal=false;
sessions[0].onresult({results:[result]});
assert.equal(elements['voice-transcript'].textContent,'private test transcript');
assert(!JSON.stringify(logs).includes('private test transcript'));
doc.hidden=true;events.visibilitychange();
assert(sessions[0].aborted);assert.equal(elements['voice-transcript'].textContent,'');
sessions[0].onresult({results:[result]});assert.equal(elements['voice-transcript'].textContent,'');
doc.hidden=false;events.visibilitychange();assert.equal(sessions.length,1);
elements['voice-button'].events.click();assert.equal(sessions.length,2);
windowEvents.pagehide();assert(sessions[1].aborted);
assert.match(read('mars-explorer/index.html'),/aria-describedby="voice-privacy"/);
console.log('PASS · microphone explicit start, stop on hide/exit, no transcript logging, stale callbacks ignored');
