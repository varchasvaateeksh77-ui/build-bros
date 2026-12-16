'use strict';
const $=q=>document.querySelector(q),all=q=>Array.from(document.querySelectorAll(q)),a='assets/',screen=$('#screen'),ctx=screen.getContext('2d'),stage=$('#stage'),story=$('#story'),mq=matchMedia('(prefers-reduced-motion: reduce)'),dialog=$('#detail');
const goods=[
['fully','Fully Loaded Burger',15,'Burgers','Two smash patties and American cheese with bacon, seasoned fries and homemade cheese sauce. Lettuce, pickle, onion and house sauce finish the stack.','loaded','Fully Loaded'],
['classic','Classic Cheeseburger',11,'Burgers','A double with American cheese, house sauce, lettuce, onion and pickles.','classic','Classic'],
['bacon','Bacon Burger',13,'Burgers','A double with crispy bacon and American cheese, plus lettuce, pickles, onion and house sauce.','bacon-burger','Bacon'],
['oklahoma','Oklahoma Burger',12,'Burgers','Two patties smashed into thin sautéed onions, with American cheese, house sauce, lettuce and pickle.','oklahoma','Oklahoma'],
['spicy','Spicy Burger',12,'Burgers','A spicy-seasoned double with jalapeños, spicy house sauce, American cheese, lettuce, onion and pickle.','spicy','Spicy'],
['fries','Seasoned Fries',5,'Fries','Beef-tallow fries with Ted’s seasoning.','seasoned-fries','Fries'],
['cheesef','Cheese Fries',7,'Fries','Seasoned fries with homemade cheese sauce.','',''],
['baconf','Bacon Cheese Fries',9,'Fries','Seasoned fries dressed with bacon, chives and cheese sauce.','',''],
['loadedf','Fully Loaded Cheese Fries',12,'Fries','A tray of fries topped with chopped smash patty, bacon, chives, house sauce and homemade cheese sauce.','',''],
['water','Bottled Water',1,'Drinks','Bottled water from the truck.','',''],
['soda','Canned Soda',2,'Drinks','Choose from the cans available at the truck.','',''],
['tea','Bottled Tea / Lemonade',2.5,'Drinks','Bottled tea or lemonade, subject to availability.','','']];
const byId=Object.fromEntries(goods.map(x=>[x[0],x]));const money=n=>'$'+(Number.isInteger(n)?n:n.toFixed(2));
let bag={};try{let b=JSON.parse(localStorage.getItem('teds-buildbros-tray-v2')||'{}');Object.keys(b).forEach(k=>{if(byId[k]&&Number.isInteger(b[k])&&b[k]>0&&b[k]<=99)bag[k]=b[k]})}catch(e){}
function persist(){try{localStorage.setItem('teds-buildbros-tray-v2',JSON.stringify(bag))}catch(e){}$('#n').textContent=Object.values(bag).reduce((sum,n)=>sum+n,0)}persist();
function show(html){$('#inside').innerHTML=html;if(!dialog.open)dialog.showModal();$('#x').focus();}$('#x').onclick=()=>dialog.close();dialog.onclick=e=>{if(e.target===dialog){let r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}};
function item(id){let p=byId[id];show('<div class="kicker">Truck menu / '+p[3]+'</div>'+(p[5]?'<img class="foodpic" src="'+a+p[5]+'.webp" alt="Original illustration of '+p[1]+'">':'')+'<h2 id="dtitle">'+p[1]+'</h2><p>'+p[4]+'</p><button id="add" class="action">Add to tray · '+money(p[2])+'</button><small>Planning only. Nothing is sent to the truck.</small>');$('#add').onclick=()=>{bag[id]=Math.min(99,(bag[id]||0)+1);persist();$('#live').textContent=p[1]+' added to your tray.';dialog.close()}}
function cart(){const ids=Object.keys(bag);show('<div class="kicker">Your menu picks</div><h2 id="dtitle">The tray.</h2>'+(ids.length?ids.map(k=>'<div class="trayrow"><div><strong>'+byId[k][1]+'</strong><br>'+money(byId[k][2]*bag[k])+'</div><span class="qty"><button data-k="'+k+'" data-d="-1" aria-label="Remove one '+byId[k][1]+'">−</button>'+bag[k]+'<button data-k="'+k+'" data-d="1" aria-label="Add one '+byId[k][1]+'">+</button></span></div>').join('')+'<div class="traytotal">Menu subtotal: <b>'+money(ids.reduce((s,k)=>s+bag[k]*byId[k][2],0))+'</b></div>':'<p>Pick a burger, fries or drink from the truck menu.</p>')+'<small>Private planning tray. No checkout, payment or order is sent.</small><button class="action" id="browse">Browse menu</button>');all('[data-k]').forEach(b=>b.onclick=()=>{let k=b.dataset.k,d=+b.dataset.d;bag[k]=Math.min(99,(bag[k]||0)+d);if(!bag[k])delete bag[k];persist();cart();let f=all('[data-k]').find(z=>z.dataset.k===k&&z.dataset.d===String(d));if(f)f.focus()});$('#browse').onclick=()=>{dialog.close();$('#menu').scrollIntoView()}}
$('#tray').onclick=cart;
let category='Burgers';function menu(){let pp=goods.filter(p=>p[3]===category);$('#list').innerHTML=pp.map((p,i)=>'<button class="menuitem" data-item="'+p[0]+'"><span class="num">'+String(i+1).padStart(2,'0')+'</span>'+(p[5]?'<img loading="lazy" src="'+a+p[5]+'.webp" alt="">':'<span class="noimg" aria-hidden="true"></span>')+'<strong>'+p[1]+'</strong><span class="pr">'+money(p[2])+'</span><span class="plus" aria-hidden="true">+</span></button>').join('');all('[data-item]').forEach(b=>b.onclick=()=>item(b.dataset.item));all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===category)))}all('[data-filter]').forEach(b=>b.onclick=()=>{category=b.dataset.filter;menu()});menu();
const clamp=v=>Math.max(0,Math.min(1,v)),step=(v,a,b)=>clamp((v-a)/(b-a)),smooth=v=>v*v*(3-2*v),fade=(v,a,b)=>smooth(step(v,a,b)),mix=(a,b,t)=>a+(b-a)*t,e3=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const seq={a:{count:52,duration:4.24},b:{count:42,duration:2.55},c:{count:48,duration:3.3}};
const posters={},sheets=new Map(), PP = {"classic": [0.14623, 0.585], "bacon": [0.29434, 0.5], "fully": [0.43113, 0.606], "oklahoma": [0.59906, 0.464], "spicy": [0.7434, 0.598], "fries": [0.89528, 0.515]};const names={classic:'Classic',bacon:'Bacon',fully:'Fully Loaded',oklahoma:'Oklahoma',spicy:'Spicy',fries:'Fries'};
let lenis=null;const initLenis=()=>{if(reduce()){if(lenis){lenis.destroy();lenis=null}return}if(!lenis&&window.Lenis){lenis=new window.Lenis({duration:1.35,smoothWheel:true,easing:t=>Math.min(1,1.001-Math.pow(2,-10*t)),prevent:n=>n instanceof Element&&Boolean(n.closest('dialog'))});lenis.on('scroll',schedule)}};const lc=t=>{if(lenis)lenis.raf(t);requestAnimationFrame(lc)};requestAnimationFrame(lc);let W,H,ratio,u,small,raf=0,introStart=-1,introDone=false,clockBase=performance.now(),motionOverride=false,stageWasReady=false,current=0,scrollDriver=0,decoded=false;
try{motionOverride=localStorage.getItem('teds-motion')==='quiet'}catch(e){}
const reduce=()=>mq.matches||motionOverride;
function ensure(fn,key){const img=new Image;img.onload=()=>{fn(img);schedule()};img.src=a+key+'.webp';return img}
const asked=new Set();
function prime(key){if(asked.has(key))return;asked.add(key);ensure(i=>{posters[key]=i},key)}
prime('start');prime('rest');
function schedule(){if(!raf)raf=requestAnimationFrame(frame)}
const link=navigator.connection||{},hdOpening=matchMedia('(min-width:950px)').matches&&!link.saveData&&link.effectiveType==='4g'&&Number(link.downlink)>=8&&(navigator.deviceMemory||4)>=4;
document.documentElement.dataset.openingQuality=hdOpening?'studio':'standard';
function sheet(m,k){const id=m+k;if(sheets.has(id)){const v=sheets.get(id);sheets.delete(id);sheets.set(id,v);return v}
 const v={im:null};sheets.set(id,v);v.node=ensure(im=>{v.im=im},(m==='a'&&hdOpening?'counter':m)+'-'+String(k).padStart(2,'0'));
 if(sheets.size>16){for(const [key,val] of sheets){if(val.im&&key!==id){sheets.delete(key);break}}}
 return v;
}
function draw(id,index,x,y,w,alpha=1){const G=Math.floor(index/4),tile=index%4,o=sheet(id,G);
 if(!o.im)return false;ctx.globalAlpha=alpha;
 if(id==='a'&&o.im.naturalWidth===1024){
   // Each original 1024px frame has transparent margins removed losslessly.
   ctx.drawImage(o.im,(tile%2)*512,Math.floor(tile/2)*832,512,832,x+w*.25,y,w*.5,w*.8125);
 }else ctx.drawImage(o.im,(tile%2)*480,Math.floor(tile/2)*480,480,480,x,y,w,w);
 ctx.globalAlpha=1;return true;
}
function poster(key,x,y,w,alpha=1){const im=posters[key]||posters.rest||posters.start;if(im){ctx.globalAlpha=alpha;ctx.drawImage(im,x,y,w,w);ctx.globalAlpha=1;return Boolean(posters[key])}return false}
function film(id,t,x,y,w,fallback){
 const o=seq[id],index=clamp(t/o.duration)*(o.count-1),i=Math.floor(index),p=index-i,g=Math.floor(i/4);
 if(draw(id,i,x,y,w)){decoded=p<=.08||i>=o.count-1||draw(id,i+1,x,y,w,p)}else {decoded=false;if(!draw(id,Math.min(i+4,o.count-1),x,y,w))poster(fallback,x,y,w);}
 if(g>0)sheet(id,g-1);if(g<Math.floor((o.count-1)/4))sheet(id,g+1)
}
function visible(node,opacity,dy=0){node.style.opacity=opacity;node.style.visibility=opacity>.003?'visible':'hidden';node.style.transform=dy?'translateY('+dy+'px)':'';node.inert=opacity<.18;node.setAttribute('aria-hidden',String(opacity<.18))}
function scrollSpan(){return Math.max(1,story.offsetHeight-H)}
function go(n,smoothy=true){const target=Math.round(story.offsetTop+scrollSpan()*n); if(lenis)lenis.scrollTo(target,{immediate:!smoothy,force:true});else window.scrollTo({top:target,behavior:smoothy&&!reduce()?'smooth':'instant'});schedule()}
function syncMotion(){const b=$('#motion');b.textContent=mq.matches?'Motion reduced':motionOverride?'Use full motion':'Reduce motion';b.setAttribute('aria-pressed',String(reduce()));b.disabled=mq.matches;document.body.classList.toggle('quiet',reduce());initLenis();schedule()}
$('#motion').onclick=()=>{motionOverride=!motionOverride;try{localStorage.setItem('teds-motion',motionOverride?'quiet':'full')}catch(e){}syncMotion()};mq.addEventListener('change',syncMotion);
all('a[href="#story"]').forEach(node=>node.onclick=e=>{e.preventDefault();go(0,false)});
all('[data-target]').forEach(node=>node.onclick=()=>go(+node.dataset.target));$('.prev').onclick=()=>go(.30);$('.next').onclick=()=>go(.48);
$('#assist').onclick=()=>show('<p class="kicker">Truck information</p><h2 id="dtitle">Find Ted’s.</h2><p>Ted’s is a food truck based in Oak Island, North Carolina. The operator posts its current stops on its official site.</p><a class="action" href="https://tedssmashinburgers.com/" target="_blank" rel="noopener">See official truck stops</a><a class="action" href="https://tedssmashinburgers.com/menu" target="_blank" rel="noopener">See official menu</a>');
$('#visit').onclick=()=>show('<p class="kicker">Ted’s Smashin Burgers</p><h2 id="dtitle">Explore.</h2><a class="action" id="to-story" href="#story">The story</a><a class="action" id="to-menu" href="#menu">The truck menu</a><a class="action" href="https://tedssmashinburgers.com/" target="_blank" rel="noopener">Find the truck</a>')||hookJump();
function hookJump(){const s=$('#to-story'),m=$('#to-menu');if(s)s.onclick=e=>{e.preventDefault();dialog.close();go(0,false)};if(m)m.onclick=()=>dialog.close()}
all('[data-nav]').forEach(n=>n.addEventListener('click',()=>{category=n.dataset.nav;menu()}));
const buttons={};for(const id in PP){let b=document.createElement('button');b.className='linebtn';b.dataset.line=id;b.setAttribute('aria-label','Details for '+byId[id][1]);b.innerHTML='<small>'+names[id]+'</small>';b.onclick=()=>item(id);$('#selects').append(b);buttons[id]=b}
const crownEdges=[0.03125, 0.03125, 0.03125, 0.03125, 0.03125, 0.03125, 0.03125, 0.03125, 0.03125, 0.03125, 0.03125, 0.03125, 0.03125, 0.03125, 0.03125, 0.03125, 0.03125, 0.03125, 0.03125, 0.03125, 0.03125, 0.03125, 0.03125, 0.03125, 0.03125, 0.03125, 0.03125, 0.03125, 0.03125, 0.03125, 0.03125, 0.03125, 0.03125, 0.03125, 0.03333, 0.05417, 0.09375, 0.14375, 0.20417, 0.27083, 0.33958, 0.4, 0.43958, 0.45833, 0.45833, 0.45833, 0.45833, 0.45833, 0.45833, 0.45833, 0.45833, 0.45833];
function geometry(s){let k=e3(step(s,.02,.14));
 // On entry the camera belongs to the printed counter poster. It trucks to the center
 // of the dark stage on the same timeline as the exploded burger; reversing retraces it.
 const short=small&&H<610;
 const w0=small?Math.min(W*2.25,H*(short?.82:1.12)):Math.min(W*1.06,H*2.1);
 const focusX=small?W*.515:W*.697,focusY=small?H*(short?.505:.47):H*.525;
 const size=mix(w0,small?Math.min(W*1.26,H*.66):791*u,k);
 const cx=mix(focusX,small?W*.398:W*.5-16*u,k);
 const yy=mix(focusY-w0*.635,small?H*.205:H*.5-289*u,k);
 const pw=small?W*1.01:1440*u,ph=pw*.5625;
 const top=small?Math.max(H*.38,H*.53-ph*.21):H*.5-244*u;
 return {size,cx,yy,pw,ph,top,left:(W-pw)/2};
}
function positionButtons(g,f,s){if(f<.001)return;let i=0;for(const id in buttons){const b=buttons[id],p=PP[id],px=g.left+g.pw*p[0],py=g.top+g.ph*p[1],w=g.pw*(small?.145:.148),lift=g.ph*(id==='fries'?.105:id==='fully'?.218:.192),h=lift+(small?21:37*u);
 b.firstChild.textContent=small?(id==='fully'?'Loaded':id==='oklahoma'?'Okla.':names[id]):names[id];b.style.left=(px-w/2)+'px';b.style.top=(py-h)+'px';b.style.width=w+'px';b.style.height=(h+Math.max(8,18*u))+'px';const q=fade(s,.83+.01*i,.89+.01*i);b.style.opacity=q;b.style.translate='0 '+(10*(1-q))+'px';b.inert=q<.5;i++;
}}
function shadow(x,y,r,alpha){if(alpha<.001)return;const g=ctx.createRadialGradient(x,y,r*.12,x,y,r);g.addColorStop(0,'rgba(1,1,0,'+(.62*alpha)+')');g.addColorStop(1,'rgba(1,1,0,0)');ctx.save();ctx.translate(x,y);ctx.scale(1,.17);ctx.translate(-x,-y);ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.restore()}
function addTop(id,t,x,y,w,fallback){
 if(y<=0||!((id==='b'&&(t>=.02&&t<=.54||t>1.61&&t<=1.96))||(id==='c'&&t>=1.2&&t<=3.15)))return;
 const o=seq[id],i=Math.round(clamp(t/o.duration)*(o.count-1)),g=Math.floor(i/4),im=sheet(id,g).im;if(!im)return;
 const ix=(i%2)*480,iy=Math.floor((i%4)/2)*480;ctx.drawImage(im,ix,iy,480,3,x,0,w,y);
}
function layers(s,x,y,w){let mixIn=fade(s,.36,.406),mixOut=1-fade(s,.555,.585);let labels=$('#tags');visible(labels,mixIn*mixOut);
 const ys=[.15,.30,.535,.65],xx=small?W*.67:W*.5+246*u,tags=all('#tags span');
 const xs=[.665,.67,.65,.694];for(let j=0;j<tags.length;j++){const q=fade(s,.362+.012*j,.404+.012*j)*mixOut,ey=y+w*ys[j],sx=x+w*xs[j];tags[j].style.left=xx+'px';tags[j].style.top=ey+'px';tags[j].style.opacity=q;
 ctx.save();ctx.globalAlpha=q;ctx.lineWidth=1;ctx.strokeStyle='#f6eeda';ctx.fillStyle='#e4b24e';ctx.beginPath();ctx.moveTo(sx,ey);ctx.lineTo(mix(sx,xx-8,1-Math.pow(1-q,3)),ey);ctx.stroke();ctx.beginPath();ctx.arc(sx,ey,1.7,0,6.29);ctx.fill();ctx.restore()}
}
function timeline(s,introT){
 if(s===0)return ['a',introT,'start','intro'];
 if(s<.30)return ['b',2*s/.30,'rest','sauce'];
 if(s<.40)return ['b',2+(4.2-2)*(1-Math.pow(1-step(s,.30,.40),3)),'explode','unstack'];
 if(s<=.55)return ['b',4.2,'explode','layers'];
 if(s<=.75)return ['c',3.30*step(s,.55,.75),'explode','pour'];
 return ['c',3.3,'finish','lineup'];
}
function kEntry(s){return e3(step(s,.02,.14))}
function frame(now){
 raf=0;
 if(introStart<0&&posters.start){$('#early').hidden=true;introStart=now;if(!reduce()){sheet('a',0);sheet('a',1)}}
 
 let s=clamp((scrollY-story.offsetTop)/scrollSpan());if(s>.00035){introDone=true;if(!stageWasReady){stageWasReady=true;prime('explode');if(!reduce()){sheet('b',0);sheet('b',1)}}}
 if(s>.33){prime('finish');prime('plate');}
 const introT=introDone||reduce()?4.24:introStart<0?0:Math.min((now-introStart)/1000,4.24);
 if(reduce())s=s<.18?0:s<.55?.48:s<.77?.75:1;
 const [mode,t,fallback,beat]=timeline(s,introT),g=geometry(s),land=e3(step(s,.75,.85)),plateOpacity=fade(s,.765,.845);
 let w=g.size,x=g.cx-w/2,y=g.yy;const stand=PP.fully;const raise=(small?44:78*u)*(s===0?fade(introT,1.5,4.2):1-fade(s,.21,.35));y-=raise;

 if(s===0&&introT<4.24){
   // Follow the actual silhouette of the falling ingredients with the lens.
   const n=clamp(introT/4.24)*51,lo=Math.floor(n),bb=mix(crownEdges[lo],crownEdges[Math.min(51,lo+1)],n-lo);
   const end=crownEdges[51],hi=.767,limit=small?H*.455:H*.67;
   const aligned=g.yy+g.size*(end+hi)*.5;
   const shot=Math.min(g.size,limit/(hi-bb));y=aligned-shot*(bb+hi)*.5;
   w=shot;x=g.cx-shot*.5;
 }
 const ww=small?g.pw*.127/.39:g.pw*.143/.39;
 const tx=g.left+g.pw*stand[0]-ww*.5,ty=g.top+g.ph*stand[1]-ww*.755;
 if((s!==0||introT>=4.24)&&s<.14)y+=raise*(1-kEntry(s));
 x=mix(x,tx,land);y=mix(y,ty,land);w=mix(w,ww,land);
 ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,W,H);
 if(plateOpacity>.0001&&posters.plate){ctx.globalAlpha=plateOpacity;ctx.drawImage(posters.plate,g.left,g.top,g.pw,g.ph);ctx.globalAlpha=1}
 shadow(x+w*.5,y+w*.77,w*.225,1-land);
 if((mode==='a'&&t>=4.23)||beat==='layers'||beat==='lineup')decoded=poster(mode==='a'?'rest':beat==='layers'?'explode':'finish',x,y,w);
 else {film(mode,t,x,y,w,fallback);if(land<.001)addTop(mode,t,x,y,w,fallback);
 if(mode==='b'&&t<.25)poster('rest',x,y,w,1-fade(t,0,.25));
 if(mode==='c'&&t<.266)poster('explode',x,y,w,1-fade(t,0,.266));}
 visible($('#u1'),1-fade(s,.02,.085),-step(s,0,.1)*60*u);
 const paper=1-fade(s,.025,.125); const field=$('#printfield'); field.style.opacity=paper; field.style.visibility=paper>.001?'visible':'hidden'; document.body.classList.toggle('onpaper',paper>.51&&scrollY<scrollSpan());
 const section2=fade(s,.06,.12)*(1-fade(s,.60,.72));visible($('#u2'),Math.max(section2,fade(s,.36,.40)*(1-fade(s,.54,.61))));
 visible($('.u2top'),section2,26*u*(1-fade(s,.06,.13))-e3(step(s,.60,.72))*.28*H);
 const arrows=fade(s,.10,.14)*(1-fade(s,.58,.66));visible($('.prev'),arrows);visible($('.next'),arrows);
 layers(s,x,y,w);
 const tagsOpacity=fade(s,.83,.89),section3=fade(s,.80,.88);visible($('#u3'),Math.max(section3,tagsOpacity));visible($('.u3top'),section3,30*u*(1-section3));visible($('#selects'),tagsOpacity);positionButtons(g,tagsOpacity,s);
 const chap=s<.08?0:s<.77?1:2;all('[data-target]').forEach((b,i)=>{b.classList.toggle('on',i===chap);b.setAttribute('aria-pressed',String(i===chap))});
 if(s===0&&t>=4.23&&posters.rest)decoded=true;
 if(plateOpacity>.01&&!posters.plate)decoded=false;
 screen.dataset.frameReady=decoded?'yes':'no';screen.dataset.beat=beat;screen.dataset.progress=s.toFixed(4);screen.dataset.filmTime=t.toFixed(3);screen.dataset.plate=plateOpacity.toFixed(3);screen.dataset.landed=land.toFixed(3);
 if(!introDone&&introT<4.24&&!reduce())schedule();
}
function resize(){W=stage.clientWidth;H=stage.clientHeight;small=W<=820;u=small?1:Math.min(W/1440,H/810);document.documentElement.style.setProperty('--u',u+'px');ratio=Math.min(devicePixelRatio||1,1.75);screen.width=Math.round(W*ratio);screen.height=Math.round(H*ratio);schedule()}
window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',resize);syncMotion();resize();
let deep=new URLSearchParams(location.search).get('scene');if(deep!==null&&Number.isFinite(+deep)){requestAnimationFrame(()=>{introDone=true;go(clamp(+deep),false)});}

