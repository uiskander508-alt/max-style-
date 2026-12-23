const $ = id => document.getElementById(id);
const bannerColors = ['#7654C8','#2878D0','#D34D87','#239C82','#D28A32','#252525','#D9A7C7','#4B668C'];
const messageColors = ['#6751D8','#2878D0','#D34D87','#239C82','#D28A32','#374151'];
let bannerColor = bannerColors[0], messageColor = messageColors[0];
let avatarData = null, bannerData = null;

function toast(msg){const t=$('toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2300)}
function render(){
  $('coverPreview').style.background = bannerData ? `url("${bannerData}") center/cover` : bannerColor;
  $('avatarPreview').style.backgroundImage = avatarData ? `url("${avatarData}")` : 'none';
  $('avatarPreview').textContent = avatarData ? '' : '👤';
  $('namePreview').textContent = $('profileName').value.trim() || 'Мой профиль';
  $('bubblePreview').style.backgroundColor = messageColor;
  document.querySelectorAll('#bannerSwatches .swatch').forEach(b=>b.classList.toggle('selected',b.dataset.color===bannerColor && !bannerData));
  document.querySelectorAll('#messageSwatches .swatch').forEach(b=>b.classList.toggle('selected',b.dataset.color===messageColor));
}
function makeSwatches(target, colors, callback){
  const host=$(target);
  colors.forEach(color=>{
    const b=document.createElement('button');b.className='swatch';b.style.background=color;b.dataset.color=color;
    b.setAttribute('aria-label','Выбрать цвет '+color);b.addEventListener('click',()=>callback(color));host.appendChild(b);
  });
}
makeSwatches('bannerSwatches',bannerColors,c=>{bannerColor=c;bannerData=null;render();});
makeSwatches('messageSwatches',messageColors,c=>{messageColor=c;render();});
$('profileName').addEventListener('input',render);
$('chooseAvatar').onclick=()=>$('avatarInput').click();
$('chooseBanner').onclick=()=>$('bannerInput').click();
$('avatarInput').onchange=e=>readImage(e.target.files[0],data=>{avatarData=data;render();});
$('bannerInput').onchange=e=>readImage(e.target.files[0],data=>{bannerData=data;render();});
$('removeAvatar').onclick=()=>{avatarData=null;$('avatarInput').value='';render();};
$('clearBanner').onclick=()=>{bannerData=null;$('bannerInput').value='';render();};
function readImage(file,done){
  if(!file)return;
  if(!file.type.startsWith('image/')){toast('Выбери файл изображения');return;}
  const reader=new FileReader();reader.onload=()=>{done(reader.result);toast('Изображение добавлено');};reader.readAsDataURL(file);
}
$('saveSettings').onclick=saveLocal;
function saveLocal(){
  try{localStorage.setItem('maxstyle-settings',JSON.stringify({name:$('profileName').value,bannerColor,messageColor,avatarData,bannerData}));toast('Настройки сохранены на этом устройстве');}
  catch(e){toast('Не удалось сохранить: возможно, изображение слишком большое');}
}
function restore(){
  try{const s=JSON.parse(localStorage.getItem('maxstyle-settings')||'null');if(s){$('profileName').value=s.name||'Мой профиль';bannerColor=s.bannerColor||bannerColors[0];messageColor=s.messageColor||messageColors[0];avatarData=s.avatarData||null;bannerData=s.bannerData||null;}}catch(e){}
}
function exportProfile(){
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');canvas.width=1080;canvas.height=900;
  const round=(x,y,w,h,r)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r);};
  ctx.fillStyle='#151a29';ctx.fillRect(0,0,1080,900);
  const drawAfterBanner=()=>{
    ctx.fillStyle='#fff';ctx.font='bold 54px system-ui';ctx.fillText('MAX STYLE',65,70);
    ctx.fillStyle='#b8c2d8';ctx.font='28px system-ui';ctx.fillText('МОЙ ПРОФИЛЬ',65,125);
    ctx.fillStyle='#20283b';round(45,155,990,440,36);ctx.fill();
    if(bannerData){
      const img=new Image();img.onload=()=>{ctx.save();round(70,180,940,300,28);ctx.clip();coverImage(ctx,img,70,180,940,300);ctx.restore();finish();};img.onerror=finish;img.src=bannerData;
    }else{
      ctx.fillStyle=bannerColor;round(70,180,940,300,28);ctx.fill();finish();
    }
    function finish(){
      ctx.fillStyle='#fff';ctx.font='bold 58px system-ui';ctx.fillText('МОЙ ПРОФИЛЬ',110,305);
      ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(190,500,91,0,Math.PI*2);ctx.fill();
      if(avatarData){const img=new Image();img.onload=()=>{ctx.save();ctx.beginPath();ctx.arc(190,500,82,0,Math.PI*2);ctx.clip();coverImage(ctx,img,108,418,164,164);ctx.restore();complete();};img.onerror=complete;img.src=avatarData;}
      else{ctx.fillStyle='#d28a32';ctx.beginPath();ctx.arc(190,500,82,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';ctx.font='90px system-ui';ctx.fillText('👤',140,530);complete();}
    }
    function complete(){
      ctx.fillStyle='#fff';ctx.font='bold 42px system-ui';ctx.fillText(($('profileName').value||'Мой профиль').slice(0,25),315,490);
      ctx.fillStyle='#29334a';round(70,640,940,170,28);ctx.fill();
      ctx.fillStyle='#c0c8d8';ctx.font='26px system-ui';ctx.fillText('ПРИМЕР СООБЩЕНИЯ',105,690);
      ctx.fillStyle=messageColor;round(470,710,490,65,22);ctx.fill();
      ctx.fillStyle='#fff';ctx.font='28px system-ui';ctx.fillText('Привет! Это мой стиль 😊',500,752);
      canvas.toBlob(blob=>{if(!blob){toast('Не удалось создать изображение');return;}
        const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='max-style-profile.png';a.click();URL.revokeObjectURL(url);toast('Изображение профиля готово');
      },'image/png');
    }
  };
}
function coverImage(ctx,img,x,y,w,h){const scale=Math.max(w/img.width,h/img.height),sw=w/scale,sh=h/scale,sx=(img.width-sw)/2,sy=(img.height-sh)/2;ctx.drawImage(img,sx,sy,sw,sh,x,y,w,h);}
$('exportImage').onclick=exportProfile;
$('resetAll').onclick=()=>{if(!confirm('Сбросить всё оформление?'))return;$('profileName').value='Мой профиль';bannerColor=bannerColors[0];messageColor=messageColors[0];avatarData=null;bannerData=null;localStorage.removeItem('maxstyle-settings');render();toast('Оформление сброшено');};
restore();render();
if('serviceWorker' in navigator && location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
