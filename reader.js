'use strict';
(()=>{
const $=id=>document.getElementById(id);
const {units:U,chapters:C}=STORY, {plan,draw,locate,moments,names}=BookArt;
const plates=window.OriginalArt;
const oldScenes=plates?.originals||moments.map(line=>({i:locate(line),line}));
const navScenes=plates?.strip||oldScenes;
const $$=(s,el=document)=>[...el.querySelectorAll(s)],on=(id,fn)=>$(id).onclick=fn;
const el=(tag,cls,s)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(s!=null)n.textContent=s;return n};
const btn=(cls,s,fn)=>{const n=el('button',cls,s);n.onclick=fn;return n};
const edition=STORY._meta?.classic?STORY._meta:null;
const markKey=edition?'marks:'+edition.id:'aliceMarks';
const svg={
 shelf:'M3 4h4v16H3zM8 4h4v16H8zM13 5l4-1 4 15-4 1z',
 compare:'M2 4h8v16H2zM14 4h8v16h-8z',
 book:'M12 6C9 4 5 4 2 5.5v14c3-1.5 7-1.5 10 .5 3-2 7-2 10-.5v-14C19 4 15 4 12 6v14',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 wide:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
 layers:'M12 3l10 5-10 5L2 8zM2 12.3l10 5 10-5M2 16.6l10 5 10-5',
 save:'M12 3v12m-4-4 4 4 4-4M4 15v5h16v-5',
 frame:'M3 5h18v14H3zM7 15l4-4 3 3 2-2 3 3M15 8.3a1 1 0 1 1-2 0 1 1 0 0 1 2 0',
 left:'M21 12H3m7-7-7 7 7 7',right:'M3 12h18m-7-7 7 7-7 7',
 after:'M9 5l7 7-7 7',before:'M15 5l-7 7 7 7',
 heart:'M12 20C9 17 3 13 3 8.5A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 9 2.5C21 13 15 17 12 20Z',
 close:'M5 5l14 14M5 19 19 5',check:'M4 12l5 5L20 6'
};
function icon(id){
 const n=document.createElementNS('http://www.w3.org/2000/svg','svg'),p=document.createElementNS(n.namespaceURI,'path');
 n.setAttribute('viewBox','0 0 24 24');n.setAttribute('aria-hidden','true');p.setAttribute('d',svg[id]);n.append(p);return n
}
const words={shelf:'书架',compare:'语境对照',name:'句与画',novel:'爱丽丝漫游奇境',contents:'目录',search:'查找原文',gallery:'场景画廊',wide:'全屏',bookmark:'收藏此段',backPage:'上一页',nextPage:'下一页',prev:'上一句',next:'下一句',materials:'插画图层',framing:'切换构图',save:'保存插画',enlarge:'单句阅读',returnBook:'返回正文',close:'关闭',help:'选一句原文，点插画放大阅读。用 ←  → 键逐句翻阅。'};
if(edition){
 words.novel=edition.zh;
 words.materials='版本信息';
 $('framing').hidden=true;
 document.body.classList.add('edition');
}
const roman=C.length>24?C.map((_,i)=>String(i+1)):['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX','XXI','XXII','XXIII','XXIV'];
const params=new URLSearchParams(location.search),from=params.get('from'),fromPage=Number(params.get('page'));
words.toStory='回到绘本';
if(!edition&&!window.ART&&location.protocol==='file:')$('save').hidden=true;
if(/^[a-z0-9-]{1,25}$/.test(from||'')&&Number.isInteger(fromPage)&&fromPage>0&&fromPage<=999){
 $('toStory').hidden=false;
 on('toStory',()=>location.assign('read.html?book='+from+'#p'+fromPage));
}
let idx=0,layout=[],activePage=0,current,frame=0,variation=0,drawVersion=0,timer,rendered=-1,drawPromise;
let openingGallery=params.get('show')==='plates';
const word=k=>words[k],caption=p=>p.zh;
const source=l=>edition?'片段 '+l:'原文第 '+l+' 行';
const artURL=(k,quick=false)=>window.ART?.[k]||(quick?'quick/':'art/')+k+'.webp';
const thumbnail=k=>edition&&k!=='watch'?BookArt.base+'thumbs/'+U[locate(k)].art+'.webp':window.THUMBS?.[k]||'thumbs/'+k+'.webp';
const single=$('single');
let detailTimer;
const getLine=u=>u.e===u.l?u.l:u.l+'–'+u.e;
const atHash=()=>{const m=location.hash.match(/^#(?:s|compare)(\d+)$/);return m&&U[+m[1]-1]?+m[1]-1:edition?0:10};
let marks=[];
try{marks=JSON.parse(localStorage.getItem(markKey)||'[]').filter(n=>Number.isInteger(n)&&U[n])}catch{}
function label(){
 delete $('strip').dataset.key;
 document.title=word('novel')+' · '+word('name');
 $$('[data-w]').forEach(n=>{
  const a=word(n.dataset.w);n.setAttribute('aria-label',a);
  if(n.dataset.icon){
   n.replaceChildren(icon(n.dataset.icon));
   if(n.classList.contains('square')||n.id==='bookmark')n.title=a;
   else n.append(el('span','',a))
  }else n.textContent=a;
 });
 $('tutorial').textContent=innerWidth<=800?'点击句子或小图切换场景。':word('help');
 $('chapter').title=word('contents');$('picture').title=word('enlarge');
 $('front').title='从头开始';$('strip').setAttribute('aria-label',word('gallery'));
}
function message(s){$('notice').textContent=s;$('notice').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('notice').hidden=true,2050)}
function heading(c){
 $('chapterNo').textContent=C.length===1?edition.by:(edition?.id==='19994'?'FABLE ':'CHAPTER ')+roman[c];
 $('title').textContent=C[c][1];$('title').classList.toggle('long',C[c][1].length>24);
}
const binding=document.querySelector('.binding');
function pageLayout(){
 binding.style.minHeight='';$('copy').style.height='';
 heading(U[idx].c);
 const box=$('copy'),style=getComputedStyle(box),sz=parseFloat(style.fontSize),h=parseFloat(style.lineHeight);
 const width=box.clientWidth-sz*.65;
 const ctx=document.createElement('canvas').getContext('2d');ctx.font=sz+'px '+style.fontFamily;
 const measure=new Map();
 const tw=s=>{if(!measure.has(s))measure.set(s,ctx.measureText(s).width);return measure.get(s)};
 const max=Math.max(4,(box.clientHeight-sz*.4-2)/h),gap=tw(' ');
 // On a phone the opening sentence can fill the page before the picture
 // changes. From the paired book entry, keep the next scene selectable too.
 const pairedStart=fromPage===1&&from===edition?.id&&matchMedia('(max-width:800px)').matches;
 const firstChange=pairedStart?(plates?.strip[1]?.i??0):0;
 let lines=0,x=0,last=null,page=[];
 layout=[];
 for(let j=0;j<U.length;j++){
  const u=U[j],start=last==null||last.c!==u.c;
  const para=!last||last.p!==u.p;
  let next=lines,offset=x;
  function addText(newPara){
   if(newPara){next+=offset?1+.74*sz/h:1;offset=0}
   for(const word of u.t.split(' ')){
    const wid=tw(word);
    if(offset&&offset+gap+wid>width){next+=1;offset=0}
    offset+=wid+(offset?gap:0)
   }
  }
  addText(para);
  const opening=!layout.length&&j<=firstChange&&next<=10;
  if(page.length&&(start||(next>max&&!opening)||page.length>14)){
   layout.push(page);page=[];next=0;offset=0;addText(true);
  }
  page.push(j);x=offset;lines=next;last=u;
 }
 if(page.length)layout.push(page);rendered=-1;
}
function pagePaint(){
 const u=U[idx],ch=C[u.c];activePage=layout.findIndex(arr=>arr.includes(idx));
 if(rendered!==activePage){
  const box=$('copy');box.replaceChildren();box.scrollTop=0;
  heading(u.c);
  binding.style.minHeight='';box.style.height='';
  let last=-1,para;
  for(const n of layout[activePage]){
   const v=U[n];
   if(last!==v.p){para=el('p');if(v.l===ch[0]&&v.t[0].match(/[A-Z]/)&&n===locate(ch[0]))para.classList.add('initial');box.append(para)}
   else para.append(' ');
   last=v.p;
   const s=el('span','line',v.t);s.dataset.idx=n;s.title=source(getLine(v));s.setAttribute('role','button');
   s.onclick=()=>go(n);s.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go(n)}};
   para.append(s)
  }
  // Keep a complete sentence visible, including a long title or an oversized initial.
  const extra=box.scrollHeight-box.clientHeight;
  if(extra>0){
   if(matchMedia('(max-width:800px)').matches)box.style.height=box.scrollHeight+2+'px';
   else binding.style.minHeight=Math.ceil(binding.getBoundingClientRect().height)+extra+2+'px';
  }
  rendered=activePage;
 }
 for(const n of $$('.line')){
  const yes=Number(n.dataset.idx)===idx;n.classList.toggle('mark',yes);n.tabIndex=yes?0:-1;n.setAttribute('aria-pressed',String(yes));
 }
 const target=$('copy').querySelector('.mark'),copy=$('copy');
 if(target){
  const box=copy.getBoundingClientRect(),r=target.getBoundingClientRect();
  if(r.bottom>box.bottom+.5||r.top<box.top-.5)copy.scrollTop+=r.top-box.top-Math.max((box.height-r.height)*.4,0);
 }
 $('page').textContent=String(activePage+1);
 $('page').title='跳转页面'+' · '+(activePage+1)+' / '+layout.length;
 $('backPage').disabled=activePage===0;$('nextPage').disabled=activePage===layout.length-1;
 $('prev').disabled=idx===0;$('next').disabled=idx===U.length-1;
 $('bookmark').setAttribute('aria-pressed',String(marks.includes(idx)));
 $('bookmark').title=marks.includes(idx)?'移除书签':word('bookmark');
 $('bookmark').setAttribute('aria-label',$('bookmark').title);
}
function canvas(w){const c=el('canvas');c.width=w;c.height=Math.round(w*2/3);return c}
function variants(p){
 const total=1+(plates?.choices(idx).length||0);
 for(const id of ['variation','singleVariation']){
  const b=$(id);
  b.hidden=total===1;
  if(total===1)continue;
  const next=plates.resolve(idx,(variation+1)%total);
  const action=!next.plate?'看原有场景':plates.isArchived(next.plate)?'看早期彩绘':'回到彩绘';
  b.textContent=plates.continuous?action:'换一幅 '+(variation+1)+'/'+total;
  b.title='下一幅 · '+caption(next);
  b.setAttribute('aria-label',b.textContent+'，'+b.title);
 }
 $('framing').hidden=!!(edition||p.plate);
 if(!edition){
  const name=p.plate?'版本信息':word('materials');
  $('materials').querySelector('span').textContent=name;
  $('materials').setAttribute('aria-label',name);
 }
 $('save').hidden=!edition&&!p.plate&&!window.ART&&location.protocol==='file:';
}
function changePicture(){
 if(!plates?.choices(idx).length)return;
 variation=(variation+1)%(plates.choices(idx).length+1);frame=0;paint();strip();
}
function paint(){
 const previous=current;
 const n=++drawVersion,p=current=plates?plates.resolve(idx,variation,frame):plan(idx,frame);
 variants(p);
 clearTimeout(detailTimer);
 // Consecutive sentences can share a plate. Keep it painted without a loading flash.
 const reuse=(edition||p.plate)&&previous?.bg===p.bg&&$('painting')&&$('picture').getAttribute('aria-busy')==='false';
 const quick=!window.ART,c=reuse?$('painting'):canvas(quick?960:1440);
 $('picture').setAttribute('aria-busy','true');
 $('picture').disabled=true;
 $('save').disabled=$('enlarge').disabled=$('materials').disabled=true;
 $('caption').textContent=caption(p);$('picture').setAttribute('aria-label',word('enlarge')+' · '+caption(p));
 $('framing').querySelector('span').textContent=frame===0?word('framing'):frame===1?'近景':'全景';
 if(single.open)single.setAttribute('aria-busy','true');
 drawPromise=(reuse?Promise.resolve():p.plate?plates.draw(p,c):draw(p,c,undefined,quick)).then(()=>{
  if(n!==drawVersion)return false;
  c.id='painting';c.setAttribute('role','img');c.setAttribute('aria-label',caption(p));
  $('picture').replaceChildren(c);$('picture').setAttribute('aria-busy','false');
  $('picture').disabled=$('save').disabled=$('enlarge').disabled=$('materials').disabled=false;
  if(single.open)showPassage(c,p);
  document.body.dataset.shown=idx;
  document.body.dataset.image=p.plate?.key||'edition';
  if(!openingGallery)try{
   const id=edition?.id||'alice';
   localStorage.setItem('lastRead',JSON.stringify({id,n:idx+1}));
   localStorage.setItem('read:'+id,String(idx+1));
  }catch{}
  return true
 }).catch(()=>{
  if(n===drawVersion){
   if(p.plate){
    // A missing supplement must not keep a child from reading the passage.
    // The failed URL is evicted by OriginalArt.load, so it can be retried.
    variation=plates.choices(idx).length;
    paint();strip();
    message(plates.continuous?'暂时无法加载这幅画。点“回到彩绘”重试。':'彩绘暂时无法加载，已切换到原有场景。可点“换一幅”重试。');
    return drawPromise;
   }
   if(single.open)single.close();
   const retry='插画加载失败，点此重试。';
   $('picture').replaceChildren(el('span','retry',retry));
   $('picture').setAttribute('aria-label',retry);
   $('picture').removeAttribute('aria-busy');
   $('picture').disabled=false;
  }
  return false
 });
}
function go(n,update=true,pick=0){
 if(!Number.isInteger(n)||n<0||n>=U.length)return;
 if(update)openingGallery=false;
 if($('dialog').open)$('dialog').close();
 idx=n;frame=0;variation=pick;
 if(update){try{history.replaceState(null,'','#s'+(idx+1))}catch{}}
 pagePaint();paint();strip()
}
function activeStrip(){
 const bs=$$('#strip button').filter(b=>b.offsetWidth>0);
 const match=bs.filter(b=>Number(b.dataset.idx)<=idx).at(-1)||bs[0];
 bs.forEach(b=>b.setAttribute('aria-current',String(b===match)));
}
// A picture index can contain hundreds of pages. Load only the rows by the
// visible part of the dialog, even on browsers that preload distant lazy images.
const thumbnails='IntersectionObserver'in window?new IntersectionObserver(entries=>{
 for(const {isIntersecting,target}of entries){
  if(!isIntersecting||!target.isConnected||!$('dialog').open)continue;
  target.src=target.dataset.src;thumbnails.unobserve(target);
 }
},{root:$('pane'),rootMargin:'80px 0px'}):null;
function miniButton(point,isStrip){
 // A gallery picture opens the same sentence as the illustrated reading.
 // The strip is chronological and still goes to the start of each scene.
 const n=!isStrip&&point.plate?.focus?point.plate.focus-1:point.i;
 const s=plates?plates.preview(point):plan(n),t=U[n].t;
 const k=point.line??(edition?U[n].l:moments.findLast(l=>locate(l)<=n)||moments[0]);
 const label=edition&&!s.hasTitle?t.slice(0,57)+(t.length>57?'…':''):caption(s);
 const item=btn('','',()=>go(n,true,plates?plates.indexOf(n,point.plate):0)),img=el('img');
 img.alt='';img.width=204;img.height=136;img.decoding='async';
 img.fetchPriority='low';if(!isStrip)img.loading='lazy';
 img.onerror=()=>{img.replaceWith(el('span','',isStrip?roman[U[n].c]:source(k)))};
 const url=s.thumb||thumbnail(k);
 if(isStrip||!thumbnails)img.src=url;
 else {img.dataset.src=url;thumbnails.observe(img)}
 if(point.plate)item.dataset.plate=point.plate.key;
 item.dataset.idx=n;item.setAttribute('aria-label',label);item.title=label;item.append(img);
 if(!isStrip){
  const ref=(C.length>1?roman[U[n].c]+' · ':'')+source(U[n].l);
  item.append(el('span','',point.plate?.title||label),el('small','',point.plate?(plates.isArchived(point.plate)?'早期彩绘 · ':'AI 补绘 · ')+ref:ref));
  item.setAttribute('aria-label',label+'，'+ref);
 }
 return item
}
function strip(){
 const count=innerWidth<=380?4:innerWidth<=800?5:innerWidth<=1080?7:8;
 const j=navScenes.findLastIndex(point=>point.i<=idx);
 const start=Math.max(0,Math.min(j-Math.floor((count-1)/2),navScenes.length-count));
 const points=navScenes.slice(start,start+count);
 if(variation&&!plates?.continuous&&j>=start)points[j-start]={i:idx,plate:current.plate};
 const key=points.map(p=>p.i+':'+(p.plate?.key||'')).join(',');
 if($('strip').dataset.key===key){activeStrip();return}
 $('strip').dataset.key=key;
 $('strip').replaceChildren(...points.map(k=>miniButton(k,true)));activeStrip()
}
const dlg=$('dialog'),pane=$('pane');
dlg.addEventListener('close',()=>{
 const fromIndex=openingGallery;
 openingGallery=false;
 if(!dlg.open){thumbnails?.disconnect();stopPreview()}
 if(fromIndex&&!current&&!dlg.open)go(idx,false);
});
let endPreview;
function stopPreview(){
 endPreview?.();endPreview=undefined;
 $('galleryRead').hidden=true;
 $('galleryRead').onclick=null;
 dlg.classList.remove('flipping');
}
function modal(title,big=false){
 stopPreview();
 thumbnails?.disconnect();
 $('dlgTitle').textContent=title;pane.replaceChildren();dlg.classList.toggle('large',big);dlg.showModal();pane.scrollTop=0
}
function row(where,no,label,hint,n){
 const b=btn('row'+(idx===n?' on':''),'',()=>go(n)),d=el('div');d.append(el('b','',label),el('small','',hint));b.append(el('i','',no),d);where.append(b);return b
}
function chapterList(jump=false){
 modal(word('contents'));const f=el('form','jumper'),input=el('input');input.type='number';input.min=1;input.max=layout.length;input.required=true;input.value=activePage+1;input.setAttribute('aria-label','页码');
 f.append(input,el('span','sub',' / '+layout.length+'页'),el('button','solid','前往'));
 f.onsubmit=e=>{e.preventDefault();go(layout[Number(input.value)-1][0])};pane.append(f);
 for(const n of marks)row(pane,'♥',U[n].t.slice(0,61)+(U[n].t.length>61?'…':''),source(getLine(U[n])),n);
 C.forEach(([l,title,cn],c)=>{const b=row(pane,roman[c],title,cn,locate(l));if(U[idx].c===c)b.classList.add('on')});
 const about=btn('aux','关于此版本',()=>{dlg.close();aboutBook()});
 pane.append(about);if(jump){input.focus();input.select()}
}
function aboutBook(){
 if(edition){
  modal(word('materials'));
  const b=edition;
  const note=t=>pane.append(el('p','note',t));
  note(b.en+' · '+b.by);
  if(plates?.continuous)note('本书配有 '+plates.colors.length+' 幅 AI 彩绘。连续几句描写同一件事时，会共用一幅画。点图下的按钮可以查看其他版本，翻到下一句就会回到本书的彩绘。');
  else if(plates)note('这本书还配有 '+plates.colors.length+' 幅彩绘插图。标有“AI 补绘”的画面是根据原文创作的插画诠释。点“换一幅”可以查看同一段的其他插画。');
  if(b.id==='yellow')note('本书最初的 12 幅画也是根据英文原作绘制的 AI 插画。同一场景会用于不止一个片段。');
  else {
   note('所选版本插画 · '+b.art);
   if(b.added)note('先前收录的版本含原书插画 '+b.basePictures+' 幅和 AI 补绘 '+b.added+' 幅。');
   note('同一个场景中的多个片段可以共用一幅插画。原书插画按故事情节或书中位置配对，画面与个别句子的细节可能有差异。');
  }
  if(b.id==='19994')note('选入了此版本中配有插画的 '+C.length+' 则寓言。');
  note('片段编号按本站的分句顺序排列。');
  const link=el('a','editionLink','查看原书 ↗');
  link.href=b.source;link.target='_blank';link.rel='noopener noreferrer';pane.append(link);
  return
 }
 modal('关于这本图画书');
 if(plates?.continuous)pane.append(el('p','note','本书配有 '+plates.colors.length+' 幅 AI 彩绘。同一场景中的几句原文会共用一幅画。点“看原有场景”可以查看图层合成的画面。翻到下一句就会回到彩绘版。'));
 else if(plates)pane.append(el('p','note','本书增配了 '+plates.colors.length+' 幅 AI 彩绘。点“换一幅”可以回到图层合成的画面，再查看插画图层或切换构图。'));
 for(const s of ['Lewis Carroll · Alice’s Adventures in Wonderland (1865)',
 '本书收录课程文本全部十二章。章节与场景按原文行号标注，部分长句按动作分段。',
 '水彩背景、人物及道具均由 AI 预先生成。程序根据预先标注的场景、对话和动作在浏览器中合成插画，同一场景会复用部分素材。',
 '点击插画可放大查看当前原文与插画。从插画图层中打开语境对照可查看上下文。部分段落有两幅插画，可对比单句和上下文。生成实验和插画示例分别标注。',
 '图下文字为场景标题，人物外貌、服装和构图均属插画诠释，可在插画图层中查阅原文。',
 '原文和插画素材从本站加载。检索和插画合成均在本机完成，书签仅保存在当前浏览器中。'])pane.append(el('p','note',s))
}


