import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
const cfg = window.SITE_CONFIG || {};
const $ = id => document.getElementById(id);
const fields = [
  ['intro','Homepage introduction','textarea'],
  ['motto','Personal motto','input'],
  ['about1','About · paragraph one','textarea'],
  ['about2','About · paragraph two','textarea'],
  ['quote','Featured quote','textarea'],
  ['about3','About · closing paragraph','textarea'],
  ['contact','Contact section','textarea'],
  ['socialFacebook','Facebook username or profile URL','input'],
  ['socialInstagram','Instagram username or profile URL','input'],
  ['socialWhatsapp','WhatsApp username, phone number or wa.me link','input']
];
const configured = cfg.supabaseUrl && cfg.supabaseAnonKey && cfg.adminEmail &&
  !cfg.supabaseUrl.includes('PASTE_') && !cfg.supabaseAnonKey.includes('PASTE_');
const supabase = configured ? createClient(cfg.supabaseUrl, cfg.supabaseAnonKey) : null;
let posts = [];
function status(id, message, error=false) {
  $(id).textContent = message;
  $(id).style.color = error ? '#e5a1a1' : 'var(--green)';
}
function normalizeWhatsapp(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  if (/^https:\/\//i.test(raw)) {
    try {
      const url = new URL(raw);
      if (!['wa.me','www.whatsapp.com','whatsapp.com'].includes(url.hostname.toLowerCase())) return null;
      const contact = url.pathname.replace(/^\/+|\/+$/g, '').replace(/^@/, '');
      return /^\d{8,15}$/.test(contact) || /^[A-Za-z0-9._]{3,35}$/.test(contact)
        ? 'https://wa.me/' + contact : null;
    } catch { return null; }
  }
  const handle = raw.replace(/^@/, '');
  if (/^[A-Za-z0-9._]{3,35}$/.test(handle)) return 'https://wa.me/' + handle;
  const digits = raw.replace(/[\s()+.-]/g, '');
  return /^\d{8,15}$/.test(digits) ? 'https://wa.me/' + digits : null;
}

