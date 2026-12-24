/* Motion layer: restrained, theme-aware interactions */
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const style = document.createElement('style');
  style.textContent = `
    .site-ambient { position:fixed; inset:auto -12vw -28vw auto; width:min(62vw,720px); aspect-ratio:1; border-radius:50%; pointer-events:none; z-index:-1; background:radial-gradient(circle,color-mix(in srgb,var(--accent) 13%,transparent),transparent 68%); filter:blur(18px); opacity:.7; animation:ambientDrift 22s ease-in-out infinite alternate; }
    @keyframes ambientDrift { from { transform:translate3d(0,0,0) scale(.92) } to { transform:translate3d(-8vw,-5vh,0) scale(1.12) } }
    @keyframes revealUp { from { opacity:0; transform:translateY(22px) } to { opacity:1; transform:translateY(0) } }
    @keyframes pageEnter { from { opacity:0; transform:translateY(9px) } to { opacity:1; transform:translateY(0) } }
    @keyframes softGlow { 0%,100% { box-shadow:0 0 0 0 color-mix(in srgb,var(--accent) 0%,transparent) } 50% { box-shadow:0 0 0 7px color-mix(in srgb,var(--accent) 9%,transparent) } }
    .motion-ready [data-motion-reveal] { opacity:0; transform:translateY(22px); transition:opacity .7s ease,transform .7s cubic-bezier(.2,.7,.2,1); }
    .motion-ready [data-motion-reveal].is-visible { opacity:1; transform:translateY(0); }
    .motion-ready .page.active,.motion-ready .home.active { animation:pageEnter .42s ease both; }
    .hero-art { transform-origin:60% 45%; }
    .hero-art .orbit-core { animation:softGlow 4.8s ease-in-out infinite; }
    .thought-card,.choice,.social-link,.project { will-change:transform; }
    .thought-card,.choice,.social-link,.project,.btn,.admin-link { transition-timing-function:cubic-bezier(.2,.7,.2,1); }
    .thought-card:hover,.choice:hover,.social-link:hover,.project:hover { transform:translateY(-5px); }
    .social-link:hover svg { transform:translateY(-2px) rotate(-5deg); }
    .social-link svg { transition:transform .25s ease; }
    .motion-progress { position:sticky; top:0; z-index:25; height:2px; width:100%; background:transparent; pointer-events:none; }
    .motion-progress span { display:block; height:100%; width:0; background:var(--gold); transform-origin:left; }
    .motion-progress[hidden] { display:none; }
    @media(max-width:760px) { .site-ambient { width:95vw; opacity:.48; } .motion-ready [data-motion-reveal] { transform:translateY(14px); } }
    @media(prefers-reduced-motion:reduce) {
      .site-ambient,.hero-art .orbit-core { animation:none!important; }
      .motion-ready [data-motion-reveal],.motion-ready .page.active,.motion-ready .home.active { opacity:1!important; transform:none!important; animation:none!important; transition:none!important; }
      .thought-card,.choice,.social-link,.project,.social-link svg { transition:none!important; }
    }
  `;
  document.head.append(style);
  const ambient = document.createElement('div');
  ambient.className = 'site-ambient';
  ambient.setAttribute('aria-hidden','true');
  document.body.prepend(ambient);
  document.documentElement.classList.add('motion-ready');

  const selectors = ['.journal-home','.explore-home','.closing-note','.about-opening','.about-interest','.about-manifesto','.about-principles-head','.about-principles .principle','.project','.thought-card','.social-link','.article-reader'];
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
  }), {threshold:.08,rootMargin:'0px 0px -35px 0px'}) : null;
  const reveal = () => document.querySelectorAll(selectors.join(',')).forEach(el => {
    if (el.dataset.motionBound) return;
    el.dataset.motionBound = '1';
    el.setAttribute('data-motion-reveal','');
    // Journal cards are inserted into pages that may still be display:none.
    // Reveal them immediately so IntersectionObserver cannot leave a post
    // permanently transparent after navigation on mobile browsers.
    if (el.matches('.thought-card')) {
      el.classList.add('is-visible');
      return;
    }
    if (observer) observer.observe(el); else el.classList.add('is-visible');
  });
  reveal();
  const contentObserver = new MutationObserver(reveal);
  contentObserver.observe(document.querySelector('main') || document.body,{childList:true,subtree:true});

  const progress = document.createElement('div');
  progress.className = 'motion-progress';
  progress.hidden = true;
  progress.setAttribute('aria-hidden','true');
  progress.innerHTML = '<span></span>';
  const reader = document.getElementById('article-reader');
  if (reader) reader.prepend(progress);
  const bar = progress.querySelector('span');
  const updateProgress = () => {
    const active = reader && !reader.hidden;
    progress.hidden = !active;
    if (!active) return;
    const max = Math.max(1,reader.scrollHeight-window.innerHeight);
    const top = Math.max(0,-reader.getBoundingClientRect().top);
    bar.style.width = Math.min(100,Math.max(0,top/max*100))+'%';
  };
  window.addEventListener('scroll',updateProgress,{passive:true});
  window.addEventListener('resize',updateProgress);
  const viewObserver = new MutationObserver(() => { reveal(); requestAnimationFrame(updateProgress); });
  viewObserver.observe(document.body,{attributes:true,attributeFilter:['data-view']});
  document.addEventListener('click',event => {
    if (event.target.closest('[data-view-link]')) requestAnimationFrame(() => reveal());
  });

  /* Site-wide finishing touches: scroll position, quick navigation and gentle depth. */
  const pageProgress = document.createElement('div');
  pageProgress.className = 'site-progress';
  pageProgress.setAttribute('aria-hidden','true');
  pageProgress.innerHTML = '<span></span>';
  document.body.append(pageProgress);
  const pageProgressFill = pageProgress.querySelector('span');

  const quickTop = document.createElement('button');
  quickTop.className = 'quick-top';
  quickTop.type = 'button';
  quickTop.setAttribute('aria-label','Back to top');
  quickTop.title = 'Back to top';
  quickTop.innerHTML = '<span aria-hidden="true">↑</span>';
  document.body.append(quickTop);
  quickTop.addEventListener('click',() => window.scrollTo({top:0,behavior:reduced?'auto':'smooth'}));

  const updateSiteChrome = () => {
    const root = document.documentElement;
    const maxScroll = Math.max(1,root.scrollHeight-window.innerHeight);
    const percent = Math.min(100,Math.max(0,window.scrollY/maxScroll*100));
    pageProgressFill.style.width = percent+'%';
    quickTop.classList.toggle('is-visible',window.scrollY>480);
  };
  window.addEventListener('scroll',updateSiteChrome,{passive:true});
  window.addEventListener('resize',updateSiteChrome);
  updateSiteChrome();

  const nav = document.getElementById('navlinks');
  const menu = document.getElementById('menu');
  document.addEventListener('keydown',event => {
    if (event.key !== 'Escape') return;
    if (nav?.classList.contains('open')) {
      nav.classList.remove('open');
      menu?.setAttribute('aria-expanded','false');
      menu?.focus();
    }
    const articleReader = document.getElementById('article-reader');
    if (articleReader && !articleReader.hidden) document.getElementById('back-to-thoughts')?.click();
  });

  const heroArt = document.querySelector('.home .hero-art');
  if (heroArt && !reduced && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    heroArt.addEventListener('pointermove',event => {
      const rect = heroArt.getBoundingClientRect();
      const x = (event.clientX-rect.left)/rect.width-.5;
      const y = (event.clientY-rect.top)/rect.height-.5;
      heroArt.style.transform = 'perspective(900px) rotateX('+(-y*2.2)+'deg) rotateY('+(x*2.8)+'deg) translateY(-2px)';
    });
    heroArt.addEventListener('pointerleave',() => { heroArt.style.transform = ''; });
  }

  const chromeStyle = document.createElement('style');
  chromeStyle.textContent = `
    .site-progress{position:fixed;z-index:60;top:0;left:0;right:0;height:2px;pointer-events:none;background:transparent}
    .site-progress span{display:block;width:0;height:100%;background:linear-gradient(90deg,var(--accent),var(--gold));box-shadow:0 0 10px color-mix(in srgb,var(--accent) 45%,transparent);transition:width .08s linear}
    .quick-top{position:fixed;z-index:40;right:clamp(16px,3vw,30px);bottom:clamp(18px,3vw,30px);width:45px;height:45px;border:1px solid color-mix(in srgb,var(--accent) 38%,var(--line));border-radius:14px;background:color-mix(in srgb,var(--paper) 90%,transparent);backdrop-filter:blur(12px);color:var(--accent-dark);font-size:1.25rem;font-weight:700;line-height:1;box-shadow:0 8px 24px #0002;cursor:pointer;opacity:0;visibility:hidden;transform:translateY(9px);transition:opacity .22s,transform .22s,visibility .22s,border-color .22s}
    .quick-top.is-visible{opacity:1;visibility:visible;transform:translateY(0)}
    .quick-top:hover{border-color:var(--accent);transform:translateY(-3px)}
    .home .hero-art{transition:transform .22s ease-out}
    @media(max-width:760px){.quick-top{width:41px;height:41px;right:15px;bottom:15px;border-radius:12px}}
    @media(prefers-reduced-motion:reduce){.quick-top,.home .hero-art{transition:none!important}.quick-top:hover{transform:none}}
  `;

  document.head.append(chromeStyle);

  /* Signature atmosphere: a restrained S monogram intro and richer ambient motion. */
  const signatureStyle = document.createElement('style');
  signatureStyle.textContent = `
    .site-ambient{inset:-18vh -12vw auto auto;width:min(70vw,820px);opacity:.52;filter:blur(26px);background:radial-gradient(ellipse at 35% 42%,color-mix(in srgb,var(--accent) 15%,transparent),transparent 62%),radial-gradient(ellipse at 70% 68%,color-mix(in srgb,var(--gold) 8%,transparent),transparent 58%);animation:ambientDrift 26s ease-in-out infinite alternate}
    .site-ambient:before,.site-ambient:after{content:"";position:absolute;display:block;border-radius:50%;pointer-events:none}
    .site-ambient:before{width:42%;aspect-ratio:1;right:8%;top:58vh;background:radial-gradient(circle,color-mix(in srgb,var(--gold) 8%,transparent),transparent 68%);animation:ambientDrift 32s ease-in-out infinite alternate-reverse}
    .site-ambient:after{width:30%;aspect-ratio:1;left:-22vw;top:85vh;background:radial-gradient(circle,color-mix(in srgb,var(--accent) 10%,transparent),transparent 68%);animation:ambientDrift 29s ease-in-out infinite alternate}
    @keyframes signatureIn{0%{opacity:0;transform:translateY(10px) scale(.94);filter:blur(5px)}100%{opacity:1;transform:translateY(0) scale(1);filter:blur(0)}}
    @keyframes signatureSpin{to{transform:rotate(360deg)}}
    @keyframes signatureSweep{0%{transform:translateX(-130%);opacity:0}35%{opacity:.8}100%{transform:translateX(130%);opacity:0}}
    @keyframes signatureOut{to{opacity:0;visibility:hidden}}
    .signature-loader{position:fixed;inset:0;z-index:1000;display:grid;place-items:center;background:var(--bg);color:var(--ink);transition:opacity .55s ease,visibility .55s ease}
    .signature-loader.is-leaving{opacity:0;visibility:hidden;pointer-events:none}
    .signature-loader-inner{display:grid;justify-items:center;gap:19px;animation:signatureIn .7s cubic-bezier(.2,.7,.2,1) both}
    .signature-mark{position:relative;width:86px;height:86px;display:grid;place-items:center;border:1px solid color-mix(in srgb,var(--accent) 50%,var(--gold));border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--accent) 10%,var(--paper)),var(--paper));box-shadow:0 0 0 9px color-mix(in srgb,var(--accent) 5%,transparent),0 14px 45px color-mix(in srgb,var(--accent) 13%,transparent);overflow:hidden}
    .signature-mark:before{content:"";position:absolute;inset:5px;border:1px solid color-mix(in srgb,var(--gold) 52%,transparent);border-radius:50%;animation:signatureSpin 12s linear infinite}
    .signature-mark:after{content:"";position:absolute;inset:0;width:40%;background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--gold) 18%,transparent),transparent);animation:signatureSweep 2.2s ease-in-out infinite}
    .signature-mark span{position:relative;z-index:1;font:italic 3.6rem/.9 Georgia,serif;color:var(--accent-dark)}
    .signature-wordmark{font-size:.68rem;font-weight:800;letter-spacing:.28em;text-indent:.28em}
    .signature-caption{margin-top:-13px;color:var(--muted);font-size:.68rem;letter-spacing:.12em;text-transform:uppercase}
    .hero .eyebrow,.hero h1,.hero .intro,.hero .motto,.hero .actions,.hero-art{animation:signatureIn .85s cubic-bezier(.2,.7,.2,1) both}
    .hero .eyebrow{animation-delay:.12s}.hero h1{animation-delay:.2s}.hero .intro{animation-delay:.3s}.hero .motto{animation-delay:.38s}.hero .actions{animation-delay:.46s}.hero-art{animation-delay:.24s}
    .hero h1{will-change:transform,opacity}
    @media(max-width:760px){.site-ambient{width:110vw;opacity:.42}.signature-mark{width:76px;height:76px}.signature-mark span{font-size:3.2rem}}
    @media(prefers-reduced-motion:reduce){.site-ambient,.site-ambient:before,.site-ambient:after,.signature-mark:before,.signature-mark:after{animation:none!important}.signature-loader-inner,.hero .eyebrow,.hero h1,.hero .intro,.hero .motto,.hero .actions,.hero-art{animation:none!important;opacity:1!important;filter:none!important;transform:none!important}.signature-loader{transition:opacity .18s ease,visibility .18s ease}}
  `;
  document.head.append(signatureStyle);

  const loader = document.createElement('div');
  loader.className = 'signature-loader';
  loader.setAttribute('role','status');
  loader.setAttribute('aria-label','Loading Siddharth’s website');
  loader.innerHTML = '<div class="signature-loader-inner"><div class="signature-mark" aria-hidden="true"><span>S</span></div><div class="signature-wordmark">SIDDHARTH</div><div class="signature-caption">Think beyond the obvious</div></div>';
  document.body.prepend(loader);
  document.body.style.overflow = 'hidden';
  let loaderFinished = false;
  const finishLoader = () => {
    if (loaderFinished) return;
    loaderFinished = true;
    const elapsed = performance.now() - loaderStarted;
    window.setTimeout(() => {
      loader.classList.add('is-leaving');
      document.body.style.overflow = '';
      window.setTimeout(() => loader.remove(), reduced ? 220 : 620);
    }, Math.max(0, 820 - elapsed));
  };
  const loaderStarted = performance.now();
  if (document.readyState === 'complete') requestAnimationFrame(finishLoader);
  else window.addEventListener('load',finishLoader,{once:true});
  window.setTimeout(finishLoader,2200);
})();


