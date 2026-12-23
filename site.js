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
  try {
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

    function openArticle(postId) {
      const post = journalPosts.find(item => String(item.id) === String(postId));
      if (!post || !reader || !listView) return;
      document.getElementById('reader-category').textContent = post.category || 'Reflection';
      document.getElementById('reader-date').textContent = formatDate(post.created_at);
      document.getElementById('reader-time').textContent = readingMinutes(post.body) + ' min read';
      document.getElementById('reader-title').textContent = post.title;
      const readerImage = document.getElementById('reader-image');
      if (readerImage) { readerImage.hidden = !post.image_url; if (post.image_url) readerImage.src = post.image_url; else readerImage.removeAttribute('src'); }
      document.getElementById('reader-body').textContent = post.body;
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
