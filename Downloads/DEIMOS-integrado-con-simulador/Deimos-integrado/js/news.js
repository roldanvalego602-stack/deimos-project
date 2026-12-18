/* Public Facebook embeds load when the requested About us view opens, not on other views. */
(function(){
  'use strict';
  const buttons=[...document.querySelectorAll('.dmx-news-preview')];
  function load(button,force=false){
    const panel=document.getElementById(button.getAttribute('aria-controls'));
    if(!panel)return;
    panel.hidden=false;
    const existing=panel.querySelector('iframe');
    if(existing&&!force)return;
    existing?.remove();
    const href=button.dataset.post;
    if(!/^https:\/\/www\.facebook\.com\/\d+\/posts\/\d+\/$/.test(href))return;
    const frame=document.createElement('iframe');
    const width=Math.max(220,Math.min(500,Math.floor(panel.clientWidth)));
    const url=new URL('https://www.facebook.com/plugins/post.php');
    url.searchParams.set('href',href);
    url.searchParams.set('show_text','true');
    url.searchParams.set('width',String(width));
    frame.title='Facebook';
    frame.referrerPolicy='strict-origin-when-cross-origin';
    frame.loading='eager';
    frame.setAttribute('allow',"encrypted-media; picture-in-picture; microphone 'none'; camera 'none'; geolocation 'none'");
    frame.src=url.href;
    panel.append(frame);
  }
  buttons.forEach(button=>button.addEventListener('click',()=>load(button,true)));
  function enter(view){
    if(view==='our-team')buttons.forEach(button=>load(button));
    else buttons.forEach(button=>{
      const panel=document.getElementById(button.getAttribute('aria-controls'));
      panel?.querySelector('iframe')?.remove();
      if(panel)panel.hidden=true;
    });
  }
  document.addEventListener('deimos:viewchange',event=>enter(event.detail.view));
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>enter(window.DEIMOS?.getCurrentView()),{once:true});
  else enter(window.DEIMOS?.getCurrentView());
})();

