const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const base=path.resolve(__dirname,'../Downloads/DEIMOS-integrado-con-simulador/Deimos-integrado');
(async()=>{
 const source=fs.readFileSync(path.join(base,'simulator/web/src/eva/hud.js'),'utf8');
 const {createHudUpdateGate}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
 const gate=createHudUpdateGate(), state={status:'playing'}, extra={paused:false};
 let updates=0;
 for(let i=0;i<60;i++)if(gate(i*1000/60,state,extra))updates++;
 assert(updates>=9&&updates<=10);
 assert(gate(990,state,{...extra,paused:true}),'pause update must be immediate');
 assert(gate(991,state,{...extra,paused:true,eventAlert:{text:'alert',level:'danger'}}),'alert must be immediate');
 assert(!gate(992,state,{...extra,paused:true,eventAlert:{text:'alert',level:'danger'}}));
 assert(gate(993,{...state,status:'lost'},extra),'terminal state must be immediate');
 console.log('PASS · HUD bounded to 10 Hz under stable state, critical changes immediate');
})().catch(e=>{console.error(e);process.exit(1)});
