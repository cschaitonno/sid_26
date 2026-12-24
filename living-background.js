/* Touch-first, adaptive living atmosphere for SIDDHARTH. */
(() => {
  if (window.__siddharthAtmosphere) return;
  window.__siddharthAtmosphere = true;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const coarse = window.matchMedia('(pointer: coarse)');
  const canvas = document.createElement('canvas');
  canvas.className = 'living-atmosphere';
  canvas.setAttribute('aria-hidden','true');
  const style = document.createElement('style');
  style.textContent = `
    .living-atmosphere{position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;display:block;contain:strict;opacity:.72}
    body>header,body>main,body>footer{position:relative;z-index:1}
    body>header{z-index:21}
    @media(max-width:760px){.living-atmosphere{opacity:.62}}
    @media(prefers-reduced-motion:reduce){.living-atmosphere{opacity:.22}}
  `;
  document.head.append(style);
  document.body.prepend(canvas);
  const ctx=canvas.getContext('2d',{alpha:true,desynchronized:true});
  if(!ctx){canvas.remove();style.remove();return;}
  const s={w:0,h:0,dpr:1,dots:[],raf:0,last:0,time:0,visible:!document.hidden,
    touch:coarse.matches,reduce:reduced.matches,low:false,p:{x:-999,y:-999,power:0,down:false},
    ripples:[],accent:'#477b68',gold:'#b9945c',dark:false};
  const rand=(a,b)=>a+Math.random()*(b-a);
  function theme(){
    const c=getComputedStyle(document.documentElement);
    s.accent=c.getPropertyValue('--accent').trim()||'#477b68';
    s.gold=c.getPropertyValue('--gold').trim()||'#b9945c';
    s.dark=document.documentElement.dataset.theme==='dark';
  }
  function resize(){
    s.w=innerWidth;s.h=innerHeight;
    const mem=Number(navigator.deviceMemory||4),cores=Number(navigator.hardwareConcurrency||4);
    s.low=mem<=2||cores<=4;
    s.dpr=Math.min(devicePixelRatio||1,s.low?1:(s.touch?1.3:1.6));
    canvas.width=Math.round(s.w*s.dpr);canvas.height=Math.round(s.h*s.dpr);
    ctx.setTransform(s.dpr,0,0,s.dpr,0,0);
    const n=s.reduce?0:(s.touch?(s.low?12:22):(s.low?25:46));
    s.dots=Array.from({length:n},()=>({x:rand(0,s.w),y:rand(0,s.h),vx:rand(-.15,.15),vy:rand(-.13,.13),r:rand(1,2),gold:Math.random()<.15,phase:rand(0,7)}));
  }
  function pointer(x,y,down){
    s.p.x=x;s.p.y=y;s.p.down=down;s.p.power=down?1:.7;
  }
  function ripple(x,y){
    if(!s.reduce&&s.ripples.length<3)s.ripples.push({x,y,r:2,a:.32});
  }
  if(window.PointerEvent){
    addEventListener('pointermove',e=>{
      if(e.pointerType==='mouse'||e.pointerType==='pen'||e.pointerType==='touch')pointer(e.clientX,e.clientY,e.pointerType!=='mouse'&&e.buttons>0);
    },{passive:true});
    addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'){pointer(e.clientX,e.clientY,true);ripple(e.clientX,e.clientY);}},{passive:true});
    const release=e=>{if(e.pointerType!=='mouse')s.p.down=false;};
    addEventListener('pointerup',release,{passive:true});addEventListener('pointercancel',release,{passive:true});
  }else{
    addEventListener('touchstart',e=>{const t=e.touches[0];if(t){pointer(t.clientX,t.clientY,true);ripple(t.clientX,t.clientY);}},{passive:true});
    addEventListener('touchmove',e=>{const t=e.touches[0];if(t)pointer(t.clientX,t.clientY,true);},{passive:true});
    addEventListener('touchend',()=>{s.p.down=false;},{passive:true});
  }
  function frame(now){
    if(!s.visible){s.raf=0;return;}
    const step=s.low?50:(s.touch?34:25);
    if(now-s.last<step){s.raf=requestAnimationFrame(frame);return;}
    const dt=Math.min(2,(now-(s.last||now))/16.67);s.last=now;s.time+=dt*.004;
    const w=s.w,h=s.h;ctx.clearRect(0,0,w,h);
    if(!s.reduce){
      const x=w*(.2+Math.sin(s.time*.7)*.07),y=h*(.2+Math.cos(s.time*.5)*.07);
      const g=ctx.createRadialGradient(x,y,0,x,y,Math.max(w,h)*.65);
      g.addColorStop(0,s.dark?'rgba(75,150,110,.12)':'rgba(71,123,104,.075)');g.addColorStop(1,'transparent');
      ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
      const x2=w*(.8+Math.cos(s.time*.45)*.06),y2=h*(.75+Math.sin(s.time*.6)*.06);
      const g2=ctx.createRadialGradient(x2,y2,0,x2,y2,Math.max(w,h)*.48);
      g2.addColorStop(0,'rgba(185,148,92,.05)');g2.addColorStop(1,'transparent');
      ctx.fillStyle=g2;ctx.fillRect(0,0,w,h);
    }
    if(s.p.power>.01){
      const radius=s.touch?155:205;
      const g=ctx.createRadialGradient(s.p.x,s.p.y,0,s.p.x,s.p.y,radius);
      g.addColorStop(0,s.dark?'rgba(110,177,139,.17)':'rgba(71,123,104,.13)');
      g.addColorStop(.45,s.dark?'rgba(110,177,139,.05)':'rgba(71,123,104,.04)');g.addColorStop(1,'transparent');
      ctx.globalAlpha=s.p.power;ctx.fillStyle=g;ctx.fillRect(s.p.x-radius,s.p.y-radius,radius*2,radius*2);ctx.globalAlpha=1;
      s.p.power*=s.p.down?.985:.96;
    }
    const max=s.touch?94:126;
    for(let i=0;i<s.dots.length;i++){
      const a=s.dots[i];
      if(!s.reduce){
        a.phase+=.004*dt;a.x+=(a.vx+Math.sin(a.phase)*.03)*dt;a.y+=(a.vy+Math.cos(a.phase)*.025)*dt;
        if(a.x<0)a.x=w;if(a.x>w)a.x=0;if(a.y<0)a.y=h;if(a.y>h)a.y=0;
        const dx=a.x-s.p.x,dy=a.y-s.p.y,d=Math.hypot(dx,dy),range=s.touch?116:148;
        if(s.p.power>.03&&d<range){const f=(1-d/range)*(s.p.down?.85:.45);a.x+=dx/Math.max(d,1)*f*2*dt;a.y+=dy/Math.max(d,1)*f*2*dt;}
      }
      for(let j=i+1;j<s.dots.length;j++){
        const b=s.dots[j],dx=a.x-b.x,dy=a.y-b.y,d2=dx*dx+dy*dy;
        if(d2<max*max){const alpha=(1-Math.sqrt(d2)/max)*(s.dark?.17:.11);
          ctx.strokeStyle=(a.gold||b.gold)?'rgba(185,148,92,'+alpha*.7+')':(s.dark?'rgba(145,188,165,':'rgba(71,123,104,')+alpha+')';
          ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}
      }
      if(s.p.power>.03){const d=Math.hypot(a.x-s.p.x,a.y-s.p.y);if(d<max*1.2){ctx.strokeStyle=s.dark?'rgba(145,188,165,.2)':'rgba(71,123,104,.15)';ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(s.p.x,s.p.y);ctx.stroke();}}
      ctx.beginPath();ctx.arc(a.x,a.y,a.r,0,Math.PI*2);
      ctx.fillStyle=a.gold?(s.dark?'rgba(208,170,112,.5)':'rgba(185,148,92,.4)'):(s.dark?'rgba(145,188,165,.5)':'rgba(71,123,104,.36)');ctx.fill();
    }
    for(let i=s.ripples.length-1;i>=0;i--){const r=s.ripples[i];r.r+=s.touch?2:2.5;r.a*=.955;
      ctx.beginPath();ctx.arc(r.x,r.y,r.r,0,Math.PI*2);ctx.strokeStyle=s.dark?'rgba(145,188,165,'+r.a+')':'rgba(71,123,104,'+r.a+')';ctx.lineWidth=1;ctx.stroke();
      if(r.a<.012)s.ripples.splice(i,1);}
    s.raf=requestAnimationFrame(frame);
  }
  function start(){if(!s.raf&&s.visible&&!s.reduce){s.last=0;s.raf=requestAnimationFrame(frame);}}
  function stop(){if(s.raf)cancelAnimationFrame(s.raf);s.raf=0;}
  function refresh(){s.touch=coarse.matches;s.reduce=reduced.matches;theme();resize();if(s.reduce)stop();else start();}
  theme();resize();start();
  addEventListener('resize',resize,{passive:true});
  document.addEventListener('visibilitychange',()=>{s.visible=!document.hidden;s.visible?start():stop();});
  new MutationObserver(theme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  [reduced,coarse].forEach(q=>q.addEventListener?q.addEventListener('change',refresh):q.addListener(refresh));
})();
