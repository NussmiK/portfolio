const $=s=>document.querySelector(s);
const isDetail=document.body.classList.contains('detail-page');
const root=new URL('.',document.currentScript.src);
const id=document.body.dataset.project==='dynamic'?new URLSearchParams(location.search).get('id'):document.body.dataset.project;
let projects=[],categories=[],profile={},lang='ko',filter='all';
try{lang=localStorage.getItem('portfolio-lang')==='en'?'en':'ko'}catch{}
const tr=(p,n)=>p[n+(lang==='ko'?'Ko':'En')]||p[n+(lang==='ko'?'En':'Ko')]||'';
const projectTitle=p=>p[lang]||p.ko||p.en||'';
const path=p=>new URL('projects/index.html?id='+encodeURIComponent(p.id),root).href;
function media(p){if(!p)return '';const v=String(p).replace(/^\/+/, '');if(!v.startsWith('assets/uploads/')||v.split('/').includes('..'))return '';return new URL(v,root).href}
function text(sel,v){const e=$(sel);if(e)e.textContent=v}
function image(src,alt){const i=document.createElement('img');i.src=media(src);i.alt=alt||'';i.loading='lazy';return i}
function cover(p){const el=document.createElement('div');el.className='cover';el.style.background=p.color||'#c6c2b5';if(media(p.image)){el.classList.add('has-image');el.append(image(p.image,tr(p,'alt')||projectTitle(p)))}else{const t=document.createElement('span');t.textContent=p.cover||projectTitle(p);t.style.whiteSpace='pre-line';const s=document.createElement('small');s.textContent='PLACEHOLDER / '+(p.year||'');el.append(t,s)}return el}
function categoryList(){const seen=new Set();return categories.filter(c=>c&&typeof c.id==='string'&&c.id!=='all'&&!seen.has(c.id)&&seen.add(c.id))}
function projectCategoryIds(p){return Array.isArray(p.categories)?p.categories:[]}
function categoryName(c){return tr(c,'label')||c.id}
function projectCategoryLabel(p){return categoryList().filter(c=>projectCategoryIds(p).includes(c.id)).map(categoryName).join(' / ')||'Project'}
function orderedProjects(){return [...projects].sort((a,b)=>Number(b.featured===true)-Number(a.featured===true))}
function renderFilters(){const bar=$('#filters');if(!bar)return;const cats=categoryList();if(filter!=='all'&&!cats.some(c=>c.id===filter))filter='all';bar.replaceChildren();for(const c of [{id:'all',labelEn:'All',labelKo:'All'},...cats]){const b=document.createElement('button');b.type='button';b.dataset.filter=c.id;b.textContent=categoryName(c);b.setAttribute('aria-pressed',String(filter===c.id));b.onclick=()=>{filter=c.id;render()};bar.append(b)}}
function render(){const list=$('#projects');if(!list)return;renderFilters();list.replaceChildren();const selected=orderedProjects().filter(p=>filter==='all'||projectCategoryIds(p).includes(filter));for(const p of selected){const a=document.createElement('a');a.href=path(p);a.className='project';const c=cover(p);if(p.featured===true)c.append(node('span','FEATURED','featured-label'));a.append(c);const m=document.createElement('div');m.className='project-meta';m.append(node('span',projectCategoryLabel(p)));const sm=document.createElement('small');sm.textContent=(p.year||'')+' ↗';m.append(sm);const h=document.createElement('h3');h.textContent=projectTitle(p);a.append(m,h);list.append(a)}if(!selected.length)list.append(node('p',lang==='ko'?'등록된 프로젝트가 없습니다.':'No projects in this category.','empty-projects'))}
function node(tag,value,cls){const e=document.createElement(tag);if(value)e.textContent=value;if(cls)e.className=cls;return e}
function safeUrl(v){try{const u=new URL(v);return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}}
function youtube(v){try{const u=new URL(v);let id='';if(u.hostname==='youtu.be')id=u.pathname.split('/')[1];else if(['youtube.com','www.youtube.com','m.youtube.com','www.youtube-nocookie.com'].includes(u.hostname))id=u.searchParams.get('v')||u.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1];return /^[\w-]{11}$/.test(id||'')?'https://www.youtube-nocookie.com/embed/'+id:''}catch{return ''}}
function figure(b){if(!media(b.image))return null;const f=node('figure');f.append(image(b.image,tr(b,'alt')||tr(b,'caption')));if(tr(b,'caption'))f.append(node('figcaption',tr(b,'caption')));return f}
function renderBlocks(container,blocks){if(!container)return;container.replaceChildren();for(const b of Array.isArray(blocks)?blocks:[]){if(!b)continue;const el=node('section','','content-block block-'+b._block);const heading=tr(b,'heading');if(heading)el.append(node('h2',heading));switch(b._block){case 'text':if(tr(b,'text'))el.append(node('p',tr(b,'text')));break;case 'image':{const f=figure(b);if(f)el.append(f);break}case 'gallery':{const grid=node('div','','block-gallery');for(const g of b.images||[]){const f=figure(g);if(f)grid.append(f)}if(grid.children.length)el.append(grid);break}case 'video':{const url=youtube(b.url);if(url){const iframe=node('iframe');iframe.src=url;iframe.title=heading||'YouTube video';iframe.loading='lazy';iframe.allowFullscreen=true;iframe.referrerPolicy='strict-origin-when-cross-origin';el.append(iframe);if(tr(b,'caption'))el.append(node('p',tr(b,'caption'),'block-caption'))}break}case 'pdf':case 'link':{const url=b._block==='pdf'?media(b.file):safeUrl(b.url);if(url){const a=node('a',tr(b,'label')||(b._block==='pdf'?'PDF / File':'External link')+' ↗','block-link');a.href=url;a.target='_blank';a.rel='noopener noreferrer';el.append(a)}break}case 'quote':if(tr(b,'text')){el.append(node('blockquote',tr(b,'text')));if(tr(b,'source'))el.append(node('cite',tr(b,'source')))}break;case 'divider':el.append(node('div',tr(b,'label'),'section-head'));break;default:continue}if(el.children.length)container.append(el)}}
// In-page photo viewer for the dedicated bottom gallery (no new tabs).
let galleryViewer=null;
function openGalleryViewer(items,index,trigger){
  if(galleryViewer?.open)galleryViewer.close();
  const dialog=node('dialog','','photo-lightbox');
  galleryViewer=dialog;
  const korean=lang==='ko';
  dialog.setAttribute('aria-label',korean?'사진 갤러리 확대 보기':'Photo gallery viewer');
  const panel=node('div','','photo-lightbox-panel');
  const toolbar=node('div','','photo-lightbox-toolbar');
  const counter=node('span','','photo-lightbox-counter');
  counter.setAttribute('aria-live','polite');
  const close=node('button','×','photo-lightbox-close');
  close.type='button';close.setAttribute('aria-label',korean?'닫기':'Close');
  toolbar.append(counter,close);
  const stage=node('div','','photo-lightbox-stage');
  const prev=node('button','‹','photo-lightbox-nav');
  const next=node('button','›','photo-lightbox-nav');
  prev.type=next.type='button';
  prev.setAttribute('aria-label',korean?'이전 사진':'Previous photo');
  next.setAttribute('aria-label',korean?'다음 사진':'Next photo');
  const photo=node('img','','photo-lightbox-image');
  photo.draggable=false;
  const caption=node('div','','photo-lightbox-caption');
  caption.setAttribute('aria-live','polite');
  const hint=node('div',items.length>1?(korean?'← → 사진 이동 · ESC 닫기':'← → Navigate · ESC Close'):(korean?'ESC 닫기':'ESC Close'),'photo-lightbox-hint');
  stage.append(prev,photo,next);panel.append(toolbar,stage,caption,hint);dialog.append(panel);
  const show=i=>{
    index=(i+items.length)%items.length;
    const g=items[index];
    photo.src=media(g.image);photo.alt=g.viewerAlt||'';
    caption.textContent=tr(g,'caption');caption.hidden=!caption.textContent;
    counter.textContent=`${index+1} / ${items.length}`;
    prev.disabled=next.disabled=items.length<2;
    prev.style.visibility=next.style.visibility=items.length<2?'hidden':'visible';
  };
  close.onclick=()=>dialog.close();prev.onclick=()=>show(index-1);next.onclick=()=>show(index+1);
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  dialog.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(index+(e.key==='ArrowLeft'?-1:1))}
  });
  let touch=null;
  photo.addEventListener('touchstart',e=>{const p=e.changedTouches[0];touch={x:p.clientX,y:p.clientY}},{passive:true});
  photo.addEventListener('touchend',e=>{if(!touch)return;const p=e.changedTouches[0],dx=p.clientX-touch.x,dy=p.clientY-touch.y;touch=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3&&items.length>1)show(index+(dx<0?1:-1))},{passive:true});
  photo.addEventListener('touchcancel',()=>{touch=null});
  dialog.addEventListener('close',()=>{
    dialog.remove();if(galleryViewer===dialog){galleryViewer=null;document.documentElement.classList.remove('photo-lightbox-open');if(trigger.isConnected)trigger.focus({preventScroll:true})}
  },{once:true});
  show(index);document.body.append(dialog);document.documentElement.classList.add('photo-lightbox-open');
  dialog.showModal();close.focus({preventScroll:true});
}
// Dedicated bottom gallery; existing cover remains the list thumbnail.
function renderProjectGallery(p){
  const section=$('#project-cover'), blocks=$('#project-blocks');
  if(!section||!blocks)return;
  section.className='detail-photo-gallery';
  (blocks.closest(".detail-editorial-layout")||blocks).after(section);
  section.replaceChildren();
  const items=[], seen=new Set(media(p.image)?[media(p.image)]:[]);
  for(const g of Array.isArray(p.photoGallery)?p.photoGallery:[]){
    if(!g||!media(g.image)||seen.has(media(g.image)))continue;
    items.push(g);seen.add(media(g.image));
  }
  // The cover is displayed beside the summary; only explicitly selected gallery images appear below.
  section.hidden=!items.length;
  if(!items.length)return;
  section.append(node('div','PHOTO GALLERY','section-head'));
  section.append(node('h2',lang==='ko'?'사진 갤러리':'Photo Gallery','photo-gallery-title'));
  const grid=node('div','','detail-photo-grid');
  const viewerItems=items.map(g=>({...g,viewerAlt:tr(g,'alt')||tr(g,'caption')||projectTitle(p)}));
  for(const [index,g] of viewerItems.entries()){
    const f=node('figure');
    const a=node('button','','photo-gallery-link');a.type='button';
    const alt=g.viewerAlt;
    a.setAttribute('aria-label',alt+(lang==='ko'?' — 확대 보기':' — View enlarged'));
    a.setAttribute('aria-haspopup','dialog');
    a.onclick=()=>openGalleryViewer(viewerItems,index,a);
    a.append(image(g.image,alt));f.append(a);
    const caption=tr(g,'caption');if(caption)f.append(node('figcaption',caption));
    grid.append(f);
  }
  section.append(grid);
}
// V.06 detail-only layout: keep the original gallery, viewer and CMS schema.
function fitProjectTitle(){
  const title=$('#project-title');if(!title)return;
  title.style.fontSize='';title.style.whiteSpace='';
  if(innerWidth<701)return;
  const width=title.clientWidth;if(!width)return;
  const range=document.createRange();range.selectNodeContents(title);
  title.style.whiteSpace='nowrap';
  let size=parseFloat(getComputedStyle(title).fontSize);
  while(range.getBoundingClientRect().width>width+1&&size>18){size=Math.max(18,size-1);title.style.fontSize=size+'px'}
  if(range.getBoundingClientRect().width>width+1)title.style.whiteSpace='normal';
}
function renderDetailLayout(p){
  const title=$('#project-title'),summary=$('#project-summary'),blocks=$('#project-blocks');
  if(!title||!summary||!blocks)return;
  let layout=$('.detail-editorial-layout');
  if(!layout){
    layout=node('div','','detail-editorial-layout');
    const copy=node('div','','detail-editorial-copy');
    const poster=node('aside','','detail-editorial-poster');
    summary.before(layout);layout.append(copy,poster);copy.append(summary,blocks);
  }
  const poster=layout.querySelector('.detail-editorial-poster');poster.replaceChildren();
  const src=media(p.image);layout.classList.toggle('has-poster',Boolean(src));poster.hidden=!src;
  if(src){const f=node('figure');const alt=tr(p,'alt')||projectTitle(p);const b=node('button','','detail-poster-button');b.type='button';b.setAttribute('aria-label',alt+(lang==='ko'?' — 확대 보기':' — View enlarged'));b.setAttribute('aria-haspopup','dialog');b.append(image(p.image,alt));b.onclick=()=>openGalleryViewer([{image:p.image,viewerAlt:alt}],0,b);f.append(b);poster.append(f)}
  fitProjectTitle();
}
if(isDetail){window.addEventListener('resize',fitProjectTitle);document.fonts?.ready.then(fitProjectTitle)}
function renderDetail(){if(!isDetail)return;const p=projects.find(x=>x.id===id);if(!p){text('#project-title',lang==='ko'?'프로젝트를 찾을 수 없습니다':'Project not found');$('#next-project').hidden=true;return}document.title=projectTitle(p)+' — Taeyang Kim';text('#project-title',projectTitle(p));text('#project-type',projectCategoryLabel(p));text('#project-year',p.year||'');text('#project-summary',tr(p,'desc'));renderBlocks($('#project-blocks'),p.blocks);renderDetailLayout(p);renderProjectGallery(p);const order=orderedProjects();const next=order[(order.indexOf(p)+1)%order.length];$('#next-project').hidden=projects.length<2;$('#next-project').href=path(next);text('#next-title',projectTitle(next))}
function renderProfile(){if(!Object.keys(profile).length)return;const n=$('#profile-name');if(n){const dot=document.createElement('span');dot.textContent='.';n.replaceChildren(document.createTextNode(profile.nameFirst||'Taeyang'),document.createElement('br'),document.createTextNode(profile.nameLast||'Kim'),dot)}['subtitle','intro'].forEach(k=>text('#profile-'+k,tr(profile,k)));renderBlocks($('#profile-blocks'),profile.blocks);const portrait=$('#profile-portrait');if(portrait)portrait.replaceChildren(...(media(profile.portrait)?[image(profile.portrait,'Profile')]:[]));const cv=$('#cv-list');if(cv){cv.replaceChildren();for(const s of profile.cvSections||[]){const entries=Array.isArray(s.entries)?s.entries:[];if(!entries.length)continue;const section=node('section','','cv-section');section.append(node('h3',tr(s,'title'),'cv-section-title'));for(const e of entries){const row=node('div','','cv-row cv-entry');row.append(node('span',e.year||'','cv-year'));const body=node('div','','cv-entry-body');body.append(node('div',tr(e,'title'),'cv-entry-title'));if(tr(e,'description'))body.append(node('p',tr(e,'description'),'cv-entry-description'));row.append(body);section.append(row)}cv.append(section)}if(!cv.children.length)cv.textContent=lang==='ko'?'추후 이력 입력 예정':'CV to be added'}const pdf=$('#cv-download');if(pdf){pdf.hidden=!media(profile.cvPdf);if(!pdf.hidden)pdf.href=media(profile.cvPdf)}const contact=$('#profile-contact');if(contact&&(profile.email||profile.instagram)){contact.replaceChildren();if(profile.email){const a=document.createElement('a');a.href='mailto:'+profile.email;a.textContent=profile.email;contact.append(a)}if(/^https:\/\//.test(profile.instagram||'')){const a=document.createElement('a');a.href=profile.instagram;a.textContent='Instagram ↗';contact.append(document.createTextNode('  ·  '),a)}}}
function setLang(l){lang=l;document.documentElement.lang=l;try{localStorage.setItem('portfolio-lang',l)}catch{}document.querySelectorAll('[data-ko]').forEach(el=>el.textContent=el.dataset[l]);document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===l));render();renderDetail();renderProfile()}
document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>setLang(b.dataset.lang));
async function load(){try{const read=async n=>{const r=await fetch(new URL('content/'+n+'.json',root),{cache:'no-cache'});if(!r.ok)throw Error(r.status);return r.json()};const [p,s]=await Promise.all([read('projects'),read('profile')]);projects=p.projects||[];categories=p.categories||[];profile=s;setLang(lang)}catch(e){console.error(e);const msg=location.protocol==='file:'?'로컬 서버로 실행해 주세요 (README 참고). / Run a local server.':'콘텐츠를 불러오지 못했습니다. / Content could not load.';text('#projects',msg);text('#project-title',msg)}}load();

