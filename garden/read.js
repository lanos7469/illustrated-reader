'use strict';
(()=>{
 const $=id=>document.getElementById(id),on=(id,fn)=>$(id).onclick=fn;
 const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
 const button=(text,action,cls)=>{const b=node('button',text,cls);b.onclick=action;return b};
 const get=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('garden:'+key))??fallback}catch{return fallback}};
 const put=(key,value)=>{try{localStorage.setItem('garden:'+key,JSON.stringify(value));return true}catch{return false}};
 const shelf=GARDEN.books,book=new URLSearchParams(location.search).get('book')||shelf[0].id;
 const entry=shelf.find(b=>b.id===book);
 function missing(){
  const a=node('a','这本书没有打开，请返回书架。','missing');a.href='garden.html';document.body.replaceChildren(a);
 }
 if(!entry)return missing();
 const script=document.createElement('script');
 script.src='garden/stories/'+entry.id+'.js';script.onload=()=>openBook(window.TALE);script.onerror=missing;
 document.head.append(script);
 function openBook(b){
  if(!b||b.id!==entry.id)return missing();
  const pages=b.pages,last=pages.length,overlay=$('overlay'),panel=$('inside'),paper=$('paper'),stage=$('stage');
  const options=get('options',{})||{},marked=get('marks',[]);
  const marks=Array.isArray(marked)?marked.filter(m=>m&&Number.isInteger(m.n)&&shelf.some(t=>t.id===m.id&&m.n>=1&&m.n<=t.count)):[];
  const teacher=new URLSearchParams(location.search).get('mode')==='look';
  const prefs={large:!!options.large,plain:!teacher&&!!options.plain,slow:!!options.slow,first:options.first==='zh'?'zh':'en',look:teacher||!!options.look};
  let n=0,p,version=0,toastTimer,loadTimer,spotState='seek',tries=0,active=null,record=null,started=0,shineTimer;
  const picture=$('painting');
  const original=u=>'index.html?'+(b.book==='alice'?'':'book='+b.book+'&')+'from='+b.id+'&page='+n+'#s'+u;
  const printBook=()=>{
   const link=node('a',last===3?'打印一张纸小书　→':'打印对折小书　→','printBook');
   link.href='booklet.html?book='+b.id+'&page='+n;
   return link;
  };
  const url=(a,kind='view')=>{
   if(/^\d+$/.test(a))return 'library/'+b.book+'/'+(kind==='thumb'?'thumbs/':'')+a+'.webp';
   return 'garden/'+(kind==='thumb'?'thumb':kind==='full'?'art':GARDEN.imageSize())+'/'+a+'.webp';
  };
  function announce(msg){
   clearTimeout(toastTimer);$('toast').textContent=msg;$('toast').hidden=false;
   toastTimer=setTimeout(()=>$('toast').hidden=true,3000);
  }
  function remember(){
   const i=marks.findIndex(m=>m.id===b.id&&m.n===n);
   $('keep').setAttribute('aria-pressed',String(i!==-1));
   $('keep').title=i<0?'收藏本页':'取消收藏';$('keep').setAttribute('aria-label',$('keep').title);
   return i;
  }
  on('keep',()=>{
   const i=remember();
   if(i===-1)marks.unshift({id:b.id,n,art:p.art});else marks.splice(i,1);
   remember();
   announce(put('marks',marks)?i<0?'已放进「我的书签」':'已移除书签':'只能在这次阅读中保留书签。');
  });
  function show(title,mode){
   stop();$('heading').textContent=title;panel.replaceChildren();overlay.className=mode;
   if(!overlay.open)overlay.showModal();
   overlay.scrollTop=0;$('close').focus({preventScroll:true});
  }
  on('close',()=>overlay.close());
  overlay.addEventListener('click',e=>{
   if(e.target!==overlay)return;
   const r=overlay.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)overlay.close();
  });
  function showText(visible){
   $('wonder').hidden=visible;
   $('leaf').classList.toggle('covered',!visible);
  }
  on('reveal',()=>showText(true));
  function apply(){
   document.body.classList.toggle('large',prefs.large);
   document.body.classList.toggle('plain',prefs.plain);
   document.body.classList.toggle('chineseFirst',prefs.first==='zh');
   if(!active)$('play').querySelector('span').textContent='听英文';
   picture.disabled=prefs.plain;
  }
  on('settings',()=>{
   show('阅读设置','preferences');
   const opt=(text,key,check,update)=>{
    const turn=button(text,()=>{
     update();apply();put('options',prefs);turn.setAttribute('aria-pressed',String(check()));
     if(key==='plain'||key==='look'){
      question('seek');showText(!prefs.look||prefs.plain);
      for(const k of ['plain','look'])panel.querySelector('[data-name="'+k+'"]').setAttribute('aria-pressed',String(prefs[k]));
     }
    },'pref');
    turn.dataset.name=key;turn.setAttribute('aria-pressed',String(check()));panel.append(turn);
   };
   opt('放大文字','large',()=>prefs.large,()=>prefs.large=!prefs.large);
   opt('中文放在上面','first',()=>prefs.first==='zh',()=>prefs.first=prefs.first==='zh'?'en':'zh');
   opt('慢一点朗读','slow',()=>prefs.slow,()=>prefs.slow=!prefs.slow);
   opt('先看图，猜一猜','look',()=>prefs.look,()=>{prefs.look=!prefs.look;if(prefs.look)prefs.plain=false});
   opt('只看图文，收起问题','plain',()=>prefs.plain,()=>{prefs.plain=!prefs.plain;if(prefs.plain)prefs.look=false});
   panel.append(node('p','点英文里有下划线的词，可以看词义。朗读使用设备上的语音。书签和进度只存在当前浏览器里。','fine'));
  });
  on('info',()=>{
   show('对照原文','edition');
   const quote=node('blockquote',p.originalText);quote.lang='en';
   const a=node('a','去原著读这一段','open');a.href=original(p.first);
   const where=p.first===p.last?String(p.first):p.first+'–'+p.last;
   const src=node('p',b.sourceTitle+'  /  '+b.author,'fine');src.lang='en';
   panel.append(src,node('h3','原著第 '+where+' 段'),quote);
   if(['yellow','19361','45265','10634','14077'].includes(b.book)){
    a.textContent='请大人先读原著';
    panel.append(node('p','原作含有可能让孩子不安的情节。建议大人先读，再选适合孩子的部分。','caution'));
   }
   panel.append(a,node('p',b.note||('本书选自《'+b.sourceCN+'》。中英文均为便于共读的简写，保留原文位置，便于对照。'),'fine'));
   const credit=/^\d+$/.test(p.art)?p.extra?'本页使用 AI 补绘的插图。':'本页沿用原书插图，插画或版本为 '+b.artist+'。':
    p.art.startsWith('alice-')?'本页使用《爱丽丝漫游奇境》的 AI 插画素材，按原文情节组合。':'本页使用 AI 新绘插图。';
   panel.append(node('p',credit,'fine'),printBook());
  });
  function grid(){
   show('选一页','choices');
   const wrap=node('div',null,'grid');
   pages.forEach((item,i)=>{
    const go=button('',()=>turn(i+1)),img=new Image();img.loading='lazy';img.alt=item.alt;img.src=url(item.art,'thumb');
    if(i+1===n)go.setAttribute('aria-current','page');
    const saved=marks.some(m=>m.id===b.id&&m.n===i+1);
    go.append(img,node('small',(saved?'◆ ':'')+(i+1)+'　'+item.gloss));
    wrap.append(go);
   });
   panel.append(wrap,button('看图讲故事',recap,'again'),printBook());
   wrap.querySelector('[aria-current]')?.scrollIntoView({block:'nearest'});
  }
  on('pages',grid);
  on('enlarge',()=>{
   show('第 '+n+' 页','fullArt');
   const img=new Image();img.alt=p.alt;img.src=url(p.art,'full');img.onerror=()=>{if(img.getAttribute('src')!==url(p.art))img.src=url(p.art)};
   panel.append(img,node('p',p.cn));
  });
  function recap(){
   show('看图讲故事','recap');
   const talk=node('p','先发生了什么？按故事的顺序，点这三幅图。');
   const set=node('div',null,'order'),feedback=node('p','','fine');
   feedback.setAttribute('role','status');
   const back=button('回去看看',grid,'again');
   const sequences=[[1,2,0],[2,0,1],[2,1,0],[0,2,1],[1,0,2]];
   let step=0;
   const order=sequences[[...b.id].reduce((v,a)=>v+a.charCodeAt(0),0)%sequences.length];
   for(const j of order){
    const i=b.recap[j],page=pages[i-1],img=new Image();img.src=url(page.art,'thumb');img.alt=page.alt;
    const pick=button('',()=>{
     if(j!==step){feedback.textContent='再往前想一想。在这之前发生了什么？';return}
     step++;pick.disabled=true;pick.append(node('strong',step));
     if(step===3){
      back.hidden=true;
      for(const el of set.children)el.style.order=el.dataset.step;
      talk.textContent='你把故事串起来了！';feedback.textContent=b.end;
      const nav=node('div',null,'results');
      const home=node('a','再选一本','open');home.href='garden.html#books';
      nav.append(button('从头再读',()=>turn(1),'again'),home);
      const links={'14838':'14407','14407':'14838','14837':'14838','14848':'45264','45264':'14848','11757':'14838',
       '14872':'14797','14797':'14872','14220':'17089','17089':'14220','glass':'alice','alice':'glass',
       '18735':'25877','25877':'18735','14814':'15077','15077':'14814','14077':'15077',
       '43936':'14081','14081':'43936','lion':'14220',crow:'wind',wind:'crow','24022':'68631','68631':'24022',
       '15575':'14848','14868':'15137','15137':'14868','19772':'15234','15234':'19772','19805':'14407',
       '23303':'23311','23311':'23303','11979':'18596','18596':'11979','19177':'23350','23350':'19177'};
      const other=shelf.find(o=>o.id===links[b.id])||shelf.find(o=>o.id!==b.id&&o.topic===b.topic);
      panel.append(nav);
      if(other){
       const extra=node('a',null,'related');extra.href='read.html?book='+other.id+'#p1';
       const img=new Image();img.alt='';img.src='garden/thumb/'+other.cover+'.webp';
       const caption=node('span');caption.append(node('strong','接着读《'+other.zh+'》'),node('span',other.invite));
       extra.append(img,caption);panel.append(extra);
      }
      home.focus({preventScroll:true});
     }else feedback.textContent=page.cn+(step===1?'　接着呢？':'　最后呢？');
    });
    pick.dataset.step=String(j+1);pick.append(img);set.append(pick);
   }
   panel.append(talk,set,feedback,back);
  }
  on('echo',()=>{
   if(!p.echo)return;
   const {before,question,answer}=p.echo;
   show('回头看一看','echo');
   const row=node('div',null,'twice');
   for(const number of [before,n]){
    const fig=node('figure'),item=pages[number-1],img=new Image();
    img.alt=item.alt;
    img.src=imgPath(item.art);
    const cap=node('figcaption',item.line);cap.lang='en';
    fig.append(img,cap);row.append(fig);
   }
   function imgPath(a){return /^\d+$/.test(a)?url(a):'garden/small/'+a+'.webp'}
   const more=node('p',answer),toggle=button('说完了，看看答案',()=>{more.hidden=false;toggle.hidden=true;more.scrollIntoView({block:'nearest'})},'again');
   more.hidden=true;more.setAttribute('role','status');
   panel.append(node('p',question,'comparePrompt'),row,toggle,more);
  });
  function stop(){
   clearTimeout(started);
   if(record){record.onend=record.onerror=null;record=null;window.speechSynthesis?.cancel()}
   if(!active)return;
   const control=$(active);
   control.setAttribute('aria-pressed','false');
   control.querySelector('span').textContent=active==='play'?'听英文':'听中文';
   $('english').classList.remove('readingNow');$('chinese').classList.remove('readingNow');active=null;
  }
  function speak(key){
   if(active===key){stop();return}
   stop();
   const lang=key==='play'?'en':'zh',s=window.speechSynthesis;
   const noVoice=()=>{stop();announce('设备上没有可用的'+(lang==='en'?'英文':'中文')+'语音，请先安装本地语音。')};
   if(!s||!window.SpeechSynthesisUtterance)return noVoice();
   const voices=s.getVoices().filter(v=>v.localService&&v.lang.toLowerCase().split(/[-_]/)[0]===lang);
   const preferred=lang==='en'?/en[-_](US|GB)/i:/zh[-_]CN|zh[-_]Hans/i;
   const voice=voices.find(v=>v.default&&preferred.test(v.lang))||voices.find(v=>/^(Samantha|Daniel|Karen|Ting[ -]?Ting|Mei[ -]?Jia|Microsoft (Zira|Huihui|Xiaoxiao))\b/i.test(v.name)&&preferred.test(v.lang))||voices.find(v=>preferred.test(v.lang))||voices[0];
   if(!voice)return noVoice();
   const u=new SpeechSynthesisUtterance(lang==='en'?p.line:p.cn);u.lang=voice.lang;u.voice=voice;
   u.rate=prefs.slow ? .68 : .86;
   record=u;active=key;
   u.onend=()=>{if(record===u)stop()};
   u.onerror=()=>{if(record===u)noVoice()};
   u.onstart=()=>{if(record===u){clearTimeout(started);$(lang==='en'?'english':'chinese').classList.add('readingNow')}};
   $(key).setAttribute('aria-pressed','true');$(key).querySelector('span').textContent='停止';
   started=setTimeout(()=>{if(record===u)noVoice()},5000);
   try{s.speak(u)}catch{noVoice()}
  }
  window.speechSynthesis?.getVoices();
  on('play',()=>speak('play'));on('speak',()=>speak('speak'));
  addEventListener('pagehide',stop);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  function pin(cls,spot,label){
   const [x,y,rx,ry]=spot,ring=node('span',null,cls);ring.setAttribute('aria-hidden','true');
   ring.style.left=x+'%';ring.style.top=y+'%';
   ring.style.width=2*Math.min(rx,Math.max(5,Math.min(x,100-x)))+'%';
   ring.style.height=2*Math.min(ry,Math.max(5,Math.min(y,100-y)))+'%';
   paper.append(ring);
   if(label){
    const chip=node('span',null,'wordtag'),part=node('b',p.word);part.lang='en';chip.setAttribute('aria-hidden','true');
    chip.append(part,' '+p.gloss);paper.append(chip);
    const w=paper.clientWidth,h=paper.clientHeight;
    chip.style.left=Math.max(5,Math.min(w-chip.offsetWidth-5,x*w/100-chip.offsetWidth/2))+'px';
    const above=(y-ry)*h/100-chip.offsetHeight-9;
    chip.style.top=Math.max(5,above>6?above:Math.min(h-chip.offsetHeight-6,(y+ry)*h/100+9))+'px';
   }
  }
  let chosen;
  function question(state,spot=p.spots[0]){
   spotState=state;chosen=spot;clearTimeout(shineTimer);
   paper.querySelectorAll('span').forEach(x=>x.remove());
   const answer=state==='found';
   $('echo').hidden=!(answer&&p.echo);
   if(answer)showText(true);
   $('role').textContent=answer?'看到了！':'找一找';
   $('prompt').textContent=answer?p.found:p.seek;
   $('hint').textContent=answer?'再找一次':state==='hint'?'看答案':'给我提示';
   $('spread').classList.toggle('solved',answer);
   $('keyword')?.setAttribute('aria-expanded',String(answer));
   if(answer)pin('mark',spot,true);
   else if(state==='hint'){
    const [x,y,rx,ry]=spot;
    pin('clue',[x,y,Math.max(rx+6,13),Math.max(ry+9,17)]);
   }
  }
  on('hint',()=>{
   tries=0;
   question(spotState==='found'?'seek':spotState==='hint'?'found':'hint');
  });
  function testSpot(e){
   if(stage.dataset.ready!=='yes'||prefs.plain)return;
   if(e.detail===0){question(spotState==='found'?'seek':'found');return}
   const r=paper.getBoundingClientRect(),px=e.clientX-r.x,py=e.clientY-r.y;
   if(px<0||py<0||px>r.width||py>r.height)return;
   const hit=p.spots.find(([x,y,rx,ry])=>{
    const a=(px-x*r.width/100)/Math.max(23,r.width*rx/100+4),c=(py-y*r.height/100)/Math.max(23,r.height*ry/100+4);
    return a*a+c*c<=1.18;
   });
   if(hit){question('found',hit);return}
   if(spotState==='found'){tries=0;question('seek');return}
   question(++tries>1||spotState==='hint'?'hint':'seek');
   pin('tap',[100*px/r.width,100*py/r.height,1,1]);
   shineTimer=setTimeout(()=>paper.querySelector('.tap')?.remove(),720);
   $('role').textContent=tries===1?'再看看':'看看圈里';
  }
  on('painting',testSpot);
  function position(){
   const img=$('art');if(!img?.naturalWidth)return;
   const w=picture.clientWidth,h=picture.clientHeight,ratio=img.naturalWidth/img.naturalHeight;
   paper.style.width=Math.min(w,h*ratio)+'px';paper.style.height=Math.min(h,w/ratio)+'px';
   if(spotState==='found')question('found',chosen);
  }
  if('ResizeObserver'in window)new ResizeObserver(position).observe(picture);
  else addEventListener('resize',position);
  function pageText(){
   const k=p.wordOffset??p.line.indexOf(p.word),kw=button(p.word,()=>{
    if(stage.dataset.ready!=='yes'||prefs.plain){announce(p.word+'　'+p.gloss);return}
    question(spotState==='found'?'seek':'found');
   });
   kw.id='keyword';kw.title=p.gloss;kw.setAttribute('aria-expanded','false');
   kw.setAttribute('aria-label',p.word+'，'+p.gloss);
   $('english').replaceChildren(p.line.slice(0,k),kw,p.line.slice(k+p.word.length));$('chinese').textContent=p.cn;
   $('number').textContent=n+' / '+last;$('pages').setAttribute('aria-label','选页，第 '+n+' 页，共 '+last+' 页');
   $('prev').disabled=n===1;$('next').querySelector('span').textContent=n===last?'讲一讲':'下一页';
   picture.setAttribute('aria-label',p.alt+' '+p.seek+' 按回车键查看线索');
  }
  let prefetch;
  function paint(){
   const seq=++version;
   const art=new Image();art.id='art';art.alt=p.alt;art.decoding='async';art.fetchPriority='high';art.draggable=false;
   delete document.body.dataset.shown;stage.dataset.ready='no';stage.classList.toggle('classic',/^\d+$/.test(p.art));
   $('enlarge').disabled=$('hint').disabled=true;$('retry').hidden=$('loading').hidden=true;
   clearTimeout(loadTimer);clearTimeout(prefetch);
   loadTimer=setTimeout(()=>{$('loading').hidden=false},360);
   paper.replaceChildren();
   art.onload=()=>{
    if(seq!==version)return;
    clearTimeout(loadTimer);$('loading').hidden=true;
    paper.replaceChildren(art);stage.dataset.ready='yes';position();
    $('enlarge').disabled=$('hint').disabled=false;
    document.body.dataset.shown=String(n);
    put('at:'+b.id,n);put('last',{id:b.id,n});
    if(n<last&&!navigator.connection?.saveData&&!/2g/.test(navigator.connection?.effectiveType||'')){
     prefetch=setTimeout(()=>{
      if(seq!==version||document.hidden)return;
      const img=new Image();img.fetchPriority='low';img.src=url(pages[n].art);
     },1400);
    }
   };
   art.onerror=()=>{
    if(seq!==version)return;
    clearTimeout(loadTimer);$('loading').hidden=true;
    $('retry').hidden=false;
   };
   art.src=url(p.art);
  }
  on('retry',paint);
  function turn(next,track=true){
   if(next>last){recap();return}
   if(!Number.isInteger(next)||next<1)return;
   if(overlay.open)overlay.close();
   n=next;p=pages[n-1];tries=0;stop();$('toast').hidden=true;
   if(track)try{history.replaceState(null,'','#p'+n)}catch{}
   pageText();remember();showText(!prefs.look||prefs.plain);question('seek');paint();
   if(scrollY>0)scrollTo(0,0);
  }
  function route(){
   const k=Number(location.hash.match(/^#p(\d+)$/)?.[1]);
   turn(k>0&&k<=last?k:1,false);
  }
  on('prev',()=>turn(n-1));on('next',()=>turn(n+1));
  addEventListener('hashchange',route);
  addEventListener('keydown',e=>{
   if(overlay.open||e.altKey||e.metaKey||e.ctrlKey||e.isComposing)return;
   const page={ArrowLeft:n-1,ArrowRight:n+1,Home:1,End:last}[e.key];
   if(page){e.preventDefault();turn(page)}
  });
  let down;
  stage.addEventListener('touchstart',e=>{down=e.touches.length===1?e.touches[0]:null},{passive:true});
  stage.addEventListener('touchcancel',()=>down=null);
  stage.addEventListener('touchend',e=>{
   const up=e.changedTouches[0];if(!down||!up)return;
   const dx=up.clientX-down.clientX,dy=up.clientY-down.clientY;down=null;
   if(Math.abs(dx)>56&&Math.abs(dx)>2*Math.abs(dy)){
    if(e.cancelable)e.preventDefault();turn(n+(dx<0?1:-1));
   }
  },{passive:false});
  document.querySelector('.return').href='garden.html#story-'+b.id;
  $('title').textContent=b.zh;document.title=b.zh+' · 句与画';
  apply();route();
 }
})();
