// Change these two lines to make it yours
const REPO='Kashi828/dil-se';
const NOTE='Every song here reminds me of you.';

const $=id=>document.getElementById(id),a=$('a'),layers=$('stage').querySelectorAll('img');
let photos=[],songs=[],cur=0,p=0,k=0,shuffle=false,repeat=false;
$('note').textContent=NOTE;

async function folder(name,types){
  try{
    const r=await fetch('files.json',{cache:'no-store'});
    return (await r.json())[name].filter(f=>types.test(f)).map(f=>({name:f.replace(/\.[^.]+$/,'').replace(/\(\d+k?\)/gi,'').replace(/_+/g,' ').replace(/\s+/g,' ').trim(),url:name+'/'+encodeURIComponent(f)}));
  }catch(e){return []}
}
let held=false;
let turn=0;
function slide(){
  if(!photos.length||held)return;
  const url=photos[p++%photos.length].url,mine=++turn,pre=new Image();
  pre.src=url;
  pre.decode().catch(()=>{}).then(()=>{
    if(mine!==turn)return;
    $('hint').hidden=true;k^=1;
    layers[k].src=url;
    layers[k].style.cssText='opacity:1';
    layers[k^1].style.cssText='opacity:0';
    new Image().src=photos[p%photos.length].url;
  });
}
function list(){
  const q=$('q').value.toLowerCase();
  $('list').replaceChildren(...songs.map((x,i)=>{
    if(!x.name.toLowerCase().includes(q))return '';
    const li=document.createElement('li'),b=document.createElement('button'),n=document.createElement('span'),m=document.createElement('span'),t=document.createElement('span');
    b.className='w-full flex items-center gap-4 text-left rounded-2xl p-2 hover:bg-white/10'+(i===cur?' on':'');
    n.className='w-6 text-center';n.textContent=i+1;
    m.className='w-12 h-12 shrink-0 rounded-xl bg-cover bg-center bg-rose-900/60';
    if(photos.length)m.style.backgroundImage=`url("${photos[i%photos.length].url}")`;
    t.className='truncate';t.textContent=x.name;
    b.append(n,m,t);b.onclick=()=>load(i,true);li.append(b);return li;
  }));
}
function step(d){
  if(!songs.length)return;
  if(d>0&&shuffle&&songs.length>1){
    let next=cur;
    while(next===cur)next=Math.floor(Math.random()*songs.length);
    load(next,true);
    return;
  }
  load(cur+d,true);
}
function load(i,go){
  if(!songs.length)return;
  cur=(i+songs.length)%songs.length;a.src=songs[cur].url;$('now').textContent=songs[cur].name;list();
  if(photos.length)$('disc').style.backgroundImage=`url("${photos[cur%photos.length].url}")`;
  if(go)a.play().catch(()=>$('now').textContent='Can’t play this file');
}
$('file').onchange=e=>{
  const n=songs.length;
  for(const f of e.target.files)songs.push({name:f.name.replace(/\.[^.]+$/,''),url:URL.createObjectURL(f)});
  if(songs.length>n)load(n,true);
};
$('play').onclick=()=>{if(!songs.length){$('now').textContent='Add a song first';return}a.paused?a.play():a.pause()};
a.onplay=()=>{$('play').textContent='Pause';$('disc').classList.add('spin')};
a.onpause=()=>{$('play').textContent='Play';$('disc').classList.remove('spin')};
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);
a.onended=()=>repeat?a.play():step(1);
const time=v=>v?Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0'):'0:00';
a.addEventListener('timeupdate',()=>{$('t').textContent=time(a.currentTime);$('d').textContent=time(a.duration)});
$('vol').oninput=e=>a.volume=e.target.value;
$('q').oninput=list;
$('all').onclick=()=>songs.length?load(0,true):$('now').textContent='Add a song first';
$('shuf').onclick=()=>{
  shuffle=!shuffle;
  $('shuf').classList.toggle('on',shuffle);
  $('shuf').setAttribute('aria-pressed',String(shuffle));
  $('shuf').setAttribute('aria-label',shuffle?'Shuffle on':'Shuffle off');
  $('shuf').title=shuffle?'Shuffle on':'Shuffle off';
};
$('rep').onclick=()=>{
  repeat=!repeat;
  $('rep').classList.toggle('on',repeat);
  $('rep').setAttribute('aria-pressed',String(repeat));
  $('rep').setAttribute('aria-label',repeat?'Repeat on':'Repeat off');
  $('rep').title=repeat?'Repeat on':'Repeat off';
};
a.ontimeupdate=()=>$('seek').value=a.currentTime/a.duration*100||0;
$('seek').oninput=e=>{if(a.duration)a.currentTime=e.target.value/100*a.duration};