/* Living background: quiet drifting light and fine particles, theme-aware. */
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const style = document.createElement('style');
  style.textContent = `
    body{background-image:
      radial-gradient(ellipse at 12% 8%,color-mix(in srgb,var(--accent) 8%,transparent),transparent 38%),
      radial-gradient(ellipse at 88% 72%,color-mix(in srgb,var(--gold) 5%,transparent),transparent 42%),
      linear-gradient(135deg,var(--bg),var(--bg) 55%,color-mix(in srgb,var(--bg) 94%,var(--accent)))}
    :root[data-theme="dark"] body{background-image:
      radial-gradient(ellipse at 12% 8%,color-mix(in srgb,var(--accent) 11%,transparent),transparent 40%),
      radial-gradient(ellipse at 88% 72%,color-mix(in srgb,var(--gold) 6%,transparent),transparent 44%),
      linear-gradient(135deg,var(--bg),color-mix(in srgb,var(--bg) 96%,var(--accent)))}
    .site-ambient{opacity:.62;filter:blur(34px);background:
      radial-gradient(ellipse at 32% 35%,color-mix(in srgb,var(--accent) 18%,transparent),transparent 64%),
      radial-gradient(ellipse at 72% 70%,color-mix(in srgb,var(--gold) 9%,transparent),transparent 62%)}
    .site-particles{position:fixed;inset:0;z-index:0;overflow:hidden;pointer-events:none;contain:strict}
    .site-particles span{position:absolute;left:var(--x);top:var(--y);width:var(--size);height:var(--size);border-radius:50%;background:var(--accent);opacity:var(--opacity);box-shadow:0 0 12px color-mix(in srgb,var(--accent) 45%,transparent);animation:particleFloat var(--duration) ease-in-out var(--delay) infinite alternate}
    .site-particles span:nth-child(4n){background:var(--gold);box-shadow:0 0 12px color-mix(in srgb,var(--gold) 40%,transparent)}
    @keyframes particleFloat{0%{transform:translate3d(0,0,0);opacity:calc(var(--opacity)*.55)}50%{opacity:var(--opacity)}100%{transform:translate3d(var(--drift),-34px,0);opacity:calc(var(--opacity)*.7)}}
    body>header,body>main,body>footer{position:relative;z-index:1}
    body>header{z-index:21}
    .signature-loader,.site-progress,.quick-top{z-index:1000}
    @media(prefers-reduced-motion:reduce){.site-particles span{animation:none!important;opacity:.12!important}.site-ambient{filter:blur(24px)}}
  `;
  document.head.append(style);
  const layer=document.createElement('div');
  layer.className='site-particles';
  layer.setAttribute('aria-hidden','true');
  const count=window.matchMedia('(max-width:600px)').matches?12:20;
  for(let i=0;i<count;i++){
    const dot=document.createElement('span');
    dot.style.setProperty('--x',(4+Math.random()*92)+'%');
    dot.style.setProperty('--y',(5+Math.random()*90)+'%');
    dot.style.setProperty('--size',(1.5+Math.random()*2.2)+'px');
    dot.style.setProperty('--opacity',(0.12+Math.random()*0.17).toFixed(2));
    dot.style.setProperty('--duration',(13+Math.random()*19)+'s');
    dot.style.setProperty('--delay',(-Math.random()*24)+'s');
    dot.style.setProperty('--drift',(-24+Math.random()*48)+'px');
    layer.append(dot);
  }
  document.body.append(layer);
})();


