/* Envelope opening, scratch-to-reveal photo, language toggle, "open again". */
const stage=document.querySelector('#stage'),canvas=document.querySelector('#scratch'),ctx=canvas.getContext('2d');
const openButton=document.querySelector('#open'),cover=document.querySelector('#cover');
let initialized=false,down=false,prev=null,strokes=0,revealed=false;
let revealTimer,openTimer,coverTimer,session=0,scale=1;
const reducedMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

document.querySelectorAll('[data-variant]').forEach(link=>{
 const params=new URLSearchParams(location.search);
 params.delete('qa');params.set('v',link.dataset.variant);
 link.href='?'+params.toString();
 if(link.dataset.variant===invitationVersion)link.setAttribute('aria-current','page');
});

function showInformation(){
 const photo=document.querySelector('.photo-panel'),card=document.querySelector('#card');
 const before=photo.getBoundingClientRect(),oldHeight=card.offsetHeight;
 document.body.classList.add('photo-revealed');stage.style.minHeight='';
 const after=photo.getBoundingClientRect();
 if(!reducedMotion()&&photo.animate&&card.animate&&after.width>0){
  try{
   photo.animate([{transform:`translate(${before.left-after.left}px,${before.top-after.top}px) scale(${before.width/after.width})`},{transform:'none'}],{duration:850,easing:'cubic-bezier(.22,.61,.36,1)'});
   card.animate([{height:oldHeight+'px'},{height:card.offsetHeight+'px'}],{duration:850,easing:'cubic-bezier(.22,.61,.36,1)'});
  }catch{/* The information is already visible if animation is unavailable. */}
 }
}
function reveal(){
 if(revealed||!stage.classList.contains('opened'))return;
 revealed=true;down=false;prev=null;clearTimeout(openTimer);
 document.querySelector('#swipeGuide').hidden=true;
 canvas.style.opacity='0';canvas.style.pointerEvents='none';
 document.querySelector('#scratchHint').hidden=true;document.querySelector('#reveal').hidden=true;
 const current=session;
 revealTimer=setTimeout(()=>{
  if(current!==session)return;
  showInformation();document.querySelector('#names').focus({preventScroll:true});
 },reducedMotion()?0:650);
}
const floralCover=new Image();
floralCover.addEventListener('load',()=>{if(initialized&&!revealed&&strokes===0)init(true)});
floralCover.src=invitationVersion==='g'?'assets/images/reveal-coral-ivory.webp':'assets/images/reveal-burgundy-ivory.webp';
function init(force=false){
 if(!ctx||revealed||!stage.classList.contains('opened')||(initialized&&!force))return;
 const width=canvas.offsetWidth,height=canvas.offsetHeight;
 if(width<1||height<1)return;
 let saved;
 if(initialized&&strokes>0){saved=document.createElement('canvas');saved.width=canvas.width;saved.height=canvas.height;saved.getContext('2d').drawImage(canvas,0,0)}
 scale=Math.min(2,Math.max(1,window.devicePixelRatio||1));
 canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);
 ctx.setTransform(scale,0,0,scale,0,0);ctx.globalCompositeOperation='source-over';
 if(saved){ctx.drawImage(saved,0,0,saved.width,saved.height,0,0,width,height)}else{
  ctx.fillStyle=invitationVersion==='g'?'#FFF6EF':'#F5EFE4';ctx.fillRect(0,0,width,height);
  if(floralCover.naturalWidth)ctx.drawImage(floralCover,0,0,width,height);
  ctx.fillStyle=invitationVersion==='g'?'#A45246eb':'#622332eb';
  ctx.beginPath();ctx.ellipse(width/2,height/2,62,34,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=invitationVersion==='g'?'#FFF6EF':'#F5EFE4';ctx.font='40px WeddingAntique';ctx.textAlign='center';
  ctx.fillText(invitationVersion==='g'?'Q & M':'M & Q',width/2,height/2+9);
 }
 initialized=true;
}
function openInvitation(){
 if(stage.classList.contains('opened'))return;
 session++;const current=session;
 stage.style.minHeight=cover.offsetHeight+'px';
 stage.classList.add('opened');document.body.classList.add('opened-page');
 openButton.setAttribute('aria-expanded','true');cover.inert=true;
 document.querySelector('#openHint').hidden=true;
 init();requestAnimationFrame(()=>{if(current===session)init()});
 // This timeout also completes opening when CSS animation events do not fire.
 coverTimer=setTimeout(()=>{if(current===session)cover.hidden=true},reducedMotion()?0:2550);
 openTimer=setTimeout(()=>{if(current===session&&!revealed)document.querySelector('#reveal').focus({preventScroll:true})},reducedMotion()?0:2550);
}
openButton.addEventListener('click',openInvitation);
function point(e){const b=canvas.getBoundingClientRect();return{x:(e.clientX-b.left)*canvas.width/b.width/scale,y:(e.clientY-b.top)*canvas.height/b.height/scale}}
canvas.onpointerdown=e=>{
 if(revealed||!initialized)return;
 document.querySelector('#swipeGuide').hidden=true;down=true;prev=point(e);
 try{canvas.setPointerCapture(e.pointerId)}catch{}
 erase(prev,prev);
};
function erase(a,b){ctx.globalCompositeOperation='destination-out';ctx.lineWidth=48;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.beginPath();ctx.arc(b.x,b.y,24,0,Math.PI*2);ctx.fill()}
canvas.onpointermove=e=>{
 if(!down||revealed)return;
 const p=point(e);erase(prev,p);prev=p;strokes++;
 if(strokes%15===0){
  const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;let clear=0,total=0;
  for(let i=3;i<pixels.length;i+=160){total++;if(pixels[i]<80)clear++}
  if(total&&clear/total>.42)reveal();
 }
};
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>{down=false;prev=null};
document.querySelector('#reveal').addEventListener('click',reveal);
document.querySelectorAll('.langs button').forEach(b=>b.addEventListener('click',()=>{
 document.body.dataset.lang=b.dataset.lang;document.documentElement.lang=b.dataset.lang==='en'?'en':'vi';
 document.querySelectorAll('.langs button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
}));
document.querySelector('#again').addEventListener('click',()=>{
 session++;clearTimeout(revealTimer);clearTimeout(openTimer);clearTimeout(coverTimer);
 document.body.classList.remove('photo-revealed','opened-page');
 document.querySelectorAll('.motion-section').forEach(el=>el.classList.remove('in-view'));
 stage.style.minHeight='';stage.classList.remove('opened');cover.hidden=false;cover.inert=false;
 openButton.setAttribute('aria-expanded','false');document.querySelector('#openHint').hidden=false;
 initialized=false;revealed=false;down=false;prev=null;strokes=0;
 document.querySelector('#swipeGuide').hidden=false;canvas.style.opacity='1';canvas.style.pointerEvents='auto';
 document.querySelector('#scratchHint').hidden=false;document.querySelector('#reveal').hidden=false;
 window.scrollTo({top:0,behavior:reducedMotion()?'instant':'smooth'});openButton.focus({preventScroll:true});
});
if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{if(initialized&&!revealed)init(true)}).observe(canvas);
if(document.fonts)document.fonts.load('40px WeddingAntique').then(()=>{if(initialized&&!revealed&&strokes===0)init(true)}).catch(()=>{});
