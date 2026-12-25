/* Scientific cosmic-evolution background for SIDDHARTH.
   Additive canvas layer only: existing page content and interactions remain untouched. */
(() => {
  if (window.__sidCosmicEvolutionV2) return;
  window.__sidCosmicEvolutionV2 = true;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.className = 'cosmic-evolution-background';
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;display:block;contain:strict;opacity:.94;';
  document.body.prepend(canvas);

  const style = document.createElement('style');
  style.textContent = `
    body>header,body>main,body>footer{position:relative;z-index:1}
    body>header{z-index:21}
    @media(max-width:760px){.cosmic-evolution-background{opacity:.82}}
    @media(prefers-reduced-motion:reduce){.cosmic-evolution-background{opacity:.34}}
  `;
  document.head.append(style);

  const ctx = canvas.getContext('2d', { alpha: true, desynchronized: true });
  if (!ctx) { canvas.remove(); style.remove(); return; }

  const rand = (a,b) => a + Math.random() * (b-a);
  const clamp = v => Math.max(0,Math.min(1,v));
  const ease = (a,b,x) => { const t=clamp((x-a)/(b-a)); return t*t*(3-2*t); };
  const mix = (a,b,t) => a+(b-a)*t;
  const S = {
    w:0,h:0,dpr:1,started:performance.now(),last:0,raf:0,
    visible:!document.hidden,reduced:reducedMotion.matches,dark:false,
    stars:[],particles:[],dust:[],pointer:{x:-1000,y:-1000,active:false}
  };

  const C = {
    blue:'rgba(112,151,190,ALPHA)',
    cyan:'rgba(119,188,190,ALPHA)',
    gold:'rgba(224,178,116,ALPHA)',
    pale:'rgba(245,232,205,ALPHA)',
    violet:'rgba(143,126,185,ALPHA)'
  };

  function glow(x,y,r,color,a) {
    if (r<=0 || a<=0) return;
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color.replace('ALPHA',String(a)));
    g.addColorStop(.28,color.replace('ALPHA',String(a*.34)));
    g.addColorStop(1,color.replace('ALPHA','0'));
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
  }

  function resize() {
    S.w=innerWidth;S.h=innerHeight;
    const mobile=matchMedia('(max-width:760px)').matches;
    const weak=(navigator.deviceMemory||4)<=2||(navigator.hardwareConcurrency||4)<=4;
    S.dpr=Math.min(devicePixelRatio||1,weak?1:mobile?1.2:1.5);
    canvas.width=Math.round(S.w*S.dpr);canvas.height=Math.round(S.h*S.dpr);
    ctx.setTransform(S.dpr,0,0,S.dpr,0,0);
    S.stars=Array.from({length:mobile?65:105},()=>({
      x:rand(0,S.w),y:rand(0,S.h),r:rand(.35,1.25),
      a:rand(.12,.5),p:rand(0,7),warm:Math.random()<.16
    }));
    S.particles=Array.from({length:mobile?95:165},(_,i)=>({
      x:rand(0,S.w),y:rand(0,S.h),r:rand(.65,2.0),
      angle:rand(0,Math.PI*2),speed:rand(.25,1.2),
      kind:i%5,phase:rand(0,7)
    }));
    S.dust=Array.from({length:mobile?150:260},()=>({
      angle:rand(0,Math.PI*2),radius:rand(.06,1),size:rand(.45,1.65),
      speed:rand(.12,.55),phase:rand(0,7)
    }));
  }

  function drawStars(time,moving=true) {
    for(const s of S.stars) {
      const pulse=moving?.76+.24*Math.sin(time*.55+s.p):.84;
      ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);
      ctx.fillStyle=s.warm?`rgba(225,184,128,${s.a*pulse})`:`rgba(170,195,211,${s.a*pulse})`;
      ctx.fill();
    }
  }

  function stageExpansion(p,time) {
    const x=S.w*.5,y=S.h*.49, max=Math.hypot(S.w,S.h)*.7;
    const radius=2+max*ease(0,.16,p);
    const fade=1-ease(.18,.27,p);
    glow(x,y,Math.max(85,radius*.72),C.gold,.29*fade);
    for(let i=0;i<5;i++){
      const r=radius*(.2+i*.19);
      ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
      ctx.strokeStyle=`rgba(190,208,215,${.27*fade})`;
      ctx.lineWidth=1;ctx.stroke();
    }
    glow(x,y,25+95*(1-ease(0,.2,p)),C.pale,.88*fade);
  }

  function stagePlasma(p,time) {
    const amount=ease(.105,.17,p)*(1-ease(.245,.31,p));
    if(!amount)return;
    const cx=S.w*.5,cy=S.h*.49;
    const spread=Math.min(S.w,S.h)*(.08+.42*ease(.11,.29,p));
    glow(cx,cy,spread*1.8,C.violet,.25*amount);
    for(let i=0;i<S.particles.length;i++){
      const q=S.particles[i],a=q.angle+time*q.speed*.24;
      const rr=spread*(.16+((i*37)%101)/101);
      const x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr*.72;
      const col=q.kind===0?C.gold:q.kind===1?C.violet:q.kind===2?C.cyan:C.blue;
      glow(x,y,q.r*7,col,amount*.27);
      ctx.beginPath();ctx.arc(x,y,q.r,0,Math.PI*2);
      ctx.fillStyle=col.replace('ALPHA',String(amount*.8));ctx.fill();
      if(i%13===0){
        ctx.beginPath();ctx.moveTo(x-5,y);ctx.lineTo(x+5,y);
        ctx.strokeStyle=`rgba(206,216,220,${amount*.22})`;ctx.stroke();
      }
    }
  }

  function stageNucleiAtoms(p,time) {
    const nuclei=ease(.245,.31,p)*(1-ease(.355,.405,p));
    const atoms=ease(.345,.405,p)*(1-ease(.48,.53,p));
    const cx=S.w*.5,cy=S.h*.49;
    if(nuclei>0){
      for(let i=0;i<12;i++){
        const a=i*Math.PI*2/12+time*.025;
        const x=cx+Math.cos(a)*Math.min(S.w,S.h)*.2;
        const y=cy+Math.sin(a)*Math.min(S.w,S.h)*.14;
        glow(x,y,13,C.gold,nuclei*.22);
        ctx.beginPath();ctx.arc(x,y,2.1,0,Math.PI*2);
        ctx.fillStyle=`rgba(245,218,173,${nuclei*.8})`;ctx.fill();
      }
    }
    if(atoms>0){
      const positions=[
        [S.w*.32,S.h*.43],[S.w*.5,S.h*.58],[S.w*.68,S.h*.39],
        [S.w*.43,S.h*.28],[S.w*.61,S.h*.7]
      ];
      positions.forEach(([x,y],i)=>{
        const r=17+(i%2)*4;
        glow(x,y,r*3,C.cyan,atoms*.16);
        ctx.beginPath();ctx.ellipse(x,y,r,r*.62,time*.03+i,0,Math.PI*2);
        ctx.strokeStyle=`rgba(156,193,204,${atoms*.27})`;ctx.lineWidth=1;ctx.stroke();
        glow(x,y,5,C.gold,atoms*.3);
        /* Soft electron probability cloud, not a classical planetary orbit. */
        for(let j=0;j<9;j++){
          const a=j*2.399+i;
          const rr=r*(.3+.65*((j*7%9)/9));
          const ex=x+Math.cos(a)*rr,ey=y+Math.sin(a)*rr*.62;
          ctx.beginPath();ctx.arc(ex,ey,1.1,0,Math.PI*2);
          ctx.fillStyle=`rgba(194,221,224,${atoms*.38})`;ctx.fill();
        }
      });
      glow(S.w*.5,S.h*.48,Math.min(S.w,S.h)*.5,C.blue,atoms*.055);
    }
  }

  function stageDarkAges(p,time) {
    const amount=ease(.45,.52,p)*(1-ease(.62,.69,p));
    if(!amount)return;
    const cx=S.w*.5,cy=S.h*.5;
    const drift=Math.sin(time*.08)*18;
    glow(cx-S.w*.2+drift,cy,Math.min(S.w,S.h)*.42,C.blue,amount*.24);
    glow(cx+S.w*.19-drift,cy-S.h*.12,Math.min(S.w,S.h)*.38,C.violet,amount*.2);
    /* Gravity gathers diffuse hydrogen-helium gas into filaments and knots. */
    ctx.save();ctx.globalAlpha=amount*.48;ctx.lineWidth=1;
    for(let i=0;i<7;i++){
      const x=S.w*(.12+i*.12)+drift*(i%2?1:-1);
      ctx.beginPath();ctx.moveTo(x-S.w*.08,S.h*(.22+i*.035));
      ctx.bezierCurveTo(x-S.w*.02,S.h*.12,x+S.w*.02,S.h*.86,x+S.w*.1,S.h*.63);
      ctx.strokeStyle=i%2?'rgba(130,166,193,.5)':'rgba(201,174,143,.4)';ctx.stroke();
    }
    ctx.restore();
    for(let i=0;i<18;i++){
      const x=S.w*(.12+((i*29)%73)/100),y=S.h*(.2+((i*47)%65)/100);
      glow(x,y,12,C.blue,amount*.1);
    }
  }

  function stageFirstStars(p,time) {
    const amount=ease(.59,.68,p)*(1-ease(.77,.83,p));
    if(!amount)return;
    const centers=[
      [S.w*.27,S.h*.42,.85],[S.w*.69,S.h*.32,.7],
      [S.w*.56,S.h*.72,.62],[S.w*.42,S.h*.25,.48]
    ];
    centers.forEach(([x,y,k],i)=>{
      const pulse=.84+.16*Math.sin(time*.6+i*1.8);
      glow(x,y,105*k,C.gold,amount*.25);
      glow(x,y,38*k,C.pale,amount*.72*pulse);
      glow(x,y,12*k,C.pale,amount*.72*pulse);
      ctx.beginPath();ctx.arc(x,y,2.2*k,0,Math.PI*2);
      ctx.fillStyle=`rgba(255,242,215,${amount*.95})`;ctx.fill();
    });
  }

  function stageSupernova(p,time) {
    const amount=ease(.75,.81,p)*(1-ease(.875,.93,p));
    if(!amount)return;
    const events=[
      [S.w*.27,S.h*.42,.12],[S.w*.69,S.h*.32,.36],[S.w*.56,S.h*.72,.63]
    ];
    events.forEach(([x,y,offset],i)=>{
      const local=clamp((p-.76-offset*.09)*7);
      if(local<=0)return;
      const ring=12+local*95;
      const fade=(1-local)*amount;
      glow(x,y,ring*2.8,C.gold,fade*.3);
      ctx.beginPath();ctx.arc(x,y,ring,0,Math.PI*2);
      ctx.strokeStyle=`rgba(226,192,151,${fade*.68})`;ctx.lineWidth=1.2;ctx.stroke();
      glow(x,y,12,C.pale,fade*.7);
      for(let j=0;j<22;j++){
        const a=j*Math.PI*2/22+i;
        const rr=ring*(.5+.5*((j*13)%11)/11);
        ctx.beginPath();ctx.arc(x+Math.cos(a)*rr,y+Math.sin(a)*rr,1,0,Math.PI*2);
        ctx.fillStyle=`rgba(202,177,158,${fade*.72})`;ctx.fill();
      }
    });
    glow(S.w*.5,S.h*.5,Math.min(S.w,S.h)*.55,C.gold,amount*.045);
  }

  function stagePlanetaryDisk(p,time,settled=false) {
    const amount=settled?1:ease(.86,.93,p);
    if(!amount)return;
    const cx=S.w*.52,cy=S.h*.49,r=Math.min(S.w,S.h)*.3;
    const rotation=settled?-.12:time*.035;
    glow(cx,cy,r*2.1,C.gold,amount*.25);
    ctx.save();ctx.translate(cx,cy);ctx.rotate(rotation);ctx.scale(1,.34);
    const disk=ctx.createRadialGradient(0,0,3,0,0,r);
    disk.addColorStop(0,'rgba(255,230,185,.66)');
    disk.addColorStop(.1,'rgba(218,176,128,.36)');
    disk.addColorStop(.34,'rgba(129,157,174,.19)');
    disk.addColorStop(.72,'rgba(93,123,155,.08)');
    disk.addColorStop(1,'rgba(90,118,148,0)');
    ctx.fillStyle=disk;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();
    for(let i=0;i<5;i++){
      ctx.beginPath();ctx.ellipse(0,0,r*(.34+i*.13),r*(.34+i*.13),0,0,Math.PI*2);
      ctx.strokeStyle=`rgba(202,183,157,${amount*(.26-i*.025)})`;ctx.lineWidth=1;ctx.stroke();
    }
    /* Dust grains orbit and collide, building progressively larger planetesimals. */
    for(let i=0;i<S.dust.length;i++){
      const d=S.dust[i],a=d.angle+(settled?0:time*d.speed*.12);
      const rr=r*(.18+d.radius*.78);
      const x=Math.cos(a)*rr,y=Math.sin(a)*rr;
      ctx.beginPath();ctx.arc(x,y,d.size*(.6+amount*.5),0,Math.PI*2);
      ctx.fillStyle=i%8===0?`rgba(234,197,151,${amount*.72})`:`rgba(169,190,196,${amount*.5})`;ctx.fill();
    }
    ctx.restore();
    glow(cx,cy,55,C.gold,amount*.45);
    ctx.beginPath();ctx.arc(cx,cy,7,0,Math.PI*2);
    ctx.fillStyle=`rgba(255,230,187,${amount*.9})`;ctx.fill();
  }

  function stagePlanets(p,time,settled=false) {
    const amount=settled?1:ease(.94,.995,p);
    if(!amount)return;
    const cx=S.w*.52,cy=S.h*.49,r=Math.min(S.w,S.h)*.3;
    const rotation=settled?-.12:time*.035;
    const planets=[
      {a:.3,rad:.19,size:2.1,c:'rgba(166,188,190,ALPHA)'},
      {a:2.35,rad:.43,size:3.5,c:'rgba(188,157,124,ALPHA)'},
      {a:4.7,rad:.72,size:4.2,c:'rgba(137,169,184,ALPHA)'}
    ];
    planets.forEach((pl,i)=>{
      const a=pl.a+rotation*(i%2?-.7:1);
      const x=cx+Math.cos(a)*r*pl.rad;
      const y=cy+Math.sin(a)*r*pl.rad*.34;
      glow(x,y,pl.size*6,C.blue,amount*.22);
      ctx.beginPath();ctx.arc(x,y,pl.size,0,Math.PI*2);
      ctx.fillStyle=pl.c.replace('ALPHA',String(amount*.86));ctx.fill();
      ctx.beginPath();ctx.ellipse(cx,cy,r*pl.rad,r*pl.rad*.34,0,0,Math.PI*2);
      ctx.strokeStyle=`rgba(175,190,194,${amount*.11})`;ctx.lineWidth=.7;ctx.stroke();
    });
  }

  function render(now) {
    if(!S.visible){S.raf=0;return;}
    if(!S.reduced&&now-S.last<34){S.raf=requestAnimationFrame(render);return;}
    const moving=!S.reduced;
    const elapsed=moving?(now-S.started)/1000:90;
    const duration=90;
    const p=clamp(elapsed/duration);
    S.last=now;
    ctx.clearRect(0,0,S.w,S.h);

    const bgAlpha=S.dark?.20:.13;
    glow(S.w*.5,S.h*.5,Math.max(S.w,S.h)*.72,C.blue,bgAlpha);
    drawStars(elapsed,moving);

    stageExpansion(p,elapsed);
    stagePlasma(p,elapsed);
    stageNucleiAtoms(p,elapsed);
    stageDarkAges(p,elapsed);
    stageFirstStars(p,elapsed);
    stageSupernova(p,elapsed);
    stagePlanetaryDisk(p,elapsed,p>=1);
    stagePlanets(p,elapsed,p>=1);

    if(moving) S.raf=requestAnimationFrame(render);
    else S.raf=0;
  }

  function start(){
    if(!S.raf&&S.visible&&!S.reduced)S.raf=requestAnimationFrame(render);
    else if(S.reduced)render(performance.now());
  }
  function stop(){if(S.raf)cancelAnimationFrame(S.raf);S.raf=0;}

  function updateTheme(){S.dark=document.documentElement.dataset.theme==='dark';}
  updateTheme();resize();start();
  addEventListener('resize',resize,{passive:true});
  document.addEventListener('visibilitychange',()=>{
    S.visible=!document.hidden;
    if(S.visible)start();else stop();
  });
  const themeObserver=new MutationObserver(updateTheme);
  themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  const motionChanged=()=>{
    S.reduced=reducedMotion.matches;
    if(S.reduced){stop();start();}
    else{S.started=performance.now();start();}
  };
  if(reducedMotion.addEventListener)reducedMotion.addEventListener('change',motionChanged);
  else reducedMotion.addListener(motionChanged);
})();