// Interactive solar field — V.02
const canvas=$('#solar'),ctx=canvas.getContext('2d'),hero=$('.space-background'),motion=$('#motion');
const satellite=$('#satelliteCursor');
let w,h,dpr,cx,cy,r,texture,stars=[],particles=[];
let pointer={x:-1e4,y:-1e4,active:false,tx:-1e4,ty:-1e4,vx:0,vy:0};
let energy=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,visible=true,t=0,last=0,raf=0;
const TAU=Math.PI*2;
let seed=12;
function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
function noise(x,y){return Math.sin(x*2.1+Math.sin(y*1.7)*2)*.35+Math.sin(y*3.7+Math.sin(x*2.8)*2)*.25+Math.sin(x*7.1+y*5.3)*.15+Math.sin(x*15.1-y*11.3)*.08}
function makeTexture(){const s=512,c=document.createElement('canvas');c.width=c.height=s;const a=c.getContext('2d'),im=a.createImageData(s,s);for(let y=0;y<s;y++)for(let x=0;x<s;x++){let u=(x-s/2)/(s/2),v=(y-s/2)/(s/2),d=Math.hypot(u,v),i=(y*s+x)*4;if(d>1)continue;let n=noise(u*4,v*4),limb=Math.pow(Math.max(0,1-d*d),.38),rim=Math.exp(-Math.pow((d-.984)*75,2));let grain=(rand()-.5)*13;let light=limb*(.62+n*.22)+rim*.65;im.data[i]=Math.min(255,55+light*230+grain);im.data[i+1]=Math.min(255,24+light*138+grain);im.data[i+2]=Math.min(255,12+light*68+grain);im.data[i+3]=Math.min(255,(1-d)*s*180)}a.putImageData(im,0,0);return c}
function resize(){w=window.innerWidth;h=window.innerHeight;dpr=Math.min(devicePixelRatio||1,2);canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);const mobile=w<701;cx=w*(mobile?.60:.68);cy=h*(mobile?.37:.49);r=Math.min(w*(mobile?.23:.155),h*.24);seed=32;stars=Array.from({length:Math.min(120,Math.round(w/11))},()=>({x:rand()*w,y:rand()*h,a:.1+rand()*.26,s:.35+rand()*.75}));
particles=Array.from({length:42},(_,i)=>({a:rand()*TAU,orbit:r*(1.25+rand()*1.25),speed:.08+rand()*.22,size:.8+rand()*1.6,phase:rand()*TAU,drift:(rand()-.5)*.6,alpha:.15+rand()*.35}));
draw()}
function glow(x,y,rad,stops){const g=ctx.createRadialGradient(x,y,0,x,y,rad);stops.forEach(([p,c])=>g.addColorStop(p,c));ctx.fillStyle=g;ctx.fillRect(x-rad,y-rad,rad*2,rad*2)}
function drawBackground(){ctx.clearRect(0,0,w,h);ctx.fillStyle='#0f1015';ctx.fillRect(0,0,w,h);for(const s of stars){ctx.fillStyle=`rgba(220,210,190,${s.a})`;ctx.beginPath();ctx.arc(s.x,s.y,s.s,0,TAU);ctx.fill()}}
function drawSolarField(){
  const dx=pointer.x-cx,dy=pointer.y-cy;
  const dist=Math.hypot(dx,dy);
  const target=Math.max(0,1-dist/(r*3.2));
  if(!paused) energy+=((pointer.active?target:0)-energy)*.05;
  const cursorAngle=Math.atan2(dy,dx);
  const pulse=1+Math.sin(t*2.2)*.015+energy*.06;

  glow(cx,cy,r*3.7,[[0,'rgba(255,198,120,.04)'],[.16,`rgba(247,160,82,${.08+energy*.06})`],[.48,'rgba(182,92,29,.07)'],[1,'rgba(16,16,18,0)']]);
  glow(cx,cy,r*1.95,[[0,`rgba(255,234,188,${.18+energy*.1})`],[.36,`rgba(255,157,65,${.22+energy*.12})`],[.72,'rgba(214,107,31,.06)'],[1,'rgba(0,0,0,0)']]);

  // thermal rings
  ctx.save();
  ctx.translate(cx,cy);
  for(let k=0;k<12;k++){
    let base=r*(1.06+k*.073),a=.12*Math.exp(-k*.16)*(1+energy*.85);
    ctx.beginPath();
    for(let j=0;j<=220;j++){
      const theta=j/220*TAU;
      const warp=(Math.sin(theta*4.2+k*.17+t*.28)*.013+Math.sin(theta*11.5-k*.14+t*.38)*.007+Math.sin(theta*25+k*.35)*.004)*r*(1+k*.08);
      const toward=Math.cos(theta-cursorAngle);
      const hotspot=Math.max(0,toward)**4 * energy * r * (.10+k*.003);
      const rr=base+warp+hotspot;
      const x=Math.cos(theta)*rr,y=Math.sin(theta)*rr;
      j?ctx.lineTo(x,y):ctx.moveTo(x,y);
    }
    ctx.strokeStyle=`rgba(245,178,101,${a})`;
    ctx.lineWidth=.8-k*.03;
    ctx.stroke();
  }

  // solar filaments stronger toward cursor
  for(let j=0;j<210;j++){
    const a=j/210*TAU;
    const sector=Math.max(0,Math.cos(a-cursorAngle));
    const hotspot=1 + energy*Math.pow(sector,5)*2.2;
    const variation=.45+.55*Math.sin(j*7.31+Math.sin(j*2.7)+t*.4);
    const len=r*(.03+variation*.12)*hotspot*(1+energy*.24);
    const start=r*(.975+variation*.03);
    ctx.beginPath();
    ctx.moveTo(Math.cos(a)*start,Math.sin(a)*start);
    ctx.quadraticCurveTo(Math.cos(a+.012)*(r+len*.52),Math.sin(a+.012)*(r+len*.52),Math.cos(a+.025)*(r+len),Math.sin(a+.025)*(r+len));
    ctx.strokeStyle=`rgba(255,178,96,${.035+variation*.11+sector*energy*.12})`;
    ctx.lineWidth=.65;
    ctx.stroke();
  }

  // orbiting energy particles
  for(const p of particles){
    const ang=p.a + t*p.speed + Math.sin(t*.5+p.phase)*.22;
    const outward=p.orbit + Math.sin(t*.8+p.phase)*8 + energy*12;
    const x=Math.cos(ang)*outward;
    const y=Math.sin(ang)*outward;
    const glowAlpha=(.06+p.alpha*.5)*(1+energy*.35);
    ctx.fillStyle=`rgba(255,213,150,${glowAlpha})`;
    ctx.beginPath();
    ctx.arc(x,y,p.size,0,TAU);
    ctx.fill();
  }

  // core
  ctx.rotate(t*.012);
  const size=r*2*pulse;
  ctx.drawImage(texture,-size/2,-size/2,size,size);
  ctx.restore();

  // white-hot inner core
  glow(cx,cy,r*.66,[[0,`rgba(255,248,223,${.78+energy*.08})`],[.42,`rgba(255,199,122,${.35+energy*.14})`],[1,'rgba(255,145,47,0)']]);
  ctx.beginPath();ctx.arc(cx,cy,r*pulse,0,TAU);ctx.strokeStyle=`rgba(255,209,142,${.55+energy*.12})`;ctx.lineWidth=1;ctx.stroke();

  // cursor link / sampling aura
  if(pointer.active){
    glow(pointer.x,pointer.y,42,[[0,'rgba(255,233,187,.10)'],[1,'rgba(255,233,187,0)']]);
    ctx.beginPath();ctx.moveTo(pointer.x,pointer.y);ctx.lineTo(cx,cy);
    ctx.strokeStyle=`rgba(255,223,165,${.05+energy*.08})`;ctx.lineWidth=.8;ctx.stroke();
  }
}
function draw(){drawBackground();drawSolarField();const shade=isDetail?.72:Math.min(.72,window.scrollY/Math.max(1,window.innerHeight)*.72);ctx.fillStyle=`rgba(9,10,15,${shade})`;ctx.fillRect(0,0,w,h)}
function frame(now){raf=0;if(!visible||paused)return;let delta=last?Math.min((now-last)/1000,.04):0;last=now;t+=delta;updatePointerEasing();draw();raf=requestAnimationFrame(frame)}
function start(){if(!raf&&visible&&!paused){last=0;raf=requestAnimationFrame(frame)}}
function updateMotion(){motion.textContent=paused?'▶':'Ⅱ';motion.setAttribute('aria-pressed',paused);motion.setAttribute('aria-label',paused?'Play animation':'Pause animation');if(paused)deactivatePointer();if(paused&&raf){cancelAnimationFrame(raf);raf=0}draw();start()}
motion.onclick=()=>{paused=!paused;updateMotion()};

