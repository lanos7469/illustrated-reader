'use strict';
(()=>{
 const {units,chapters,_meta:book}=STORY;
 const base='library/'+book.id+'/';
 const locate=line=>line-1;
 const moments=units.filter((u,i)=>u.art!==units[i-1]?.art||u.c!==units[i-1]?.c).map(u=>u.l);
 const titles=['夏天的宅邸','树荫下的花园','和约翰交谈','楼上的育儿室','偷偷写日记','窗外的码头','不眠之夜','墙纸上的花纹','月光下的人影','花园里的女人','撕下墙纸','站在门口的约翰'];
 function plan(i){
  const {art:bg,c}=units[i];
  const extra=bg>book.basePictures;
  const title=book.sceneTitles?.[bg]||(book.id==='yellow'?titles[bg-1]:book.id==='19994'?chapters[c][1]:'');
  const zh=extra?'AI 补绘 · '+title:title||'原书插画 '+bg+' / '+book.pictures;
  return {i,bg,zh,extra,hasTitle:!!title};
 }
 // Reuse the current image when several consecutive passages share an illustration.
 let cache;
 function load(bg){
  if(cache?.bg===bg)return cache.ready;
  const image=new Image();
  const ready=new Promise((resolve,reject)=>{
   image.onload=()=>resolve(image);
   image.onerror=()=>{if(cache?.bg===bg)cache=null;reject(new Error('Plate unavailable'))};
   image.src=base+bg+'.webp';
  });
  cache={bg,ready};
  return ready;
 }
 async function draw({bg},canvas){
  const image=await load(bg);
  const {width:w,height:h}=canvas,ctx=canvas.getContext('2d');
  const scale=Math.min(w/image.naturalWidth,h/image.naturalHeight);
  const width=image.naturalWidth*scale,height=image.naturalHeight*scale;
  ctx.fillStyle='#fffdf5';ctx.fillRect(0,0,w,h);
  ctx.imageSmoothingQuality='high';
  ctx.drawImage(image,(w-width)/2,(h-height)/2,width,height);
 }
 window.BookArt={base,locate,moments,plan,draw};
 window.Comparison={pairs:[]};
})();