function isAdmin(user) {
  return Boolean(user?.email && user.email.toLowerCase() === cfg.adminEmail.toLowerCase());
}
function lock() {
  $('editor').classList.add('hidden');
  $('loginPanel').classList.remove('hidden');
  $('password').value = '';
}
function renderFields(content) {
  const host = $('fields');
  host.replaceChildren();
  for (const [key,label,type] of fields) {
    const wrap = document.createElement('div'); wrap.className = 'field';
    const lab = document.createElement('label'); lab.htmlFor = 'f_' + key; lab.textContent = label;
    const input = document.createElement(type === 'textarea' ? 'textarea' : 'input');
    input.id = 'f_' + key; input.value = content?.[key] || '';
    if (key === 'socialWhatsapp') input.placeholder = '@sid_sh6, phone number or WhatsApp link';
    if (key === 'socialInstagram') input.placeholder = '@username or Instagram profile URL';
    wrap.append(lab,input); host.append(wrap);
  }
}
function resetPostForm() {
  $('journalForm').reset(); $('postId').value = '';
  $('cancelPost').classList.add('hidden');
}
function renderPosts() {
  const host = $('postList'); host.replaceChildren();
  if (!posts.length) {
    const p = document.createElement('p'); p.className = 'muted';
    p.textContent = 'No journal entries yet. Add your first one above.'; host.append(p); return;
  }
  for (const post of posts) {
    const el = document.createElement('article'); el.className = 'post';
    const h = document.createElement('h3'); h.textContent = post.title;
    const pill = document.createElement('span'); pill.className = 'pill';
    pill.textContent = (post.category || 'Reflection') + ' · ' + (post.published ? 'Published' : 'Draft') + (post.title_bn && post.body_bn ? ' · বাংলা ready' : ' · English only');
    const body = document.createElement('p'); body.textContent = post.body;
    const edit = document.createElement('button'); edit.className = 'btn alt'; edit.type = 'button'; edit.textContent = 'Edit';
    edit.onclick = () => {
      $('postId').value = post.id; $('postTitle').value = post.title;
      $('postBody').value = post.body; $('postTitleBn').value = post.title_bn || ''; $('postBodyBn').value = post.body_bn || ''; $('postImage').value = post.image_url || ''; $('postCategory').value = post.category || 'Reflection'; $('postPublished').checked = post.published;
      $('cancelPost').classList.remove('hidden');
    };
    const del = document.createElement('button'); del.className = 'btn delete'; del.type = 'button'; del.textContent = 'Delete';
    del.onclick = async () => {
      if (!confirm('Permanently delete this journal entry?')) return;
      const { error } = await supabase.from('site_posts').delete().eq('id',post.id);
      if (error) return status('journalStatus',error.message,true);
      posts = posts.filter(p => p.id !== post.id); renderPosts();
      status('journalStatus','Entry deleted from the shared website.');
    };
    el.append(h,pill,body,edit,del); host.append(el);
  }
}
let guestbookRows = [];
let guestbookReplies = new Map();
function renderGuestbook() {
  const host=$('guestbookAdminList'); if(!host)return;
  host.replaceChildren();
  if(!guestbookRows.length) {
    const p=document.createElement('p'); p.className='muted';
    p.textContent='No guestbook messages yet. New visitor notes will appear here.';
    host.append(p); return;
  }
  for(const item of guestbookRows) {
    const article=document.createElement('article'); article.className='guestbook-admin-item';
    const head=document.createElement('div'); head.className='guestbook-admin-head';
    const name=document.createElement('strong'); name.textContent=item.display_name;
    const state=document.createElement('span'); state.className='guestbook-state '+item.status; state.textContent=item.status;
    name.append(state);
    const date=document.createElement('time'); date.textContent=new Date(item.created_at).toLocaleString();
    head.append(name,date);
    const message=document.createElement('p'); message.className='guestbook-admin-message'; message.textContent=item.message;
    const reply=guestbookReplies.get(item.id);
    const replyLabel=document.createElement('label');replyLabel.className='guestbook-reply-editor-label';replyLabel.textContent='Your reply';
    const replyBox=document.createElement('textarea');replyBox.className='guestbook-reply-editor';replyBox.rows=6;replyBox.maxLength=5000;
    replyBox.placeholder='Write a thoughtful reply to this visitor…';replyBox.value=reply?.message||'';
    const replyMeta=document.createElement('div');replyMeta.className='guestbook-reply-editor-meta';
    replyMeta.textContent=reply?.is_published?'Published reply':'No published reply yet';
    const actions=document.createElement('div'); actions.className='guestbook-admin-actions';
    const publish=document.createElement('button');publish.type='button';publish.className='btn';publish.textContent=reply?'Save & publish reply':'Publish reply';
    publish.addEventListener('click',()=>saveGuestbookReply(item,replyBox,publish,replyMeta));
    actions.append(publish);
    if(item.status!=='approved') {
      const approve=document.createElement('button'); approve.type='button'; approve.className='btn alt'; approve.textContent='Approve message';
      approve.addEventListener('click',()=>moderateGuestbook(item.id,'approved'));
      actions.append(approve);
    }
    if(item.status!=='rejected') {
      const reject=document.createElement('button'); reject.type='button'; reject.className='btn alt'; reject.textContent='Reject';
      reject.addEventListener('click',()=>moderateGuestbook(item.id,'rejected'));
      actions.append(reject);
    }
    const remove=document.createElement('button'); remove.type='button'; remove.className='btn delete'; remove.textContent='Delete';
    remove.addEventListener('click',async()=>{
      if(!confirm('Permanently delete this guestbook message?'))return;
      const {error}=await supabase.from('site_guestbook').delete().eq('id',item.id);
      if(error)return status('guestbookAdminStatus',error.message,true);
      guestbookRows=guestbookRows.filter(row=>row.id!==item.id);guestbookReplies.delete(item.id);renderGuestbook();
      status('guestbookAdminStatus','Message deleted.');
    });
    actions.append(remove);
    article.append(head,message,replyLabel,replyBox,replyMeta,actions); host.append(article);
  }
}
async function loadGuestbookAdminData() {
  const [entries,replies]=await Promise.all([
    supabase.from('site_guestbook').select('*').order('created_at',{ascending:false}).limit(100),
    supabase.from('site_guestbook_replies').select('*')
  ]);
  if(entries.error)throw entries.error;
  if(replies.error)throw replies.error;
  guestbookRows=entries.data||[];
  guestbookReplies=new Map((replies.data||[]).map(reply=>[reply.guestbook_id,reply]));
  renderGuestbook();
}
async function saveGuestbookReply(item,textarea,button,meta) {
  const message=textarea.value.trim();
  if(!message)return status('guestbookAdminStatus','Write a reply before publishing.',true);
  if(message.length>5000)return status('guestbookAdminStatus','Replies must be 5,000 characters or fewer.',true);
  button.disabled=true;button.textContent='Publishing…';
  const existing=guestbookReplies.get(item.id);
  const payload={guestbook_id:item.id,author_name:'Siddharth',message,is_published:true,updated_at:new Date().toISOString()};
  const result=existing
    ? await supabase.from('site_guestbook_replies').update(payload).eq('id',existing.id)
    : await supabase.from('site_guestbook_replies').insert(payload);
  if(result.error){button.disabled=false;button.textContent=existing?'Save & publish reply':'Publish reply';return status('guestbookAdminStatus',result.error.message,true);}
  if(item.status!=='approved'){
    const {error}=await supabase.from('site_guestbook').update({status:'approved'}).eq('id',item.id);
    if(error){button.disabled=false;return status('guestbookAdminStatus','Reply saved, but the visitor message could not be approved: '+error.message,true);}
  }
  const {data,error}=await supabase.from('site_guestbook_replies').select('*');
  if(error){button.disabled=false;return status('guestbookAdminStatus',error.message,true);}
  guestbookReplies=new Map((data||[]).map(reply=>[reply.guestbook_id,reply]));
  if(item.status!=='approved')item.status='approved';
  renderGuestbook();
  status('guestbookAdminStatus','Your reply is published beneath '+item.display_name+'’s message. The visitor message is approved and visible too.');
}
async function moderateGuestbook(id,nextStatus) {
  const {error}=await supabase.from('site_guestbook').update({status:nextStatus}).eq('id',id);
  if(error)return status('guestbookAdminStatus',error.message,true);
  await loadGuestbookAdminData();
  status('guestbookAdminStatus',nextStatus==='approved'?'Message approved and now visible on the public website.':'Message moved to rejected submissions.');
}

