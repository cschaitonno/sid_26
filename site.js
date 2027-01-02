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

function applySocialLink(link, platform, raw) {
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
  } else {
    link.href = '#';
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
      .select('id,display_name,message,created_at')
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
    const ids=data.map(item=>item.id);
    const {data:replies,error:replyError}=await supabase.from('site_guestbook_replies')
      .select('guestbook_id,author_name,message,created_at')
      .in('guestbook_id',ids).eq('is_published',true);
    if(replyError)console.error('Could not load guestbook replies:',replyError);
    const replyByEntry=new Map((replies||[]).map(reply=>[reply.guestbook_id,reply]));
    if(!document.getElementById('guestbook-reply-styles')){
      const style=document.createElement('style');style.id='guestbook-reply-styles';
      style.textContent=`
        .guestbook-reply{margin:17px 0 0 clamp(12px,3vw,30px);padding:17px 19px;border-left:2px solid var(--gold,#b99b66);border-radius:0 13px 13px 0;background:linear-gradient(120deg,rgba(185,155,103,.11),rgba(185,155,103,.035));}
        .guestbook-reply-label{display:block;margin-bottom:7px;color:var(--gold,#b99b66);font-size:.64rem;font-weight:800;letter-spacing:.16em;text-transform:uppercase}
        .guestbook-reply-head{display:flex;justify-content:space-between;align-items:center;gap:10px}
        .guestbook-reply-head strong{font-size:.86rem}
        .guestbook-reply-head time{font-size:.68rem;color:var(--muted)}
        .guestbook-reply p{margin:8px 0 0;white-space:pre-wrap;line-height:1.75;font-size:.9rem}
      `;
      document.head.append(style);
    }
    for (const item of data) {
      const article=document.createElement('article'); article.className='guestbook-entry';
      const head=document.createElement('div'); head.className='guestbook-entry-head';
      const author=document.createElement('strong'); author.className='guestbook-entry-name'; author.textContent=item.display_name;
      const date=document.createElement('time'); date.dateTime=item.created_at;
      date.textContent=new Date(item.created_at).toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'});
      const message=document.createElement('p'); message.textContent=item.message;
      head.append(author,date); article.append(head,message);
      const reply=replyByEntry.get(item.id);
      if(reply){
        const card=document.createElement('div');card.className='guestbook-reply';
        const label=document.createElement('span');label.className='guestbook-reply-label';label.textContent='A reply';
        const replyHead=document.createElement('div');replyHead.className='guestbook-reply-head';
        const replyAuthor=document.createElement('strong');replyAuthor.textContent=reply.author_name||'Siddharth';
        const replyDate=document.createElement('time');replyDate.dateTime=reply.created_at;
        replyDate.textContent=new Date(reply.created_at).toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'});
        const replyText=document.createElement('p');replyText.textContent=reply.message;
        replyHead.append(replyAuthor,replyDate);card.append(label,replyHead,replyText);article.append(card);
      }
      guestbookEntries.append(article);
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
    const {data,error}=await supabase.functions.invoke('public-submissions',{
      body:{type:'guestbook',display_name:name,message,website:trap}
    });
    guestbookForm.dataset.busy='false'; if(button)button.disabled=false;
    if(error || !data?.ok) {
      if(guestbookStatus)guestbookStatus.textContent=data?.error || 'Your note could not be sent just now. Please try again.';
      console.error('Guestbook submission failed:',error || data); return;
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
    for (const [key,platform] of [
      ['socialFacebook','facebook'],
      ['socialInstagram','instagram'],
      ['socialWhatsapp','whatsapp']
    ]) {
      const fallback = platform === 'facebook' ? 'https://www.facebook.com/sid.sh06' : '';
      const raw = profile?.content?.[key] || fallback;
      applySocialLink(document.getElementById('footer-' + platform), platform, raw);
    }
    const homeHost = document.getElementById('live-posts');
    const allHost = document.getElementById('all-posts');
    const searchInput = document.getElementById('thought-search');
    const categorySelect = document.getElementById('thought-category');
    const featuredHost = document.getElementById('journal-featured');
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
      byId('reader-like').disabled = true;
      byId('reader-like').title = 'Reactions are temporarily paused until visitor identity can be verified securely.';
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
    // Public reactions are read-only until the app uses a server-verifiable visitor identity.
    byId('comment-form')?.addEventListener('submit',async event=>{
      event.preventDefault();
      if(!activePostId) return;
      const button=byId('comment-form').querySelector('button');
      const name=byId('comment-name').value.trim() || 'Guest';
      const body=byId('comment-body').value.trim();
      const website=byId('comment-website')?.value.trim() || '';
      if(!body) return;
      button.disabled=true; byId('comment-status').textContent='Posting…';
      const {data,error}=await supabase.functions.invoke('public-submissions',{
        body:{type:'comment',post_id:activePostId,display_name:name,message:body,website}
      });
      button.disabled=false;
      if(error || !data?.ok){byId('comment-status').textContent=data?.error || 'Could not post. Please try again.';console.error('Comment submission failed:',error || data);return;}
      byId('comment-form').reset(); byId('comment-status').textContent='Comment posted.';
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
      card.className = 'thought-card is-visible';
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

      // Keep the category menu in sync with the categories used in published posts.
      // Editors can introduce a new category without needing a code change.
      if (categorySelect) {
        const current = category;
        const editorialFormats = ['Essays','Field Notes','Reading Notes','Open Questions'];
        const categories = [...new Set([...editorialFormats,...journalPosts.map(post => String(post.category || 'Reflection').trim()).filter(Boolean)])]
          .sort((a,b) => { const ai=editorialFormats.indexOf(a), bi=editorialFormats.indexOf(b); return ai>=0 || bi>=0 ? (ai<0?99:ai)-(bi<0?99:bi) : a.localeCompare(b); });
        categorySelect.replaceChildren(new Option('All categories','all'));
        categories.forEach(name => categorySelect.add(new Option(name,name)));
        categorySelect.value = categories.includes(current) ? current : 'all';
      }

      if (featuredHost) {
        featuredHost.replaceChildren();
        const featured = filtered[0];
        if (featured) {
          const panel = document.createElement('article'); panel.className = 'featured-story';
          const copy = document.createElement('div'); copy.className = 'featured-story-copy';
          const kicker = document.createElement('span'); kicker.className = 'featured-kicker'; kicker.textContent = 'LATEST / EDITORIAL PICK';
          const title = document.createElement('h2'); title.textContent = featured.title;
          const summary = document.createElement('p'); summary.textContent = excerpt(featured.body);
          const meta = document.createElement('div'); meta.className = 'featured-story-meta';
          const category = document.createElement('span'); category.textContent = featured.category || 'Reflection';
          const date = document.createElement('time'); date.dateTime = featured.created_at; date.textContent = formatDate(featured.created_at);
          const duration = document.createElement('span'); duration.textContent = readingMinutes(featured.body) + ' min read';
          meta.append(category,date,duration);
          const open = document.createElement('button'); open.type = 'button'; open.textContent = 'Read the story ↗';
          open.addEventListener('click', () => openArticle(featured.id));
          copy.append(kicker,title,summary,meta,open); panel.append(copy);
          if (featured.image_url) { const image = document.createElement('img'); image.className = 'featured-story-image'; image.src = featured.image_url; image.alt = ''; image.loading = 'lazy'; panel.append(image); }
          featuredHost.append(panel);
        }
      }

      if (!filtered.length) {
        const empty = document.createElement('div'); empty.className = 'journal-empty';
        empty.textContent = journalPosts.length
          ? 'No notes match your search. Try another phrase or category.'
          : 'No published notes yet. New thoughts will appear here when they are ready.';
        allHost.append(empty);
        return;
      }
      allHost.append(...filtered.slice(1).map(makePostCard));
    }

    let paragraphRevealObserver = null;

    function renderArticleBody(host, rawBody) {
      const source = String(rawBody || '').replace(/\r\n?/g, '\n').trim();
      host.replaceChildren();
      paragraphRevealObserver?.disconnect();
      paragraphRevealObserver = null;
      if (!source) return;

      if (!document.getElementById('progressive-reading-styles')) {
        const style = document.createElement('style');
        style.id = 'progressive-reading-styles';
        style.textContent = `
          .article-body {
            counter-reset: reading-card;
            white-space: normal;
          }
          .article-body .article-paragraph-card {
            counter-increment: reading-card;
            position: relative;
            isolation: isolate;
            overflow: hidden;
            margin: 0 0 clamp(22px, 4.5vw, 34px);
            padding: clamp(23px, 4.5vw, 38px) clamp(21px, 4.5vw, 38px);
            border: 1px solid rgba(145, 166, 205, .22);
            border-radius: 21px;
            background:
              radial-gradient(ellipse at 8% 0%, rgba(125, 151, 210, .105), transparent 56%),
              linear-gradient(145deg, rgba(255,255,255,.055), rgba(255,255,255,.018));
            box-shadow:
              0 18px 48px rgba(0,0,0,.13),
              inset 0 1px 0 rgba(255,255,255,.055);
            backdrop-filter: blur(14px);
            -webkit-backdrop-filter: blur(14px);
            opacity: 0;
            transform: translate3d(0, 34px, 0) scale(.982);
            filter: blur(3px);
            transition:
              opacity 820ms ease,
              transform 900ms cubic-bezier(.18,.72,.22,1),
              filter 820ms ease,
              border-color 820ms ease,
              box-shadow 820ms ease;
            will-change: opacity, transform, filter;
          }
          .article-body .article-paragraph-card::before {
            content: "THOUGHT  /  " counter(reading-card, decimal-leading-zero);
            display: block;
            margin: 0 0 17px;
            color: var(--muted, #9aa6bd);
            font: 600 .65rem/1.2 system-ui, sans-serif;
            letter-spacing: .19em;
            opacity: .78;
          }
          .article-body .article-paragraph-card::after {
            content: "";
            position: absolute;
            z-index: -1;
            width: 190px;
            height: 190px;
            top: -125px;
            right: -75px;
            border-radius: 50%;
            background: radial-gradient(circle, rgba(143,169,226,.15), transparent 70%);
            pointer-events: none;
          }
          .article-body .article-paragraph-card p {
            margin: 0;
            color: inherit;
            line-height: inherit;
            white-space: pre-wrap;
          }
          .article-body .article-paragraph-card:first-child p::first-letter {
            font-family: Georgia, serif;
            font-size: 1.22em;
          }
          .article-body .article-paragraph-card.is-visible {
            opacity: 1;
            transform: translate3d(0,0,0) scale(1);
            filter: blur(0);
            border-color: rgba(145, 166, 205, .32);
            box-shadow:
              0 22px 58px rgba(0,0,0,.17),
              inset 0 1px 0 rgba(255,255,255,.075);
            will-change: auto;
          }
          @media (max-width: 600px) {
            .article-body .article-paragraph-card {
              border-radius: 17px;
              padding: 22px 19px 24px;
              margin-bottom: 21px;
            }
            .article-body .article-paragraph-card::before {
              margin-bottom: 13px;
              font-size: .6rem;
            }
          }
          @media (prefers-reduced-motion: reduce) {
            .article-body .article-paragraph-card {
              opacity: 1;
              transform: none;
              filter: none;
              transition: none;
              will-change: auto;
            }
          }
        `;
        document.head.append(style);
      }

      const paragraphs = source.split(/\n[ \t]*\n+/).map(part => part.trim()).filter(Boolean);
      const supportsReveal = 'IntersectionObserver' in window &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (supportsReveal) {
        paragraphRevealObserver = new IntersectionObserver(entries => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add('is-visible');
            paragraphRevealObserver?.unobserve(entry.target);
          }
        }, {
          root: null,
          rootMargin: '0px 0px -14% 0px',
          threshold: 0.08
        });
      }

      for (const paragraph of paragraphs) {
        const card = document.createElement('section');
        card.className = 'article-paragraph-card';
        const element = document.createElement('p');
        element.className = 'article-paragraph';
        element.textContent = paragraph;
        card.append(element);
        host.append(card);
        if (paragraphRevealObserver) paragraphRevealObserver.observe(card);
        else card.classList.add('is-visible');
      }
    }

    let currentArticle = null;
    let preferredArticleLanguage = 'en';
    try {
      const savedLanguage = localStorage.getItem('sid-article-language-v1');
      if (savedLanguage === 'en' || savedLanguage === 'bn') preferredArticleLanguage = savedLanguage;
    } catch {}

    function applyArticleLanguage(post, language) {
      if (!post) return;
      const hasBangla = Boolean(String(post.title_bn || '').trim() && String(post.body_bn || '').trim());
      const useBangla = language === 'bn' && hasBangla;
      const title = byId('reader-title');
      const body = byId('reader-body');
      title.textContent = useBangla ? post.title_bn : post.title;
      title.lang = useBangla ? 'bn' : 'en';
      body.lang = useBangla ? 'bn' : 'en';
      renderArticleBody(body, useBangla ? post.body_bn : post.body);
      byId('reader-time').textContent = readingMinutes(useBangla ? post.body_bn : post.body) + ' min read';
      const note = byId('reader-language-note');
      if (note) {
        note.hidden = !(language === 'bn' && !hasBangla);
        note.textContent = 'বাংলা অনুবাদ এখনও যোগ করা হয়নি। আপাতত ইংরেজি সংস্করণ দেখানো হচ্ছে।';
      }
      const englishButton = byId('reader-language-en');
      const banglaButton = byId('reader-language-bn');
      englishButton?.classList.toggle('is-active', language === 'en');
      banglaButton?.classList.toggle('is-active', language === 'bn');
      englishButton?.setAttribute('aria-pressed', String(language === 'en'));
      banglaButton?.setAttribute('aria-pressed', String(language === 'bn'));
    }

    function setArticleLanguage(language) {
      if (language !== 'en' && language !== 'bn') return;
      preferredArticleLanguage = language;
      try { localStorage.setItem('sid-article-language-v1', language); } catch {}
      applyArticleLanguage(currentArticle, language);
    }
    byId('reader-language-en')?.addEventListener('click', () => setArticleLanguage('en'));
    byId('reader-language-bn')?.addEventListener('click', () => setArticleLanguage('bn'));

    function openArticle(postId) {
      const post = journalPosts.find(item => String(item.id) === String(postId));
      if (!post || !reader || !listView) {
        console.warn('Journal article could not be opened:', postId);
        return;
      }

      // Populate the reader before revealing it, so visitors never see an empty panel.
      byId('reader-category').textContent = post.category || 'Reflection';
      byId('reader-date').textContent = formatDate(post.created_at);
      byId('reader-time').textContent = readingMinutes(post.body) + ' min read';
      currentArticle = post;
      applyArticleLanguage(post, preferredArticleLanguage);

      const readerImage = byId('reader-image');
      if (readerImage) {
        readerImage.hidden = !post.image_url;
        if (post.image_url) readerImage.src = post.image_url;
        else readerImage.removeAttribute('src');
      }

      // The language-aware body renderer above preserves the progressive reading effect.
      // The motion layer initially observes this reader while it is hidden.
      // Reveal it synchronously here instead of waiting for an observer callback
      // that may not fire reliably after a hidden-to-visible transition on mobile.
      reader.classList.add('is-visible');
      byId('comment-name').value = '';
      byId('comment-body').value = '';
      byId('comment-status').textContent = '';
      activePostId = String(post.id);

      // Switch to the journal view synchronously before exposing the reader.
      // The global showView wrapper adds a delayed cinematic transition. Calling
      // it here can leave the reader hidden behind the transition on mobile.
      document.body.dataset.view = 'thoughts';
      document.querySelectorAll('.home,.page').forEach(el => {
        el.classList.toggle('active', el.id === 'thoughts');
        el.classList.remove('view-leaving', 'view-entering');
      });
      history.replaceState(null, '', '#thoughts');
      listView.hidden = true;
      reader.hidden = false;
      requestAnimationFrame(() => {
        reader.hidden = false;
        listView.hidden = true;
        window.scrollTo({ top: 0, behavior: 'auto' });
      });

      // Engagement data is read-only for views. Public view tracking was disabled
      // because caller-supplied visitor IDs can be forged to inflate the counter.
      (async () => {
        try {
          await refreshEngagement(post);
        } catch (error) {
          console.error('Could not refresh article engagement:', error);
        }
      })();
    }
    // Expose the same journal reader to constellation discoveries.
    window.openJournalArticle = openArticle;

    function closeArticle() {
      if (!reader || !listView) return;
      reader.hidden = true;
      listView.hidden = false;
    }

    // One delegated listener covers both the home-page previews and full journal.
    // This keeps the Read Article action working even when cards are re-rendered.
    document.addEventListener('click', event => {
      const card = event.target.closest('.thought-card[data-post-id]');
      if (!card || !card.closest('#live-posts, #all-posts')) return;
      event.preventDefault();
      openArticle(card.dataset.postId);
    });
    if (searchInput) searchInput.addEventListener('input', renderJournal);
    if (categorySelect) categorySelect.addEventListener('change', renderJournal);
    document.querySelectorAll('[data-journal-format]').forEach(button => {
      button.addEventListener('click', () => {
        if (categorySelect) {
          categorySelect.value = button.dataset.journalFormat;
          renderJournal();
          document.getElementById('thoughts-list-view')?.scrollIntoView({behavior:'smooth',block:'start'});
        }
      });
    });
    document.getElementById('back-to-thoughts')?.addEventListener('click', closeArticle);

    const {data:posts,error:postsError}=await supabase.from('site_posts')
      .select('id,title,body,title_bn,body_bn,category,created_at,image_url')
      .eq('published',true).order('created_at',{ascending:false});

    // Always replace the loading placeholders with a clear result. Previously a
    // failed request was silently ignored, leaving visitors with a permanently
    // empty journal and no indication of what had failed.
    const showJournalMessage = (message, isError = false) => {
      const makeMessage = () => {
        const box = document.createElement('div');
        box.className = isError ? 'journal-empty journal-load-error' : 'journal-empty';
        box.textContent = message;
        return box;
      };
      if (allHost) allHost.replaceChildren(makeMessage());
      if (homeHost) {
        const box = document.createElement('article');
        box.className = 'journalbox';
        const heading = document.createElement('h3');
        heading.textContent = isError ? 'The journal is taking a break' : 'A living notebook';
        const body = document.createElement('p');
        body.textContent = message;
        box.append(heading, body);
        homeHost.replaceChildren(box);
      }
      if (countLabel) countLabel.textContent = isError ? 'Journal unavailable' : '0 notes';
    };

    if (postsError) {
      console.error('Could not load published journal posts:', postsError);
      journalPosts = [];
      showJournalMessage('The journal could not load right now. Please refresh in a moment.', true);
    } else {
      journalPosts = Array.isArray(posts) ? posts : [];
      try {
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
        window.dispatchEvent(new CustomEvent('sid:journal-ready',{detail:{posts:journalPosts}}));
      } catch (renderError) {
        console.error('Could not render published journal posts:', renderError);
        showJournalMessage('The post data arrived, but the journal could not display it. Please refresh the page.', true);
      }
    }
  } catch(error) { console.error('Could not load shared website content:',error); }
}

import './motion.js?v=20261224-journal-visibility-fix';
