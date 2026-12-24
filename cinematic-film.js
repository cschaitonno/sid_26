(() => {
const TARGET='the perfect reflection: narcissus in the age of ai';
const css = [
'.film-launch-card[hidden]{display:none!important}.film-launch-card{display:flex;align-items:center;justify-content:space-between;gap:18px;margin:32px 0 8px;padding:22px 24px;border:1px solid var(--line);border-radius:7px 18px;background:linear-gradient(120deg,var(--paper),var(--soft));box-shadow:0 14px 40px #0000000b}',
'.film-launch-copy{display:flex;align-items:center;gap:15px}.film-launch-mark{width:48px;height:48px;display:grid;place-items:center;border-radius:50%;background:#17251e;color:#d9c18f;flex:none}.film-launch-copy strong{display:block;font:600 1.2rem Georgia,serif}.film-launch-copy small{display:block;color:var(--muted);font-size:.78rem;margin-top:3px}.film-launch-button{border:0;border-radius:999px;padding:13px 19px;background:var(--ink);color:var(--bg);font-weight:750;cursor:pointer;white-space:nowrap}',
'.film-page{position:fixed!important;inset:0!important;z-index:1000!important;display:none!important;width:100%!important;height:100dvh!important;max-width:none!important;margin:0!important;padding:0!important;background:#080d0d!important;color:#f0eee7!important;overflow:auto!important}.film-page.is-open{display:flex!important;flex-direction:column!important;animation:filmPageIn .5s ease both}@keyframes filmPageIn{from{opacity:0;transform:scale(1.01);filter:blur(4px)}to{opacity:1;transform:none;filter:none}}',
'.film-topbar{height:64px;min-height:64px;display:flex;align-items:center;justify-content:space-between;padding:0 clamp(18px,4vw,58px);border-bottom:1px solid #ffffff16;background:#090f0ed9}.film-brand{font-size:.68rem;letter-spacing:.2em;font-weight:800;color:#d6c49d}.film-back{border:1px solid #ffffff30;border-radius:999px;background:#ffffff08;color:#eee9dd;padding:8px 14px;font-size:.78rem;cursor:pointer}',
'.film-layout{width:min(1600px,100%);margin:auto;flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1.65fr) minmax(300px,.8fr);gap:clamp(22px,4vw,60px);padding:clamp(22px,4vw,58px);align-items:center}.film-visual-column{min-width:0}.film-frame{position:relative;overflow:hidden;aspect-ratio:16/9;width:100%;background:#111b1c;border:1px solid #ffffff1b;box-shadow:0 30px 90px #0008;border-radius:4px 18px}.film-frame canvas{display:block;width:100%;height:100%}.film-frame.scene-transition canvas{animation:filmDissolve .85s both}@keyframes filmDissolve{from{opacity:.12;transform:scale(1.035);filter:blur(5px) brightness(.7)}to{opacity:1;transform:none;filter:none}}.film-frame:after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,#05090950,transparent 22%,transparent 72%,#0509098c),radial-gradient(ellipse at center,transparent 52%,#02060670)}',
'.film-frame-top{position:absolute;z-index:2;top:18px;left:22px;right:22px;display:flex;justify-content:space-between;color:#e6d5ad;font-size:.62rem;letter-spacing:.19em}.film-frame-title{position:absolute;z-index:2;left:clamp(20px,4vw,48px);bottom:clamp(25px,5vw,55px);text-shadow:0 4px 22px #0009}.film-frame-title small{display:block;color:#e0c28b;font-size:.65rem;letter-spacing:.24em}.film-frame-title h2{font:500 clamp(1.8rem,4vw,4.1rem)/1.03 Georgia,serif;letter-spacing:-.04em;margin:10px 0 0;color:#fff9ec}',
'.film-control-row{display:flex;align-items:center;gap:12px;padding:15px 3px 0}.film-control{width:38px;height:38px;border:1px solid #ffffff2b;border-radius:50%;background:#ffffff0a;color:#f1eadc;cursor:pointer}.film-control:hover{background:#ffffff20}.film-progress{height:3px;flex:1;background:#ffffff25;cursor:pointer}.film-progress span{display:block;width:0;height:100%;background:#d5b77b;box-shadow:0 0 12px #d5b77b88}.film-time{font-size:.68rem;color:#aeb7ae;font-variant-numeric:tabular-nums;white-space:nowrap}',
'.film-reading{align-self:center;min-width:0;max-width:560px;padding:12px 0}.film-reading-kicker{color:#d6bd8a;font-size:.65rem;letter-spacing:.2em;text-transform:uppercase}.film-reading h1{font:500 clamp(2rem,3.2vw,3.5rem)/1.08 Georgia,serif;letter-spacing:-.045em;color:#f4efe4;margin:20px 0 24px}.film-reading-rule{height:1px;background:linear-gradient(90deg,#c1a57277,transparent);margin:0 0 25px}.film-paragraph{font:400 clamp(1rem,1.3vw,1.17rem)/1.95 Georgia,serif;color:#d0d4cc;white-space:pre-wrap;overflow-wrap:anywhere;min-height:150px;animation:filmTextIn .6s both}@keyframes filmTextIn{from{opacity:0;transform:translateY(12px);filter:blur(2px)}to{opacity:1;transform:none;filter:none}}',
'.film-scene-count{margin-top:30px;display:flex;justify-content:space-between;color:#88958d;font-size:.68rem;letter-spacing:.12em}.film-scene-dots{display:flex;gap:6px;flex-wrap:wrap;margin-top:13px}.film-scene-dot{width:19px;height:3px;border:0;background:#ffffff25;padding:0;cursor:pointer}.film-scene-dot.is-active{background:#d4b77d}.film-footnote{color:#718077;font-size:.68rem;line-height:1.7;margin-top:26px}.film-finish{display:none;margin-top:24px;color:#d9c18f;font:italic 1rem Georgia,serif}.film-finish.is-visible{display:block}',
'@media(max-width:850px){.film-page{overflow:auto!important}.film-layout{grid-template-columns:1fr;gap:24px;align-items:start;padding:24px 20px 45px}.film-reading{max-width:760px;padding:4px 3px}.film-reading h1{font-size:2.2rem;margin:12px 0 17px}.film-paragraph{min-height:0;font-size:1.02rem;line-height:1.85}.film-frame-title h2{font-size:clamp(1.5rem,6vw,2.6rem)}}',
'@media(max-width:520px){.film-launch-card{align-items:flex-start;flex-direction:column;padding:18px}.film-launch-button{width:100%}.film-layout{padding:18px 13px 34px;gap:18px}.film-frame{border-radius:3px 12px}.film-frame-top{top:11px;left:12px;right:12px;font-size:.53rem}.film-frame-title{left:15px;bottom:18px}.film-control-row{gap:7px;padding-top:10px}.film-control{width:34px;height:34px}.film-time{font-size:.6rem}.film-reading h1{font-size:1.95rem}}',
'@media(prefers-reduced-motion:reduce){.film-page.is-open,.film-paragraph{animation:none!important}}'
].join('\n');
const style=document.createElement('style');style.textContent=css;document.head.append(style);
const page=document.createElement('section');page.className='film-page';page.id='narcissus-film-page';page.setAttribute('aria-label','Cinematic film and synchronized reading');
page.innerHTML='<div class="film-topbar"><span class="film-brand">SIDDHARTH · CINEMATIC ESSAY</span><button class="film-back" type="button">← Back to the essay</button></div><div class="film-layout"><div class="film-visual-column"><div class="film-frame"><canvas></canvas><div class="film-frame-top"><span>AN ESSAY IN MOTION</span><span class="film-counter">01 / 01</span></div><div class="film-frame-title"><small>THE MYTH · THE MIRROR</small><h2 class="film-scene-title">The perfect reflection</h2></div></div><div class="film-control-row"><button class="film-control film-play" type="button">Ⅱ</button><button class="film-control film-prev" type="button">‹</button><button class="film-control film-next" type="button">›</button><div class="film-progress" role="slider" tabindex="0"><span></span></div><span class="film-time">00:00</span></div></div><aside class="film-reading"><div class="film-reading-kicker">THE WRITING · IN THIS SCENE</div><h1 class="film-reading-title">The story behind the reflection</h1><div class="film-reading-rule"></div><p class="film-paragraph"></p><div class="film-scene-count"><span class="film-scene-label">SCENE 01</span><span class="film-total-label">01 SCENES</span></div><div class="film-scene-dots"></div><p class="film-footnote">The original post is preserved. Each passage appears alongside the scene it belongs to.</p><p class="film-finish">The reflection ends. The question remains.</p></aside></div>';
document.body.append(page);
const reader=document.getElementById('article-reader'),titleEl=document.getElementById('reader-title'),bodyEl=document.getElementById('reader-body'),canvas=page.querySelector('canvas'),ctx=canvas.getContext('2d');
let paragraphs=[],scenes=[],current=0,elapsed=0,playing=false,raf=0,last=0,duration=9.5,W=0,H=0,DPR=1,builtFor='';
const $=s=>page.querySelector(s),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),hash=s=>{let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return Math.abs(h)};
function makeScenes(){paragraphs=[...bodyEl.querySelectorAll('p')].map(p=>p.textContent.trim()).filter(Boolean);if(!paragraphs.length)paragraphs=[bodyEl.textContent.trim()].filter(Boolean);scenes=paragraphs.map((text,i)=>({text,seed:hash(text)}));const dots=$('.film-scene-dots');dots.replaceChildren();scenes.forEach((s,i)=>{const b=document.createElement('button');b.className='film-scene-dot';b.type='button';b.setAttribute('aria-label','Go to scene '+(i+1));b.addEventListener('click',()=>go(i,true));dots.append(b)});$('.film-total-label').textContent=String(scenes.length).padStart(2,'0')+' SCENES';current=0;elapsed=0;updateScene()}
function resize(){const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;W=r.width;H=r.height;DPR=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(W*DPR);canvas.height=Math.round(H*DPR);ctx.setTransform(DPR,0,0,DPR,0,0);draw()}
function rand(seed){let x=seed||1;return()=>{x=(x*1664525+1013904223)>>>0;return x/4294967296}}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'#00000000');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}
function hill(points,color){ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(0,H);points.forEach(p=>ctx.lineTo(p[0]*W,p[1]*H));ctx.lineTo(W,H);ctx.closePath();ctx.fill()}
function person(x,y,s,t,modern=false){
 ctx.save();ctx.translate(x,y);ctx.scale(s,s);
 const breathe=Math.sin(t*.75)*1.4,turn=Math.sin(t*.32)*.035,reach=Math.sin(t*.48)*3;
 // Ground shadow
 ctx.fillStyle='#07110f88';ctx.beginPath();ctx.ellipse(0,-2,34,7,0,0,Math.PI*2);ctx.fill();
 // Legs and sandals
 ctx.strokeStyle=modern?'#26343a':'#5b493c';ctx.lineWidth=10;ctx.lineCap='round';
 ctx.beginPath();ctx.moveTo(-8,-42);ctx.quadraticCurveTo(-12,-22,-18,-5);ctx.moveTo(8,-42);ctx.quadraticCurveTo(14,-23,18,-5);ctx.stroke();
 ctx.strokeStyle='#b69a78';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-23,-5);ctx.lineTo(-12,-4);ctx.moveTo(13,-4);ctx.lineTo(24,-4);ctx.stroke();
 // Flowing robe, with separate folds
 ctx.fillStyle=modern?'#27383e':'#b39a79';ctx.beginPath();
 ctx.moveTo(-14,-112);ctx.quadraticCurveTo(-26,-100,-24,-76);ctx.lineTo(-31,-43);ctx.quadraticCurveTo(-15,-34,0,-39);ctx.quadraticCurveTo(17,-34,31,-43);ctx.lineTo(23,-77);ctx.quadraticCurveTo(26,-103,13,-113);ctx.closePath();ctx.fill();
 ctx.fillStyle=modern?'#3e5157':'#d1b995';ctx.beginPath();ctx.moveTo(-4,-109);ctx.quadraticCurveTo(-1,-79,8,-42);ctx.quadraticCurveTo(2,-38,-5,-41);ctx.quadraticCurveTo(-15,-81,-13,-108);ctx.closePath();ctx.fill();
 ctx.strokeStyle=modern?'#9aaba9':'#78644f';ctx.globalAlpha=.6;ctx.lineWidth=1.5;
 for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(i*6,-79);ctx.quadraticCurveTo(i*7+reach,-60,i*9,-43);ctx.stroke()}ctx.globalAlpha=1;
 // Neck and shoulders
 ctx.fillStyle='#c48d6c';ctx.fillRect(-5,-123,10,17);
 ctx.fillStyle=modern?'#34454a':'#a88b6d';ctx.beginPath();ctx.moveTo(-14,-111);ctx.quadraticCurveTo(0,-121,15,-111);ctx.lineTo(23,-98);ctx.quadraticCurveTo(0,-88,-23,-98);ctx.closePath();ctx.fill();
 // Arms, one relaxed, one slowly reaching toward the reflection
 ctx.strokeStyle='#c48d6c';ctx.lineWidth=7;ctx.lineCap='round';
 ctx.beginPath();ctx.moveTo(-15,-104);ctx.quadraticCurveTo(-29,-86,-24,-67);ctx.quadraticCurveTo(-23,-59,-18,-57);ctx.stroke();
 ctx.beginPath();ctx.moveTo(15,-104);ctx.quadraticCurveTo(29,-88,25+reach,-74);ctx.quadraticCurveTo(24+reach,-65,18+reach,-62);ctx.stroke();
 // Face in three-quarter profile
 ctx.save();ctx.rotate(turn);ctx.fillStyle='#d4a17d';ctx.beginPath();ctx.ellipse(0,-137,12,16,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#b97f62';ctx.beginPath();ctx.moveTo(8,-139);ctx.quadraticCurveTo(17,-137,11,-132);ctx.lineTo(7,-130);ctx.fill();
 ctx.fillStyle='#241e1b';ctx.beginPath();ctx.ellipse(5,-140,1.6,1.2,0,0,Math.PI*2);ctx.fill();
 // Hair and curls
 ctx.fillStyle=modern?'#20272a':'#30251f';ctx.beginPath();ctx.moveTo(-12,-139);ctx.quadraticCurveTo(-17,-160,1,-158);ctx.quadraticCurveTo(17,-158,14,-139);ctx.quadraticCurveTo(7,-147,2,-148);ctx.quadraticCurveTo(-5,-146,-12,-139);ctx.fill();
 if(!modern){ctx.strokeStyle='#30251f';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-10,-141);ctx.quadraticCurveTo(-18,-126,-11,-117);ctx.moveTo(11,-142);ctx.quadraticCurveTo(19,-127,13,-116);ctx.stroke()}
 ctx.restore();
 // Soft rim light
 ctx.strokeStyle=modern?'#8db7b1':'#f0d3a4';ctx.globalAlpha=.34;ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(-14,-109);ctx.quadraticCurveTo(-28,-91,-25,-75);ctx.moveTo(-12,-153);ctx.quadraticCurveTo(0,-164,12,-151);ctx.stroke();ctx.globalAlpha=1;
 ctx.restore();
}
function landscape(t,seed){const r=rand(seed),sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#172b38');sky.addColorStop(.42,'#7b716a');sky.addColorStop(.76,'#d0a77c');sky.addColorStop(1,'#263d3a');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);const sx=W*(.72+Math.sin(t*.025)*.025),sy=H*.29;glow(sx,sy,H*.42,'#f2c58b55');ctx.fillStyle='#f0d5a8';ctx.globalAlpha=.8;ctx.beginPath();ctx.arc(sx,sy,H*.065,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;for(let i=0;i<9;i++){const x=((i*W*.19+t*(i%2?3:-2))%(W+180))-80,y=H*(.12+(i%4)*.07);ctx.fillStyle='#e6c9a533';ctx.beginPath();ctx.ellipse(x,y,W*.14,H*.018,0,0,Math.PI*2);ctx.fill()}hill([[0,.59],[.12,.43],[.24,.54],[.39,.37],[.54,.54],[.68,.4],[.83,.53],[1,.41]],'#31413e');hill([[0,.68],[.18,.53],[.31,.65],[.48,.49],[.64,.65],[.8,.5],[1,.66]],'#203532');const hz=H*.57,water=ctx.createLinearGradient(0,hz,0,H);water.addColorStop(0,'#536f70');water.addColorStop(.35,'#263e43');water.addColorStop(1,'#101e27');ctx.fillStyle=water;ctx.fillRect(0,hz,W,H-hz);for(let i=0;i<85;i++){const y=hz+r()*H*.42,x=sx+(r()-.5)*W*.3,ww=(1-(y-hz)/(H-hz))*W*.08+r()*18;ctx.strokeStyle='rgba(242,210,159,'+(r()*.19)+')';ctx.lineWidth=.7+r()*1.3;ctx.beginPath();ctx.moveTo(x-ww,y);ctx.lineTo(x+ww,y);ctx.stroke()}hill([[0,.79],[.13,.75],[.23,.78],[.31,.73],[.44,.81],[.59,.76],[.76,.82],[1,.75]],'#142522');return {sx,hz}}
function city(t,seed){const r=rand(seed),sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#101d2a');sky.addColorStop(.55,'#344b52');sky.addColorStop(1,'#a37d65');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);glow(W*.73,H*.3,H*.5,'#e3b78333');for(let i=0;i<24;i++){const x=i*W/22-Math.sin(t*.18+i*2.3)*3,bw=W*(.018+r()*.035),bh=H*(.17+r()*.4);ctx.fillStyle=i%3?'#17272c':'#23373b';ctx.fillRect(x,H*.68-bh,bw,bh);for(let y=H*.68-bh+9;y<H*.68-5;y+=13)for(let xx=x+5;xx<x+bw-3;xx+=10){ctx.fillStyle='rgba(227,191,139,'+(.15+r()*.35)+')';ctx.fillRect(xx,y,3,4)}}const road=ctx.createLinearGradient(0,H*.67,0,H);road.addColorStop(0,'#354448');road.addColorStop(1,'#10181e');ctx.fillStyle=road;ctx.fillRect(0,H*.67,W,H*.33)}
function forest(t,seed){const r=rand(seed),sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#152c30');sky.addColorStop(.55,'#51645b');sky.addColorStop(1,'#c49a72');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);glow(W*.72,H*.32,H*.45,'#e9c18b55');for(let i=0;i<34;i++){const x=i*W/30+(i%2?Math.sin(t*.15+i)*7:0),wide=4+r()*18;ctx.fillStyle=i%3?'#142522':'#20332b';ctx.fillRect(x,0,wide,H*(.45+r()*.42));ctx.beginPath();ctx.ellipse(x+wide/2,H*(.18+r()*.28),W*(.035+r()*.035),H*(.12+r()*.09),0,0,Math.PI*2);ctx.fill()}const mist=ctx.createLinearGradient(0,H*.42,0,H*.88);mist.addColorStop(0,'#c3c8ae00');mist.addColorStop(1,'#d3c4a344');ctx.fillStyle=mist;ctx.fillRect(0,H*.4,W,H*.5);hill([[0,.83],[.18,.72],[.35,.8],[.53,.68],[.74,.8],[1,.72]],'#172a25')}
function flowerScene(t){const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#1b2b37');sky.addColorStop(.55,'#897767');sky.addColorStop(1,'#253c38');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);glow(W*.72,H*.3,H*.4,'#f0c58a44');ctx.fillStyle='#192d2d';ctx.fillRect(0,H*.72,W,H*.28);for(let i=0;i<8;i++){const x=W*(.48+i*.035),stem=H*(.12+i*.012)+Math.sin(t+i)*3;ctx.strokeStyle='#78936e';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,H*.88);ctx.quadraticCurveTo(x-8,H*.76,x,H*.88-stem);ctx.stroke();const fx=x,fy=H*.88-stem;ctx.fillStyle='#f1e9d6';for(let p=0;p<6;p++){const a=p*Math.PI/3;ctx.beginPath();ctx.ellipse(fx+Math.cos(a)*7,fy+Math.sin(a)*7,5,10,a,0,Math.PI*2);ctx.fill()}ctx.fillStyle='#d6b46c';ctx.beginPath();ctx.arc(fx,fy,4,0,Math.PI*2);ctx.fill()}for(let i=0;i<25;i++){const x=(i*67+t*3)%W,y=H*(.65+(i%6)*.045);ctx.strokeStyle='#d7c49b22';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+12,y);ctx.stroke()}}
function draw(){
 if(!W||!H||!scenes.length)return;
 const sc=scenes[current],t=elapsed+current*duration,text=sc.text.toLowerCase();
 ctx.clearRect(0,0,W,H);
 const myth=text.includes('narcissus')||text.includes('nemesis')||text.includes('goddess')||text.includes('myth')||text.includes('youth')||text.includes('beauty');
 const mirror=text.includes('reflection')||text.includes('mirror')||text.includes('image')||text.includes('ideal')||text.includes('perfect');
 const ai=text.includes('artificial intelligence')||text.includes(' ai ')||text.includes('designed to echo')||text.includes('validation')||text.includes('solitude')||text.includes('arrogance');
 const flower=text.includes('flower')||text.includes('death')||text.includes('narcissus of our');
 const modern=ai||text.includes('man is mad')||text.includes('human nature')||text.includes('reality');
 const camera=1+Math.sin(t*.12)*.012;
 ctx.save();ctx.translate(W/2,H/2);ctx.scale(camera,camera);ctx.translate(-W/2,-H/2);
 let env;
 if(ai||modern){city(t,sc.seed);person(W*.28,H*.91,.98,t,true);
   // A glowing screen, layered glass and living feedback rings
   const x=W*.67,y=H*.17,w=W*.16,h=H*.53;
   ctx.save();ctx.shadowColor='#8fe2d0';ctx.shadowBlur=34;ctx.fillStyle='#050d12';ctx.strokeStyle='#a9d6c8';ctx.lineWidth=2;
   ctx.beginPath();ctx.roundRect(x,y,w,h,18);ctx.fill();ctx.stroke();ctx.shadowBlur=0;
   const screen=ctx.createLinearGradient(x,y,x+w,y+h);screen.addColorStop(0,'#345f60');screen.addColorStop(.55,'#122b34');screen.addColorStop(1,'#07131b');ctx.fillStyle=screen;ctx.fillRect(x+5,y+7,w-10,h-14);
   glow(x+w/2,y+h*.38,w*.65,'#9de6d244');
   ctx.strokeStyle='#a4e1d2aa';ctx.lineWidth=1;for(let i=0;i<5;i++){const rr=9+i*12+Math.sin(t*1.7+i)*2;ctx.beginPath();ctx.arc(x+w/2,y+h*.4,rr,0,Math.PI*2);ctx.stroke()}
   ctx.fillStyle='#e1f2e9';ctx.font='600 10px system-ui';ctx.textAlign='center';ctx.fillText('YOU',x+w/2,y+h*.78);ctx.restore();
   // Fine streams of data drift toward the screen
   for(let i=0;i<34;i++){const p=(t*.11+i/34)%1,xp=W*(.28+p*.37),yp=H*(.34+Math.sin(i*2.4+t*.7)*.2);ctx.fillStyle='rgba(145,224,207,'+(1-p)*.5+')';ctx.beginPath();ctx.arc(xp,yp,1.1+(i%3)*.5,0,Math.PI*2);ctx.fill()}
 }else if(flower){flowerScene(t)}
 else if(myth&&!mirror){forest(t,sc.seed);person(W*(.34+Math.sin(t*.22)*.012),H*.91,1.03,t,false)}
 else {
   env=landscape(t,sc.seed);
   // Narcissus kneels at the water, the figure is reflected beneath the surface
   const x=W*(.4+Math.sin(t*.19)*.008),y=H*.91;
   person(x,y,1.03,t,false);
   ctx.save();ctx.beginPath();ctx.rect(0,H*.58,W,H*.42);ctx.clip();
   ctx.translate(0,H*1.82);ctx.scale(1,-1);ctx.globalAlpha=.26;
   person(x,y,1.03,t,false);ctx.restore();
   // Reflected light and ripples travel across the surface
   for(let i=0;i<11;i++){const phase=(t*.17+i/11)%1,rx=W*(.03+phase*.19),ry=H*(.006+phase*.022),alpha=(1-phase)*.25;ctx.strokeStyle='rgba(222,205,171,'+alpha+')';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(x+Math.sin(t*.3+i)*W*.012,H*.62+i%3*H*.012,rx,ry,0,0,Math.PI*2);ctx.stroke()}
   // Water caustics
   for(let i=0;i<34;i++){const xx=(i*47+t*8)%W,yy=H*(.68+(i%8)*.035);ctx.strokeStyle='rgba(175,211,199,.12)';ctx.beginPath();ctx.moveTo(xx,yy);ctx.quadraticCurveTo(xx+12,yy-2,xx+25,yy);ctx.stroke()}
 }
 // Foreground foliage creates depth and a moving camera-like frame
 if(!modern&&!ai){for(let i=0;i<12;i++){const side=i%2,xx=side?W-(i*W*.055+18):i*W*.055,yy=H*(.18+(i%5)*.13)+Math.sin(t*.55+i)*5;ctx.save();ctx.translate(xx,yy);ctx.rotate((side?1:-1)*(.35+Math.sin(t*.25+i)*.05));ctx.fillStyle=i%3?'#10241f':'#243b30';ctx.beginPath();ctx.ellipse(0,0, W*.035,H*.012,.3,0,Math.PI*2);ctx.fill();ctx.restore()}}
 // Moving motes, drifting mist and subtle film grain
 const r=rand(sc.seed+19);
 for(let i=0;i<90;i++){const x=(r()*W+t*(2+r()*8))%(W+4),y=(r()*H+t*(i%2?1.2:-.5))%H;ctx.fillStyle='rgba(245,224,188,'+(.08+r()*.25)+')';ctx.beginPath();ctx.arc(x,y,.45+r()*1.45,0,Math.PI*2);ctx.fill()}
 const mist=ctx.createLinearGradient(0,H*.48,0,H);mist.addColorStop(0,'#d4c5a000');mist.addColorStop(1,'#c4c6ad12');ctx.fillStyle=mist;ctx.fillRect(0,H*.48,W,H*.52);
 const v=ctx.createRadialGradient(W*.5,H*.48,H*.1,W*.5,H*.48,H*.8);v.addColorStop(0,'#00000000');v.addColorStop(1,'#030809b8');ctx.fillStyle=v;ctx.fillRect(0,0,W,H);
 ctx.restore();
}
function heading(i){return ['The myth begins','The water remembers','The beautiful stranger','A perfect image','The modern mirror','The artificial reflection','The question beneath it'][i]||'The reflection · '+String(i+1).padStart(2,'0')}
function updateScene(){if(!scenes.length)return;const frame=$('.film-frame');frame.classList.remove('scene-transition');void frame.offsetWidth;frame.classList.add('scene-transition');window.setTimeout(()=>frame.classList.remove('scene-transition'),900);$('.film-counter').textContent=String(current+1).padStart(2,'0')+' / '+String(scenes.length).padStart(2,'0');$('.film-scene-title').textContent=heading(current);$('.film-reading-title').textContent=heading(current);const p=$('.film-paragraph');p.classList.remove('is-changing');void p.offsetWidth;p.textContent=scenes[current].text;p.classList.add('is-changing');$('.film-scene-label').textContent='SCENE '+String(current+1).padStart(2,'0');[...$('.film-scene-dots').children].forEach((d,i)=>d.classList.toggle('is-active',i===current));$('.film-finish').classList.remove('is-visible');sync();draw()}
function fmt(n){return String(Math.floor(n/60)).padStart(2,'0')+':'+String(Math.floor(n%60)).padStart(2,'0')}
function sync(){const total=scenes.length*duration,p=(current*duration+elapsed)/Math.max(1,total);$('.film-progress span').style.width=(p*100)+'%';$('.film-time').textContent=fmt(current*duration+elapsed)+' / '+fmt(total);$('.film-play').textContent=playing?'Ⅱ':'▶';$('.film-prev').disabled=current===0&&elapsed===0}
function pause(){playing=false;last=0;cancelAnimationFrame(raf);sync()}
function go(i,auto=false){current=clamp(i,0,scenes.length-1);elapsed=0;updateScene();if(auto||playing)play();else pause()}
function tick(now){if(!playing)return;if(!last)last=now;elapsed+=Math.min(.08,(now-last)/1000);last=now;if(elapsed>=duration){if(current<scenes.length-1){current++;elapsed=0;updateScene()}else{elapsed=duration;playing=false;$('.film-finish').classList.add('is-visible')}}draw();sync();if(playing)raf=requestAnimationFrame(tick)}
function play(){if(!scenes.length)return;if(current===scenes.length-1&&elapsed>=duration){current=0;elapsed=0;updateScene()}playing=true;last=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(tick);sync()}
function open(){if(!bodyEl.textContent.trim())return;if(builtFor!==titleEl.textContent.trim()){builtFor=titleEl.textContent.trim();makeScenes()}page.classList.add('is-open');page.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';requestAnimationFrame(()=>{resize();play()})}
function close(){pause();page.classList.remove('is-open');page.setAttribute('aria-hidden','true');document.body.style.overflow=''}
const launch=document.createElement('section');launch.className='film-launch-card';launch.innerHTML='<div class="film-launch-copy"><span class="film-launch-mark">▶</span><div><strong>Enter the story</strong><small>A cinematic film with the original writing, scene by scene.</small></div></div><button class="film-launch-button" type="button">Watch the film ↗</button>';launch.hidden=true;launch.querySelector('button').addEventListener('click',open);reader.append(launch);
$('.film-back').addEventListener('click',close);$('.film-play').addEventListener('click',()=>playing?pause():play());$('.film-prev').addEventListener('click',()=>go(current-1));$('.film-next').addEventListener('click',()=>go(current+1,true));
$('.film-progress').addEventListener('click',e=>{const r=e.currentTarget.getBoundingClientRect(),p=clamp((e.clientX-r.left)/r.width,0,1),v=p*scenes.length*duration;go(Math.min(scenes.length-1,Math.floor(v/duration)));elapsed=v-current*duration;draw();sync()});
$('.film-progress').addEventListener('keydown',e=>{if(e.key==='ArrowRight')go(current+1);if(e.key==='ArrowLeft')go(current-1)});
document.addEventListener('keydown',e=>{if(!page.classList.contains('is-open'))return;if(e.key==='Escape')close();if(e.key===' '&& !/INPUT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();playing?pause():play()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});window.addEventListener('resize',resize,{passive:true});
function updateLaunch(){const title=titleEl.textContent.trim().toLowerCase();const body=bodyEl.textContent.trim().toLowerCase();const match=title.includes('narcissus')||title.includes('perfect reflection')||(body.includes('narcissus')&&body.includes('reflection'));launch.hidden=!match;if(!match&&page.classList.contains('is-open'))close()}const observer=new MutationObserver(updateLaunch);observer.observe(titleEl,{childList:true,characterData:true,subtree:true});observer.observe(bodyEl,{childList:true,characterData:true,subtree:true});updateLaunch();
})();