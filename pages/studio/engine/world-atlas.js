/* Progressive, no-WebGL companion for the original World gallery. */
(()=>{'use strict';
const shell=document.querySelector('.bb-atlas');if(!shell)return;
function init(){if(shell.dataset.running||!document.documentElement.classList.contains('bb-no-gl'))return;shell.dataset.running='1';
const field=shell.querySelector('.atlas-stage'),canvas=field.querySelector('canvas'),ctx=canvas.getContext('2d'),links=[...field.querySelectorAll('.atlas-card')],dialog=shell.querySelector('dialog'),focus=dialog.querySelector('.atlas-focus'),heading=dialog.querySelector('h2'),cta=dialog.querySelector('.atlas-view'),close=dialog.querySelector('.atlas-close'),buttons=dialog.querySelectorAll('.atlas-switch button'),quiet=matchMedia('(prefers-reduced-motion: reduce)');
const coords=[[-.215,-.155,.96],[.238,-.245,.78],[-.30,.209,.78],[.197,.221,.9]],withPhone=[[-.18,-.261,.92],[.218,-.09,.71],[-.195,.09,.81],[.177,.261,.86]];
const wideSeven=[[-.28,-.226,.79],[.264,-.225,.72],[-.286,.081,.77],[.286,.085,.82],[-.206,.33,.70],[.202,.33,.74],[0,-.28,.72]],phoneSeven=[[-.226,-.279,.72],[.226,-.235,.64],[-.225,-.083,.64],[.229,-.059,.69],[-.224,.111,.72],[.228,.117,.67],[-.221,.313,.70]];
let W=0,H=0,A=0,B=0,X=0,Y=0,VX=0,VY=0,tiltX=0,tiltY=0,D=0,drag=null,didDrag=false,last=0,frame=0,sel=-1,origin=null;
const wrap=(n,p)=>n-Math.round(n/p)*p;
function invalidate(){if(!frame)frame=requestAnimationFrame(draw)}
function resize(){W=field.clientWidth;H=field.clientHeight;if(!W||!H)return;let dp=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(W*dp);canvas.height=Math.round(H*dp);if(ctx)ctx.setTransform(dp,0,0,dp,0,0);A=W+Math.max(285,W*.36);B=H+Math.max(230,H*.42);invalidate()}
function globe(){if(!ctx)return;ctx.clearRect(0,0,W,H);let R=Math.min(W*.34,H*.357),cx=W*.5,cy=H*.51,ang=.22+D+X*.0008,slant=-.14+Math.max(-.16,Math.min(.16,Y*.00025));
function line(fn){ctx.beginPath();let visible=false;for(let j=0;j<=64;j++){let [la,lo]=fn(j/64),cl=Math.cos(la),x=cl*Math.sin(lo+ang),z=cl*Math.cos(lo+ang),y=Math.sin(la),yy=y*Math.cos(slant)+z*Math.sin(slant),zz=z*Math.cos(slant)-y*Math.sin(slant),xx=cx+x*R,vv=cy+yy*R;if(zz>=-.025){visible?ctx.lineTo(xx,vv):ctx.moveTo(xx,vv);visible=true}else visible=false}ctx.stroke()}
ctx.lineWidth=1;ctx.strokeStyle='rgba(178,164,143,.20)';for(let i=0;i<16;i++)line(t=>[(t-.5)*Math.PI,i*Math.PI/8]);for(let i=-3;i<=3;i++)line(t=>[i*Math.PI/10,t*2*Math.PI]);ctx.beginPath();ctx.arc(cx,cy,R,0,Math.PI*2);ctx.strokeStyle='rgba(196,184,166,.25)';ctx.stroke()}
function draw(now){frame=0;if(!W||!H||document.hidden)return;let dt=Math.min(32,Math.max(1,now-(last||now)));last=now;if(!drag&&!dialog.open){X+=VX*dt/16;Y+=VY*dt/16;if(quiet.matches)VX=VY=0;else{let f=Math.pow(.9,dt/16);VX*=f;VY*=f}}const narrow=W<700,loc=links.length===7?(narrow?phoneSeven:wideSeven):(narrow?withPhone:coords);
globe();links.forEach((el,i)=>{const [ax,ay,k]=loc[i],x=wrap(ax*W+X*(.91+k*.12),A),y=wrap(ay*H+Y*(.91+k*.12),B);let width=Math.min(narrow?202:410,Math.max(narrow?128:185,W*(narrow?.465:.30)))*k;
if(links.length===7){const image=el.querySelector('img'),ratio=(Number(image.getAttribute('height'))||9)/(Number(image.getAttribute('width'))||16);width=Math.min(width,Math.max(78,(H*(narrow?.15:.205)-23)/ratio));}el.style.width=width+'px';el.style.transform='translate(calc(-50% + '+(x+tiltX*k).toFixed(1)+'px),calc(-50% + '+(y+tiltY*k).toFixed(1)+'px))';el.style.zIndex=String(Math.round(10*k))});
if(Math.abs(VX)+Math.abs(VY)>.08&&!dialog.open)invalidate()}
function end(e){if(!drag||e.pointerId!==drag.id)return;didDrag=drag.dist>5;drag=null;field.classList.remove('is-grabbing');if(didDrag){setTimeout(()=>{didDrag=false},100)}invalidate()}
field.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,dist:0};VX=VY=0;didDrag=false});
field.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId){if(!quiet.matches&&e.pointerType==='mouse'){tiltX=(e.clientX/W-.5)*8;tiltY=(e.clientY/H-.5)*6;invalidate()}return}let dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.dist+=Math.hypot(dx,dy);drag.x=e.clientX;drag.y=e.clientY;if(drag.dist>5){if(!field.hasPointerCapture(e.pointerId))field.setPointerCapture(e.pointerId);field.classList.add('is-grabbing');X+=dx;Y+=dy;D+=dx*.0004;VX=quiet.matches?0:Math.max(-22,Math.min(22,dx))*.62;VY=quiet.matches?0:Math.max(-22,Math.min(22,dy))*.62;invalidate()}});
field.addEventListener('pointerup',end);field.addEventListener('pointercancel',end);field.addEventListener('lostpointercapture',end);field.addEventListener('dragstart',e=>e.preventDefault());
field.addEventListener('wheel',e=>{e.preventDefault();let m=e.deltaMode===1?15:e.deltaMode===2?H*.8:1;X-=e.deltaX*m*.8;Y-=e.deltaY*m*.8;D+=e.deltaY*m*.0004;invalidate()},{passive:false});
function show(i){sel=(i+links.length)%links.length;const a=links[sel],cover=a.querySelector('img'),label=a.querySelector('span').textContent;focus.src=cover.currentSrc||cover.src;focus.alt=label+' website';heading.textContent=label;cta.href=a.href;if(!dialog.open){origin=a;dialog.showModal();close.focus()}VX=VY=0}
field.addEventListener('click',e=>{const a=e.target.closest('.atlas-card');if(didDrag){e.preventDefault();return}if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();show(links.indexOf(a))});
function next(d){if(dialog.open)show(sel+d)}
close.addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});buttons[0].addEventListener('click',()=>next(-1));buttons[1].addEventListener('click',()=>next(1));
dialog.addEventListener('close',()=>{origin?.focus({preventScroll:true});invalidate()});
document.addEventListener('keydown',e=>{if(dialog.open){if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();next(e.key==='ArrowRight'?1:-1)}return}if(!field.contains(document.activeElement))return;const dir={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(dir){e.preventDefault();X+=dir[0]*W*.23;Y+=dir[1]*H*.23;invalidate()}});
new ResizeObserver(resize).observe(field);document.addEventListener('visibilitychange',()=>{if(!document.hidden)invalidate()});resize()}
init();if(!shell.dataset.running){const obs=new MutationObserver(()=>{init();if(shell.dataset.running)obs.disconnect()});obs.observe(document.documentElement,{attributes:true,attributeFilter:['class']})}
})();