const normalize=t=>t.toLowerCase().replace(/[’‘']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const keys=U.map(u=>normalize(u.t)), corpus=keys.join(' ');
const offsets=[];let ch=0;for(const s of keys){offsets.push(ch);ch+=s.length+1}
function find(){
 modal(word('search'));
 const top=el('div','findArea'),input=el('input'),out=el('div'),sub=el('div','sub');
 input.type='search';input.placeholder='输入英文单词或句子';input.setAttribute('aria-label',word('search'));
 const quick=el('div','findLine');
 const samples=edition?[0,.33,.66].map(v=>U[Math.floor(U.length*v)].t.split(' ').slice(0,4).join(' ')):['Have some wine','Serpent!','White Rabbit','Down, down, down','We’re all mad here','I said pig'];
 for(const s of samples)quick.append(btn('',s,()=>{input.value=s;match();input.focus()}));
 top.append(input,quick,sub);pane.append(top,out);
 function match(){
  pane.scrollTop=0;out.replaceChildren();const q=normalize(input.value);
  if(!q){sub.textContent='点击示例，或搜索英文原文。';return}
  const hits=[];let start=0,k=0;
  while((start=corpus.indexOf(q,start))>=0){
   while(k+1<offsets.length&&offsets[k+1]<=start)k++;
   if(hits.at(-1)!==k)hits.push(k);
   start+=q.length;
  }
  sub.textContent=hits.length?hits.length+' 个片段':'没有找到，请尝试更短的片段。';
  let cursor=0;
  function more(){
   const a=cursor;cursor=Math.min(a+40,hits.length);
   for(const n of hits.slice(a,cursor)){
    const u=U[n],b=row(out,roman[u.c],u.t,source(getLine(u))+' · '+caption(plates?.resolve(n,0)||plan(n)),n);
    const t=b.querySelector('b'),re=new RegExp(q.split(' ').map(e=>e.split('').join("[’‘']?")).join("[^a-z0-9]+"),'i');
    const m=u.t.match(re);if(m)t.replaceChildren(u.t.slice(0,m.index),el('mark','',m[0]),u.t.slice(m.index+m[0].length))
   }
   if(cursor<hits.length){const next=btn('aux','更多',()=>{next.remove();more()});out.append(next)}
  }more()
 }
 input.oninput=match;input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();out.querySelector('button')?.click()}};
 match();input.focus()
}
function gallery(initial=plates?.continuous?'color':'all',sceneKey=''){
 modal(word('gallery'),true);
 const controls=el('div','findLine sceneFilters'),list=el('div','mini');
 const switcher=$('galleryRead');
 const flip=el('section','flip');flip.hidden=true;
 const chapters=el('select');chapters.setAttribute('aria-label',word('contents'));
 chapters.append(new Option('所有章节',''));
 C.forEach(([,title],c)=>chapters.append(new Option(roman[c]+' · '+title,c)));
 const groups=[['all','全部']];
 if(plates)groups.push(['color','彩绘'],['old','原有场景']);
 if(plates?.archive.length)groups.push(['archive','早期彩绘']);
 if(!edition||edition.added)groups.push(['supplement',edition?'AI 补绘':'诗歌与故事']);
 const fields=el('div','sceneFields'),query=el('input');
 query.type='search';query.placeholder='搜画名或英文原句';
 query.setAttribute('aria-label','按画名、章节或英文原句查找插画');
 query.autocomplete='off';query.enterKeyHint='search';
 if(C.length>1)fields.append(chapters);
 fields.append(query);controls.append(fields);
 // A child may remember any of the lines sharing an illustration. Include
 // those lines as well as the complete quotation used by 看图读句.
 const sceneWords=new Map();
 const fold=s=>s.normalize('NFKC').toLowerCase().replace(/[’‘']/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 function matches(point,term){
  if(!term)return true;
  if(!sceneWords.has(point)){
   const item=point.plate,n=item?item.focus-1:point.i;
   const [first,last]=item?.quote||[n+1,n+1];
   const chapter=C[U[n].c];
   const text=U.slice(Math.min(first,item?.first??first)-1,Math.max(last,item?.last??last)).map(u=>u.t).join(' ');
   sceneWords.set(point,fold([item?.title||caption(plan(n)),chapter[1],chapter[2],text].join(' ')));
  }
  return sceneWords.get(point).includes(term);
 }
 const buttons=groups.map(([value])=>{
  const button=btn('','',()=>filter(value));button.dataset.view=value;
  controls.append(button);return button;
 });
 let only=initial,collection=[],place=0,top=0,generation=0,detail;
 const reading=el('div','flipBody'),picture=el('div','flipPicture'),copy=el('div','flipCopy');
 const title=el('h3'),sentence=el('p'),line=el('small'),join=btn('joinLine','展开原文');
 join.hidden=true;
 sentence.lang='en';sentence.setAttribute('aria-live','polite');
 sentence.id='pictureQuote';join.setAttribute('aria-controls',sentence.id);
 copy.append(title,join,sentence,line);reading.append(picture,copy);
 function readLine(point){
  const i=focus(point),u=U[i],range=point.plate.quote;
  const [from,to]=range||[i+1,i+1];
  const passage=U.slice(from-1,to);
  // Restore short comma-split lines without changing or translating any
  // text. Longer sentences open on their pictured words and can unfold.
  const length=passage.reduce((n,v)=>n+v.t.length+1,-1);
  join.hidden=!range||length<=245;
  let expanded=!!range&&join.hidden;
  const paintWords=()=>{
   join.textContent=expanded?'只看画中这段':'展开原文';
   join.setAttribute('aria-expanded',String(expanded));
   sentence.classList.toggle('before',!expanded&&from<i+1);
   sentence.classList.toggle('after',!expanded&&to>i+1);
   sentence.classList.toggle('long',expanded&&length>180||!expanded&&u.t.length>180);
   if(expanded){
    sentence.replaceChildren();
    for(const [j,v]of passage.entries()){
     if(j)sentence.append(' ');
     sentence.append(v===u?el('span','inPicture',v.t):v.t);
    }
   }else sentence.textContent=u.t;
   const ref=expanded?getLine({l:passage[0].l,e:passage.at(-1).e}):getLine(u);
   line.textContent=(plates.isArchived(point.plate)?'早期彩绘 · ':'AI 补绘 · ')+(C.length>1?roman[u.c]+' · ':'')+source(ref);
   copy.scrollTop=0;
  };
  join.onclick=()=>{expanded=!expanded;paintWords()};
  paintWords();
 }
 const nav=el('div','flipNav');
 const left=btn('','上一幅',()=>turn(place-1)),right=btn('','下一幅',()=>turn(place+1));
 left.prepend(icon('before'));right.append(icon('after'));
 const focus=point=>(point.plate.focus||point.plate.first)-1;
 const follow=btn('readHere','读这一段',()=>{
  const point=collection[place],n=focus(point);
  go(n,true,plates.indexOf(n,point.plate));
 });
 nav.append(left,follow,right);flip.append(reading,nav);
 function turn(n){
  if(n<0||n>=collection.length)return;
  const token=++generation;
  clearTimeout(detail);place=n;
  const point=collection[n],shot=plates.preview(point);
  $('dlgTitle').textContent=(only==='archive'?'早期彩绘 ':'彩绘 ')+(n+1)+' / '+collection.length;
  left.disabled=n===0;right.disabled=n===collection.length-1;
  title.textContent=point.plate.title;
  readLine(point);
  reading.scrollTop=copy.scrollTop=0;
  const image=new Image();
  image.alt=shot.zh;image.decoding='async';
  picture.setAttribute('aria-busy','true');
  // The picture tour does not move the bookmark. Load just the chosen
  // reading-size picture and keep an interrupted turn from painting late.
  picture.replaceChildren(image);
  image.onload=()=>{
   if(token!==generation||flip.hidden)return;
   picture.setAttribute('aria-busy','false');
   // This is a browse view. Two physical pixels per displayed pixel are
   // sufficient here. Keep the original available for deliberate zoom.
   const link=navigator.connection;
   const visibleWidth=Math.min(image.clientWidth,image.clientHeight*image.naturalWidth/image.naturalHeight);
   if(shot.external||shot.readingOnly||link?.saveData||['slow-2g','2g','3g'].includes(link?.effectiveType)
    ||visibleWidth*Math.min(devicePixelRatio,2)<=image.naturalWidth)return;
   detail=setTimeout(()=>{
    if(token!==generation||flip.hidden)return;
    const full=new Image();full.alt=image.alt;full.decoding='async';
    full.onload=()=>{if(token===generation&&!flip.hidden)image.replaceWith(full)};
    full.src=shot.full;
   },600);
  };
  image.onerror=()=>{
   if(token!==generation||flip.hidden)return;
   picture.setAttribute('aria-busy','false');
   if(image.getAttribute('src')!==shot.thumb){image.src=shot.thumb;return}
   picture.replaceChildren(btn('aux','插画加载失败，点此重试',()=>turn(place)));
  };
  image.src=shot.small;
 }
 const keys=e=>{
  if(flip.hidden||e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(place+(e.key==='ArrowLeft'?-1:1))}
 };
 dlg.addEventListener('keydown',keys);
 let finger;
 reading.addEventListener('touchstart',e=>{finger=e.touches.length===1?e.touches[0]:null},{passive:true});
 reading.addEventListener('touchend',e=>{
  if(!finger||!e.changedTouches.length)return;
  const last=e.changedTouches[0],dx=last.clientX-finger.clientX,dy=last.clientY-finger.clientY;finger=null;
  if(Math.abs(dx)>55&&Math.abs(dx)>2*Math.abs(dy))turn(place+(dx<0?1:-1));
 },{passive:true});
 endPreview=()=>{generation++;clearTimeout(detail);dlg.removeEventListener('keydown',keys)};
 switcher.onclick=()=>{
  if(flip.hidden){
   top=pane.scrollTop;controls.hidden=list.hidden=true;flip.hidden=false;
   dlg.classList.add('flipping');switcher.textContent='回到画廊';
   switcher.setAttribute('aria-label','回到画廊');
   turn(place);
  }else{
   generation++;clearTimeout(detail);picture.replaceChildren();
   dlg.classList.remove('flipping');flip.hidden=true;
   controls.hidden=list.hidden=false;switcher.textContent='看图读句';
   switcher.setAttribute('aria-label','按顺序翻阅彩绘和英文原句');
   $('dlgTitle').textContent=word('gallery');pane.scrollTop=top;
   // The tour is independent of the saved reading position. Reveal its
   // last picture in the current filtered list without moving the book.
   list.querySelector('[aria-current]')?.removeAttribute('aria-current');
   const selected=list.querySelector('[data-plate="'+CSS.escape(collection[place].plate.key)+'"]');
   if(selected){
    selected.setAttribute('aria-current','true');
    const target=selected.getBoundingClientRect(),view=pane.getBoundingClientRect();
    if(target.top<view.top||target.bottom>view.bottom)
     pane.scrollTop+=target.top-view.top-Math.max(0,(view.height-target.height)/2);
   }
  }
 };
 function filter(value){
  only=value;
  const term=fold(query.value);
  const options=(plates?.timeline||oldScenes).filter(p=>(chapters.value===''||U[p.i].c===+chapters.value)&&matches(p,term));
  const views={
   all:options,color:options.filter(p=>p.plate&&!plates.isArchived(p.plate)),old:options.filter(p=>!p.plate),
   archive:options.filter(p=>p.plate&&plates.isArchived(p.plate)),
   supplement:options.filter(p=>{
    if(p.plate)return !!edition;
    const original=plan(p.i);
    return edition?original.extra:original.insert;
   })
  };
  groups.forEach(([id,name],i)=>{
   buttons[i].setAttribute('aria-pressed',String(only===id));
   buttons[i].textContent=name+' '+views[id].length;
  });
  const chosen=views[only];
  collection=only==='archive'?views.archive:only==='color'||only==='all'?views.color:[];
  place=openingGallery||term?0:Math.max(0,collection.findLastIndex(p=>p.i<=idx));
  if(!term&&current?.plate){
   const at=collection.findIndex(p=>p.plate===current.plate);
   if(at>=0)place=at;
  }
  switcher.hidden=!collection.length;switcher.textContent='看图读句';
  switcher.setAttribute('aria-label','按顺序翻阅彩绘和英文原句');
  thumbnails?.disconnect();
  list.replaceChildren(...chosen.map(point=>miniButton(point,false)));
  if(!chosen.length){
   const empty=el('div','noScenes');
   empty.append(el('p','note',term?'没找到这幅画。试试更短的词，或看看其他章节。':'这一章暂无这类画面。'));
   empty.append(btn('aux','清除筛选',()=>{query.value=chapters.value='';filter(plates?.continuous?only:'all');query.focus()}));
   list.append(empty);
  }
  pane.scrollTop=0;
 }
 query.oninput=e=>{if(!e.isComposing)filter(only)};
 query.oncompositionend=()=>filter(only);
 query.onkeydown=e=>{
  if(e.isComposing||e.key!=='Enter')return;
  e.preventDefault();list.querySelector('button')?.focus();
 };
 chapters.onchange=()=>filter(only);
 pane.append(controls,list,flip);filter(plates?initial:'all');
 // A lesson can point to one illustration, even where several pictures
 // share a passage. Ignore unknown keys and show the ordinary gallery.
 if(sceneKey){
  if(plates?.archive.some(p=>p.plate.key===sceneKey))filter('archive');
  const target=collection.findIndex(point=>point.plate.key===sceneKey);
  if(target!==-1){place=target;switcher.click()}
 }
}
const pairs=Comparison.pairs,byPassage=new Map(pairs.map(p=>[p.i,p]));
function compare(n=idx){
 const u=U[n],pair=byPassage.get(n);
 modal(word('compare'),true);
 $('dlgTitle').textContent=word('compare')+(pair?'   ·   '+(pairs.indexOf(pair)+1)+' / '+pairs.length:'');
 const bar=el('div','pairBar'),pick=el('select');
 pick.setAttribute('aria-label','选择比较段落');
 if(!byPassage.has(idx))pick.append(new Option('当前段落',idx));
 for(const p of pairs)pick.append(new Option(roman[U[p.i].c]+' · '+p.name,p.i));
 pick.value=n;pick.onchange=()=>compare(+pick.value);
 const prev=btn('square','',()=>change(-1)),next=btn('square','',()=>change(1));
 prev.append(icon('before'));next.append(icon('after'));
 prev.setAttribute('aria-label','上一组');next.setAttribute('aria-label','下一组');
 function change(d){
  const j=pair?pairs.indexOf(pair):d===1?pairs.findLastIndex(p=>p.i<n):pairs.findIndex(p=>p.i>n)===-1?pairs.length:pairs.findIndex(p=>p.i>n);
  compare(pairs[(j+d+pairs.length)%pairs.length].i)
 }
 const jump=btn('solid','回到原文',()=>go(n));
 bar.append(prev,pick,next,jump);pane.append(bar);
 const quote=el('blockquote','focusQuote',u.t);quote.lang='en';
 const context=el('div','spread');
 pane.append(quote,el('small','',source(getLine(u))),context);
 function display(area,k,alt){
  if(k){const img=el('img');img.src=artURL(k);img.alt=alt;area.append(img)}
  else {
   const c=canvas(1020);c.setAttribute('role','img');c.setAttribute('aria-label',alt);
   area.append(c);draw(plan(n),c).catch(()=>c.replaceWith(el('span','note','插画加载失败。')))
  }
 }
 if(pair){
  for(const [label,key,desc] of [['只读这一句',pair.left,pair.a],['结合上下文',pair.right,pair.b]]){
   const side=el('section','side');side.append(el('h3','',label));
   display(side,key,desc);side.append(el('p','',desc));context.append(side)
  }
  const v=U[pair.clue],clue=btn('clue','',()=>go(pair.clue));
  const t=el('span','',pair.quote);t.lang='en';
  clue.append(el('b','','原文线索'+' · '+source(getLine(v))),t,icon('after'));pane.append(clue);
  pane.append(el('small','provenance',pair.seed?
   '已保存的生成实验 · 同一句子，相同随机种子 '+pair.seed+' · Qwen3-VL-4B / FLUX.2 [klein] 4B':
   '插画示例 · 对照单句联想图和结合上下文的绘本插画。'))
 }else{
  const nearby=el('section','neighbors'),right=el('section','side');
  nearby.append(el('h3','','上下文'));
  for(const j of [n-1,n,n+1])if(U[j]?.c===u.c){
   const line=btn(j===n?'chosen':'','',()=>compare(j));line.lang='en';line.append(el('small','',source(getLine(U[j]))),U[j].t);nearby.append(line)
  }
  const desc=caption(plan(n));right.append(el('h3','','结合上下文的插画'));
  display(right,null,desc);right.append(el('p','',desc));context.append(nearby,right);
  const choices=el('div','findLine'),local=pairs.filter(p=>U[p.i].c===u.c);
  choices.append(el('span','sub','两幅插画对照'));
  for(const p of new Set([...local,byPassage.get(690),byPassage.get(647)]))choices.append(btn('',p.name,()=>compare(p.i)));
  pane.append(choices)
 }
 if(pair){
  const links=el('div','experiments');
  for(const p of pairs.filter(p=>p.seed&&p.i!==n))links.append(btn('returnTo','生成实验 · '+p.name,()=>compare(p.i)));
  pane.append(links)
 }
 if(n!==idx)pane.append(btn('returnTo','返回刚才读到的段落',()=>compare(idx)));
 pane.scrollTop=0
}
function showPassage(c,p){
 const text=U[p.i].t,out=$('singleArt');
 out.getContext('2d').drawImage(c,0,0,out.width,out.height);
 out.setAttribute('aria-label',caption(p));
 $('singleText').textContent=text;
 single.classList.toggle('long',text.length>154);
 $('singlePrev').disabled=p.i===0;$('singleNext').disabled=p.i===U.length-1;
 single.scrollTop=0;single.setAttribute('aria-busy','false');
 // Do not download the original for every passage when paging rapidly.
 clearTimeout(detailTimer);
 if(p.readingOnly||(!p.plate&&(edition||window.ART))||navigator.connection?.saveData||
    (!p.external&&out.clientWidth*devicePixelRatio<=(p.plate?820:c.width)))return;
 detailTimer=setTimeout(async()=>{
  if(!single.open||current!==p)return;
  const full=canvas(1440);
  try{if(p.plate)await plates.draw(p,full,true);else await draw(p,full)}catch{return}
  if(single.open&&current===p)out.getContext('2d').drawImage(full,0,0)
 },450)
}
function enlarge(){
 if(!$('painting')||$('enlarge').disabled)return;
 single.showModal();showPassage($('painting'),current)
}
single.addEventListener('close',()=>clearTimeout(detailTimer));
function layers(){
 if(edition||current.plate)return aboutBook();
 const u=U[idx],s=current;
 modal(word('materials'),true);
 const grid=el('div','proof'),view=el('div'),legend=el('div','legend');
 const c=canvas(936);view.append(c,el('blockquote','',u.t),el('small','',source(getLine(u))));
 if(s.speaker&&!s.insert)view.append(el('p','sub','BookNLP 说话人线索  '+s.speaker));
 grid.append(view,legend);pane.append(grid);
 const mute=new Set();
 function preview(){draw(s,c,mute,true)}
 preview();
 for(const [k,n] of [s.bg,...s.frames.map(f=>f.n)].entries()){
  const iconImg=el('img');iconImg.alt='';iconImg.src=artURL(n,true);
  const b=btn('','',()=>{if(mute.has(k-1))mute.delete(k-1);else mute.add(k-1);b.setAttribute('aria-pressed',String(!mute.has(k-1)));preview()});
  b.append(iconImg,el('span','',names[n]),icon('check'));b.setAttribute('aria-pressed','true');legend.append(b)
 }
 pane.append(el('div','note',s.insert?'诗歌或回忆里的场景绘成一幅完整插画。':'点击图层可隐藏或恢复素材。本场景起于原文第 '+s.line+' 行。这里的操作不会改变原插画。'));
 const about=btn('aux','插画是怎么做的',()=>{dlg.close();aboutBook()});
 const compareButton=btn('aux',word('compare'),()=>{dlg.close();compare()});
 pane.append(about,' ',compareButton)
}
function bookmark(){
 const add=!marks.includes(idx);
 if(add)marks.unshift(idx);else marks=marks.filter(n=>n!==idx);
 pagePaint();
 try{localStorage.setItem(markKey,JSON.stringify(marks));message(add?'可在目录里找到这个书签。':'已移除书签。')}
 catch{message('此书签只在当前窗口有效。')}
}
async function save(){
 const p=current,n=idx;
 if(!await drawPromise||p!==current)return;
 const link=el('a');
 if(p.plate){
  let blobUrl,readingOnly=p.readingOnly;
  if(p.external){
   if($('save').getAttribute('aria-busy')==='true')return;
   $('save').setAttribute('aria-busy','true');
   try{
    const {blob}=await plates.original(p);
    if(current!==p)return;
    blobUrl=URL.createObjectURL(blob);
   }catch{
    if(current!==p)return;
    readingOnly=true;message('原图暂时无法打开，已改用阅读版插画。');
   }finally{$('save').removeAttribute('aria-busy')}
  }
  link.download=p.plate.key+(readingOnly?'-reading':'')+'.webp';
  link.href=blobUrl||(readingOnly?p.small:p.full);
  document.body.append(link);link.click();link.remove();
  if(blobUrl)setTimeout(()=>URL.revokeObjectURL(blobUrl),30000);
  return
 }
 if(edition){
  link.download=edition.id+'-'+p.bg+'.webp';link.href=BookArt.base+p.bg+'.webp';
  document.body.append(link);link.click();link.remove();return
 }
 link.download='Alice-'+roman[U[n].c]+'-'+(n+1)+'.png';
 try{
  const c=canvas(1440);await draw(p,c);
  if(current!==p)return;
  link.href=c.toDataURL('image/png');document.body.append(link);link.click();link.remove()}catch{message('无法保存插画，请检查浏览器的下载设置。')}
}
on('shelf',()=>location.assign('library.html'));
on('front',()=>go(0));
on('contents',()=>chapterList());on('chapter',()=>chapterList());on('page',()=>chapterList(true));
on('returnBook',()=>single.close());
on('singlePrev',()=>go(idx-1));on('singleNext',()=>go(idx+1));
on('search',find);on('gallery',()=>gallery());on('materials',layers);on('bookmark',bookmark);
on('variation',changePicture);on('singleVariation',changePicture);
on('framing',()=>{frame=(frame+1)%3;paint()});on('picture',()=>$('painting')?enlarge():paint());on('enlarge',enlarge);on('save',save);
on('prev',()=>go(idx-1));on('next',()=>go(idx+1));on('backPage',()=>go(layout[activePage-1]?.[0]));on('nextPage',()=>go(layout[activePage+1]?.[0]));
on('wide',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{message('请使用浏览器的全屏快捷键。')}});
on('close',()=>dlg.close());
dlg.addEventListener('click',e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}});
document.addEventListener('keydown',e=>{
 if(dlg.open||e.isComposing)return;
 if(!single.open&&(e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();find();return}
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();go(idx+(e.key==='ArrowLeft'?-1:1))}
});
function followLink(){
 if(single.open)single.close();
 const n=atHash();go(n,false);
 if(/^#compare[0-9]+$/.test(location.hash)&&byPassage.has(n))compare(n)
}
window.addEventListener('hashchange',followLink);
let resizeId;
window.addEventListener('resize',()=>{clearTimeout(resizeId);resizeId=setTimeout(()=>{label();if(current)variants(current);pageLayout();pagePaint();if(current)strip()},110)});
$('watch').src=thumbnail('watch');
idx=atHash();label();pageLayout();
if(openingGallery){
 // A shelf preview is not a reading action. Wait for a selection before
 // requesting any large images or replacing the previously read passage.
 pagePaint();
 gallery('color',params.get('scene'));
 const url=new URL(location.href);url.searchParams.delete('show');url.searchParams.delete('scene');
 try{history.replaceState(null,'',url)}catch{}
}else followLink();
})();