/* Animated identity line beneath the homepage headline. */
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hero = document.querySelector('#home .hero > div:first-child');
  const heading = hero?.querySelector('h1');
  if (!hero || !heading || hero.querySelector('.hero-type-line')) return;
  const line = document.createElement('p');
  line.className = 'hero-type-line';
  line.setAttribute('aria-label','A thinker, a lifelong learner, an independent mind, a builder of ideas');
  line.innerHTML = '<span class="hero-type-prefix">A mind that is </span><span class="hero-type-word"></span><span class="hero-type-cursor" aria-hidden="true"></span>';
  heading.insertAdjacentElement('afterend',line);
  const word = line.querySelector('.hero-type-word');
  const phrases = ['curious.','always learning.','independent.','building ideas.'];
  const style = document.createElement('style');
  style.textContent = `
    .hero-type-line{display:flex;align-items:baseline;flex-wrap:wrap;gap:.28em;min-height:1.8em;margin:12px 0 17px;color:var(--muted);font:italic clamp(1.05rem,2vw,1.35rem)/1.45 Georgia,serif;letter-spacing:-.015em}
    .hero-type-word{color:var(--accent-dark);font-weight:600;min-width:1ch}
    .hero-type-cursor{display:inline-block;width:2px;height:1.05em;margin-left:1px;vertical-align:-.12em;background:var(--gold);animation:typeBlink .85s steps(2,start) infinite}
    @keyframes typeBlink{to{visibility:hidden}}
    @media(max-width:760px){.hero-type-line{margin:9px 0 13px;font-size:1.08rem;min-height:1.6em}}
    @media(prefers-reduced-motion:reduce){.hero-type-cursor{animation:none;opacity:0}}
  `;
  document.head.append(style);
  if (reduced) { word.textContent=phrases[0]; return; }
  let phraseIndex=0, charIndex=0, deleting=false, timer=0;
  const tick=()=>{
    const phrase=phrases[phraseIndex];
    charIndex += deleting ? -1 : 1;
    word.textContent=phrase.slice(0,charIndex);
    let delay=deleting?42:78;
    if(!deleting && charIndex===phrase.length){deleting=true;delay=1550;}
    else if(deleting && charIndex===0){deleting=false;phraseIndex=(phraseIndex+1)%phrases.length;delay=330;}
    timer=window.setTimeout(tick,delay);
  };
  timer=window.setTimeout(tick,450);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(timer);}else if(!reduced){timer=window.setTimeout(tick,300);}});
})();