/* Hero planetary orbits: decorative only, preserving all existing content and layout. */
(() => {
  const hero = document.querySelector('.hero-art');
  if (!hero || hero.querySelector('.sid-hero-orbits')) return;

  const style = document.createElement('style');
  style.textContent = `
    .hero-art{position:relative;isolation:isolate}
    .hero-art>.sid-hero-orbits{position:absolute;inset:0;z-index:0;overflow:hidden;pointer-events:none;border-radius:inherit}
    .hero-art>.sid-hero-orbits~*{position:relative;z-index:1}
    .sid-hero-orbit{position:absolute;display:block;aspect-ratio:1;border:1px solid rgba(145,188,165,.25);border-radius:50%;will-change:transform}
    .sid-hero-orbit.orbit-one{width:clamp(230px,36vw,390px);right:-8%;top:50%;transform:translateY(-50%);animation:sidOrbitSpin 58s linear infinite}
    .sid-hero-orbit.orbit-two{width:clamp(180px,28vw,300px);right:3%;top:50%;border-style:dashed;border-color:rgba(208,170,112,.43);animation:sidOrbitSpin 34s linear infinite}
    .sid-hero-orbit.orbit-three{width:clamp(125px,19vw,205px);right:16%;top:50%;border-color:rgba(145,188,165,.15);animation:sidOrbitSpin 48s linear infinite reverse}
    .sid-hero-planet{position:absolute;left:50%;top:-4px;width:9px;height:9px;margin-left:-4.5px;border-radius:50%;background:#a9d7bd;box-shadow:0 0 8px 2px rgba(145,210,177,.62),0 0 22px 5px rgba(145,210,177,.22)}
    .orbit-two .sid-hero-planet{width:6px;height:6px;top:50%;left:100%;margin:-3px 0 0 -3px;background:#d5b47d;box-shadow:0 0 8px 2px rgba(213,180,125,.7),0 0 19px 4px rgba(213,180,125,.2)}
    .orbit-three .sid-hero-planet{width:5px;height:5px;top:0;left:50%;margin:-2.5px 0 0 -2.5px;background:#d5e6d9;box-shadow:0 0 9px 2px rgba(213,230,217,.55)}
    @keyframes sidOrbitSpin{to{transform:rotate(360deg)}}
    @media(max-width:760px){
      .sid-hero-orbit.orbit-one{width:260px;right:-17%}
      .sid-hero-orbit.orbit-two{width:205px;right:-2%}
      .sid-hero-orbit.orbit-three{width:145px;right:13%}
    }
    @media(prefers-reduced-motion:reduce){
      .sid-hero-orbit.orbit-two,.sid-hero-orbit.orbit-three{animation:none}
    }
  `;
  document.head.append(style);

  const system = document.createElement('div');
  system.className = 'sid-hero-orbits';
  system.setAttribute('aria-hidden','true');
  system.innerHTML = '<span class="sid-hero-orbit orbit-one"><i class="sid-hero-planet"></i></span><span class="sid-hero-orbit orbit-two"><i class="sid-hero-planet"></i></span><span class="sid-hero-orbit orbit-three"><i class="sid-hero-planet"></i></span>';
  hero.prepend(system);
})();
