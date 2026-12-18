/* Shared theme preference for the host and same-origin workspaces. */
(function () {
  "use strict";
  const key="deimos-theme", root=document.documentElement;
  const themes=["dark","light","ares"];
  const normalize=value=>themes.includes(value)?value:"dark";
  const read=()=>{try{return localStorage.getItem(key)}catch(_){return null}};
  const get=()=>normalize(root.getAttribute("data-dmx-theme"));
  function send(frame,theme){try{frame.contentWindow.postMessage({type:"deimos:theme",theme},location.origin)}catch(_){}}
  function apply(value,persist=false,broadcast=false){
    const theme=normalize(value);
    root.setAttribute("data-dmx-theme",theme);
    document.querySelectorAll("[data-dmx-theme-select]").forEach(el=>{el.value=theme});
    if(persist)try{localStorage.setItem(key,theme)}catch(_){}
    if(broadcast)document.querySelectorAll("iframe").forEach(f=>send(f,theme));
  }
  function init(){
    apply(read()||root.getAttribute("data-dmx-theme"));
    document.addEventListener("change",e=>{if(e.target.matches("[data-dmx-theme-select]"))apply(e.target.value,true,true)});
    document.addEventListener("load",e=>{if(e.target.tagName==="IFRAME")send(e.target,get())},true);
    window.addEventListener("storage",e=>{if(e.key===key)apply(e.newValue,false,true)});
    window.addEventListener("message",e=>{if(e.origin===location.origin&&window.parent!==window&&e.source===window.parent&&e.data?.type==="deimos:theme")apply(e.data.theme)});
  }
  window.DEIMOSTheme=Object.freeze({get,set:theme=>apply(theme,true,true),toggle:()=>apply(themes[(themes.indexOf(get())+1)%themes.length],true,true)});
  apply(read()||root.getAttribute("data-dmx-theme"));
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
