'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const books=LIBRARY.books;
 const paintings=window.JACKETS?.books;
 let last,coverSet=0;
 const coverNames=['故事彩绘','共读选画','旧版封面'];
 try{
  last=JSON.parse(localStorage.getItem('lastRead'));
  const saved=Number(sessionStorage.getItem('shelfCover'));
  if(paintings&&[0,1,2].includes(saved))coverSet=saved;
 }catch{}
 const tags={all:'全部',novel:'小说',tale:'童话与寓言',potter:'彼得兔系列',verse:'童谣与诗歌'};
 let kind='all';
 const text=(tag,value,cls='')=>{const n=document.createElement(tag);n.textContent=value;n.className=cls;return n};
 const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[’'“”·., -]+/g,'');
 const link=b=>'index.html'+(b.id==='alice'?'':'?book='+b.id);
 function reveal(img){
  if(img.dataset.mini){
   // Match the responsive book grid, including its gutters. High density
   // displays can still select the larger binding from the same pair.
   img.sizes='(max-width: 640px) calc(45vw - 9px), (max-width: 878px) calc(30vw - 15px), (max-width: 1120px) 21vw, (max-width: 1458px) 16vw, 236px';
   img.srcset=img.dataset.mini+' 400w, '+img.dataset.src+' 500w';
  }
  img.src=img.dataset.src;
 }
 // Native lazy loading can still fetch several screens ahead on fast connections.
 const covers='IntersectionObserver' in window?new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   if(!isIntersecting||!target.isConnected)continue;
   reveal(target);covers.unobserve(target);
  }
 },{rootMargin:'64px 0px'}):null;
 function render(){
  covers?.disconnect();
  $('switchCover').hidden=!paintings;
  $('coverNumber').textContent=(coverSet+1)+' / 3';
  $('switchCover').title='当前为'+coverNames[coverSet]+'，切换到'+coverNames[(coverSet+1)%3];
  $('switchCover').setAttribute('aria-label','换封面。'+$('switchCover').title);
  const query=norm($('search').value);
  const chosen=books.filter(b=>(kind==='all'||b.kind===kind)&&(!query||[b.en,b.zh,b.by,b.art].some(s=>norm(s).includes(query))));
  $('total').textContent=chosen.length+' 本';
  $('status').textContent=chosen.length?'':'没有找到这本书，请换个书名或作者试试。';
  $('shelves').replaceChildren(...chosen.map((b,j)=>{
   const item=text('article','','volumeEntry'),a=document.createElement('a');
   const details=paintings?.[b.id];
   let resume;
   try{resume=Number(localStorage.getItem('read:'+b.id))}catch{}
   const started=Number.isInteger(resume)&&resume>1&&resume<=b.count;
   a.href=link(b)+(started?'#s'+resume:b.id==='alice'?'#s1':'');a.className='volume cloth'+(books.indexOf(b)%8);
   a.dataset.book=b.id;
   if(details&&coverSet!==2)a.classList.add('illustrated');
   const book=text('div','','cover'),name=text('h3',b.zh),en=text('div',b.en,'english');
   en.lang='en';
   const plate=text('div','','plate'),img=new Image();
   const path=details?[details.jacket,details.alternate,b.cover][coverSet]:b.cover;
   img.dataset.src=path;
   if(coverSet===0&&details?.pocket)img.dataset.mini=details.pocket;
   img.width=500;img.height=333;img.decoding='async';
   img.alt=details&&coverSet!==2?(coverSet?details.altCaption:details.caption):'';
   if(j<2)img.fetchPriority='high';
   img.onerror=()=>{
    if(img.hasAttribute('srcset')&&img.currentSrc.endsWith(img.dataset.mini)){
     img.removeAttribute('srcset');img.src=path;return;
    }
    img.onerror=null;img.alt='';img.removeAttribute('srcset');img.src=b.cover;plate.classList.add('facsimile');
   };
   if(!covers||j<2)reveal(img);
   else covers.observe(img);
   plate.append(img);
   const author=text('div',b.by==='Traditional'?'传统童谣':b.by==='Anonymous'?'佚名':b.by,'author');
   book.append(name,en,plate,author);
   const under=text('div','','under');
   const size=b.count.toLocaleString('en-US')+' 段';
   const where=started?'续读 '+resume:size;
   a.title=(started?'继续阅读':'开始阅读')+'《'+b.zh+'》 · '+size;
   const pictures=text('a','看插画','paintLink');
   if(details)pictures.append(text('span','· '+details.count,'plateCount'));
   pictures.append(text('span',' ↗','arrow'));
   pictures.href=link(b)+(b.id==='alice'?'?':'&')+'show=plates#s'+(started?resume:1);
   pictures.title='查看《'+b.zh+'》的 '+(details?.count||b.scenes)+' 幅'+(details?'彩绘插图':'场景插图');
   pictures.setAttribute('aria-label',pictures.title);
   const resumeLink=text('a',where,'progress');resumeLink.href=a.href;
   if(started)resumeLink.append(text('span',' / '+b.count,'readTotal'));
   resumeLink.setAttribute('aria-label',a.title);resumeLink.title=a.title;
   under.append(resumeLink,pictures);
   a.append(book);item.append(a,under);
   return item;
  }));
 }
 function labels(){
  $('name').textContent='句与画';
  $('heading').textContent='原著书架';
  document.title=$('heading').textContent+' · '+$('name').textContent;
  $('search').placeholder='搜索书名或作者';
  $('search').setAttribute('aria-label',$('search').placeholder);
  $('genres').setAttribute('aria-label','图书分类');
  $('genres').replaceChildren(...Object.entries(tags).map(([id,name])=>{
   const btn=text('button',name);
   btn.setAttribute('aria-pressed',String(id===kind));
   btn.onclick=()=>{
    kind=id;
    for(const b of $('genres').children)b.setAttribute('aria-pressed',String(b===btn));
    render();
   };
   return btn;
  }));
  $('info').textContent='点击封面读英文原作，点“看插画”从画面选读。部分情节适合大人陪读。文字与插图来源见各书目录中的版本说明。';
  $('top').textContent='回到顶部 ↑';
  const recent=books.find(b=>b.id===last?.id);
  if(recent&&Number.isInteger(last.n)&&last.n>0&&last.n<=recent.count){
   const a=$('continue');
   a.hidden=false;a.href=link(recent)+'#s'+last.n;
   a.replaceChildren('继续阅读',text('span',' · '+recent.zh));
   a.title=a.textContent;
   a.setAttribute('aria-label',a.title);
  }
  render()
 }
 $('search').oninput=render;
 $('switchCover').onclick=()=>{
  coverSet=(coverSet+1)%coverNames.length;
  try{sessionStorage.setItem('shelfCover',String(coverSet))}catch{}
  render();
 };
 addEventListener('pageshow',e=>{
  if(e.persisted){
   try{last=JSON.parse(localStorage.getItem('lastRead'));}catch{}
   labels();
  }
 });
 labels();
})();
