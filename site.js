import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
const cfg = window.SITE_CONFIG || {};
const ready = cfg.supabaseUrl && cfg.supabaseAnonKey &&
  !cfg.supabaseUrl.includes('PASTE_') && !cfg.supabaseAnonKey.includes('PASTE_');

function socialUrl(platform, raw) {
  const value = String(raw || '').trim();
  if (!value) return '';
  if (platform === 'whatsapp') {
    if (/^https:\/\//i.test(value)) {
      try {
        const url = new URL(value);
        if (!['wa.me','www.whatsapp.com','whatsapp.com'].includes(url.hostname.toLowerCase())) return '';
        const contact = url.pathname.replace(/^\/+|\/+$/g, '').replace(/^@/, '');
        return /^\d{8,15}$/.test(contact) || /^[A-Za-z0-9._]{3,35}$/.test(contact)
          ? 'https://wa.me/' + contact : '';
      } catch { return ''; }
    }
    const handle = value.replace(/^@/, '');
    if (/^[A-Za-z0-9._]{3,35}$/.test(handle)) return 'https://wa.me/' + handle;
    const digits = value.replace(/[\s()+.-]/g, '');
    return /^\d{8,15}$/.test(digits) ? 'https://wa.me/' + digits : '';
  }
  if (/^https:\/\//i.test(value)) {
    try {
      const url = new URL(value);
      const allowed = {
        facebook: ['facebook.com','www.facebook.com','m.facebook.com'],
        instagram: ['instagram.com','www.instagram.com']
      };
      return allowed[platform]?.includes(url.hostname.toLowerCase()) ? url.href : '';
    } catch { return ''; }
  }
  const handle = value.replace(/^@/, '').replace(/^\/+|\/+$/g, '');
  if (!handle || /[\s/?#]/.test(handle)) return '';
  if (platform === 'facebook') return 'https://www.facebook.com/' + encodeURIComponent(handle);
  if (platform === 'instagram') return 'https://www.instagram.com/' + encodeURIComponent(handle) + '/';
  return '';
}

function applySocialLink(link, platform, raw, footer = false) {
  if (!link) return;
  const url = socialUrl(platform, raw);
  const label = link.querySelector('small');
  if (url) {
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.removeAttribute('aria-disabled');
    link.removeAttribute('title');
    if (label) {
      label.textContent = platform === 'whatsapp'
        ? 'Message on WhatsApp'
        : (String(raw).trim().startsWith('http')
          ? new URL(url).pathname.replace(/\/$/, '') || 'Open profile'
          : '@' + String(raw).trim().replace(/^@/, ''));
    }
    if (footer) link.textContent = platform[0].toUpperCase() + platform.slice(1) + ' ↗';
  } else {
    link.href = '#contact';
    link.removeAttribute('target');
    link.removeAttribute('rel');
    link.setAttribute('aria-disabled', 'true');
    const message = platform === 'whatsapp'
      ? 'Add an international phone number'
      : platform === 'instagram'
        ? 'Instagram username not added yet'
        : 'Facebook link not configured';
    link.title = message;
    if (label) label.textContent = message;
    if (footer) link.textContent = platform[0].toUpperCase() + platform.slice(1) +
      (platform === 'whatsapp' ? ' · phone number needed' : ' · not configured');
  }
}

if (ready) {
  const supabase = createClient(cfg.supabaseUrl,cfg.supabaseAnonKey);
  const guestbookForm = document.getElementById('guestbook-form');
  const guestbookStatus = document.getElementById('guestbook-status');
  const guestbookEntries = document.getElementById('guestbook-entries');
  const guestbookCount = document.getElementById('guestbook-count');
  async function loadGuestbook() {
    if (!guestbookEntries) return;
    const {data,error} = await supabase.from('site_guestbook')
      .select('display_name,message,created_at')
      .eq('status','approved').order('created_at',{ascending:false}).limit(40);
    guestbookEntries.replaceChildren();
    if (error) {
      const empty=document.createElement('p'); empty.className='guestbook-empty';
      empty.textContent='Visitor notes are temporarily unavailable.';
      guestbookEntries.append(empty); console.error('Could not load guestbook:',error); return;
    }
    if (guestbookCount) guestbookCount.textContent=(data?.length||0)+(data?.length===1?' note':' notes');
    if (!data?.length) {
      const empty=document.createElement('p'); empty.className='guestbook-empty';
      empty.textContent='The guestbook is waiting for its first approved note.';
      guestbookEntries.append(empty); return;
    }
    for (const item of data) {
      const article=document.createElement('article'); article.className='guestbook-entry';
      const head=document.createElement('div'); head.className='guestbook-entry-head';
      const author=document.createElement('strong'); author.className='guestbook-entry-name'; author.textContent=item.display_name;
      const date=document.createElement('time'); date.dateTime=item.created_at;
      date.textContent=new Date(item.created_at).toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'});
      const message=document.createElement('p'); message.textContent=item.message;
      head.append(author,date); article.append(head,message); guestbookEntries.append(article);
    }
  }
  guestbookForm?.addEventListener('submit',async event=>{
    event.preventDefault();
    if (guestbookForm.dataset.busy === 'true') return;
    const name=document.getElementById('guestbook-name').value.trim();
    const message=document.getElementById('guestbook-message').value.trim();
    const trap=document.getElementById('guestbook-company').value.trim();
    if (trap) { guestbookForm.reset(); if(guestbookStatus)guestbookStatus.textContent='Thanks. Your note has been received.'; return; }
    if (!name || name.length>40 || !message || message.length>500) {
      if(guestbookStatus)guestbookStatus.textContent='Please add a name and a message within the character limits.';
      return;
    }
    const button=guestbookForm.querySelector('button[type="submit"]');
    guestbookForm.dataset.busy='true'; if(button)button.disabled=true;
    if(guestbookStatus)guestbookStatus.textContent='Sending your note…';
    const {error}=await supabase.from('site_guestbook').insert({display_name:name,message});
    guestbookForm.dataset.busy='false'; if(button)button.disabled=false;
    if(error) {
      if(guestbookStatus)guestbookStatus.textContent='Your note could not be sent just now. Please try again.';
      console.error('Guestbook submission failed:',error); return;
    }
    guestbookForm.reset();
    if(guestbookStatus)guestbookStatus.textContent='Thank you. Your note is awaiting approval before it appears publicly.';
  });
  try {
    await loadGuestbook();
    const {data:profile,error:profileError}=await supabase.from('site_profile').select('content').eq('id',1).single();
    if (!profileError && profile?.content) {
      document.querySelectorAll('[data-edit]').forEach(el=>{
        const value=profile.content[el.dataset.edit];
        if(typeof value==='string') el.textContent=value;
      });
    }
    for (const [key,id,platform] of [
      ['socialFacebook','social-facebook','facebook'],
      ['socialInstagram','social-instagram','instagram'],
      ['socialWhatsapp','social-whatsapp','whatsapp']
    ]) {
      const raw = profile?.content?.[key] || '';
      applySocialLink(document.getElementById(id), platform, raw);
      applySocialLink(document.getElementById('footer-' + platform), platform, raw, true);
    }
    const homeHost = document.getElementById('live-posts');
    const allHost = document.getElementById('all-posts');
    const searchInput = document.getElementById('thought-search');
    const categorySelect = document.getElementById('thought-category');
    const countLabel = document.getElementById('thought-count');
    const listView = document.getElementById('thoughts-list-view');
    const reader = document.getElementById('article-reader');
    let journalPosts = [];
    const visitorKey = (() => {
      const key = 'sid26_journal_visitor';
      let value = '';
      try { value = localStorage.getItem(key) || ''; } catch {}
      if (!/^[a-zA-Z0-9-]{16,100}$/.test(value)) {
        value = (globalThis.crypto?.randomUUID?.() || ('visitor-' + Math.random().toString(36).slice(2) + Date.now()));
        try { localStorage.setItem(key,value); } catch {}
      }
      return value;
    })();
    let activePostId = null;
    const byId = id => document.getElementById(id);
    async function refreshEngagement(post) {
      activePostId = String(post.id);
      const [likes,views,comments,mine] = await Promise.all([
        supabase.from('site_post_reactions').select('post_id',{count:'exact',head:true}).eq('post_id',post.id),
        supabase.from('site_post_views').select('post_id',{count:'exact',head:true}).eq('post_id',post.id),
        supabase.from('site_post_comments').select('id',{count:'exact',head:true}).eq('post_id',post.id),
        supabase.from('site_post_reactions').select('post_id').eq('post_id',post.id).eq('visitor_key',visitorKey).maybeSingle()
      ]);
      byId('like-count').textContent = likes.count ?? 0;
      byId('view-count').textContent = views.count ?? 0;
      byId('comment-count').textContent = comments.count ?? 0;
      byId('reader-like').setAttribute('aria-pressed',String(Boolean(mine.data)));
      await loadComments(post.id);
    }
    async function loadComments(postId) {
      const host = byId('comment-list');
      const {data,error} = await supabase.from('site_post_comments').select('display_name,body,created_at').eq('post_id',postId).order('created_at',{ascending:false}).limit(50);
      host.replaceChildren();
      if (error || !data?.length) {
        const empty = document.createElement('p'); empty.className='comment-empty';
        empty.textContent = error ? 'Comments are temporarily unavailable.' : 'No comments yet. Start the conversation.';
        host.append(empty); return;
      }
      for (const item of data) {
        const article=document.createElement('article'); article.className='comment-item';
        const head=document.createElement('div'); head.className='comment-head';
        const author=document.createElement('strong'); author.className='comment-author'; author.textContent=item.display_name || 'Guest';
        const date=document.createElement('time'); date.className='comment-date'; date.textContent=new Date(item.created_at).toLocaleString();
        const body=document.createElement('p'); body.className='comment-text'; body.textContent=item.body;
        head.append(author,date); article.append(head,body); host.append(article);
      }
    }
    byId('reader-like')?.addEventListener('click',async()=>{
      if(!activePostId) return;
      const button=byId('reader-like'); button.disabled=true;
      const {data:existing}=await supabase.from('site_post_reactions').select('post_id').eq('post_id',activePostId).eq('visitor_key',visitorKey).maybeSingle();
      const result=existing
        ? await supabase.from('site_post_reactions').delete().eq('post_id',activePostId).eq('visitor_key',visitorKey)
        : await supabase.from('site_post_reactions').insert({post_id:activePostId,visitor_key:visitorKey,reaction:'like'});
      button.disabled=false;
      if(result.error){console.error(result.error);return;}
      const post=journalPosts.find(p=>String(p.id)===activePostId);
      if(post) await refreshEngagement(post);
    });
    byId('comment-form')?.addEventListener('submit',async event=>{
      event.preventDefault();
      if(!activePostId) return;
      const button=byId('comment-form').querySelector('button');
      const name=byId('comment-name').value.trim() || 'Guest';
      const body=byId('comment-body').value.trim();
      if(!body) return;
      button.disabled=true; byId('comment-status').textContent='Posting…';
      const {error}=await supabase.from('site_post_comments').insert({post_id:activePostId,display_name:name,body});
      button.disabled=false;
      if(error){byId('comment-status').textContent='Could not post. Please try again.';console.error(error);return;}
      byId('comment-body').value=''; byId('comment-status').textContent='Comment posted.';
      const post=journalPosts.find(p=>String(p.id)===activePostId);
      if(post) await refreshEngagement(post);
    });

    const formatDate = value => new Date(value).toLocaleDateString(undefined, {
      year: 'numeric', month: 'long', day: 'numeric'
    });
    const readingMinutes = body => Math.max(1, Math.ceil(String(body || '').trim().split(/\s+/).filter(Boolean).length / 220));
    const excerpt = body => {
      const clean = String(body || '').trim().replace(/\s+/g, ' ');
      return clean.length > 175 ? clean.slice(0, 172).trimEnd() + '…' : clean;
    };

    function makePostCard(post) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'thought-card';
      card.setAttribute('data-post-id', String(post.id));
      card.setAttribute('aria-label', 'Read ' + post.title);
      const top = document.createElement('div'); top.className = 'thought-card-top';
      const category = document.createElement('span'); category.className = 'category-pill';
      category.textContent = post.category || 'Reflection';
      const date = document.createElement('time'); date.dateTime = post.created_at;
      date.textContent = formatDate(post.created_at);
      top.append(category, date);
      if (post.image_url) { const cover = document.createElement('img'); cover.className = 'thought-card-cover'; cover.src = post.image_url; cover.alt = ''; cover.loading = 'lazy'; card.append(cover); }
      const title = document.createElement('h2'); title.textContent = post.title;
      const summary = document.createElement('p'); summary.textContent = excerpt(post.body);
      const bottom = document.createElement('div'); bottom.className = 'thought-card-bottom';
      const read = document.createElement('span'); read.textContent = 'Read article ↗';
      const duration = document.createElement('span'); duration.className = 'thought-readtime';
      duration.textContent = readingMinutes(post.body) + ' min read';
      bottom.append(read, duration);
      card.append(top, title, summary, bottom);
      return card;
    }

    function renderJournal() {
      if (!allHost) return;
      const query = (searchInput?.value || '').trim().toLocaleLowerCase();
      const category = categorySelect?.value || 'all';
      const filtered = journalPosts.filter(post => {
        const matchesCategory = category === 'all' || (post.category || 'Reflection') === category;
        const haystack = (post.title + ' ' + post.body + ' ' + (post.category || '')).toLocaleLowerCase();
        return matchesCategory && haystack.includes(query);
      });
      allHost.replaceChildren();
      if (countLabel) countLabel.textContent = filtered.length + (filtered.length === 1 ? ' note' : ' notes');
      if (!filtered.length) {
        const empty = document.createElement('div'); empty.className = 'journal-empty';
        empty.textContent = journalPosts.length
          ? 'No notes match your search. Try another phrase or category.'
          : 'No published notes yet. New thoughts will appear here when they are ready.';
        allHost.append(empty);
        return;
      }
      allHost.append(...filtered.map(makePostCard));
    }

    let paragraphRevealObserver = null;
    let paragraphSwapTimer = 0;

    function renderArticleBody(host, rawBody) {
      const source = String(rawBody || '').replace(/\\r\\n?/g, '\\n').trim();
      host.replaceChildren();
      paragraphRevealObserver?.disconnect();
      paragraphRevealObserver = null;
      window.clearTimeout(paragraphSwapTimer);
      if (!source) return;

      if (!document.getElementById('progressive-reading-styles')) {
        const style = document.createElement('style');
        style.id = 'progressive-reading-styles';
        style.textContent = `
          .article-body { white-space: normal; }
          .article-reading-experience { position: relative; margin: 8px 0 42px; }
          .article-reading-stage { position: sticky; top: clamp(78px, 12vh, 118px); z-index: 2; display: grid; place-items: center; min-height: min(66vh, 620px); padding: 14px 0; pointer-events: none; }
          .article-reading-card { position: relative; isolation: isolate; overflow: hidden; width: 100%; min-height: 250px; max-height: min(66vh, 620px); padding: clamp(23px, 4.5vw, 38px) clamp(21px, 4.5vw, 38px); border: 1px solid rgba(145,166,205,.28); border-radius: 21px; background: radial-gradient(ellipse at 8% 0%, rgba(125,151,210,.13), transparent 56%), linear-gradient(145deg, rgba(255,255,255,.075), rgba(255,255,255,.025)); box-shadow: 0 22px 58px rgba(0,0,0,.17), inset 0 1px 0 rgba(255,255,255,.075); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); pointer-events: auto; }
          .article-reading-card::after { content: ""; position: absolute; z-index: -1; width: 190px; height: 190px; top: -125px; right: -75px; border-radius: 50%; background: radial-gradient(circle, rgba(143,169,226,.17), transparent 70%); pointer-events: none; }
          .article-reading-kicker { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 20px; color: var(--muted, #9aa6bd); font: 600 .65rem/1.2 system-ui,sans-serif; letter-spacing: .19em; text-transform: uppercase; }
          .article-reading-copy { overflow-y: auto; max-height: calc(min(66vh, 620px) - 115px); scrollbar-width: thin; scrollbar-color: rgba(145,166,205,.35) transparent; }
          .article-reading-copy p { margin: 0; color: var(--ink); font-size: inherit; line-height: inherit; white-space: pre-wrap; overflow-wrap: anywhere; opacity: 1; transform: translateY(0); filter: blur(0); transition: opacity 380ms ease, transform 480ms cubic-bezier(.2,.7,.2,1), filter 380ms ease; }
          .article-reading-copy p.is-changing { opacity: 0; transform: translateY(12px); filter: blur(3px); }
          .article-reading-steps { position: relative; margin-top: -10px; }
          .article-reading-step { min-height: 66vh; pointer-events: none; }
          .article-reading-step:last-child { min-height: 42vh; }
          @media (max-width: 600px) {
            .article-reading-experience { margin: 0 0 28px; }
            .article-reading-stage { top: 76px; min-height: min(62vh, 540px); padding: 10px 0; }
            .article-reading-card { min-height: 235px; max-height: min(62vh, 540px); padding: 22px 19px 24px; border-radius: 17px; }
            .article-reading-kicker { margin-bottom: 15px; font-size: .6rem; }
            .article-reading-copy { max-height: calc(min(62vh, 540px) - 100px); }
            .article-reading-step { min-height: 68vh; }
            .article-reading-step:last-child { min-height: 35vh; }
          }
          @media (prefers-reduced-motion: reduce) { .article-reading-copy p { transition: none; } }
        `;
        document.head.append(style);
      }

      const paragraphs = source.split(/\\n[ \\t]*\\n+/).map(part => part.trim()).filter(Boolean);
      const experience = document.createElement('div');
      experience.className = 'article-reading-experience';
      const stage = document.createElement('div');
      stage.className = 'article-reading-stage';
      const card = document.createElement('section');
      card.className = 'article-reading-card';
      card.setAttribute('aria-label', 'Current article paragraph');
      const kicker = document.createElement('div');
      kicker.className = 'article-reading-kicker';
      const label = document.createElement('span');
      label.textContent = 'THOUGHT / 01';
      const count = document.createElement('span');
      count.textContent = '01 / ' + String(paragraphs.length).padStart(2, '0');
      kicker.append(label, count);
      const copy = document.createElement('div');
      copy.className = 'article-reading-copy';
      const paragraph = document.createElement('p');
      paragraph.textContent = paragraphs[0];
      paragraph.setAttribute('aria-live', 'polite');
      copy.append(paragraph);
      card.append(kicker, copy);
      stage.append(card);

      const steps = document.createElement('div');
      steps.className = 'article-reading-steps';
      const sentinels = paragraphs.map((text, index) => {
        const step = document.createElement('div');
        step.className = 'article-reading-step';
        step.setAttribute('aria-hidden', 'true');
        step.dataset.paragraphIndex = String(index);
        steps.append(step);
        return step;
      });
      experience.append(stage, steps);
      host.append(experience);

      let activeIndex = 0;
      let swapSequence = 0;
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const showParagraph = index => {
        const next = Math.max(0, Math.min(paragraphs.length - 1, index));
        if (next === activeIndex && paragraph.textContent === paragraphs[next]) return;
        activeIndex = next;
        count.textContent = String(next + 1).padStart(2, '0') + ' / ' + String(paragraphs.length).padStart(2, '0');
        label.textContent = 'THOUGHT / ' + String(next + 1).padStart(2, '0');
        const ticket = ++swapSequence;
        window.clearTimeout(paragraphSwapTimer);
        if (reducedMotion) { paragraph.textContent = paragraphs[next]; return; }
        paragraph.classList.add('is-changing');
        paragraphSwapTimer = window.setTimeout(() => {
          if (ticket !== swapSequence) return;
          paragraph.textContent = paragraphs[next];
          requestAnimationFrame(() => { if (ticket === swapSequence) paragraph.classList.remove('is-changing'); });
        }, 230);
      };

      if ('IntersectionObserver' in window && !reducedMotion) {
        paragraphRevealObserver = new IntersectionObserver(entries => {
          const visible = entries.filter(entry => entry.isIntersecting)
            .sort((a, b) => Math.abs(a.boundingClientRect.top) - Math.abs(b.boundingClientRect.top));
          if (visible.length) showParagraph(Number(visible[0].target.dataset.paragraphIndex));
        }, { root: null, rootMargin: '-43% 0px -43% 0px', threshold: 0 });
        sentinels.forEach(step => paragraphRevealObserver.observe(step));
      } else {
        const updateFromScroll = () => {
          const marker = window.innerHeight * .5;
          let nearest = 0, distance = Infinity;
          sentinels.forEach((step, index) => {
            const d = Math.abs(step.getBoundingClientRect().top - marker);
            if (d < distance) { distance = d; nearest = index; }
          });
          showParagraph(nearest);
        };
        window.addEventListener('scroll', updateFromScroll, { passive: true });
        window.addEventListener('resize', updateFromScroll);
        paragraphRevealObserver = { disconnect: () => {
          window.removeEventListener('scroll', updateFromScroll);
          window.removeEventListener('resize', updateFromScroll);
        }};
      }
    }

    function openArticle(postId) {
      const post = journalPosts.find(item => String(item.id) === String(postId));
      if (!post || !reader || !listView) return;
      document.getElementById('reader-category').textContent = post.category || 'Reflection';
      document.getElementById('reader-date').textContent = formatDate(post.created_at);
      document.getElementById('reader-time').textContent = readingMinutes(post.body) + ' min read';

      document.getElementById('reader-title').textContent = post.title;
      const readerImage = document.getElementById('reader-image');
      if (readerImage) { readerImage.hidden = !post.image_url; if (post.image_url) readerImage.src = post.image_url; else readerImage.removeAttribute('src'); }
      const articleBody = document.getElementById('reader-body');
      renderArticleBody(articleBody, post.body);
      byId('comment-name').value = '';
      byId('comment-body').value = '';
      byId('comment-status').textContent = '';
      activePostId = String(post.id);
      (async()=>{
        await supabase.rpc('record_site_post_view',{p_post_id:post.id,p_visitor_key:visitorKey});
        await refreshEngagement(post);
      })();
      listView.hidden = true;
      reader.hidden = false;
      showView('thoughts');
    }
    // Expose the same journal reader to constellation discoveries.
    window.openJournalArticle = openArticle;

    function closeArticle() {
      if (!reader || !listView) return;
      reader.hidden = true;
      listView.hidden = false;
    }

    if (homeHost) homeHost.addEventListener('click', event => {
      const card = event.target.closest('[data-post-id]');
      if (card) openArticle(card.dataset.postId);
    });
    if (allHost) allHost.addEventListener('click', event => {
      const card = event.target.closest('[data-post-id]');
      if (card) openArticle(card.dataset.postId);
    });
    if (searchInput) searchInput.addEventListener('input', renderJournal);
    if (categorySelect) categorySelect.addEventListener('change', renderJournal);
    document.getElementById('back-to-thoughts')?.addEventListener('click', closeArticle);

    const {data:posts,error:postsError}=await supabase.from('site_posts')
      .select('id,title,body,category,created_at,image_url')
      .eq('published',true).order('created_at',{ascending:false});
    if (!postsError) {
      journalPosts = posts || [];
      window.dispatchEvent(new CustomEvent('sid:journal-ready',{detail:{posts:journalPosts}}));
      renderJournal();
      if (homeHost) {
        homeHost.replaceChildren();
        if (journalPosts.length) homeHost.append(...journalPosts.slice(0,3).map(makePostCard));
        else {
          const empty = document.createElement('article'); empty.className = 'journalbox';
          const heading = document.createElement('h3'); heading.textContent = 'A living notebook';
          const body = document.createElement('p'); body.textContent = 'Published reflections and project updates will appear here.';
          empty.append(heading, body); homeHost.append(empty);
        }
      }
    }
  } catch(error) { console.error('Could not load shared website content:',error); }
}

import './motion.js';