let siteNotifications = [];
let notificationChannel = null;
function renderNotifications() {
  const host=$('notificationList');
  if(!host)return;
  host.replaceChildren();
  const unread=siteNotifications.filter(item=>!item.read_at).length;
  const count=$('notificationUnreadCount');
  if(count)count.textContent=unread+' unread';
  const navCount=$('notificationNavCount');
  if(navCount){navCount.textContent=String(unread);navCount.hidden=unread===0;}
  if(!siteNotifications.length){
    const empty=document.createElement('p');empty.className='notification-empty';
    empty.textContent='You are all caught up. New website activity will appear here.';
    host.append(empty);return;
  }
  for(const item of siteNotifications){
    const row=document.createElement('article');
    row.className='notification-item'+(item.read_at?' is-read':'');
    const dot=document.createElement('span');dot.className='notification-dot';dot.setAttribute('aria-hidden','true');
    const copy=document.createElement('div');copy.className='notification-copy';
    const title=document.createElement('strong');title.textContent=item.title;
    const message=document.createElement('p');message.textContent=item.message;
    const date=document.createElement('time');date.dateTime=item.created_at;
    date.textContent=new Date(item.created_at).toLocaleString();
    copy.append(title,message,date);
    row.append(dot,copy);
    if(!item.read_at){
      const button=document.createElement('button');button.type='button';button.className='btn alt';button.textContent='Mark read';
      button.addEventListener('click',()=>markNotificationRead(item.id));
      row.append(button);
    }
    host.append(row);
  }
}
async function loadNotifications() {
  const {data,error}=await supabase.from('site_notifications')
    .select('id,event_type,title,message,metadata,created_at,read_at')
    .order('created_at',{ascending:false}).limit(100);
  if(error)throw error;
  siteNotifications=data||[];
  renderNotifications();
}
async function markNotificationRead(id) {
  const {error}=await supabase.from('site_notifications').update({read_at:new Date().toISOString()}).eq('id',id);
  if(error)return status('browserNotificationStatus','Could not update notification: '+error.message,true);
  const item=siteNotifications.find(row=>row.id===id);
  if(item)item.read_at=new Date().toISOString();
  renderNotifications();
}
async function markAllNotificationsRead() {
  const {error}=await supabase.from('site_notifications').update({read_at:new Date().toISOString()}).is('read_at',null);
  if(error)return status('browserNotificationStatus','Could not mark notifications as read: '+error.message,true);
  siteNotifications=siteNotifications.map(item=>item.read_at?item:{...item,read_at:new Date().toISOString()});
  renderNotifications();
}
function subscribeToNotifications() {
  if(notificationChannel)supabase.removeChannel(notificationChannel);
  notificationChannel=supabase.channel('site-owner-activity')
    .on('postgres_changes',{event:'INSERT',schema:'public',table:'site_notifications'},payload=>{
      const item=payload.new;
      if(!item?.id||siteNotifications.some(row=>row.id===item.id))return;
      siteNotifications.unshift(item);
      siteNotifications=siteNotifications.slice(0,100);
      renderNotifications();
      if('Notification' in window && Notification.permission==='granted' && document.hidden){
        try{
          const alert=new Notification(item.title,{body:item.message,tag:'site-'+item.id});
          alert.onclick=()=>{window.focus();alert.close();};
        }catch(error){console.warn('Browser notification could not be shown:',error);}
      }
    })
    .subscribe(state=>{
      if(state==='CHANNEL_ERROR'||state==='TIMED_OUT'){
        status('browserNotificationStatus','Live updates are temporarily disconnected. Your saved notifications will still appear when you reload.',true);
      }
    });
}
$('markAllNotificationsRead')?.addEventListener('click',markAllNotificationsRead);
$('enableBrowserNotifications')?.addEventListener('click',async()=>{
  const label=$('browserNotificationStatus');
  if(!('Notification' in window)){
    if(label)label.textContent='This browser does not support desktop notifications.';
    return;
  }
  if(Notification.permission==='denied'){
    if(label)label.textContent='Browser alerts are blocked. Change this site’s notification permission in your browser settings.';
    return;
  }
  const permission=Notification.permission==='granted'?'granted':await Notification.requestPermission();
  if(label)label.textContent=permission==='granted'
    ?'Browser alerts are enabled. You will be notified when this dashboard is open in the background.'
    :'Permission was not granted. Your dashboard inbox will still save new activity.';
  $('enableBrowserNotifications').textContent=permission==='granted'?'Browser alerts enabled':'Enable browser alerts';
});

