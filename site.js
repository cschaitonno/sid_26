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

    function renderArticleBody(host, rawBody) {
      const source = String(rawBody || '').replace(/\r\n?/g, '\n').trim();
      host.replaceChildren();
      if (!source) return;
      const paragraphs = source.split(/\n[ \t]*\n+/).map(part => part.trim()).filter(Boolean);
      for (const paragraph of paragraphs) {
        const element = document.createElement('p');
        element.textContent = paragraph;
        host.append(element);
      }
    }

    function openArticle(postId) {
      const post = journalPosts.find(item => String(item.id) === String(postId));
      if (!post || !reader || !listView) return;
      document.getElementById('reader-category').textContent = post.category || 'Reflection';
      document.getElementById('reader-date').textContent = formatDate(post.created_at);
      document.getElementById('reader-time').textContent = readingMinutes(post.body) + ' min read';

      document.getElementById('reader-title').textContent = post.title;
      const oldFilm = document.getElementById('narcissus-film');
      if (oldFilm) oldFilm.remove();
      if (post.title === 'The Perfect Reflection: Narcissus in the Age of AI') {
        const film = document.createElement('section');
        film.id = 'narcissus-film';
        film.className = 'narcissus-film';
        film.setAttribute('aria-label','Cinematic scene: Narcissus approaches the water');
        film.innerHTML = `
          <div class="narcissus-stage" role="img" aria-label="A cinematic dawn in an ancient Greek forest. Narcissus walks through the trees, reaches a still pool and slowly kneels to look into the water.">
            <svg class="narcissus-scene-art" viewBox="0 0 1100 620" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <defs>
                <linearGradient id="nf-sky" x2="0" y2="1"><stop stop-color="#c8b48e"/><stop offset=".45" stop-color="#6d7860"/><stop offset="1" stop-color="#17271e"/></linearGradient>
                <linearGradient id="nf-water" x2="0" y2="1"><stop stop-color="#a4a184"/><stop offset=".32" stop-color="#526858"/><stop offset="1" stop-color="#101c18"/></linearGradient>
                <linearGradient id="nf-cloth" x2="1" y2="1"><stop stop-color="#f2e8d3"/><stop offset=".48" stop-color="#d8c9ac"/><stop offset="1" stop-color="#8e8068"/></linearGradient>
                <radialGradient id="nf-sun"><stop stop-color="#f7dfb0" stop-opacity=".92"/><stop offset=".35" stop-color="#e7c995" stop-opacity=".36"/><stop offset="1" stop-color="#e7c995" stop-opacity="0"/></radialGradient>
                <linearGradient id="nf-ray" x2="1" y2="1"><stop stop-color="#f4d9a4" stop-opacity="0"/><stop offset=".5" stop-color="#f4d9a4" stop-opacity=".2"/><stop offset="1" stop-color="#f4d9a4" stop-opacity="0"/></linearGradient>
                <filter id="nf-soft"><feGaussianBlur stdDeviation="19"/></filter>
                <filter id="nf-haze"><feGaussianBlur stdDeviation="7"/></filter>
              </defs>
              <rect width="1100" height="620" fill="url(#nf-sky)"/>
              <ellipse cx="560" cy="170" rx="330" ry="235" fill="url(#nf-sun)" filter="url(#nf-soft)"/>
              <g class="narcissus-rays" opacity=".24"><path d="M520 0L700 0 880 410 770 410Z" fill="url(#nf-ray)"/><path d="M610 0L680 0 760 390 710 390Z" fill="url(#nf-ray)"/><path d="M400 0L470 0 400 350 350 350Z" fill="url(#nf-ray)"/></g>
              <g class="narcissus-mist" fill="#e8ddc5" filter="url(#nf-haze)" opacity=".22"><path d="M0 250Q230 190 420 255T800 240T1100 220v80H0Z"/><path d="M0 320Q260 260 500 315T900 300T1100 290v65H0Z" opacity=".65"/></g>
              <g fill="#17271d">
                <path d="M0 0h150l-35 230 56 390H0Z"/><path d="M1100 0H950l40 230-60 390h170Z"/>
                <path d="M150 0h35l-20 205 50 130-23 12-61-133z"/><path d="M930 0h34l-4 210-50 120-24-12 45-120z"/>
                <path d="M265 0h22l-4 160 34 100-19 9-44-103z" opacity=".72"/><path d="M820 0h22l-7 160-34 100 19 9 44-103z" opacity=".72"/>
              </g>
              <g fill="#263e2d" opacity=".97">
                <path d="M0 55Q105 -10 255 70Q125 58 0 150Z"/><path d="M1100 55Q995 -10 845 70Q975 58 1100 150Z"/>
                <path d="M0 160Q120 90 245 155Q110 150 0 230Z"/><path d="M1100 160Q980 90 855 155Q990 150 1100 230Z"/>
                <path d="M180 0Q275 15 350 100Q260 62 205 100Z"/><path d="M920 0Q825 15 750 100Q840 62 895 100Z"/>
              </g>
              <g fill="#3b5439" opacity=".8"><path d="M80 285q90-115 190-45-100-8-150 105Z"/><path d="M1020 280q-90-115-190-45 100-8 150 105Z"/><path d="M275 280q70-95 145-50-75 2-105 85Z"/><path d="M825 280q-70-95-145-50 75 2 105 85Z"/></g>
              <path d="M0 390Q180 325 350 370T710 360T1100 380V620H0Z" fill="#263d2c"/>
              <path d="M0 440Q190 400 360 435T730 425T1100 440V620H0Z" fill="url(#nf-water)"/>
              <g fill="#17271d"><path d="M0 418q90-58 195-10l-30 35H0Z"/><path d="M900 418q100-60 200-8v35H925Z"/></g>
              <g class="narcissus-water" fill="none" stroke="#d5c8a4" stroke-width="2" opacity=".48"><path d="M80 468q130-16 260 0t260 0t260 0t160 0"/><path d="M180 505q100-11 200 0t200 0t200 0"/><path d="M340 548q90-8 180 0t180 0"/><path d="M120 584q110-6 220 0t220 0"/></g>
              <g fill="#91a078" opacity=".65"><path d="M40 432q-10-42 7-65 18 36 8 65Z"/><path d="M65 433q8-34 32-42-7 30-32 42Z"/><path d="M1030 430q-10-42 7-65 18 36 8 65Z"/><path d="M1000 433q8-34 32-42-7 30-32 42Z"/></g>
              <g class="narcissus-reflection" transform="translate(0 890) scale(1 -0.58)">
                <path d="M457 230q-18 12-23 50l-9 89q24 25 95 7l-12-94q-5-38-26-52Z" fill="#d8cbb2"/>
                <ellipse cx="480" cy="188" rx="27" ry="35" fill="#b87f59"/>
              </g>
              <g class="narcissus-figure">
                <ellipse cx="480" cy="468" rx="72" ry="12" fill="#0a140f" opacity=".42"/>
                <path d="M457 230q-18 12-23 50l-9 89q24 25 95 7l-12-94q-5-38-26-52Z" fill="url(#nf-cloth)"/>
                <path d="M450 245q-35 35-42 86l-25 60q10 16 23 8l46-66 19-68Z" fill="#d6c9ae"/>
                <path d="M480 238q28 20 38 66l24 71q-4 17-18 12l-45-66-18-60Z" fill="#b9aa8e"/>
                <path d="M445 360l-6 64q-4 29 8 37h19l8-94Z" fill="#b9a98c"/>
                <path d="M489 365l6 61q0 27 17 34h18l-10-98Z" fill="#d8cbb2"/>
                <path d="M447 456q-16 8-17 17h42l-1-13Z M506 456q-10 7-8 17h42q-5-13-16-17Z" fill="#a38f72"/>
                <path d="M453 225q-5-23 2-39 9-18 30-15 22 4 24 27 1 18-11 34l-18 15-20-9Z" fill="#b87f59"/>
                <path d="M452 194q-1-28 26-34 30-4 35 24l-6 21-9-18q-20 4-40-5l-2 20Z" fill="#30251e"/>
                <path d="M455 220q16 18 37 2l12-12q-2 26-24 35-20-5-25-25Z" fill="#c58e69"/>
                <path d="M457 205q8-5 15 0m12 0q8-5 15 0" fill="none" stroke="#49372d" stroke-width="2"/>
                <path d="M484 210l-4 8 6 2" fill="none" stroke="#875c48" stroke-width="2"/>
                <path d="M450 247q30 13 58 0" stroke="#9a866b" stroke-width="3" fill="none" opacity=".7"/>
              </g>
            </svg>
            <span class="narcissus-scene-caption"><b>01</b> The encounter · Arcadia, at dawn</span>
          </div>
          <aside class="narcissus-reading"><span class="narcissus-reading-label">The original passage · 01</span><p>We know the story of Narcissus. Narcissus was a youth of extraordinary beauty, one whose very presence could enrapture both men and gods alike. Yet he spurned them all. One rejection followed another, and the laments of those he scorned reached the goddess of vengeance, Nemesis. Her punishment arrived silently.</p><span class="narcissus-reading-rule"></span></aside>
        `
        const titleNode = document.getElementById('reader-title');
        titleNode?.parentNode?.insertBefore(film, titleNode.nextSibling);
      }
      const readerImage = document.getElementById('reader-image');
      if (readerImage) { readerImage.hidden = !post.image_url; if (post.image_url) readerImage.src = post.image_url; else readerImage.removeAttribute('src'); }
      const articleBody = document.getElementById('reader-body');
      const filmPost = post.title === 'The Perfect Reflection: Narcissus in the Age of AI';
      const bodyForReader = filmPost
        ? String(post.body || '').replace(/^\s*We know the story of Narcissus\.[\s\S]*?Her punishment arrived silently\.\s*/i, '')
        : post.body;
      renderArticleBody(articleBody, bodyForReader);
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
import './living-background.js';
