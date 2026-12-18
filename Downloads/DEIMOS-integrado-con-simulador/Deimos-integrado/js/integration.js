(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const api = window.DEIMOS;
  const mapMount = api.clearPlaceholder('mars-explorer');
  const archiveMount = api.clearPlaceholder('mission-archives');
  const simMount = api.clearPlaceholder('survival-simulator');
  function status(id, text) { document.querySelectorAll('[data-dmx-module-status="'+id+'"]').forEach(e=>e.textContent=text); }
  status('mars-explorer','Ready'); status('survival-simulator','Integrated'); status('mission-archives','Integrated');
  let mapFrame, archiveFrame, lastMapState;
  const bar=document.createElement('div'); bar.className='integration-toolbar';
  bar.innerHTML='<button class="dmx-btn dmx-btn--ghost" id="connect-map">Reload map</button><button class="dmx-btn dmx-btn--ghost" id="map-fullscreen">Full screen</button><a class="dmx-btn dmx-btn--ghost" href="./mars-explorer/index.html?v=mapmobile3" target="_blank" rel="noopener">Open separately</a><span id="map-connection" role="status">Map ready to launch</span>';
  mapMount.before(bar);
  function launchMap() {
    if(mapFrame){mapWindow()?.DEIMOS_MAP_SET_VISIBLE?.(false);mapFrame.remove();}
    lastMapState=null;
    mapFrame=document.createElement('iframe'); mapFrame.className='integration-frame map-frame'; mapFrame.title='Mars Explorer and Project voice assistant'; mapFrame.allow='microphone; fullscreen'; mapFrame.allowFullscreen=true; mapFrame.src='./mars-explorer/index.html?v=mapmobile3'; mapFrame.addEventListener('load',syncVisibility); mapMount.append(mapFrame); $('map-connection').textContent='Connecting to Mars…'; status('mars-explorer','Connecting');
  }
  $('connect-map').onclick=launchMap;
  $('map-fullscreen').onclick=()=>{ if(document.fullscreenElement) document.exitFullscreen(); else mapMount.requestFullscreen?.().catch(()=>{}); };
  function mapWindow(){return mapFrame?.contentWindow;}
  function loaded(){return !!mapWindow()?.DEIMOS_MAP_STATUS?.ready;}
  const regionSelect=$('region-directory-select'), regionInfo=$('region-directory-info'), regionStatus=$('region-directory-status');
  if(regionSelect && typeof marsLocations !== 'undefined'){
    for(const region of marsLocations){const option=document.createElement('option');option.value=region.id;option.textContent=region.name;regionSelect.append(option);}
    function describeRegion(){
      const r=marsLocations.find(item=>item.id===regionSelect.value);if(!r)return;
      regionInfo.replaceChildren();
      for(const text of [r.name,r.category,r.description,'Latitude: '+r.lat+'°','Longitude: '+r.lon+'°']){
        const item=document.createElement('p');item.textContent=text;regionInfo.appendChild(item);
      }
      regionStatus.textContent='';
    }
    regionSelect.addEventListener('change',describeRegion);
    $('region-directory-open').addEventListener('click',()=>{
      if(!loaded()){regionStatus.textContent='Map unavailable. Region details remain available above.';return;}
      const w=mapWindow(), region=w.viewer?.entities.getById(regionSelect.value);
      if(!region){regionStatus.textContent='Map unavailable. Region details remain available above.';return;}
      w.viewer.selectedEntity=undefined;
      w.viewer.selectedEntity=region;
      regionStatus.textContent='Region selected on map.';
    });
    describeRegion();
  }
  function openOperations(page){api.navigateTo('mars-explorer'); if(!loaded()){ $('map-connection').textContent='Connect the map first.'; return; } const w=mapWindow(); const doc=w.document; if(doc.getElementById('mission-panel')?.hidden)doc.getElementById('open-mission')?.click(); w.DEIMOS_DASHBOARD?.openTab('operations'); w.DEIMOS_OPERATIONS?.openPage(page);}
  // Archive: one persistent frame, isolated original styles.
  function loadArchive(){if(archiveFrame)return; archiveFrame=document.createElement('iframe'); archiveFrame.className='integration-frame archive-frame'; archiveFrame.title='Interactive Mars mission archives'; archiveFrame.src='./mission-archives/index.html'; archiveMount.append(archiveFrame);}
  let simFrame;
  const simBar=document.createElement('div'); simBar.className='integration-toolbar';
  simBar.innerHTML='<button class="dmx-btn dmx-btn--ghost" id="sim-reload">Reload simulator</button><button class="dmx-btn dmx-btn--ghost" id="sim-fullscreen">Full screen</button><a class="dmx-btn dmx-btn--ghost" href="./simulator/web/eva.html?v=mobile2" target="_blank" rel="noopener">Open separately</a><span> EVA training · independent simulation</span>';
  simMount.before(simBar);
  function loadSim(){if(simFrame)return; simFrame=document.createElement('iframe'); simFrame.className='integration-frame sim-frame'; simFrame.title='EVA Mars survival simulator'; simFrame.allowFullscreen=true; simFrame.src='./simulator/web/eva.html?v=mobile2'; simFrame.addEventListener('load',syncVisibility); simMount.append(simFrame);}
  $('sim-reload').onclick=()=>{simFrame?.remove();simFrame=null;loadSim();};
  $('sim-fullscreen').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else simMount.requestFullscreen?.().catch(()=>{});};
  window.addEventListener('message',e=>{if(e.origin===location.origin && e.source===simFrame?.contentWindow && e.data?.type==='deimos:eva-back') api.navigateTo('mars-explorer');});
  function syncVisibility(){
    const view=api.getCurrentView();
    const visible=!document.hidden;
    mapWindow()?.DEIMOS_MAP_SET_VISIBLE?.(visible&&view==='mars-explorer');
    if(simFrame) simFrame.contentWindow?.postMessage({type:'deimos:eva-visible',visible:visible&&view==='survival-simulator'},location.origin);
  }
  function viewChanged(view){
    if(view!=='mission-archives')archiveFrame?.contentWindow?.DEIMOSReading?.stop();
    if(view==='mars-explorer'&&!mapFrame)launchMap();
    if(view==='mission-archives')loadArchive();
    if(view==='survival-simulator')loadSim();
    syncVisibility();
  }
  document.addEventListener('deimos:viewchange',e=>viewChanged(e.detail.view));
  document.addEventListener('visibilitychange',syncVisibility);
  setInterval(()=>{
    if(!mapFrame||document.hidden||api.getCurrentView()!=='mars-explorer')return;
    const state=mapWindow()?.DEIMOS_MAP_STATUS;
    if(!state)return;
    const key=JSON.stringify([state.ready,state.failedModules,state.errorCode]);
    if(key===lastMapState)return;
    lastMapState=key;
    if(state.ready){$('map-connection').textContent=state.failedModules?`${state.failedModules} module(s) need attention`:'Mars Explorer online';status('mars-explorer',state.failedModules?'Partial':'Integrated');}
    else if(state.error){const messages={webgl:'WebGL 2 unavailable',renderer:'3D renderer unavailable',token:'Cesium token required',connection:'Mars data unavailable',library:'CesiumJS unavailable'}; $('map-connection').textContent=messages[state.errorCode]||'Cesium connection failed. Verify token and internet.';status('mars-explorer','Connection failed');}
  },1000);
  viewChanged(api.getCurrentView());
})();


