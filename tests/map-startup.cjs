const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const base = process.env.DEIMOS_TEST_SOURCE || path.resolve(__dirname, '../Downloads/DEIMOS-integrado-con-simulador/Deimos-integrado');
const source = fs.readFileSync(path.join(base,'mars-explorer/js/map.js'),'utf8');
async function simulate({webgl=true,token='test-token',library=true,failViewer=false,failData=false,partial=false,compact=false}={}) {
  const elements=new Map(), docEvents={}; let calls=0, released=false, destroyed=false, options, renders=0, resizes=0, stops=0;
  const element=id=>{
    if(!elements.has(id)) elements.set(id,{hidden:true,textContent:'',addEventListener(){},classList:{add(){}}});
    return elements.get(id);
  };
  const ctx={
    window:{DEIMOS_ION_TOKEN:token,location:{reload(){}},addEventListener(){}},
    matchMedia:()=>({matches:compact,addEventListener(){}}),
    marsLocations:[],
    document:{
      body:{classList:{add(){}}},hidden:false,addEventListener(name,fn){docEvents[name]=fn},
      getElementById:element,
      createElement:()=>({getContext:()=>webgl?{getExtension:()=>({loseContext(){released=true}})}:null})
    },
    console:{log(){},error(){},warn(){}},
    setTimeout:fn=>fn()
  };
  if(library)ctx.Cesium={
    Ion:{},Ellipsoid:{},
    Viewer: function(_id, opts){calls++;options=opts;if(failViewer)throw Error('graphics failure');
      return {useDefaultRenderLoop:true,resize(){resizes++},zoomTo:async()=>true,clock:{onTick:{addEventListener(){}}},selectedEntityChanged:{addEventListener(){}},scene:{requestRender(){renders++},renderError:{addEventListener(){}},primitives:{add(){}}},canvas:{addEventListener(){}},isDestroyed:()=>destroyed,destroy(){destroyed=true}};
    },
    Cesium3DTileset:{fromIonAssetId:async()=>{if(failData)throw Error('test data error');return {};}}
  };
  for (const name of ['enableScientificLayers','enableMissionPlanner','enableRiskAssessment','enableRouteComparison','enableRadiationEngine','enableLandingAssessment','enableMissionOperations','enableMissionDashboard','enableVoiceControls']) {
    ctx[name]=()=>{if(partial && name==='enableVoiceControls') throw Error('module failure');};
  }
  vm.runInNewContext(source,ctx);
  await new Promise(resolve=>setImmediate(resolve));
  return {setVisible:v=>ctx.window.DEIMOS_MAP_SET_VISIBLE(v),
    setTabHidden:value=>{ctx.document.hidden=value;docEvents.visibilitychange()},
    attachStop:()=>{ctx.window.DEIMOS_VOICE_STOP=()=>stops++},
    metrics:()=>({renders,resizes,stops}),
    status:ctx.window.DEIMOS_MAP_STATUS, calls, released, destroyed, options, elements, viewer:ctx.window.viewer, tileset:ctx.window.deimosTileset};
}
(async()=>{
  let r=await simulate({library:false});assert.equal(r.status.errorCode,'library');assert.equal(r.calls,0);
  r=await simulate({webgl:false});assert.equal(r.status.errorCode,'webgl');assert.equal(r.calls,0);assert.equal(r.elements.get('map-failure').hidden,false);
  r=await simulate({token:''});assert.equal(r.status.errorCode,'token');assert.equal(r.calls,0);assert.equal(r.released,true);
  r=await simulate({failViewer:true});assert.equal(r.status.errorCode,'renderer');assert.equal(r.options.showRenderLoopErrors,false);
  r=await simulate({failData:true});assert.equal(r.status.errorCode,'connection');assert.equal(r.destroyed,true);
  r=await simulate();assert.equal(r.status.ready,true);assert.equal(r.status.failedModules,0);assert.equal(r.viewer.resolutionScale,1);
  r=await simulate({partial:true,compact:true});assert.equal(r.status.ready,true);assert.equal(r.status.failedModules,1);assert.equal(r.viewer.resolutionScale,.85);assert.equal(r.tileset.maximumScreenSpaceError,24);
  r.attachStop();
  const prior=r.metrics();r.setVisible(false);
  assert.equal(r.viewer.useDefaultRenderLoop,false);assert.equal(r.metrics().renders,prior.renders);
  assert.equal(r.metrics().stops,prior.stops+1);
  r.setTabHidden(true);r.setVisible(true);assert.equal(r.viewer.useDefaultRenderLoop,false);
  r.setTabHidden(false);assert.equal(r.viewer.useDefaultRenderLoop,true);
  assert(r.metrics().renders>prior.renders);assert(r.metrics().resizes>prior.resizes);
  console.log('PASS · 7 escenarios de arranque y suspensión/reactivación del mapa');
})().catch(error=>{console.error(error);process.exit(1)});

