/* Explicitly requested, official third-party embed. No Facebook request until a visitor clicks. */
(function(){
  'use strict';
  document.querySelectorAll('.dmx-news-preview').forEach(button=>{
    const panel=document.getElementById(button.getAttribute('aria-controls'));
    if(!panel)return;
    button.addEventListener('click',()=>{
      const opening=panel.hidden;
      panel.hidden=!opening;
      button.setAttribute('aria-expanded',String(opening));
      if(!opening){ panel.querySelector('iframe')?.remove(); return; }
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
      frame.src=url.href;
      frame.loading='lazy';
      frame.setAttribute('allow','encrypted-media; picture-in-picture');
      panel.append(frame);
    });
  });
})();
