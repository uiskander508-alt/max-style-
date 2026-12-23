const SUPABASE_URL = 'https://rvunwtdaqvxjcvumurtm.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_goSZ6L709M3I7htGOyt4eA_yxF-km0u';
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
let session=null, me=null, peer=null, signupMode=false, channel=null;
const $=id=>document.getElementById(id);
function view(id){
 document.querySelectorAll('.view').forEach(x=>{x.classList.toggle('active',x.id===id);});
 document.querySelectorAll('.nav-btn').forEach(x=>x.classList.toggle('active',x.dataset.view===id));
 document.body.classList.toggle('chat-open',id==='chatView');
 document.getElementById('topHeader').classList.toggle('header-hidden',id==='chatView');
}
function message(el,s){$(el).textContent=s;}
$('loginTab').onclick=()=>setMode(false); $('signupTab').onclick=()=>setMode(true);
function setMode(v){signupMode=v;$('loginTab').classList.toggle('active',!v);$('signupTab').classList.toggle('active',v);$('usernameWrap').classList.toggle('hidden',!v);$('authSubmit').textContent=v?'Создать аккаунт':'Войти';$('password').autocomplete=v?'new-password':'current-password';message('authStatus','');}
$('authSubmit').onclick=async()=>{
 const email=$('email').value.trim(), password=$('password').value, username=$('username').value.trim().toLowerCase().replace(/[^a-z0-9_]/g,'');
 if(!email||password.length<6){message('authStatus','Укажи почту и пароль минимум из 6 символов.');return;}
 message('authStatus','Подключаемся…');$('authSubmit').disabled=true;
 try {
  let result;
  if(signupMode) {
   if(username.length<3) throw new Error('Имя пользователя: минимум 3 символа (латиница, цифры или _).');
   result=await db.auth.signUp({email,password,options:{data:{username}}});
   if(result.error)throw result.error;
   message('authStatus',result.data.session?'Аккаунт создан!':'Аккаунт создан. Проверь почту и подтверди адрес, затем войди.');
   if(result.data.session) await loadAccount(result.data.session);
  } else {
   result=await db.auth.signInWithPassword({email,password});
   if(result.error)throw result.error;
   await loadAccount(result.data.session);
  }
 } catch(e){message('authStatus',e.message||'Ошибка подключения');} finally{$('authSubmit').disabled=false;}
};
async function loadAccount(s){
 session=s; const {data,error}=await db.from('profiles').select('id,username').eq('id',s.user.id).maybeSingle();
 if(error)throw error;
 if(!data)throw new Error('Профиль ещё создаётся. Попробуй выйти и войти снова.');
 me=data; $('accountLabel').textContent='@'+me.username;$('myUsername').textContent='@'+me.username;$('myEmail').textContent=s.user.email;$('myAvatar').textContent=me.username[0].toUpperCase();$('editUsername').value=me.username;
 const savedAccent=localStorage.getItem('maxStyleAccent')||'#a855f7';document.documentElement.style.setProperty('--accent',savedAccent);$('accentColor').value=savedAccent;
 $('bottomNav').classList.remove('hidden');view('peopleView');await loadPeople();
}
async function loadPeople(){
 const q=$('peopleSearch').value.trim().toLowerCase();
 let req=db.from('profiles').select('id,username').neq('id',me.id).order('username').limit(100);
 if(q)req=req.ilike('username','%'+q+'%');
 const {data,error}=await req;const root=$('peopleList');root.innerHTML='';
 if(error){root.textContent=error.message;return;}
 if(!data.length){root.innerHTML='<div class="empty">Пользователи не найдены</div>';return;}
 data.forEach(p=>{const b=document.createElement('button');b.className='person';b.type='button';const av=document.createElement('div');av.className='person-avatar';av.textContent=p.username[0].toUpperCase();const t=document.createElement('div');const strong=document.createElement('b');strong.textContent='@'+p.username;const small=document.createElement('small');small.textContent='Открыть личный чат';t.append(strong,small);b.append(av,t);b.onclick=()=>openPeer(p);root.append(b);});
}
$('peopleSearch').addEventListener('input',()=>{clearTimeout(window.peopleTimer);window.peopleTimer=setTimeout(loadPeople,250);});
async function openPeer(p){peer=p;$('peerName').textContent='@'+p.username;$('peerAvatar').textContent=p.username[0].toUpperCase();view('chatView');await loadMessages();if(channel)await db.removeChannel(channel);channel=db.channel('dm-'+[me.id,p.id].sort().join('-')).on('postgres_changes',{event:'INSERT',schema:'public',table:'messages'},payload=>{if(payload.new.sender_id===peer.id||payload.new.receiver_id===peer.id)loadMessages();}).subscribe();}
async function loadMessages(){
 if(!peer)return;const {data,error}=await db.from('messages').select('id,sender_id,receiver_id,body,created_at').or(`and(sender_id.eq.${me.id},receiver_id.eq.${peer.id}),and(sender_id.eq.${peer.id},receiver_id.eq.${me.id})`).order('created_at');
 const root=$('messages');root.innerHTML='';if(error){root.textContent=error.message;return;}
 data.forEach(m=>{const b=document.createElement('div');b.className='bubble'+(m.sender_id===me.id?' mine':'');b.textContent=m.body;const tm=document.createElement('time');tm.textContent=new Date(m.created_at).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'});b.append(tm);root.append(b);});root.scrollTop=root.scrollHeight;
}
$('sendForm').onsubmit=async e=>{e.preventDefault();const body=$('messageText').value.trim();if(!body||!peer)return;$('messageText').value='';const {error}=await db.from('messages').insert({sender_id:me.id,receiver_id:peer.id,body});if(error){alert('Не удалось отправить: '+error.message);$('messageText').value=body;}else await loadMessages();};
$('backPeople').onclick=async()=>{if(channel){await db.removeChannel(channel);channel=null;}view('peopleView');};
document.querySelectorAll('.nav-btn').forEach(b=>b.onclick=()=>view(b.dataset.view));
$('saveProfile').onclick=async()=>{
 const username=$('editUsername').value.trim().toLowerCase().replace(/[^a-z0-9_]/g,'');
 if(username.length<3){message('profileStatus','Имя должно содержать минимум 3 символа: латиница, цифры или _.');return;}
 message('profileStatus','Сохраняем…');$('saveProfile').disabled=true;
 try{
  const {data,error}=await db.from('profiles').update({username}).eq('id',me.id).select('id,username').single();
  if(error)throw error;me=data;$('myUsername').textContent='@'+me.username;$('accountLabel').textContent='@'+me.username;$('myAvatar').textContent=me.username[0].toUpperCase();
  const accent=$('accentColor').value;localStorage.setItem('maxStyleAccent',accent);document.documentElement.style.setProperty('--accent',accent);
  message('profileStatus','Профиль сохранён!');
 }catch(e){message('profileStatus',e.code==='23505'?'Это имя уже занято. Выбери другое.':(e.message||'Не удалось сохранить профиль'));}
 finally{$('saveProfile').disabled=false;}
};
$('logout').onclick=async()=>{if(channel)await db.removeChannel(channel);await db.auth.signOut();session=null;me=null;peer=null;$('bottomNav').classList.add('hidden');$('accountLabel').textContent='Не выполнен вход';setMode(false);view('authView');};
db.auth.onAuthStateChange((event,s)=>{if(event==='SIGNED_IN'&&s&&!me)loadAccount(s).catch(e=>message('authStatus',e.message));});
(async()=>{const {data}=await db.auth.getSession();if(data.session)await loadAccount(data.session).catch(e=>message('authStatus',e.message));})();