async function loadEditor() {
  const { data: profile, error: profileError } = await supabase.from('site_profile').select('content').eq('id',1).single();
  if (profileError) throw profileError;
  const { data: rows, error: postsError } = await supabase.from('site_posts').select('*').order('updated_at',{ascending:false});
  if (postsError) throw postsError;
  renderFields(profile.content || {});
  posts = rows || []; renderPosts();
  await loadGuestbookAdminData();
  await loadNotifications();
  subscribeToNotifications();
  $('loginPanel').classList.add('hidden'); $('editor').classList.remove('hidden');
}
async function verifySession() {
  if (!supabase) return;
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return;
  if (!isAdmin(session.user)) {
    await supabase.auth.signOut();
    status('loginStatus','This account is not authorised to manage this website.',true); return;
  }
  try { await loadEditor(); } catch (e) { status('loginStatus',e.message,true); }
}
if (!configured) {
  $('setupWarning').classList.remove('hidden');
  $('loginForm').classList.add('hidden');
} else {
  $('loginForm').addEventListener('submit',async e=>{
    e.preventDefault(); const button=$('loginButton'); button.disabled=true; button.textContent='Signing in…';
    const {data,error}=await supabase.auth.signInWithPassword({email:$('email').value.trim(),password:$('password').value});
    button.disabled=false; button.textContent='Sign in securely ↗';
    if(error) return status('loginStatus',error.message,true);
    if(!isAdmin(data.user)) {
      await supabase.auth.signOut();
      return status('loginStatus','This account is not authorised to edit this website.',true);
    }
    try { await loadEditor(); } catch(err) { status('loginStatus',err.message,true); }
  });
  verifySession();
}
$('logout').addEventListener('click',async()=>{if(notificationChannel){await supabase.removeChannel(notificationChannel);notificationChannel=null;}if(supabase) await supabase.auth.signOut();lock();});
$('profileForm').addEventListener('submit',async e=>{
  e.preventDefault(); if(!supabase) return;
  const content={}; for(const [key] of fields) content[key]=$('f_'+key).value.trim();
  const whatsapp=normalizeWhatsapp(content.socialWhatsapp);
  if (whatsapp === null) return status('profileStatus','WhatsApp needs an international phone number (8–15 digits) or a wa.me link containing that number. Clear the field if you do not want to show WhatsApp.',true);
  content.socialWhatsapp=whatsapp;
  const {error}=await supabase.from('site_profile').update({content}).eq('id',1);
  if(error) return status('profileStatus',error.message,true);
  status('profileStatus','Saved to the shared database. Public visitors will see the update.');
});
$('journalForm').addEventListener('submit',async e=>{
  e.preventDefault(); if(!supabase) return;
  const id=$('postId').value;
  const payload={title:$('postTitle').value.trim(),body:$('postBody').value.trim(),title_bn:$('postTitleBn').value.trim() || null,body_bn:$('postBodyBn').value.trim() || null,category:$('postCategory').value,published:$('postPublished').checked,image_url:$('postImage').value.trim() || null};
  const result=id
    ? await supabase.from('site_posts').update(payload).eq('id',id)
    : await supabase.from('site_posts').insert(payload);
  if(result.error) return status('journalStatus',result.error.message,true);
  const {data,error}=await supabase.from('site_posts').select('*').order('updated_at',{ascending:false});
  if(error) return status('journalStatus',error.message,true);
  posts=data||[]; renderPosts(); resetPostForm();
  status('journalStatus','Journal entry saved to the shared website.');
});
$('cancelPost').addEventListener('click',resetPostForm);
