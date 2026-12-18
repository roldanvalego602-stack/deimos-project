const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const base = process.env.DEIMOS_TEST_SOURCE || path.resolve(__dirname, '../Downloads/DEIMOS-integrado-con-simulador/Deimos-integrado');
const source = fs.readFileSync(path.join(base,'mars-explorer/js/map.js'),'utf8');
async function simulate({webgl=true,token='test-token',library=true,failViewer=false,failData=false}={}) {
  const elements=new Map(); let calls=0, released=false, destroyed=false, options;
  const element=id=>{
    if(!elements.has(id)) elements.set(id,{hidden:true,textContent:'',addEventListener(){},classList:{add(){}}});
    return elements.get(id);
  };
  const ctx={
    window:{DEIMOS_ION_TOKEN:token,location:{reload(){}}},
    document:{
      body:{classList:{add(){}}},
      getElementById:element,
      createElement:()=>({getContext:()=>webgl?{getExtension:()=>({loseContext(){released=true}})}:null})
    },
    console:{log(){},error(){},warn(){}},
    setTimeout:fn=>fn()
  };
  if(library)ctx.Cesium={
    Ion:{},Ellipsoid:{},
    Viewer: function(_id, opts){calls++;options=opts;if(failViewer)throw Error('graphics failure');
      return {scene:{renderError:{addEventListener(){}},primitives:{add(){}}},canvas:{addEventListener(){}},isDestroyed:()=>destroyed,destroy(){destroyed=true}};
    },
    Cesium3DTileset:{fromIonAssetId:async()=>{if(failData)throw Error('test data error');return {};}}
  };
  vm.runInNewContext(source,ctx);
  await new Promise(resolve=>setImmediate(resolve));
  return {status:ctx.window.DEIMOS_MAP_STATUS, calls, released, destroyed, options, elements};
}
(async()=>{
  let r=await simulate({library:false});assert.equal(r.status.errorCode,'library');assert.equal(r.calls,0);
  r=await simulate({webgl:false});assert.equal(r.status.errorCode,'webgl');assert.equal(r.calls,0);assert.equal(r.elements.get('map-failure').hidden,false);
  r=await simulate({token:''});assert.equal(r.status.errorCode,'token');assert.equal(r.calls,0);assert.equal(r.released,true);
  r=await simulate({failViewer:true});assert.equal(r.status.errorCode,'renderer');assert.equal(r.options.showRenderLoopErrors,false);
  r=await simulate({failData:true});assert.equal(r.status.errorCode,'connection');assert.equal(r.destroyed,true);
  console.log('PASS · 5 escenarios simulados: biblioteca, WebGL 2, token, renderizador y datos');
})().catch(error=>{console.error(error);process.exit(1)});
