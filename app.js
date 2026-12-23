const $=id=>document.getElementById(id);
let chats=[{id:'c1',name:'Алекс',messages:[{text:'Привет! Как тебе новый дизайн?',mine:false,time:'12:41'},{text:'Очень нравится, особенно неон 💜',mine:true,time:'12:43'}]},{id:'c2',name:'Друзья',messages:[{text:'Здесь будет ваша общая переписка',mine:false,time:'Вчера'}]},{id:'c3',name:'MAX STYLE',messages:[{text:'Добро пожаловать в свой стиль ✨',mine:false,time:'Пн'}]}];
let activeChat=null,accent='#a855f7',bannerData='',avatarData='';
try{const saved=JSON.parse(localStorage.getItem('maxstyle_chats')||'null');if(saved)chats=saved}catch(e){}
function save(){try{localStorage.setItem('maxstyle_chats',JSON.stringify(chats));localStorage.setItem('maxstyle_profile',JSON.stringify({name:$('nameInput').value,accent,bannerData,avatarData}))}catch(e){$('saveStatus').textContent='Не удалось сохранить: возможно, изображение слишком большое.'}}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function showView(id){document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id===id));document.querySelectorAll('.nav-btn').forEach(b=>b.classList.toggle('active',b.dataset.tab===id));}
document.querySelectorAll('.nav-btn').forEach(b=>b.addEventListener('click',()=>{activeChat=null;showView(b.dataset.tab)}));
function renderChats(){const q=$('searchInput').value.toLowerCase(),root=$('chatList');root.innerHTML='';const list=chats.filter(c=>c.name.toLowerCase().includes(q));if(!list.length){root.innerHTML='<div class="empty">Чаты не найдены</div>';return}list.forEach(c=>{const m=c.messages[c.messages.length-1],el=document.createElement('button');el.className='chat-item';el.innerHTML=`<div class="chat-avatar">${escapeHtml(c.name[0]||'?')}</div><div class="chat-meta"><div class="chat-line"><b>${escapeHtml(c.name)}</b><small>${escapeHtml(m?.time||'')}</small></div><div class="last-message">${m?.mine?'Вы: ':''}${escapeHtml(m?.text||'Нет сообщений')}</div></div>`;el.addEventListener('click',()=>openChat(c.id));root.appendChild(el)})}
function openChat(id){activeChat=chats.find(c=>c.id===id);if(!activeChat)return;$('chatName').textContent=activeChat.name;$('chatAvatar').textContent=activeChat.name[0]||'?';showView('conversationView');renderMessages()}
function renderMessages(){const root=$('messages');root.innerHTML='';activeChat.messages.forEach(m=>{const el=document.createElement('div');el.className='message'+(m.mine?' mine':'');el.innerHTML=`${escapeHtml(m.text)}<time>${escapeHtml(m.time||'')}</time>`;root.appendChild(el)});root.scrollTop=root.scrollHeight}
$('searchInput').addEventListener('input',renderChats);
$('backBtn').addEventListener('click',()=>{activeChat=null;showView('chatsView');renderChats()});
$('sendForm').addEventListener('submit',e=>{e.preventDefault();const text=$('messageInput').value.trim();if(!text||!activeChat)return;const d=new Date();activeChat.messages.push({text,mine:true,time:d.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})});$('messageInput').value='';save();renderMessages();renderChats()});
$('newChatBtn').addEventListener('click',()=>{$('modal').classList.remove('hidden');$('newChatName').focus()});
$('cancelModal').addEventListener('click',()=>$('modal').classList.add('hidden'));
$('createChat').addEventListener('click',()=>{const name=$('newChatName').value.trim();if(!name)return;const c={id:'c'+Date.now(),name,messages:[{text:'Чат создан. Напиши первое сообщение!',mine:false,time:'сейчас'}]};chats.unshift(c);$('newChatName').value='';$('modal').classList.add('hidden');save();renderChats();openChat(c.id)});
$('chatMenuBtn').addEventListener('click',()=>{if(!activeChat)return;if(confirm('Удалить этот демонстрационный чат?')){chats=chats.filter(c=>c.id!==activeChat.id);activeChat=null;showView('chatsView');save();renderChats()}});
function setColor(c){accent=c;document.documentElement.style.setProperty('--accent',c);$('sampleBubble').style.borderColor=c}
document.querySelectorAll('.swatch').forEach(b=>b.addEventListener('click',()=>setColor(b.dataset.color)));
$('customColor').addEventListener('input',e=>setColor(e.target.value));
$('nameInput').addEventListener('input',()=>$('previewName').textContent=$('nameInput').value||'Твоё имя');
function readImage(file,cb){if(!file)return;const r=new FileReader();r.onload=()=>cb(r.result);r.readAsDataURL(file)}
$('bannerFile').addEventListener('change',e=>readImage(e.target.files[0],v=>{bannerData=v;$('banner').style.backgroundImage=`url("${v}")`}));
$('avatarFile').addEventListener('change',e=>readImage(e.target.files[0],v=>{avatarData=v;$('avatar').innerHTML=`<img alt="Аватар" src="${v}">`}));
$('saveProfile').addEventListener('click',()=>{save();$('saveStatus').textContent='Профиль сохранён ✓'});
try{const p=JSON.parse(localStorage.getItem('maxstyle_profile')||'null');if(p){$('nameInput').value=p.name||'Твоё имя';$('previewName').textContent=$('nameInput').value;setColor(p.accent||accent);bannerData=p.bannerData||'';avatarData=p.avatarData||'';if(bannerData)$('banner').style.backgroundImage=`url("${bannerData}")`;if(avatarData)$('avatar').innerHTML=`<img alt="Аватар" src="${avatarData}">`}}catch(e){}
renderChats();
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});