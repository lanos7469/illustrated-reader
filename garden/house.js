'use strict';
(()=>{
 const $=id=>document.getElementById(id), titles=GARDEN.books;
 const node=(tag,txt,cls)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;return n};
 const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('garden:'+key))??fallback}catch{return fallback}};
 const link=(b,n)=>'read.html?book='+b.id+'#p'+n;
 const match=id=>titles.find(b=>b.id===id);
 const range=(b,n)=>b&&Number.isInteger(n)&&n>0&&n<=b.count;
 const cover=(b,art)=>/^\d+$/.test(art)?'library/'+b.book+'/thumbs/'+art+'.webp':'garden/thumb/'+art+'.webp';
 const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[’'“”·., -]+/g,'');
 let group='all';
 const watch=window.IntersectionObserver&&new IntersectionObserver(entries=>{
  for(const e of entries)if(e.isIntersecting&&e.target.isConnected){e.target.src=e.target.dataset.src;watch.unobserve(e.target)}
 },{rootMargin:'90px 0px'});
 function makeBook(b){
  const a=node('a',null,'story');a.dataset.book=b.id;a.id='story-'+b.id;
  const last=read('at:'+b.id,0),again=range(b,last)&&last>1;
  a.href=link(b,again?last:1);
  const image=new Image();image.alt='';image.decoding='async';image.width=420;image.height=280;
  const frame=node('div',null,'artframe');
  const tiny=matchMedia('(max-width:600px)').matches||navigator.connection?.saveData;
  const src=tiny?cover(b,b.cover):'garden/covers/'+b.id+'.webp';
  if(watch){image.dataset.src=src;watch.observe(image)}else image.src=src;
  frame.append(image);
  const small=node('div',null,'summary');
  const title=node('h3',b.zh);
  const count=node('span',again?last+' / '+b.count:b.count===3?'3 页选读':b.count+' 页');if(again)count.setAttribute('aria-label','读到第 '+last+' 页，共 '+b.count+' 页');
  small.append(title,count);
  const caption=node('p',b.invite);
  a.append(frame,small,caption);
  return a
 }
 function show(){
  if(watch)watch.disconnect();
  const query=norm($('find').value.trim());
  const choices=titles.filter(b=>(group==='all'||(group==='short'?b.count===3:group==='long'?b.count>3:b.topic===group))&&
     (!query||[b.zh,b.en,b.topic,b.invite,b.original,b.originalEn,b.by].some(s=>s&&norm(s).includes(query))));
  $('hits').textContent=choices.length&&query?'找到 '+choices.length+' 篇故事':'';
  $('shelf').replaceChildren(...choices.map(makeBook));
  $('empty').textContent=choices.length?'':'这排书里没找到。试试换一个书名吧。';
  if(!choices.length){
   const more=node('button','看看全部故事');
   more.onclick=()=>{$('find').value='';$('filters').firstElementChild.click()};
   $('empty').append(more);
  }
  const last=read('last'),b=match(last?.id),a=$('continue');
  a.hidden=!range(b,last?.n);
  if(!a.hidden){a.href=link(b,last.n);a.textContent='接着读《'+b.zh+'》　' +last.n+' / '+b.count+'　→'}
 }
 const tags=[['all','全部'],['short','三页选读'],['long','故事绘本'],...[...new Set(titles.map(b=>b.topic))].map(t=>[t,t])];
 const params=new URLSearchParams(location.search);
 if(tags.some(([key])=>key===params.get('shelf')))group=params.get('shelf');
 $('find').value=params.get('find')?.slice(0,80)||'';
 for(const [id,name] of tags){
  const b=node('button',name);b.setAttribute('aria-pressed',String(id===group));
  b.onclick=()=>{
   group=id;
   for(const n of $('filters').children)n.setAttribute('aria-pressed',String(b===n));
   show();
  };
  $('filters').append(b);
 }
 function marks(){
  const items=read('marks',[]),list=$('markList');list.replaceChildren();
  if(Array.isArray(items))for(const mark of items){
   const b=match(mark?.id);if(!range(b,mark?.n))continue;
   const a=node('a');a.href=link(b,mark.n);
   const img=new Image();img.alt='';img.onerror=()=>{img.onerror=null;img.src='garden/covers/'+b.id+'.webp'};img.src=/^[a-z0-9-]+$/.test(mark.art)?cover(b,mark.art):'garden/covers/'+b.id+'.webp';
   a.append(img,node('span',b.zh+'　'+mark.n+' / '+b.count));
   list.append(a);
  }
  if(!list.childElementCount)list.append(node('p','翻开故事，点右上角的书签，就能把喜欢的那一页留在这里。'));
  $('bookmarks').showModal();
 }
 $('mine').onclick=marks;$('closeMarks').onclick=()=>$('bookmarks').close();
 $('find').oninput=show;
 addEventListener('pageshow',e=>{if(e.persisted){$('bookmarks').close();show()}});
 show();
 const returnId=location.hash.match(/^#story-([a-z0-9-]+)$/)?.[1];
 if(returnId)requestAnimationFrame(()=>$('story-'+returnId)?.scrollIntoView({block:'center',behavior:'instant'}));
})();
