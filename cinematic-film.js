/* Siddharth — animated cinematic interpretation for the Narcissus post. */
(() => {
 const reader=document.getElementById('article-reader'),title=document.getElementById('reader-title'),body=document.getElementById('reader-body');
 if(!reader||!title||!body)return;
 const target='the perfect reflection: narcissus in the age of ai';
 const scenes=[
  ['The beautiful stranger','AN ANCIENT MYTH','A world that admires the surface'],
  ['The water remembers','THE REFLECTION','A face becomes an obsession'],
  ['A life beside the lake','THE PASSING OF TIME','The world changes. He does not.'],
  ['The ideal self','THE INNER MIRROR','The image becomes more perfect than reality'],
  ['The pursuit','THE MODERN WORLD','A person learns to perform for the mirror'],
  ['The artificial mirror','THE AGE OF AI','A machine reflects what we want to hear'],
  ['Alone with the image','THE FINAL QUESTION','When every reflection agrees, who challenges us?']
 ];
 let built=false,active=false,raf=0,last=0,scene=0,elapsed=0,groups=[];
 const duration=13.5,total=duration*7,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function build(){
  if(built)return;built=true;
  const css='.cinema-entry{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;margin:28px 0;padding:20px;border:1px solid var(--line);border-radius:14px;background:var(--paper)}.cinema-entry strong{font:600 1.2rem Georgia,serif}.cinema-entry small{display:block;color:var(--muted);font-size:.8rem}.cinema-launch{border:0;border-radius:99px;padding:12px 18px;background:var(--ink);color:var(--bg);font-weight:750;cursor:pointer}.cinema-stage{margin:26px 0 32px;background:#090f12;color:#f4efe5;border-radius:17px;overflow:hidden;box-shadow:0 24px 65px #0003}.cinema-stage[hidden],.cinema-writing[hidden]{display:none}.cinema-screen{position:relative;aspect-ratio:16/9;min-height:220px;max-height:68vh}.cinema-screen canvas{width:100%;height:100%;display:block}.cinema-vignette{position:absolute;inset:0;pointer-events:none;background:linear-gradient(#05090b88,transparent 28%,transparent 62%,#05090bd9)}.cinema-top{position:absolute;top:18px;left:22px;right:22px;display:flex;justify-content:space-between;color:#d7c49b;font-size:.65rem;letter-spacing:.18em}.cinema-caption{position:absolute;left:clamp(18px,4vw,42px);bottom:clamp(22px,4vw,40px)}.cinema-caption small{color:#d7b879;letter-spacing:.2em;font-size:.65rem}.cinema-caption h3{font:500 clamp(1.6rem,4vw,3.4rem)/1.05 Georgia,serif;margin:9px 0 5px}.cinema-caption p{font-size:.85rem;color:#e0dbd1;margin:0}.cinema-controls{display:flex;align-items:center;gap:9px;padding:12px 15px;background:#10191b;border-top:1px solid #ffffff20}.cinema-controls button{width:36px;height:34px;border:1px solid #ffffff33;border-radius:8px;background:#ffffff0b;color:#fff;cursor:pointer}.cinema-controls button:disabled{opacity:.3}.cinema-track{height:4px;flex:1;border-radius:9px;background:#ffffff30;overflow:hidden;cursor:pointer}.cinema-track span{display:block;width:0;height:100%;background:#c8a66c}.cinema-clock{font-size:.68rem;color:#d3cec2;white-space:nowrap;font-variant-numeric:tabular-nums}.cinema-writing{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin:0 0 36px}.cinema-writing-label{font-size:.65rem;letter-spacing:.17em;color:var(--accent);font-weight:850;margin-bottom:8px}.cinema-writing-card{border:1px solid var(--line);border-radius:12px;padding:18px;background:var(--paper)}.cinema-writing-card h4{font:600 1.12rem Georgia,serif;margin:0 0 10px}.cinema-writing-card p{margin:0;color:var(--muted);font-size:.88rem;line-height:1.8;white-space:pre-wrap}.cinema-note{font-size:.7rem;color:var(--muted);margin-top:10px}.cinema-stage:fullscreen{border-radius:0;display:flex;flex-direction:column}.cinema-stage:fullscreen .cinema-screen{flex:1;max-height:none;aspect-ratio:auto}@media(max-width:680px){.cinema-writing{grid-template-columns:1fr}.cinema-screen{aspect-ratio:4/3}.cinema-controls{gap:6px;padding:9px}.cinema-controls button{width:32px;height:32px}.cinema-clock{font-size:.6rem}}';
  const style=document.createElement('style');style.textContent=css;document.head.append(style);
  const entry=document.createElement('section');entry.className='cinema-entry';
  entry.innerHTML='<div><strong>A story beyond the page</strong><small>A cinematic interpretation · 7 animated scenes · Original writing preserved</small></div><button class="cinema-launch" type="button">▶ &nbsp; Watch the short film</button>';
  const stage=document.createElement('section');stage.className='cinema-stage';stage.hidden=true;
  stage.innerHTML='<div class="cinema-screen"><canvas></canvas><div class="cinema-vignette"></div><div class="cinema-top"><b>SIDDHARTH · FILM</b><span class="cinema-counter">SCENE 01 / 07</span></div><div class="cinema-caption"><small></small><h3></h3><p></p></div></div><div class="cinema-controls"><button class="play" aria-label="Pause">Ⅱ</button><button class="prev" aria-label="Previous scene">‹</button><button class="next" aria-label="Next scene">›</button><div class="cinema-track" role="slider" tabindex="0" aria-label="Film progress"><span></span></div><span class="cinema-clock">00:00 / 01:34</span><button class="full" aria-label="Fullscreen">⛶</button></div>';
  const writing=document.createElement('section');writing.className='cinema-writing';writing.hidden=true;
  writing.innerHTML='<div><div class="cinema-writing-label">THE SCENE</div><div class="cinema-writing-card"><h4></h4><p class="scene-desc"></p></div></div><div><div class="cinema-writing-label">YOUR ORIGINAL WRITING</div><div class="cinema-writing-card"><p class="original"></p><div class="cinema-note">Displayed verbatim from the published post.</div></div></div>';
  body.parentNode.insertBefore(entry,body);body.parentNode.insertBefore(stage,body);body.parentNode.insertBefore(writing,body);
  const canvas=stage.querySelector('canvas'),ctx=canvas.getContext('2d'),counter=stage.querySelector('.cinema-counter'),cap=stage.querySelector('.cinema-caption'),track=stage.querySelector('.cinema-track'),fill=track.querySelector('span'),clock=stage.querySelector('.cinema-clock');
  let w=0,h=0,dpr=1;
  const paras=()=>[...body.querySelectorAll('p')].map(p=>p.textContent.trim()).filter(Boolean);
  function distribute(){const p=paras();groups=Array.from({length:7},()=>[]);p.forEach((v,i)=>groups[Math.min(6,Math.floor(i*7/Math.max(1,p.length)))].push(v))}
  function resize(){const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;w=r.width;h=r.height;dpr=Math.min(devicePixelRatio||1,1.7);canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);draw()}
  function person(x,y,s,t,modern){
   ctx.save();ctx.translate(x,y);ctx.scale(s,s);const sway=Math.sin(t*1.5)*2,step=active?Math.sin(t*5)*4:0;
   ctx.strokeStyle=modern?'#d2d2c9':'#e1cfaa';ctx.lineWidth=6;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-7,-39);ctx.lineTo(-12+step,-5);ctx.moveTo(7,-39);ctx.lineTo(12-step,-5);ctx.stroke();
   ctx.fillStyle=modern?'#35434b':'#98714d';ctx.beginPath();ctx.moveTo(-17,-88);ctx.quadraticCurveTo(0,-99,17,-88);ctx.lineTo(20,-43);ctx.quadraticCurveTo(0,-34,-20,-43);ctx.closePath();ctx.fill();
   ctx.strokeStyle=modern?'#d7d5cb':'#e2cba4';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-14,-80);ctx.lineTo(-26+sway,-52);ctx.lineTo(-30+sway,-40);ctx.moveTo(14,-80);ctx.lineTo(26-sway,-56);ctx.stroke();
   ctx.fillStyle='#d7aa82';ctx.beginPath();ctx.arc(0,-105,12,0,Math.PI*2);ctx.fill();ctx.fillStyle=modern?'#20292e':'#35271f';ctx.beginPath();ctx.arc(0,-110,13,Math.PI,Math.PI*2);ctx.fill();ctx.restore();
  }
  function draw(){
   if(!w||!h)return;const t=scene*duration+elapsed,ancient=scene<3,modern=scene>=3;
   const sky=ctx.createLinearGradient(0,0,0,h);
   if(ancient){sky.addColorStop(0,'#1c2e3d');sky.addColorStop(.58,scene===2?'#59606a':'#a87a61');sky.addColorStop(1,'#d0a476')}
   else{sky.addColorStop(0,'#080f1b');sky.addColorStop(.62,'#1b3940');sky.addColorStop(1,'#8a725d')}
   ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
   const sx=w*(scene===0?-.2:.72)+Math.sin(t*.16)*9,sy=h*.3;
   const glow=ctx.createRadialGradient(sx,sy,2,sx,sy,h*.48);glow.addColorStop(0,'#edc58a66');glow.addColorStop(1,'#edc58a00');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
   if(ancient){
    ctx.fillStyle='#182b2d';ctx.beginPath();ctx.moveTo(0,h*.68);for(let i=0;i<=8;i++)ctx.lineTo(i*w/8,h*(.48+Math.sin(i*1.7)*.06));ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.fill();
    for(let i=0;i<10;i++){const x=i*w/9;ctx.fillStyle='#102124';ctx.fillRect(x,h*(.35+(i%3)*.05),4,h*.32);ctx.beginPath();ctx.arc(x+2,h*(.35+(i%3)*.05),w*.04,0,7);ctx.fill()}
    const water=ctx.createLinearGradient(0,h*.68,0,h);water.addColorStop(0,'#52717a');water.addColorStop(1,'#101d2a');ctx.fillStyle=water;ctx.fillRect(0,h*.68,w,h*.32);
    for(let i=0;i<26;i++){const x=((i*71+t*16)%(w+80))-40,y=h*(.71+i*.009);ctx.strokeStyle='rgba(224,207,170,.16)';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+18+i%5*7,y);ctx.stroke()}
    const px=scene===0?w*(.12+Math.min(1,elapsed/duration)*.3):w*.43,py=h*.83;
    person(px,py,.72,t,false);
    if(scene>0){ctx.save();ctx.globalAlpha=.3;ctx.translate(0,h*1.7);ctx.scale(1,-1);person(px,py,.72,t,false);ctx.restore();ctx.strokeStyle='#c1d1c655';ctx.beginPath();ctx.moveTo(0,h*.68);ctx.lineTo(w,h*.68);ctx.stroke()}
    if(scene===2){for(let i=0;i<18;i++){ctx.fillStyle='rgba(215,225,212,'+(0.1+i%3*.04)+')';ctx.beginPath();ctx.arc((i*83+t*3)%w,(i*37)%h*.7,1.2,0,7);ctx.fill()}ctx.fillStyle='#eee1bd';ctx.beginPath();ctx.ellipse(w*.53,h*.88,8,4,0,0,7);ctx.fill()}
   }else{
    ctx.fillStyle='#0c1822';ctx.fillRect(0,h*.7,w,h*.3);
    for(let i=0;i<24;i++){const x=i*w/23;ctx.strokeStyle='#9cb9ae22';ctx.beginPath();ctx.moveTo(x,h*.7);ctx.lineTo(x+Math.sin(t+i)*10,h);ctx.stroke()}
    if(scene===3||scene===4){ctx.strokeStyle='#c9b37a33';for(let i=0;i<9;i++){ctx.beginPath();ctx.arc(w*.72,h*.42,20+i*19+Math.sin(t)*2,0,7);ctx.stroke()}}
    person(w*.34,h*.88,.82,t,true);
    const mx=w*.69,my=h*.22,mw=w*.2,mh=h*.55;ctx.fillStyle='#17252d';ctx.strokeStyle='#c5a66e99';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(mx,my,mw,mh,12);ctx.fill();ctx.stroke();
    if(scene<5){ctx.save();ctx.globalAlpha=.7;person(mx+mw/2,my+mh*.9,.38,t,true);ctx.restore()}
    else{const pulse=1+Math.sin(t*2)*.035;ctx.save();ctx.translate(mx+mw/2,my+mh*.48);ctx.scale(pulse,pulse);ctx.strokeStyle='#91d5c6';ctx.shadowColor='#6ad8c5';ctx.shadowBlur=17;for(let i=0;i<4;i++){ctx.beginPath();ctx.arc(0,0,10+i*13+Math.sin(t+i)*2,0,7);ctx.stroke()}ctx.shadowBlur=0;ctx.fillStyle='#d0e9df';ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.fillText('AI',0,4);ctx.restore()}
    if(scene===6){ctx.fillStyle='#d6bd8b';ctx.beginPath();ctx.arc(w*.51,h*.88,5,0,7);ctx.fill();ctx.strokeStyle='#c6a66b';ctx.beginPath();ctx.moveTo(w*.12,h*.9);ctx.lineTo(w*.88,h*.9);ctx.stroke()}
    if(scene>=5){for(let i=0;i<45;i++){ctx.fillStyle='rgba(157,208,199,'+(.1+i%4*.04)+')';ctx.fillRect((i*97)%w,(i*53)%h,1.5,1.5)}}
   }
   const vign=ctx.createRadialGradient(w*.5,h*.48,h*.12,w*.5,h*.48,w*.75);vign.addColorStop(0,'#0000');vign.addColorStop(1,'#03080b99');ctx.fillStyle=vign;ctx.fillRect(0,0,w,h);
  }
  function format(n){return String(Math.floor(n/60)).padStart(2,'0')+':'+String(Math.floor(n%60)).padStart(2,'0')}
  function textScene(){const s=scenes[scene];cap.querySelector('small').textContent=s[1];cap.querySelector('h3').textContent=s[0];cap.querySelector('p').textContent=s[2];counter.textContent='SCENE '+String(scene+1).padStart(2,'0')+' / 07';writing.querySelector('h4').textContent='Scene '+(scene+1)+' · '+s[0];writing.querySelector('.scene-desc').textContent=s[2];writing.querySelector('.original').textContent=groups[scene]?.join('\n\n')||'The original post continues below.'}
  function sync(){const p=(scene*duration+elapsed)/total*100;fill.style.width=p+'%';clock.textContent=format(scene*duration+elapsed)+' / '+format(total);stage.querySelector('.play').textContent=active?'Ⅱ':'▶';stage.querySelector('.prev').disabled=scene===0&&elapsed===0;stage.querySelector('.next').disabled=scene===6&&elapsed>=duration}
  function pause(){active=false;last=0;cancelAnimationFrame(raf);draw();sync()}
  function go(i){scene=Math.max(0,Math.min(6,i));elapsed=0;textScene();draw();sync();if(active){last=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(tick)}}
  function tick(now){if(!active)return;if(!last)last=now;elapsed+=Math.min(.06,(now-last)/1000);last=now;if(elapsed>=duration){if(scene<6){scene++;elapsed=0;textScene()}else{elapsed=duration;active=false;last=0}}draw();sync();if(active)raf=requestAnimationFrame(tick)}
  function play(){if(scene===6&&elapsed>=duration){scene=0;elapsed=0;textScene()}active=true;last=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(tick);sync()}
  entry.querySelector('button').addEventListener('click',()=>{stage.hidden=false;writing.hidden=false;distribute();scene=0;elapsed=0;textScene();resize();stage.scrollIntoView({behavior:reduced?'auto':'smooth',block:'center'});play()});
  stage.querySelector('.play').addEventListener('click',()=>active?pause():play());
  stage.querySelector('.prev').addEventListener('click',()=>go(scene-1));stage.querySelector('.next').addEventListener('click',()=>go(scene+1));
  track.addEventListener('click',e=>{const r=track.getBoundingClientRect(),p=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),v=p*total;scene=Math.min(6,Math.floor(v/duration));elapsed=v-scene*duration;textScene();draw();sync()});
  stage.querySelector('.full').addEventListener('click',async()=>{try{if(!document.fullscreenElement)await stage.requestFullscreen();else await document.exitFullscreen()}catch{}});
  document.addEventListener('fullscreenchange',()=>requestAnimationFrame(resize));window.addEventListener('resize',resize,{passive:true});document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  reader.querySelector('#back-to-thoughts')?.addEventListener('click',()=>{pause();stage.hidden=true;writing.hidden=true});
  textScene();resize();sync();
 }
 function check(){const match=title.textContent.trim().toLowerCase()===target;if(match){build();reader.querySelector('.cinema-entry').hidden=false}else if(built){const e=reader.querySelector('.cinema-entry'),s=reader.querySelector('.cinema-stage'),v=reader.querySelector('.cinema-writing');e.hidden=true;s.hidden=true;v.hidden=true;active=false;cancelAnimationFrame(raf)}}
 new MutationObserver(check).observe(title,{childList:true,characterData:true,subtree:true});new MutationObserver(check).observe(reader,{attributes:true,attributeFilter:['hidden']});check();
})();