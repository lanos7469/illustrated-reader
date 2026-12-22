'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const node=(tag,text,cls)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;return el};
 const query=new URLSearchParams(location.search);
 const entry=GARDEN.books.find(b=>b.id===query.get('book'));
 const missing=()=>{$('how').textContent='这本书没有打开。请返回书架，再选一本。'};
 if(!entry)return missing();
 const from=Number(query.get('page'));
 $('back').href='read.html?book='+entry.id+'#p'+(Number.isInteger(from)&&from>0&&from<=entry.count?from:1);
 $('back').textContent='← 回到绘本';
 const src=document.createElement('script');src.src='garden/stories/'+entry.id+'.js';
 src.onerror=missing;src.onload=()=>compose(window.TALE);document.head.append(src);
 function compose(b){
  if(!b||b.id!==entry.id)return missing();
  const short=b.pages.length===3,leaves=[],wrap=$('sheets');
  const total=short?4:Math.ceil((b.pages.length+3)/4)*4;
  const sheetCount=total/4;
  $('name').textContent=document.title=b.zh+' · 对折小书';
  $('paper').textContent=sheetCount+' 张 A4 纸，折成 '+total+' 页小书';
  $('fold').textContent=short?'印好后，把封面朝下，对齐两条短边，沿正中对折。第 3 页就在封底。':'第一张放在最外层，其他纸依次套在里面。书脊对齐后对折，沿折线装订。';
  const art=(a,desc='')=>{
   const img=node('img');img.alt=desc;img.width=1536;img.height=1024;img.src='garden/art/'+a+'.webp';return img;
  };
  const page=cls=>{const leaf=node('article',null,cls);leaf.dataset.leaf=leaves.length+1;leaves.push(leaf);return leaf};
  const en=(tag,text,cls)=>{const el=node(tag,text,cls);el.lang='en';return el};
  const first=page('cover');
  first.append(node('div','句 与 画　　双 语 共 读','brand'),node('h2',b.zh),en('p',short?'From '+b.sourceTitle:b.en,'enTitle'),
   art(b.cover,b.invite),node('p',b.invite,'invite'),node('p','原作《'+b.sourceCN+'》　'+(b.author==='Anonymous'?'佚名':b.author==='Traditional'?'传统童谣':b.author),'by'),
   node('p','中英改写　·　AI 辅助插画　·　课堂共读版','credit'));
  b.pages.forEach((p,i)=>{
   const leaf=page('story');
   const sentence=en('p','','english');sentence.append(p.line.slice(0,p.wordOffset),node('em',p.word),p.line.slice(p.wordOffset+p.word.length));
   const top=node('div',null,'cap');top.append(node('span',b.zh),node('span',String(i+1).padStart(2,'0')));
   const words=node('div',null,'words');words.append(sentence,node('p',p.cn,'chinese'));
   const foot=node('div',null,'tell');foot.append(node('b','找一找'),node('span',p.seek));
   leaf.append(top,art(p.art,p.alt),words,foot);
  });
  if(!short){
   const extra=total-leaves.length-2;
   const recap=page('recap');
   recap.append(node('h2','哪一幅在最前面？'),node('p','指一指，按顺序把故事讲一遍。','lead'));
   for(const n of [b.recap[1],b.recap[2],b.recap[0]]){
    const f=node('figure');f.append(art(b.pages[n-1].art,b.pages[n-1].alt),node('span','第　　　幅'));recap.append(f);
   }
   if(extra>=1){
    const dict=page('dictionary');dict.append(node('h2','看图读一读'),node('p','遮住下面的词，你还认得它们吗？','lead'));
    const grid=node('div',null,'grid');
    for(let j=0;j<6;j++){
     const p=b.pages[Math.round((b.pages.length-1)*j/5)];
     const f=node('figure');f.append(art(p.art,p.alt),en('b',p.word),node('span',p.gloss));grid.append(f);
    }
    dict.append(grid);
   }
   if(extra>=2){
    const place=b.pages.find(p=>p.echo);
    if(place){
     const pair=page('compare');pair.append(node('h2','回头看一看'),node('p',place.echo.question,'lead'));
     for(const p of [b.pages[place.echo.before-1],place]){
      const f=node('figure');f.append(art(p.art,p.alt),en('figcaption',p.line));pair.append(f);
     }
    }else{
     const choice=page('draw');choice.append(node('h2','你最喜欢哪一页？'),node('p','画下你记得最清楚的那个小细节。','lead'),node('div',null,'space'));
    }
   }
   if(extra>=3){
    const draw=page('draw');draw.append(node('h2','下一页会怎样？'),node('p','把你想的新结局画在这里，讲给身边的人听。','lead'),node('div',null,'space'));
   }
   const last=page('end');
   last.append(node('h2','合上书，讲一讲'),art(b.pages.at(-1).art,b.pages.at(-1).alt),node('p',b.end,'invite'),node('p',b.note,'note'),node('p','句与画　·　课堂共读版','brand'));
  }
  const spread=(left,right,side)=>{
   const sheet=node('section',null,'sheet');
   sheet.setAttribute('aria-label',side);sheet.append(leaves[left-1],leaves[right-1]);wrap.append(sheet);
  };
  for(let j=0;j<sheetCount;j++){
   spread(total-2*j,1+2*j,'第 '+(j+1)+' 张正面');
   spread(2+2*j,total-1-2*j,'第 '+(j+1)+' 张背面');
  }
  const size=()=>document.documentElement.style.setProperty('--scale',String(Math.min(1,(Math.min(1140,innerWidth)-24)*25.4/(297*96))));
  size();addEventListener('resize',size);
  $('save').onclick=()=>window.print();
  $('retry').onclick=()=>location.reload();
  $('status').textContent='正在准备本书的高清插画…';
  Promise.all([document.fonts.ready,...Array.from(wrap.querySelectorAll('img'),img=>img.decode())]).then(()=>{
   $('save').disabled=false;$('status').textContent='插画已备好，可以打印。';document.body.dataset.ready='yes';
  }).catch(()=>{
   $('status').textContent='有插画没有载入，请重试。';$('retry').hidden=false;document.body.dataset.ready='no';
  });
 }
})();
