/* Mobile map cockpit: only one tool sheet at a time; the map is the default view. */
(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  const root=document.body;
  const compact=window.matchMedia('(max-width: 760px), (pointer: coarse)');
  const layers=$('science-layers'), planner=$('mission-panel'), region=$('region-panel');
  const controls={layers:$('map-mobile-layers'),planner:$('map-mobile-plan'),voice:$('map-mobile-voice')};
  let active='',layerSelection=false;
  function sync(){
    root.dataset.mapMobilePanel=compact.matches?active:'';
    Object.entries(controls).forEach(([key,button])=>button.setAttribute('aria-expanded',String(compact.matches&&active===key)));
  }
  function dismissPanel(key){
    if(active===key){active='';sync();}
  }
  function showPanel(key){
    if(!compact.matches)return;
    // Assign first so the old panel's close handler cannot clear the new selection.
    active=key;sync();
    if(key!=='planner'&&!planner.hidden)$('close-mission').click();
    if(key!=='region'&&!region.classList.contains('hidden'))$('close-panel').click();
    if(key==='layers'&&layers.classList.contains('collapsed')){
      $('toggle-layers').click();
      // The menu still works if scientific layer initialization is incomplete.
      layers.classList.remove('collapsed');
      $('toggle-layers').setAttribute('aria-expanded','true');
      $('toggle-layers').textContent='−';
    }
  }
  controls.layers.addEventListener('click',()=>active==='layers'?dismissPanel('layers'):showPanel('layers'));
  controls.voice.addEventListener('click',()=>active==='voice'?dismissPanel('voice'):showPanel('voice'));
  controls.planner.addEventListener('click',()=>{
    if(!planner.hidden){$('close-mission').click();return;}
    $('open-mission').click();
  });
  $('map-layers-close').addEventListener('click',()=>{dismissPanel('layers');controls.layers.focus();});
  $('voice-details').addEventListener('click',()=>{dismissPanel('voice');controls.voice.focus();});
  $('close-panel').addEventListener('click',()=>dismissPanel('region'));
  document.addEventListener('keydown',event=>{
    if(event.key!=='Escape'||!compact.matches)return;
    if(active==='planner')$('close-mission').click();
    else if(active==='region')$('close-panel').click();
    else if(active)dismissPanel(active);
  });
  function modeChanged(){
    active='';
    if(compact.matches){
      if(!planner.hidden)$('close-mission').click();
      if(!region.classList.contains('hidden'))$('close-panel').click();
    }
    sync();
  }
  compact.addEventListener?.('change',modeChanged);
  // Keep voice-driven and programmatic region/mission changes in sync.
  function closeAll(){
    if(!compact.matches)return;
    active='';sync();
    if(!planner.hidden)$('close-mission').click();
    if(!region.classList.contains('hidden'))$('close-panel').click();
  }
  window.DEIMOS_MOBILE_MAP={showPanel,dismissPanel,closeAll,isCompact:()=>compact.matches,
    withLayerSelection(fn){layerSelection=true;try{return fn();}finally{layerSelection=false;}},
    get suppressRegion(){return compact.matches&&layerSelection;}
  };
  modeChanged();
})();
