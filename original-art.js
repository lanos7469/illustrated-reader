'use strict';
// Keep the original edition and the new paintings independent. The first and last
// fields always refer to one-based reading segments (#s…), not printed line numbers.
(()=>{
 const pack=window.ORIGINAL_PLATES;
 if(!pack||pack.book!==(STORY._meta.id||'alice'))return;
 const {units}=STORY,{plan,locate,moments}=BookArt;
 const rows=pack.entries,continuous=Array.isArray(pack.archive);
 const byLine=new Map(),colors=[],archive=[];
 const retired=new Set(pack.archive||[]);
 // The offline book has no marker and keeps its own full-size plates.
 // A published book without an image host must never request a missing /art/ file.
 const split=typeof document!=='undefined'&&document.querySelector('meta[name="plate-origin"]');
 const base=split&&location.protocol!=='file:'?split.content:'';
 const urls=(entry,size)=>{
  if(entry.source==='garden')return 'garden/'+size+'/'+entry.key+'.webp';
  const separate=split&&size==='art';
  const folder=separate&&!base?'small':size;
  return (separate?base:'')+'plates/'+pack.book+'/'+folder+'/'+entry.key+'.webp';
 };
 const color=(i,entry)=>({
  i,bg:'new:'+entry.key,zh:(retired.has(entry)?'早期彩绘 · ':'AI 补绘 · ')+entry.title,hasTitle:true,extra:true,
  external:!!base&&entry.source!=='garden',
  readingOnly:!!split&&!base&&entry.source!=='garden',
  plate:entry,thumb:urls(entry,'thumb'),small:urls(entry,'small'),full:urls(entry,'art')
 });
 // Optional alternatives do not become the default scene of any sentence.
 for(const item of [...rows,...retired]){
  for(let i=item.first-1;i<item.last;i++){
   if(!byLine.has(i))byLine.set(i,[]);
   byLine.get(i).push(item);
  }
  (retired.has(item)?archive:colors).push({i:item.first-1,plate:item});
 }
 const originals=moments.map(line=>({i:locate(line),line}));
 const timeline=[...colors,...archive,...originals].sort((a,b)=>a.i-b.i);
 // When a plate ends part way through the old picture, the strip returns to
 // that picture. The gallery still lists each original anchor only once.
 const strip=[];
 const anchors=new Map(originals.map(a=>[a.i,a]));
 let prev;
 for(let i=0;i<units.length;i++){
  const plate=byLine.get(i)?.[0];
  if((plate&&plate!==prev)||(!plate&&(prev||anchors.has(i))))strip.push({i,plate,line:anchors.get(i)?.line});
  prev=plate;
 }
 // The bounded cache makes flicking back and forth instant without retaining
 // an entire book of decoded illustrations on a phone.
 const cache=new Map();
 function load(url){
  if(cache.has(url)){
   const old=cache.get(url);cache.delete(url);cache.set(url,old);return old;
  }
  const image=new Image();image.decoding='async';image.fetchPriority='high';
  const ready=new Promise((resolve,reject)=>{
   image.onload=()=>resolve(image);
   image.onerror=()=>{if(cache.get(url)===ready)cache.delete(url);reject(new Error('Picture unavailable'))};
   image.src=url;
  });
  cache.set(url,ready);
  if(cache.size>4)cache.delete(cache.keys().next().value);
  return ready;
 }
 // One cross-origin request serves the enlarged canvas and the exact WebP download.
 // Keep only the most recent request. Never cache failed or interrupted responses.
 let last;
 function original(p){
  if(!p.external)throw new Error('Not a hosted plate');
  if(last?.url===p.full)return last.ready;
  last?.controller.abort();
  const controller=new AbortController();
  const job=last={url:p.full,controller};
  job.ready=(async()=>{
   const timeout=setTimeout(()=>controller.abort(),12000);
   try{
    const response=await fetch(p.full,{signal:controller.signal,mode:'cors',
     credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
    if(!response.ok)throw new Error('Original unavailable');
    const blob=await response.blob();
    const header=new Uint8Array(await blob.slice(0,12).arrayBuffer());
    if(header.length!==12||String.fromCharCode(...header.subarray(0,4))!=='RIFF'||
       String.fromCharCode(...header.subarray(8))!=='WEBP'||
       new DataView(header.buffer).getUint32(4,true)+8!==blob.size)throw new Error('Invalid WebP');
    const image=new Image(),url=URL.createObjectURL(blob);
    try{image.src=url;await image.decode()}finally{URL.revokeObjectURL(url)}
    return {image,blob};
   }finally{clearTimeout(timeout)}
  })().catch(error=>{if(last===job)last=null;throw error});
  return job.ready;
 }
 async function draw(p,c,detail=false){
  const img=detail&&p.external?(await original(p)).image:await load(detail?p.full:p.small);
  const w=c.width,h=c.height,ctx=c.getContext('2d');
  const k=Math.min(w/img.naturalWidth,h/img.naturalHeight);
  const dw=img.naturalWidth*k,dh=img.naturalHeight*k;
  ctx.fillStyle='#fffaf0';ctx.fillRect(0,0,w,h);
  ctx.imageSmoothingQuality='high';
  ctx.drawImage(img,(w-dw)/2,(h-dh)/2,dw,dh);
  return c;
 }
 window.OriginalArt={
  colors,originals,timeline,strip,draw,original,continuous,archive,isArchived:entry=>retired.has(entry),
  choices:i=>byLine.get(i)||[],
  resolve:(i,choice,frame=0)=>{
   const entry=byLine.get(i)?.[choice];
   return entry?color(i,entry):plan(i,frame);
  },
  indexOf:(i,entry)=>entry?byLine.get(i).indexOf(entry):(byLine.get(i)?.length||0),
  preview:point=>point.plate?color(point.i,point.plate):plan(point.i)
 };
})();
