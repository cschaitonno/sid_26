import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
const cfg=window.SITE_CONFIG||{};
const configured=cfg.supabaseUrl?.startsWith('https://')&&cfg.supabaseAnonKey&&!cfg.supabaseAnonKey.includes('PASTE_')&&cfg.adminUserId&&!cfg.adminUserId.includes('PASTE_');
const login=document.getElementById('login'),dashboard=document.getElementById('dashboard'),loginStatus=document.getElementById('loginStatus'),saveStatus=document.getElementById('saveStatus');
if(!configured){loginStatus.textContent='Setup is incomplete. Add your Supabase URL, publishable/anon key, and admin user UUID in supabase-config.js, then run supabase-setup.sql in the Supabase SQL Editor.';}
else{
 const supabase=createClient(cfg.supabaseUrl,cfg.supabaseAnonKey),form=document.getElementById('postForm'),posts=document.getElementById('posts');
 const status=(el,msg)=>el.textContent=msg;
 function node(tag,value){const el=document.createElement(tag);el.textContent=value??'';return el;}
 function clearForm(){form.reset();document.getElementById('postId').value='';document.getElementById('formHeading').textContent='Write a post';document.getElementById('cancelEdit').classList.add('hidden');}
 async function loadPosts(){
  posts.replaceChildren(node('p','Loading posts…'));
  const {data,error}=await supabase.from('site_posts').select('*').order('created_at',{ascending:false});
  if(error){posts.replaceChildren(node('p','Could not load posts: '+error.message));return;}
  posts.replaceChildren();if(!data.length){posts.append(node('p','No posts yet.'));return;}
  for(const post of data){const item=document.createElement('article');item.className='post';const heading=node('h3',post.title),state=node('div',post.published?'Published':'Draft');state.className='small';const body=node('p',post.body);
   const edit=node('button','Edit');edit.className='btn secondary';edit.type='button';edit.addEventListener('click',()=>{document.getElementById('postId').value=post.id;document.getElementById('title').value=post.title;document.getElementById('body').value=post.body;document.getElementById('published').checked=post.published;document.getElementById('formHeading').textContent='Edit post';document.getElementById('cancelEdit').classList.remove('hidden');window.scrollTo({top:0,behavior:'smooth'});});
   const del=node('button','Delete');del.className='btn danger';del.type='button';del.addEventListener('click',async()=>{if(!confirm('Delete this post permanently?'))return;const {error}=await supabase.from('site_posts').delete().eq('id',post.id);if(error){status(saveStatus,error.message);return;}await loadPosts();});
   item.append(heading,state,body,edit,del);posts.append(item);
  }
 }
 async function verifySession(){const {data:{session}}=await supabase.auth.getSession();if(!session){login.classList.remove('hidden');dashboard.classList.add('hidden');return;}if(session.user.id!==cfg.adminUserId){await supabase.auth.signOut();login.classList.remove('hidden');dashboard.classList.add('hidden');status(loginStatus,'This account is not authorised as the site administrator.');return;}login.classList.add('hidden');dashboard.classList.remove('hidden');await loadPosts();}
 document.getElementById('loginForm').addEventListener('submit',async e=>{e.preventDefault();status(loginStatus,'Signing in…');const {error}=await supabase.auth.signInWithPassword({email:document.getElementById('email').value,password:document.getElementById('password').value});if(error){status(loginStatus,error.message);return;}status(loginStatus,'');await verifySession();});
 document.getElementById('logout').addEventListener('click',async()=>{await supabase.auth.signOut();await verifySession();});
 document.getElementById('cancelEdit').addEventListener('click',clearForm);
 form.addEventListener('submit',async e=>{e.preventDefault();status(saveStatus,'Saving…');const id=document.getElementById('postId').value,payload={title:document.getElementById('title').value.trim(),body:document.getElementById('body').value.trim(),published:document.getElementById('published').checked};const result=id?await supabase.from('site_posts').update(payload).eq('id',id):await supabase.from('site_posts').insert(payload);if(result.error){status(saveStatus,'Could not save: '+result.error.message);return;}status(saveStatus,'Saved.');clearForm();await loadPosts();});
 supabase.auth.onAuthStateChange(()=>{setTimeout(verifySession,0);});verifySession();
}