import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
const cfg=window.SITE_CONFIG||{};
if(cfg.supabaseUrl?.startsWith('https://')&&cfg.supabaseAnonKey&&!cfg.supabaseAnonKey.includes('PASTE_')){
 const client=createClient(cfg.supabaseUrl,cfg.supabaseAnonKey),host=document.getElementById('live-posts');
 if(host){const {data,error}=await client.from('site_posts').select('id,title,body,created_at').eq('published',true).order('created_at',{ascending:false});
  if(error)host.textContent='Journal is temporarily unavailable.';
  else if(data.length){host.replaceChildren();for(const post of data){const article=document.createElement('article');article.className='journalbox';article.style.marginTop='14px';const title=document.createElement('h3');title.textContent=post.title;const date=document.createElement('time');date.textContent=new Date(post.created_at).toLocaleDateString(undefined,{year:'numeric',month:'long',day:'numeric'});date.style.color='var(--accent)';const body=document.createElement('p');body.textContent=post.body;article.append(title,date,body);host.append(article);}}
 }
}