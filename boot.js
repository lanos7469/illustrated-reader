'use strict';
// Classic scripts keep the reader usable when opening an unzipped copy over file://.
(()=>{
 // Use the picture shelf at the site root. Keep explicit index.html and all original passage URLs intact.
 if(location.pathname.endsWith('/')&&!location.search&&!location.hash){location.replace('garden.html');return}
 // Alice is bundled with the original reader. Accept its shelf ID on shared
 // links as well as the canonical index.html#s… route.
 const requested=new URLSearchParams(location.search).get('book');
 const id=requested==='alice'?null:requested;
 const valid=/^(?:[1-9][0-9]{2,5}|glass|yellow)$/.test(id);
 const files=id&&valid?['library/'+id+'/text.js','edition.js']:['data/book.js','story.js','comparison.js'];
 let failed=false;
 function unavailable(){
  if(failed)return;
  failed=true;
  const a=document.createElement('a');
  a.href='library.html';
  a.textContent='无法打开本书，返回书架';
  a.className='loadError';document.querySelector('.desk').replaceChildren(a);
 }
 if(id&&!valid)return unavailable();
 // The per-book colour plates are optional. A partially copied supplement
 // must never make the original text or the existing pictures unavailable.
 const additions=['plates/'+(valid?id:'alice')+'/index.js','original-art.js'];
 for(const src of [...files,...additions,'reader.js']){
  const script=document.createElement('script');
  script.async=false;script.src=src;
  if(!additions.includes(src))script.onerror=unavailable;
  document.head.append(script);
 }
})();
