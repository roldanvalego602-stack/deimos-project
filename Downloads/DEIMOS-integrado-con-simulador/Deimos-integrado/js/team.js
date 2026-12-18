/* ORBITRON V2 — authentic team and development gallery. */
(function (root) {
    'use strict';
    const clean = value => typeof value === 'string' ? value.trim() : '';
    function imagePath(value) {
        const path = clean(value);
        return /^(?:\.\/)?assets\/team\/[a-zA-Z0-9_-]+\.(?:webp|png|jpe?g|avif)$/i.test(path) ? path : '';
    }
    function normalize(data) {
        const members = Array.isArray(data?.members) ? data.members : [];
        const photos = Array.isArray(data?.photos) ? data.photos : [];
        const thanks = Array.isArray(data?.acknowledgements) ? data.acknowledgements : [];
        return {
            members: members.map(m => ({name:clean(m?.name),role:clean(m?.role),contribution:clean(m?.contribution),photo:imagePath(m?.photo)}))
                .filter(m => m.name && m.role && m.contribution),
            photos: photos.map(p => ({src:imagePath(p?.src),alt:clean(p?.alt),caption:clean(p?.caption),...(p?.group==="moments"?{group:"moments"}:{})}))
                .filter(p => p.src && p.alt && p.caption),
            acknowledgements: thanks.map(clean).filter(Boolean)
        };
    }
    if (typeof module === 'object' && module.exports) { module.exports = {normalize,imagePath}; return; }
    const doc = root.document;
    const $ = id => doc.getElementById(id);
    const data = normalize(root.DEIMOS_TEAM_DATA);
    function el(tag, cls, content) {
        const node=doc.createElement(tag);
        if(cls) node.className=cls;
        if(content) node.textContent=content;
        return node;
    }
    const roster=$('dmx-team-roster');
    data.members.forEach(member=>{
        const card=el('article','dmx-panel dmx-team__member');
        if(member.photo){
            const img=el('img','dmx-team__member-photo');
            img.src=member.photo; img.alt=member.name; img.loading='lazy'; img.decoding='async';
            card.append(img);
        }
        const body=el('div','dmx-team__member-body');
        body.append(el('h3','',member.name),el('p','dmx-team__role',member.role),el('p','',member.contribution));
        card.append(body); roster.append(card);
    });
    $('dmx-team-roster-pending').hidden = data.members.length > 0;
    const gallery=$('dmx-team-gallery'), dialog=$('dmx-team-lightbox');
    const picture=$('dmx-gallery-image'), caption=$('dmx-gallery-caption'), count=$('dmx-gallery-count');
    let index=0, opener=null;
    function show(indexToShow){
        if(!data.photos.length) return;
        index=(indexToShow+data.photos.length)%data.photos.length;
        const photo=data.photos[index];
        picture.src=photo.src; picture.alt=photo.alt; caption.textContent=photo.caption;
        count.textContent=(index+1)+' / '+data.photos.length;
        $('dmx-gallery-prev').disabled=data.photos.length<2;
        $('dmx-gallery-next').disabled=data.photos.length<2;
    }
    const moments = $('dmx-team-moments-gallery');
    let mainCount=0, momentCount=0;
    data.photos.forEach((photo,i)=>{
        const button=el('button','dmx-team__photo');
        button.type='button';
        const image=el('img','');
        image.src=photo.src; image.alt=photo.alt; image.loading='lazy'; image.decoding='async';
        button.append(image,el('span','dmx-team__photo-caption',photo.caption));
        button.addEventListener('click',()=>{
            opener=button; show(i); dialog.showModal(); $('dmx-gallery-close').focus();
        });
        if (photo.group==='moments' && moments) { moments.append(button); momentCount++; }
        else { gallery.append(button); mainCount++; }
    });
    $('dmx-team-gallery-pending').hidden = mainCount > 0;
    if ($('dmx-team-moments')) $('dmx-team-moments').hidden = momentCount===0;
    $('dmx-gallery-close').addEventListener('click',()=>dialog.close());
    $('dmx-gallery-prev').addEventListener('click',()=>show(index-1));
    $('dmx-gallery-next').addEventListener('click',()=>show(index+1));
    dialog.addEventListener('keydown',event=>{
        if(event.key==='ArrowLeft'){event.preventDefault();show(index-1);}
        if(event.key==='ArrowRight'){event.preventDefault();show(index+1);}
    });
    dialog.addEventListener('close',()=>{
        picture.removeAttribute('src'); opener?.focus(); opener=null;
    });
    const list=$('dmx-team-thanks-list');
    data.acknowledgements.forEach(item=>list.append(el('li','',item)));
    list.hidden=!data.acknowledgements.length;
})(typeof window==='object'?window:globalThis);
