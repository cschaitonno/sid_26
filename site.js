import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
const cfg = window.SITE_CONFIG || {};
const ready = cfg.supabaseUrl && cfg.supabaseAnonKey &&
  !cfg.supabaseUrl.includes('PASTE_') && !cfg.supabaseAnonKey.includes('PASTE_');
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
    for (const [key,id] of [['socialFacebook','social-facebook'],['socialInstagram','social-instagram'],['socialWhatsapp','social-whatsapp']]) {
      const link=document.getElementById(id);
      const value=profile?.content?.[key]?.trim();
      if(link && value && /^https:\/\//i.test(value)) {
        link.href=value; link.target='_blank'; link.rel='noopener noreferrer';
        link.removeAttribute('aria-disabled'); link.removeAttribute('title');
      }
    }
    const host=document.getElementById('live-posts');
    if(host) {
      const {data:posts,error}=await supabase.from('site_posts').select('title,body,created_at').eq('published',true).order('created_at',{ascending:false});
      if(!error && posts?.length) {
        host.replaceChildren();
        for(const post of posts) {
          const article=document.createElement('article'); article.className='journalbox'; article.style.marginTop='14px';
          const heading=document.createElement('h3'); heading.textContent=post.title;
          const date=document.createElement('time'); date.textContent=new Date(post.created_at).toLocaleDateString(undefined,{year:'numeric',month:'long',day:'numeric'}); date.style.color='var(--accent)';
          const body=document.createElement('p'); body.textContent=post.body;
          article.append(heading,date,body); host.append(article);
        }
      }
    }
  } catch(error) { console.error('Could not load shared website content:',error); }
}
