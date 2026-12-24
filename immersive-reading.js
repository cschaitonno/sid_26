const SCENES = [
  { key: 'cosmos', label: 'THE WIDER UNIVERSE', match: /\b(universe|cosmos|galaxy|star|planet|space|earth|cosmic|existence|origin)\b/i, image: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=1800&q=88' },
  { key: 'mind', label: 'THE HUMAN MIND', match: /\b(mind|brain|thought|memory|psychology|conscious|emotion|perception|belief|knowledge|curiosity)\b/i, image: 'https://images.unsplash.com/photo-1559757175-0eb30cd8c063?auto=format&fit=crop&w=1800&q=88' },
  { key: 'nature', label: 'THE LIVING WORLD', match: /\b(nature|forest|tree|life|living|animal|evolution|organism|environment)\b/i, image: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1800&q=88' },
  { key: 'ocean', label: 'DEPTH AND UNCERTAINTY', match: /\b(ocean|sea|water|deep|unknown|uncertain|mystery|silence|reflection)\b/i, image: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1800&q=88' },
  { key: 'city', label: 'THE WORLD WE BUILD', match: /\b(society|city|culture|people|humanity|community|relationship|social|world)\b/i, image: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1800&q=88' },
  { key: 'technology', label: 'THE DIGITAL WORLD', match: /\b(technology|digital|computer|artificial intelligence|algorithm|internet|machine|security|future)\b/i, image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1800&q=88' },
  { key: 'journey', label: 'A HUMAN JOURNEY', match: /\b(journey|memory|childhood|change|grow|future|hope|fear|dream|identity|self)\b/i, image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1800&q=88' }
];

const CATEGORY_SCENES = {
  philosophy: SCENES[3],
  reflection: SCENES[6],
  learning: SCENES[1],
  technology: SCENES[5],
  personal: SCENES[6]
};

function ensureStyles() {
  if (document.getElementById('immersive-reading-styles')) return;
  const style = document.createElement('style');
  style.id = 'immersive-reading-styles';
  style.textContent = [
    '.article-body{white-space:normal;max-width:none}',
    '.reading-experience{display:grid;position:relative;isolation:isolate;margin:clamp(18px,3vw,34px) 0 46px}',
    '.reading-stage,.reading-track{grid-area:1/1;min-width:0}',
    '.reading-stage{position:sticky;top:82px;z-index:2;align-self:start;height:min(70vh,680px);min-height:440px;display:grid;grid-template-columns:minmax(0,1.08fr) minmax(0,.92fr);overflow:hidden;border:1px solid var(--line);border-radius:5px 22px 5px 22px;background:var(--paper);box-shadow:0 24px 70px #10191620;transition:border-color .5s ease}',
    '.reading-scene{position:relative;min-width:0;min-height:0;overflow:hidden;background:radial-gradient(ellipse at 72% 22%,#8ba99b66,transparent 35%),linear-gradient(145deg,#182c29,#263c3c 54%,#111d22);isolation:isolate}',
    '.reading-scene:after{content:"";position:absolute;inset:0;z-index:1;pointer-events:none;background:linear-gradient(180deg,#07100b16 0%,transparent 38%,#07100bc9 100%),linear-gradient(90deg,#07100b18,transparent 55%,#07100b20)}',
    '.reading-scene img{position:absolute;inset:-4%;width:108%;height:108%;object-fit:cover;opacity:0;transform:scale(1.07);filter:saturate(.78) contrast(1.05);transition:opacity .9s ease,transform 8s ease}',
    '.reading-scene img.is-visible{opacity:1;transform:scale(1.16)}',
    '.reading-scene-caption{position:absolute;z-index:2;left:clamp(17px,3vw,34px);right:16px;bottom:clamp(17px,3vw,32px);color:#f6f2e9;font-size:.62rem;letter-spacing:.2em;font-weight:750;text-shadow:0 2px 14px #0009}',
    '.reading-scene-index{position:absolute;z-index:2;top:19px;left:clamp(17px,3vw,34px);color:#f3ead8;font-size:.59rem;letter-spacing:.18em}',
    '.reading-copy{min-width:0;display:flex;flex-direction:column;justify-content:center;padding:clamp(22px,4vw,48px);background:radial-gradient(ellipse at 100% 0%,color-mix(in srgb,var(--accent) 10%,transparent),transparent 48%),var(--paper)}',
    '.reading-progress-line{height:2px;background:var(--line);margin-bottom:clamp(20px,3vw,34px);overflow:hidden}',
    '.reading-progress-line span{display:block;height:100%;width:0;background:var(--accent);transition:width .65s cubic-bezier(.2,.7,.2,1)}',
    '.reading-kicker{display:flex;justify-content:space-between;gap:12px;color:var(--muted);font-size:.61rem;font-weight:800;letter-spacing:.16em;text-transform:uppercase}',
    '.reading-copy p{margin:clamp(18px,3vw,30px) 0 0;color:var(--ink);font:400 clamp(1.03rem,1.35vw,1.23rem)/1.95 Georgia,"Times New Roman",serif;letter-spacing:-.012em;white-space:pre-wrap;overflow-wrap:anywhere;max-height:47vh;overflow:auto;overscroll-behavior:auto;scrollbar-width:thin;scrollbar-color:var(--line) transparent;opacity:1;transform:translateY(0);filter:blur(0);transition:opacity .42s ease,transform .55s cubic-bezier(.2,.7,.2,1),filter .42s ease}',
    '.reading-copy p.is-changing{opacity:0;transform:translateY(12px);filter:blur(3px)}',
    '.reading-bottom{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:auto;padding-top:24px;color:var(--muted);font-size:.65rem;letter-spacing:.11em}',
    '.reading-scroll-hint{display:inline-flex;align-items:center;gap:8px;color:var(--accent-dark);font-weight:750}',
    '.reading-scroll-hint:after{content:"↓";font-size:1rem}',
    '.reading-track{z-index:0;pointer-events:none}',
    '.reading-step{height:68vh;min-height:440px}',
    '.reading-step:last-child{height:62vh;min-height:400px}',
    '.reading-stage.is-no-scene .reading-scene{background:radial-gradient(ellipse at 70% 24%,#9bb7a855,transparent 38%),linear-gradient(145deg,#1c302a,#172522 65%,#0e1917)}',
    ':root[data-theme="dark"] .reading-stage{box-shadow:0 24px 70px #0005}',
    '@media(max-width:760px){.reading-experience{margin:16px 0 34px}.reading-stage{top:69px;height:min(78vh,740px);min-height:500px;grid-template-columns:1fr;grid-template-rows:minmax(145px,.37fr) minmax(0,.63fr);border-radius:5px 17px 5px 17px}.reading-copy{padding:17px 19px 16px}.reading-progress-line{margin-bottom:13px}.reading-copy p{font-size:clamp(.98rem,4vw,1.08rem);line-height:1.78;max-height:31vh;margin-top:13px}.reading-bottom{padding-top:10px;font-size:.58rem}.reading-scene-caption{font-size:.55rem;bottom:12px;left:16px}.reading-scene-index{top:12px;left:16px}.reading-step{height:72vh;min-height:500px}.reading-step:last-child{height:66vh;min-height:460px}}',
    '@media(max-width:390px){.reading-stage{grid-template-rows:minmax(125px,.32fr) minmax(0,.68fr);min-height:520px}.reading-copy{padding:14px 15px}.reading-copy p{font-size:.96rem;line-height:1.72;max-height:34vh}}',
    '@media(prefers-reduced-motion:reduce){.reading-stage,.reading-scene img,.reading-copy p,.reading-progress-line span{transition:none!important}.reading-scene img{transform:none!important}}'
  ].join('\n');
  document.head.append(style);
}

export function renderImmersiveArticle(host, rawBody, post = {}) {
  if (!host) return;
  const source = String(rawBody || '').replace(/\r\n?/g, '\n').trim();
  host.replaceChildren();
  if (!source) return;
  ensureStyles();

  const paragraphs = source.split(/\n[ \t]*\n+/).map(part => part.trim()).filter(Boolean);
  if (!paragraphs.length) return;

  const experience = document.createElement('div');
  experience.className = 'reading-experience';

  const stage = document.createElement('section');
  stage.className = 'reading-stage';
  stage.setAttribute('aria-label', 'Progressive reading experience');
  stage.innerHTML = '<div class="reading-scene"><img alt="" decoding="async"><span class="reading-scene-index">A VISUAL PAUSE</span><span class="reading-scene-caption">A SCENE FROM THIS IDEA</span></div><div class="reading-copy"><div class="reading-progress-line" aria-hidden="true"><span></span></div><div class="reading-kicker"><span>THE READING</span><span class="reading-count" aria-live="polite">01 / 01</span></div><p class="reading-current" aria-live="polite" aria-atomic="true"></p><div class="reading-bottom"><span class="reading-position">PASSAGE 01</span><span class="reading-scroll-hint">SCROLL TO CONTINUE</span></div></div>';

  const track = document.createElement('div');
  track.className = 'reading-track';
  track.setAttribute('aria-hidden', 'true');
  paragraphs.forEach((paragraph, index) => {
    const step = document.createElement('div');
    step.className = 'reading-step';
    step.dataset.index = String(index);
    track.append(step);
  });

  experience.append(stage, track);
  host.append(experience);

  const currentText = stage.querySelector('.reading-current');
  const count = stage.querySelector('.reading-count');
  const position = stage.querySelector('.reading-position');
  const progress = stage.querySelector('.reading-progress-line span');
  const image = stage.querySelector('.reading-scene img');
  const caption = stage.querySelector('.reading-scene-caption');
  const sceneIndex = stage.querySelector('.reading-scene-index');
  const scenePanel = stage.querySelector('.reading-scene');
  const steps = [...track.children];
  const total = paragraphs.length;
  let activeIndex = -1;
  let pendingFrame = 0;

  function selectScene(text, index) {
    if (index === 0 && post.image_url) {
      return { image: post.image_url, label: 'THE ARTICLE · ORIGINAL IMAGE' };
    }
    const found = SCENES.find(scene => scene.match.test(text));
    if (found) return found;
    if (index % 3 === 0) {
      const category = String(post.category || 'reflection').toLowerCase();
      return { ...(CATEGORY_SCENES[category] || SCENES[6]), label: 'A VISUAL INTERPRETATION' };
    }
    return null;
  }

  function activate(index) {
    index = Math.max(0, Math.min(total - 1, index));
    if (index === activeIndex) return;
    activeIndex = index;
    const paragraph = paragraphs[index];
    currentText.classList.add('is-changing');
    cancelAnimationFrame(pendingFrame);
    pendingFrame = requestAnimationFrame(() => {
      currentText.textContent = paragraph;
      currentText.scrollTop = 0;
      count.textContent = String(index + 1).padStart(2, '0') + ' / ' + String(total).padStart(2, '0');
      position.textContent = 'PASSAGE ' + String(index + 1).padStart(2, '0');
      progress.style.width = (((index + 1) / total) * 100) + '%';
      const scene = selectScene(paragraph, index);
      stage.classList.toggle('is-no-scene', !scene);
      if (scene) {
        caption.textContent = scene.label;
        sceneIndex.textContent = 'VISUAL STORY · ' + String(index + 1).padStart(2, '0');
        if (image.getAttribute('src') !== scene.image) {
          image.classList.remove('is-visible');
          image.onload = () => image.classList.add('is-visible');
          image.onerror = () => { image.removeAttribute('src'); image.classList.remove('is-visible'); };
          image.src = scene.image;
        } else {
          image.classList.add('is-visible');
        }
      } else {
        image.classList.remove('is-visible');
        image.removeAttribute('src');
        caption.textContent = 'THE IDEA, WITHOUT ILLUSTRATION';
        sceneIndex.textContent = 'A MOMENT TO READ';
      }
      requestAnimationFrame(() => currentText.classList.remove('is-changing'));
    });
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible.length) activate(Number(visible[0].target.dataset.index));
    }, { root: null, rootMargin: '-38% 0px -38% 0px', threshold: [0, .1, .35, .6, 1] });
    steps.forEach(step => observer.observe(step));
    activate(0);
  } else {
    experience.remove();
    paragraphs.forEach(paragraph => {
      const p = document.createElement('p');
      p.textContent = paragraph;
      p.style.margin = '0 0 1.6em';
      host.append(p);
    });
  }
}
