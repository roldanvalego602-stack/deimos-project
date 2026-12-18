// Shared virtual input: pointer holds for movement, edge-triggered actions.
export function createInputState(){
  const holds=new Map(), actions=new Set();
  return {
    hold:(id,key)=>holds.set(id,key),
    release:id=>holds.delete(id),
    down:key=>[...holds.values()].includes(key),
    press:key=>actions.add(key),
    take:key=>actions.delete(key),
    clear:()=>{holds.clear();actions.clear()}
  };
}
export function createMovementPulse(state, schedule=setTimeout, cancel=clearTimeout) {
  let timer=null;
  function clear(){if(timer!==null)cancel(timer);timer=null;state.release('accessibility-pulse')}
  function move(key){clear();state.hold('accessibility-pulse',key);timer=schedule(clear,450)}
  return {move,clear};
}
export function createEvaInput(doc=document, win=window){
  const state=createInputState();
  const pulse=createMovementPulse(state);
  const tapMode=()=>win.DEIMOSAccessibility?.get().tapMove===true;
  const root=doc.documentElement;
  const ui=doc.getElementById('eva-touch');
  const more=doc.getElementById('eva-more-actions');
  const toggle=doc.getElementById('btn-touch-mode');
  const compact=win.matchMedia('(max-width: 820px), (pointer: coarse)');
  let manual=false, panel='';
  function setPanel(next){
    panel=next===panel?'':next;
    root.dataset.evaPanel=panel;
    more.hidden=panel!=='actions';
    ui.querySelectorAll('[data-eva-panel]').forEach(b=>b.setAttribute('aria-expanded',String(b.dataset.evaPanel===panel)));
    pulse.clear();state.clear();
    if(panel==='stats'||panel==='controls'){
      const checkbox=doc.getElementById('ui-'+panel+'-visible');
      if(checkbox&&!checkbox.checked){checkbox.checked=true;checkbox.dispatchEvent(new Event('change'))}
    }
  }
  function sync(){
    const preferred=win.DEIMOSAccessibility?.get().simplified === true;
    const enabled=compact.matches||manual||preferred||tapMode();
    root.classList.toggle('eva-touch-mode',enabled);
    ui.hidden=!enabled;
    toggle.setAttribute('aria-pressed',String(enabled));
    toggle.hidden=compact.matches||preferred||tapMode();
    if(!enabled){root.dataset.evaPanel='';panel='';more.hidden=true;state.clear()}
  }
  toggle.addEventListener('click',()=>{manual=!manual;sync()});
  compact.addEventListener?.('change',sync);
  win.addEventListener('deimos:accessibility',()=>{cleanup();sync()});
  const cleanup=()=>{pulse.clear();state.clear();ui.querySelectorAll('.held').forEach(b=>b.classList.remove('held'))};
  ui.querySelectorAll('[data-eva-hold]').forEach(button=>{
    const release=e=>{state.release(e.pointerId);if(e.type==='pointercancel')pulse.clear();button.classList.remove('held')};
    button.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();if(tapMode()){pulse.move(button.dataset.evaHold);return;}button.setPointerCapture(e.pointerId);state.hold(e.pointerId,button.dataset.evaHold);button.classList.add('held')});
    for(const event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,release);
    button.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(tapMode()){if(!e.repeat)pulse.move(button.dataset.evaHold);return;}state.hold('keyboard-'+button.dataset.evaHold,button.dataset.evaHold);button.classList.add('held')}});
    button.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();state.release('keyboard-'+button.dataset.evaHold);button.classList.remove('held')}});
    button.addEventListener('blur',()=>state.release('keyboard-'+button.dataset.evaHold));
  });
  ui.addEventListener('click',e=>{
    const action=e.target.closest('[data-eva-action]'), choice=e.target.closest('[data-eva-panel]');
    if(choice)setPanel(choice.dataset.evaPanel);
    if(action){if(more.contains(action))setPanel('actions');state.press(action.dataset.evaAction)}
  });
  win.addEventListener('blur',cleanup);
  doc.addEventListener('visibilitychange',()=>{if(doc.hidden)cleanup()});
  sync();
  return {...state,clear:cleanup};
}

