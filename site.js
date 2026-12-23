// Browser-local demo content. This is not a shared publishing backend.
const PROFILE_KEY='sid26_profile_demo_v1',POSTS_KEY='sid26_posts_demo_v1';
function read(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
const profile=read(PROFILE_KEY,{});
document.querySelectorAll('[data-edit]').forEach(el=>{const key=el.dataset.edit;if(typeof profile[key]==='string')el.textContent=profile[key];});
const host=document.getElementById('live-posts');
if(host){const posts=read(POSTS_KEY,[]);if(posts.length){host.replaceChildren();for(const post of posts){const article=document.createElement('article');article.className='journalbox';article.style.marginTop='14px';const heading=document.createElement('h3');heading.textContent=post.title;const date=document.createElement('time');date.textContent=new Date(post.updatedAt).toLocaleDateString(undefined,{year:'numeric',month:'long',day:'numeric'});date.style.color='var(--accent)';const body=document.createElement('p');body.textContent=post.body;article.append(heading,date,body);host.append(article);}}}