// custom cursor
function setSatelliteVisible(v){satellite.classList.toggle('visible',v)}
function updatePointerEasing(){
  if(!pointer.active){
    pointer.vx*=.9; pointer.vy*=.9;
    pointer.x += pointer.vx; pointer.y += pointer.vy;
    setSatelliteVisible(false);
    return;
  }
  const prevX=pointer.x, prevY=pointer.y;
  pointer.x += (pointer.tx-pointer.x)*.18;
  pointer.y += (pointer.ty-pointer.y)*.18;
  pointer.vx = pointer.x - prevX;
  pointer.vy = pointer.y - prevY;
  const angle = Math.atan2(pointer.y-cy,pointer.x-cx)*180/Math.PI + 35;
  const scale = 0.82 + energy*.16;
  satellite.style.transform=`translate(${pointer.x}px, ${pointer.y}px) translate(-50%,-50%) rotate(${angle}deg) scale(${scale})`;
  setSatelliteVisible(true);
}
function activatePointer(e){if(e.pointerType!=='mouse'||!matchMedia('(hover:hover) and (pointer:fine)').matches||e.target.closest('a,button,input,textarea,select')||paused){deactivatePointer();return}document.body.classList.add('satellite-active');const b=hero.getBoundingClientRect();pointer.tx=e.clientX-b.left;pointer.ty=e.clientY-b.top;if(!pointer.active){pointer.x=pointer.tx;pointer.y=pointer.ty}pointer.active=true;updatePointerEasing();draw();start()}
function deactivatePointer(){pointer.active=false;pointer.tx=pointer.ty=-1e4;setSatelliteVisible(false);document.body.classList.remove('satellite-active');if(paused)draw()}
document.addEventListener('pointermove',activatePointer);
document.addEventListener('pointerenter',activatePointer);
document.documentElement.addEventListener('pointerleave',deactivatePointer);
document.addEventListener('pointercancel',deactivatePointer);
document.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')deactivatePointer()});

window.addEventListener('resize',resize);window.addEventListener('scroll',()=>{if(paused)draw()},{passive:true});window.addEventListener('blur',deactivatePointer);
new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(!visible&&raf){cancelAnimationFrame(raf);raf=0}start()}).observe(hero);
texture=makeTexture();
resize();updateMotion();
if(paused){updatePointerEasing();draw()}
