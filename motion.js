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
})();