for(const s of ['Saanson Ki Mala Pe','Tum Hi Ho','Raabta','Kesariya','Pehla Nasha','Gehra Hua','Barbaad Saiyaara','Sahiba','Aarzu','Paro Aditya Rikhari','Channa Mereya','Agar Tum Saath Ho','Bekhayali']){
  const l=document.createElement('a');l.className='glass rounded-full px-4 py-2 text-sm hover:bg-rose-300/30';
  l.textContent=s;l.target='_blank';l.rel='noopener';
  l.href='https://www.youtube.com/results?search_query='+encodeURIComponent(s+' song');$('yt').append(l);
}
setInterval(()=>{
  const h=document.createElement('span');h.className='heart';h.textContent='♥';
  h.style.cssText=`left:${Math.random()*100}vw;font-size:${12+Math.random()*22}px;animation-duration:${7+Math.random()*6}s`;
  document.body.append(h);setTimeout(()=>h.remove(),13000);
},900);
setInterval(slide,5000);
async function loadPhotos(){
  const hint=$('hint');
  try{
    const response=await fetch('/api/photos',{cache:'no-store'});
    if(!response.ok)throw new Error('Photo settings unavailable');
    const settings=await response.json();

    if(settings.photosEnabled!==true){
      photos=[];p=0;turn++;
      layers.forEach(img=>{img.removeAttribute('src');img.style.opacity='0'});
      $('wall').replaceChildren();
      $('disc').style.backgroundImage='';
      hint.textContent='Photos are hidden right now ♥';
      hint.hidden=false;
      list();
      return;
    }

    const files=await folder('photos',/\.(jpe?g|png|webp|gif)$/i);
    photos=files;
    list();

    if(!files.length){
      hint.textContent='Add pictures to the photos folder ♥';
      hint.hidden=false;
    }else{
      hint.hidden=true;
      slide();
    }

    $('wall').replaceChildren(...files.map(x=>{
      const m=new Image();
      m.src=x.url;m.alt=x.name;m.loading='lazy';
      m.className='h-64 rounded-3xl snap-start';
      return m;
    }));
  }catch(error){
    console.error('Photo gallery could not be loaded:',error);
    photos=[];p=0;turn++;
    layers.forEach(img=>{img.removeAttribute('src');img.style.opacity='0'});
    $('wall').replaceChildren();
    $('disc').style.backgroundImage='';
    hint.textContent='Photos are temporarily unavailable ♥';
    hint.hidden=false;
    list();
  }
}
loadPhotos();
folder('songs',/\.(mp3|m4a|ogg|wav)$/i).then(f=>{songs=f.concat(songs);
  let last={};try{last=JSON.parse(localStorage.getItem('dilse-last'))||{}}catch(e){}
  const i=songs.findIndex(x=>x.name===last.name);
  load(Math.max(i,0));
  if(i>=0)a.addEventListener('loadedmetadata',()=>{if(a.src.endsWith(songs[i].url))a.currentTime=last.time||0},{once:true})});

// Full screen slideshow: tap the photo to play or pause
const full=document.createElement('button');
full.id='full';full.className='glass rounded-full px-4 py-2';full.textContent='Full screen';
$('stage').append(full);
full.onclick=e=>{
  e.stopPropagation();
  if(document.fullscreenElement)document.exitFullscreen();
  else if($('stage').requestFullscreen)$('stage').requestFullscreen();
  else full.textContent=$('stage').classList.toggle('pseudo')?'Exit full screen':'Full screen';
};
document.addEventListener('fullscreenchange',()=>full.textContent=document.fullscreenElement?'Exit full screen':'Full screen');
$('stage').addEventListener('click',()=>{if(document.fullscreenElement||$('stage').classList.contains('pseudo'))$('play').click()});

