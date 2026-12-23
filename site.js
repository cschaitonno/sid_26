import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
const cfg = window.SITE_CONFIG || {};
const ready = cfg.supabaseUrl && cfg.supabaseAnonKey &&
  !cfg.supabaseUrl.includes('PASTE_') && !cfg.supabaseAnonKey.includes('PASTE_');

function socialUrl(platform, raw) {
  const value = String(raw || '').trim();
  if (!value) return '';
  if (/^https:\/\//i.test(value)) {
    try {
      const url = new URL(value);
      const allowed = {
        facebook: ['facebook.com','www.facebook.com','m.facebook.com'],
        instagram: ['instagram.com','www.instagram.com'],
        whatsapp: ['wa.me','www.whatsapp.com','whatsapp.com']
      };
      return allowed[platform]?.includes(url.hostname.toLowerCase()) ? url.href : '';
    } catch { return ''; }
  }
  const handle = value.replace(/^@/, '').replace(/^\/+|\/+$/g, '');
  if (!handle || /[\s/?#]/.test(handle)) return '';
  if (platform === 'facebook') return 'https://www.facebook.com/' + encodeURIComponent(handle);
  if (platform === 'instagram') return 'https://www.instagram.com/' + encodeURIComponent(handle) + '/';
  if (platform === 'whatsapp') return 'https://wa.me/' + encodeURIComponent(handle);
  return '';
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
      const link=document.getElementById(id);
      const raw=profile?.content?.[key] || '';
      const url=socialUrl(platform,raw);
      const label=link?.querySelector('small');
      if (!link) continue;
      if (url) {
        link.href=url; link.target='_blank'; link.rel='noopener noreferrer';
        link.removeAttribute('aria-disabled'); link.removeAttribute('title');
        if (label) label.textContent=raw.trim().startsWith('http') ? new URL(url).pathname.replace(/\/$/,'') || 'Open profile' : '@'+raw.trim().replace(/^@/,'');
      } else {
        link.href='#connect'; link.removeAttribute('target'); link.removeAttribute('rel');
        link.setAttribute('aria-disabled','true');
        link.title=platform==='instagram' ? 'Instagram username has not been added yet' : 'Profile link has not been configured';
        if (label) label.textContent=platform==='instagram' ? 'Username not added yet' : 'Link not configured';
      }
    }
    const host=document.getElementById('live-posts');
    if(host) {
      const {data:posts,error}=await supabase.from('site_posts').select('title,body,created_at').eq('published',true).order('created_at',{ascending:false});
      if(!error && posts?.length) {
        const allHost=document.getElementById('all-posts');
        const renderPost=(post)=>{
          const article=document.createElement('article'); article.className='journalbox';
          const heading=document.createElement('h3'); heading.textContent=post.title;
          const date=document.createElement('time'); date.textContent=new Date(post.created_at).toLocaleDateString(undefined,{year:'numeric',month:'long',day:'numeric'});
          const body=document.createElement('p'); body.textContent=post.body;
          article.append(heading,date,body); return article;
        };
        host.replaceChildren(...posts.slice(0,3).map(renderPost));
        if(allHost) allHost.replaceChildren(...posts.map(renderPost));
      }
    }
  } catch(error) { console.error('Could not load shared website content:',error); }
}
