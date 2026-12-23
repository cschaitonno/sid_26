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
})();