/* Circular motion and fine orbital geometry for the living background. */
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const style = document.createElement('style');
  style.textContent = `
    .site-particles span {
      left:var(--x);top:var(--y);
      animation:particleOrbit var(--duration) linear var(--delay) infinite;
      transform-origin:center;
      will-change:transform;
    }
    @keyframes particleOrbit {
      from { transform:rotate(0deg) translateX(var(--orbit-radius)) scale(.82); }
      50% { opacity:calc(var(--opacity)*1.35); }
      to { transform:rotate(360deg) translateX(var(--orbit-radius)) scale(1); }
    }
    .site-orbit-ornaments {
      position:fixed;inset:0;z-index:0;overflow:hidden;pointer-events:none;
      opacity:.72;contain:strict;
    }
    .orbit-system {
      position:absolute;width:clamp(130px,22vw,280px);aspect-ratio:1;
      border:1px solid color-mix(in srgb,var(--accent) 10%,transparent);
      border-radius:50%;display:grid;place-items:center;
      animation:orbitBreath 9s ease-in-out infinite alternate;
    }
    .orbit-system:before,.orbit-system:after {
      content:"";position:absolute;border:1px solid color-mix(in srgb,var(--gold) 12%,transparent);
      border-radius:50%;inset:12%;
    }
    .orbit-system:after { inset:28%;border-color:color-mix(in srgb,var(--accent) 12%,transparent); }
    .orbit-system .orbit-track {
      position:absolute;inset:-1px;border-radius:50%;
      animation:orbitSpin var(--spin,34s) linear infinite;
    }
    .orbit-system .orbit-track:before,.orbit-system .orbit-track:after {
      content:"";position:absolute;width:7px;height:7px;border-radius:50%;
      top:50%;left:-3px;transform:translateY(-50%);
      background:var(--gold);box-shadow:0 0 13px color-mix(in srgb,var(--gold) 55%,transparent);
    }
    .orbit-system .orbit-track:after {
      width:4px;height:4px;left:auto;right:-2px;background:var(--accent);
      box-shadow:0 0 12px color-mix(in srgb,var(--accent) 60%,transparent);
    }
    .orbit-system .orbit-core {
      width:13%;aspect-ratio:1;border-radius:50%;
      background:radial-gradient(circle at 35% 35%,color-mix(in srgb,var(--gold) 55%,var(--accent)),color-mix(in srgb,var(--accent) 24%,transparent));
      box-shadow:0 0 30px color-mix(in srgb,var(--accent) 18%,transparent);
    }
    .orbit-system.orbit-one{right:-5vw;top:17vh;--spin:42s}
    .orbit-system.orbit-two{left:-8vw;top:58vh;width:clamp(115px,17vw,210px);--spin:52s;animation-delay:-3s}
    .orbit-system.orbit-three{right:24vw;bottom:-15vw;width:clamp(100px,14vw,180px);--spin:61s;animation-delay:-5s;opacity:.62}
    @keyframes orbitSpin{to{transform:rotate(360deg)}}
    @keyframes orbitBreath{from{scale:.94;opacity:.55}to{scale:1.04;opacity:.9}}
    @media(max-width:600px){
      .orbit-system.orbit-one{right:-22vw;top:20vh}
      .orbit-system.orbit-two{left:-23vw;top:66vh}
      .orbit-system.orbit-three{right:10vw;bottom:-24vw}
      .site-orbit-ornaments{opacity:.52}
    }
    @media(prefers-reduced-motion:reduce){
      .site-particles span,.orbit-system,.orbit-system .orbit-track{animation:none!important}
      .orbit-system .orbit-track{transform:rotate(35deg)}
    }
  `;
  document.head.append(style);

  const particles = document.querySelectorAll('.site-particles span');
  particles.forEach(dot => {
    dot.style.setProperty('--orbit-radius',(12 + Math.random()*42)+'px');
  });

  const ornaments = document.createElement('div');
  ornaments.className = 'site-orbit-ornaments';
  ornaments.setAttribute('aria-hidden','true');
  ornaments.innerHTML = `
    <div class="orbit-system orbit-one"><span class="orbit-track"></span><span class="orbit-core"></span></div>
    <div class="orbit-system orbit-two"><span class="orbit-track"></span><span class="orbit-core"></span></div>
    <div class="orbit-system orbit-three"><span class="orbit-track"></span><span class="orbit-core"></span></div>
  `;
  document.body.append(ornaments);
})();



/* Reading comfort: distinct paragraphs, calm measure, and consistent rhythm. */
(() => {
  const style = document.createElement('style');
  style.textContent = `
    .article-body{max-width:66ch;font-size:clamp(1rem,1.12vw,1.08rem);line-height:1.9;text-wrap:pretty}
    .article-body p{margin:0;white-space:pre-wrap}
    .article-body p+p{margin-top:1.35em}
    .article-reader .article-meta{gap:12px 15px}
    @media(max-width:600px){.article-body{font-size:1rem;line-height:1.82}.article-body p+p{margin-top:1.2em}}
  `;
  document.head.append(style);
})();