// Record player and equalizer beside the photo
const side=document.querySelector('#top>header>div:last-child');
const vinyl=document.createElement('div'),label=document.createElement('div'),eq=document.createElement('div'),title=document.createElement('p');
vinyl.id='vinyl';label.id='label';eq.id='eq';title.className='text-lg mb-4 truncate';
vinyl.append(label);
for(let i=0;i<28;i++){const bar=document.createElement('i');bar.style.animationDelay=-Math.random()+'s';bar.style.animationDuration=.5+Math.random()*.7+'s';eq.append(bar)}
side.prepend(vinyl,eq,title);
new MutationObserver(()=>{title.textContent=$('now').textContent}).observe($('now'),{childList:true});
title.textContent=$('now').textContent;
a.addEventListener('play',()=>{document.body.classList.add('playing');label.style.backgroundImage=$('disc').style.backgroundImage});
a.addEventListener('pause',()=>document.body.classList.remove('playing'));

// Opening animation: tap to skip
const intro=document.createElement('div');
intro.id='intro';
intro.innerHTML='<div class="box"><div class="big" aria-hidden="true">♥</div><svg class="word love" viewBox="0 0 600 240" role="img" aria-label="Dil Se"><text x="300" y="165" text-anchor="middle" xml:space="preserve"><tspan style="animation-delay:0.3s">D</tspan><tspan style="animation-delay:0.9s">i</tspan><tspan style="animation-delay:1.3s">l</tspan><tspan style="animation-delay:1.3s"> </tspan><tspan style="animation-delay:1.9s">S</tspan><tspan style="animation-delay:2.5s">e</tspan></text></svg></div>';
document.body.append(intro);
const closeIntro=()=>{intro.classList.add('gone');setTimeout(()=>intro.remove(),900)};
intro.onclick=closeIntro;
setTimeout(closeIntro,6200);

// Remember the song and position
let saved=0;
function remember(){
  if(!songs[cur])return;
  try{localStorage.setItem('dilse-last',JSON.stringify({name:songs[cur].name,time:a.currentTime}))}catch(e){}
}
a.addEventListener('timeupdate',()=>{if(Date.now()-saved>3000){saved=Date.now();remember()}});
a.addEventListener('pause',remember);
addEventListener('pagehide',remember);

// Lock screen controls
if('mediaSession' in navigator){
  const ms=navigator.mediaSession;
  a.addEventListener('play',()=>{
    const art=photos.length?[{src:new URL(photos[cur%photos.length].url,location.href).href}]:[];
    ms.metadata=new MediaMetadata({title:songs[cur].name,artist:'Dil Se',artwork:art});
  });
  ms.setActionHandler('play',()=>a.play());
  ms.setActionHandler('pause',()=>a.pause());
  ms.setActionHandler('previoustrack',()=>step(-1));
  ms.setActionHandler('nexttrack',()=>step(1));
}

// Swipe for next or previous photo, hold to pause
let startX=null,swiped=false;
const stage=$('stage');
stage.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;startX=e.clientX;swiped=false;held=true});
addEventListener('pointerup',e=>{
  if(startX===null)return;
  const dx=e.clientX-startX,n=photos.length;startX=null;held=false;
  if(Math.abs(dx)>50&&n){swiped=true;if(dx>0)p=(p-2+n*2)%n;slide()}
});
addEventListener('pointercancel',()=>{startX=null;held=false});
stage.addEventListener('click',e=>{if(swiped){e.stopImmediatePropagation();swiped=false}},true);

// Find lyrics for the current song
const words=document.createElement('button');
words.className='glass rounded-full px-5 py-3 mt-4';words.textContent='Lyrics';
$('eq').after(words);
words.onclick=()=>{
  if(songs[cur])window.open('https://www.google.com/search?q='+encodeURIComponent(songs[cur].name+' lyrics'),'_blank','noopener');
};
