/* Explicit, cancellable speech. Uses visible first-party text only. */
(function(root){
  'use strict';
  function chunks(text, limit=220) {
    const words=String(text).trim().split(/\s+/).filter(Boolean);
    const result=[]; let part='';
    for(const word of words){
      if(part && part.length+word.length+1>limit){result.push(part);part='';}
      part+=(part?' ':'')+word;
    }
    if(part)result.push(part);
    return result;
  }
  if(typeof module==='object'&&module.exports){module.exports={chunks};return;}
  const doc=root.document;
  const synth=root.speechSynthesis;
  const supported=!!synth && typeof root.SpeechSynthesisUtterance==='function';
  let serial=0, active=null;
  const es=()=>doc.documentElement.dataset.sourceLanguage==='es';
  const message=(en,spanish)=>es()?spanish:en;
  function stop(note=true){
    serial++;
    if(active){synth?.cancel(); active.querySelector('[data-read-status]').textContent=note?message('Reading stopped.','Lectura detenida.'):'';active=null;}
  }
  root.DEIMOSReading=Object.freeze({stop});
  function textFor(toolbar){
    const story=toolbar.closest('#story');
    if(story) return [story.querySelector('h2')?.innerText,story.querySelector('#storyBody')?.innerText].filter(Boolean).join('. ');
    const section=toolbar.closest('[data-dmx-view]');
    return Array.from(section?.querySelectorAll('h1,h2,h3,p,li,dd,figcaption')||[]).filter(el=>!el.closest('[data-read-view], [hidden], iframe, .dmx-team__lightbox')&&el.getClientRects().length).map(el=>el.innerText).join('. ');
  }
  doc.querySelectorAll('[data-read-view]').forEach(toolbar=>{
    const start=toolbar.querySelector('[data-read-start]'), end=toolbar.querySelector('[data-read-stop]'), status=toolbar.querySelector('[data-read-status]');
    start.disabled=!supported;end.disabled=!supported;
    if(!supported)status.textContent=message('Speech is unavailable in this browser.','La lectura no está disponible en este navegador.');
    start.addEventListener('click',()=>{
      stop(false);
      const parts=chunks(textFor(toolbar));
      if(!parts.length){status.textContent=message('No text to read.','No hay texto para leer.');return;}
      active=toolbar;const current=++serial;
      const lang=doc.documentElement.lang==='es'?'es-MX':'en-US';
      const rate={slow:.8,normal:1,fast:1.2}[root.DEIMOSAccessibility?.get().pace]||1;
      status.textContent=message('Reading aloud…','Leyendo en voz alta…');
      function next(){
        if(serial!==current)return;
        if(!parts.length){active=null;status.textContent=message('Reading finished.','Lectura finalizada.');return;}
        const utterance=new root.SpeechSynthesisUtterance(parts.shift());utterance.lang=lang;utterance.rate=rate;
        const voices=synth.getVoices();
        const voice=voices.find(v=>v.localService&&v.lang.toLowerCase().startsWith(lang.slice(0,2)))||voices.find(v=>v.lang.toLowerCase().startsWith(lang.slice(0,2)));
        if(voice)utterance.voice=voice;
        utterance.onend=next;
        utterance.onerror=()=>{if(serial===current){active=null;status.textContent=message('Speech unavailable or interrupted.','Lectura no disponible o interrumpida.');}};
        synth.speak(utterance);
      }
      next();
    });
    end.addEventListener('click',()=>stop());
  });
  doc.addEventListener('visibilitychange',()=>{if(doc.hidden)stop();});
  doc.addEventListener('deimos:viewchange',()=>stop());
  root.addEventListener('pagehide',()=>stop(false));
})(typeof window==='object'?window:globalThis);
