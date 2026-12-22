'use strict';
(()=>{
 const choose=document.querySelector('select');
 // Questions are written for individual pictures, not for a page number.
 // Replacing just the caption keeps the selected artwork and its link intact.
 const button=document.getElementById('ask'),lead=document.getElementById('lead');
 const clues=Array.from(document.querySelectorAll('a.plate'),a=>{
  const caption=a.querySelector('figcaption'),n=caption.querySelector('small').textContent;
  return {a,node:caption.lastChild,n,title:caption.lastChild.textContent,question:a.dataset.question};
 });
 if(button&&lead&&clues.some(v=>v.question)){
  const intro=lead.textContent;
  let active=false;
  const present=next=>{
   const hdr=document.querySelector('header').getBoundingClientRect().bottom;
   const current=scrollY>hdr&&[...document.querySelectorAll('section')].find(e=>e.getBoundingClientRect().bottom>hdr+12);
   const top=current&&current.getBoundingClientRect().top;
   active=next;
   button.textContent=active?'显示画名':'看图提问';
   button.title=active?'用画名替换问题':'用每幅画的小问题替换画名';
   lead.textContent=active?'先看图找线索，说说你的答案。点开一幅画，就能读到对应的原句。':intro;
   for(const {a,node,n,title,question}of clues){
    if(!question)continue;
    node.textContent=active?question:title;
    a.setAttribute('aria-label',active?question+'读第 '+n+' 段':'读第 '+n+' 段，'+title);
   }
   if(current)scrollBy(0,current.getBoundingClientRect().top-top);
  };
  button.hidden=false;
  try{if(sessionStorage.getItem('albumAsk')==='1')present(true)}catch{}
  button.onclick=()=>{
   present(!active);
   try{sessionStorage.setItem('albumAsk',active?'1':'0')}catch{}
  };
 }
 choose.onchange=()=>{
  if(!choose.value)return;
  const page=document.getElementById(choose.value);
  if(!page)return;
  page.scrollIntoView({block:'start'});
  page.querySelector('.indexLink').focus({preventScroll:true});
  choose.value='';
 };
 const images=[...document.querySelectorAll('figure img')];
 const show=(im,print=false)=>{
  // The narrow three-image spread on a phone uses the gallery-size file.
  // Readers can open any picture to see the full reading view.
  const lean=navigator.connection?.saveData||['2g','slow-2g','3g'].includes(navigator.connection?.effectiveType);
  const pixels=im.clientWidth*Math.min(devicePixelRatio,2);
  const wanted=print?im.dataset.small:im.clientWidth<=140||pixels<=222||lean?
   im.dataset.thumb:pixels<=485&&im.dataset.mid?im.dataset.mid:im.dataset.small;
  if(im.getAttribute('src')===wanted)return;
  im.onerror=()=>{
   im.onerror=null;
   if(im.getAttribute('src')!==im.dataset.thumb)im.src=im.dataset.thumb;
   else im.src=im.dataset.small;
  };
  im.src=wanted;
 };
 if('IntersectionObserver' in window){
  const seen=new IntersectionObserver(entries=>{
   for(const item of entries)if(item.isIntersecting){
    seen.unobserve(item.target);show(item.target);
   }
  },{rootMargin:'72px 0px'});
  for(const im of images){
   const rect=im.getBoundingClientRect();
   if(rect.top<innerHeight&&rect.bottom>0){
    im.fetchPriority='high';show(im);
   }else seen.observe(im);
  }
 }else for(const im of images){im.loading='lazy';show(im)}
 window.addEventListener('beforeprint',()=>images.forEach(im=>{im.loading='eager';show(im,true)}));
})();
