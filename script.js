const REPO='Kashi828/dil-se';
const NOTE='Every song here reminds me of you.';
const $=id=>document.getElementById(id),a=$('a'),layers=$('stage').querySelectorAll('.slide-image');
let photos=[],songs=[],cur=0,p=0,k=0,shuffle=false,repeat=0,showFavs=false,favourites=new Set();
$('note').textContent=NOTE;
try{favourites=new Set(JSON.parse(localStorage.getItem('dilse-favourites')||'[]'))}catch(e){}
async function folder(name,types){try{const r=await fetch('files.json',{cache:'no-store'});return (await r.json())[name].filter(f=>types.test(f)).map(f=>({name:f.replace(/\.[^.]+$/,'').replace(/\(\d+k?\)/gi,'').replace(/_+/g,' ').replace(/\s+/g,' ').trim(),url:name+'/'+encodeURIComponent(f)}))}catch(e){return []}}
let held=false,turn=0;
function slide(){if(!photos.length||held)return;const url=photos[p++%photos.length].url,mine=++turn,pre=new Image();pre.src=url;pre.decode().catch(()=>{}).then(()=>{if(mine!==turn)return;$('hint').hidden=true;k^=1;layers[k].src=url;dress(layers[k],url);layers[k].style.opacity='1';layers[k^1].style.opacity='0';new Image().src=photos[p%photos.length].url})}
function saveFavs(){try{localStorage.setItem('dilse-favourites',JSON.stringify([...favourites]))}catch(e){}}
function list(){const q=$('q').value.toLowerCase().trim();const shown=songs.map((x,i)=>({...x,i})).filter(x=>x.name.toLowerCase().includes(q)&&(!showFavs||favourites.has(x.url)));$('list').replaceChildren();$('track-count').textContent=shown.length+' '+(shown.length===1?'TRACK':'TRACKS');if(!shown.length){const empty=document.createElement('li');empty.className='empty-state';empty.textContent=showFavs?'No favourites yet. Tap ♡ beside a song to save it.':'No songs found.';$('list').append(empty);return}shown.forEach(x=>{const li=document.createElement('li'),row=document.createElement('div'),num=document.createElement('span'),art=document.createElement('div'),name=document.createElement('span'),play=document.createElement('button'),fav=document.createElement('button');row.className='track-row'+(x.i===cur?' current':'');num.className='track-number';num.textContent=String(x.i+1).padStart(2,'0');art.className='track-art';if(photos.length)art.style.backgroundImage='url("'+photos[x.i%photos.length].url+'")';name.className='track-name';name.textContent=x.name;play.className='track-play';play.textContent=x.i===cur&&!a.paused?'Ⅱ':'▶';play.setAttribute('aria-label','Play '+x.name);play.onclick=()=>load(x.i,true);fav.className='track-fav'+(favourites.has(x.url)?' liked':'');fav.textContent=favourites.has(x.url)?'♥':'♡';fav.setAttribute('aria-label',favourites.has(x.url)?'Remove from favourites':'Add to favourites');fav.onclick=()=>{favourites.has(x.url)?favourites.delete(x.url):favourites.add(x.url);saveFavs();list()};row.append(num,art,name,play,fav);li.append(row);$('list').append(li)})}
function step(d){if(!songs.length)return;if(d>0&&shuffle&&songs.length>1){let next=cur;while(next===cur)next=Math.floor(Math.random()*songs.length);load(next,true);return}load(cur+d,true)}
function load(i,go){if(!songs.length)return;cur=(i+songs.length)%songs.length;a.src=songs[cur].url;$('now').textContent=songs[cur].name;$('player-title').textContent=songs[cur].name;list();if(photos.length){$('disc').style.backgroundImage='url("'+photos[cur%photos.length].url+'")';$('label').style.backgroundImage='url("'+photos[cur%photos.length].url+'")'}if(go)a.play().catch(()=>$('now').textContent='Can’t play this file')}
$('file').onchange=e=>{const n=songs.length;for(const f of e.target.files)songs.push({name:f.name.replace(/\.[^.]+$/,''),url:URL.createObjectURL(f)});if(songs.length>n)load(n,true);e.target.value=''};
$('play').onclick=()=>{if(!songs.length){$('now').textContent='Add a song first';return}a.paused?a.play():a.pause()};

/* Live frequency analyser for the vinyl-side equalizer */
const eq=$('eq');
for(let i=0;i<36;i++){const bar=document.createElement('i');bar.style.setProperty('--i',i);eq.append(bar)}
let audioContext=null,audioAnalyser=null,audioSource=null,frequencyData=null,eqFrame=0;
function startAudioVisualizer(){
  try{
    if(!audioContext){
      const AudioContextClass=window.AudioContext||window.webkitAudioContext;
      if(!AudioContextClass)throw new Error('Web Audio API unavailable');
      audioContext=new AudioContextClass();
      audioAnalyser=audioContext.createAnalyser();
      audioAnalyser.fftSize=256;
      audioAnalyser.smoothingTimeConstant=.78;
      audioSource=audioContext.createMediaElementSource(a);
      audioSource.connect(audioAnalyser);
      audioAnalyser.connect(audioContext.destination);
      frequencyData=new Uint8Array(audioAnalyser.frequencyBinCount);
    }
    if(audioContext.state==='suspended')audioContext.resume().catch(()=>{});
    eq.classList.remove('eq-fallback');
    cancelAnimationFrame(eqFrame);
    const draw=()=>{
      if(!audioAnalyser||a.paused)return;
      audioAnalyser.getByteFrequencyData(frequencyData);
      const bars=eq.children,total=bars.length;
      for(let i=0;i<total;i++){
        const position=i/(total-1);
        const bin=Math.min(frequencyData.length-1,Math.floor(Math.pow(position,1.65)*(frequencyData.length*.78)));
        const level=frequencyData[bin]/255;
        const scale=.10+Math.pow(level,.8)*1.35;
        bars[i].style.transform='scaleY('+scale.toFixed(2)+')';
        bars[i].style.opacity=String(.48+level*.52);
      }
      eqFrame=requestAnimationFrame(draw);
    };
    draw();
  }catch(error){
    console.warn('Equalizer visualizer fallback:',error);
    eq.classList.add('eq-fallback');
  }
}
function stopAudioVisualizer(){
  cancelAnimationFrame(eqFrame);
  [...eq.children].forEach(bar=>{bar.style.transform='scaleY(.10)';bar.style.opacity='.45'});
}

a.onplay=()=>{$('play').textContent='Ⅱ';$('play').setAttribute('aria-label','Pause');document.body.classList.add('playing');startAudioVisualizer();list()};
a.onpause=()=>{$('play').textContent='▶';$('play').setAttribute('aria-label','Play');document.body.classList.remove('playing');stopAudioVisualizer();list()};
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);a.onended=()=>{
  if(repeat===2){a.currentTime=0;a.play();return}
  if(repeat===0&&!shuffle&&cur===songs.length-1){load(0);return}
  step(1);
};
const time=v=>v&&isFinite(v)?Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0'):'0:00';
a.addEventListener('timeupdate',()=>{$('t').textContent=time(a.currentTime);$('d').textContent=time(a.duration);$('seek').value=a.duration?a.currentTime/a.duration*100:0});
$('seek').oninput=e=>{if(a.duration)a.currentTime=e.target.value/100*a.duration};$('vol').oninput=e=>a.volume=Number(e.target.value);$('q').oninput=list;
$('all').onclick=()=>songs.length?load(0,true):$('now').textContent='Add a song first';
$('shuf').onclick=()=>{shuffle=!shuffle;$('shuf').classList.toggle('on',shuffle);$('shuf').setAttribute('aria-pressed',String(shuffle));$('shuf').textContent=shuffle?'⤨ Shuffle on':'⤨ Shuffle'};
$('fav-filter').onclick=()=>{showFavs=!showFavs;$('fav-filter').setAttribute('aria-pressed',String(showFavs));list()};
// Repeat button: off, all songs, this song
function showRepeat(){
  const text=['Repeat off','Repeat all','Repeat this song'][repeat];
  $('rep').textContent=['↻','↻ All','↻ 1'][repeat];
  $('rep').classList.toggle('on',repeat>0);
  $('rep').setAttribute('aria-pressed',String(repeat>0));
  $('rep').setAttribute('aria-label',text);$('rep').title=text;
}
try{repeat=Number(localStorage.getItem('dilse-repeat'))%3||0}catch(e){repeat=0}
showRepeat();
$('rep').onclick=()=>{repeat=(repeat+1)%3;try{localStorage.setItem('dilse-repeat',repeat)}catch(e){}showRepeat()};
for(const s of ['Saanson Ki Mala Pe','Tum Hi Ho','Raabta','Kesariya','Pehla Nasha','Gehra Hua','Barbaad Saiyaara','Sahiba','Aarzu','Paro Aditya Rikhari','Channa Mereya','Agar Tum Saath Ho','Bekhayali']){const l=document.createElement('a');l.textContent=s;l.target='_blank';l.rel='noopener';l.href='https://www.youtube.com/results?search_query='+encodeURIComponent(s+' song');$('yt').append(l)}
setInterval(()=>{const h=document.createElement('span');h.className='heart';h.textContent='♥';h.style.cssText='position:fixed;bottom:-25px;left:'+Math.random()*100+'vw;color:#ff8fb3;pointer-events:none;z-index:1;animation:float-heart 9s linear forwards;font-size:'+(12+Math.random()*20)+'px';document.body.append(h);setTimeout(()=>h.remove(),9500)},1800);
const heartStyle=document.createElement('style');heartStyle.textContent='@keyframes float-heart{to{transform:translateY(-110vh) rotate(40deg);opacity:0}}';document.head.append(heartStyle);
timer=setInterval(slide,5000);
function renderMemoryPreview(){const limit=window.innerWidth<=480?2:window.innerWidth<=850?3:5;$('wall').replaceChildren(...photos.slice(0,limit).map(x=>{const m=new Image();m.src=x.url;m.alt=x.name;m.loading='lazy';return m}))}
addEventListener('resize',renderMemoryPreview);
let look={photos:{}};
function dress(img,url){
  const o=look.photos[decodeURIComponent(url.split('/').pop())]||{};
  img.style.objectFit=look.fit||'cover';
  img.style.objectPosition=(o.x??50)+'% '+(o.y??25)+'%';
  const text=o.caption||look.caption,box=document.querySelector('.stage-caption');
  if(box&&text!==undefined){box.hidden=!text;box.querySelector('strong').textContent=text}
}
var timer;
function applyLook(){
  clearInterval(timer);timer=setInterval(slide,(look.speed||5)*1000);
  const set=(q,t)=>{const e=document.querySelector(q);if(e&&t!==undefined)e.textContent=t};
  set('.topbar .eyebrow',look.heading);set('#note',look.note);
  document.documentElement.style.setProperty('--pink',look.accent||'#ff8cae');
  document.body.classList.toggle('no-hearts',look.hearts===false);
  if(look.intro===false)document.getElementById('intro')?.remove();
}
async function loadPhotos(){const hint=$('hint');try{const response=await fetch('/api/photos',{cache:'no-store'});if(!response.ok)throw Error('Photo settings unavailable');const settings=await response.json();look={...settings,photos:settings.photos||{}};applyLook();if(settings.photosEnabled!==true){photos=[];p=0;turn++;layers.forEach(img=>{img.removeAttribute('src');img.style.opacity='0'});$('wall').replaceChildren();$('disc').style.backgroundImage='';$('label').style.backgroundImage='';hint.textContent='Photos are hidden right now ♥';hint.hidden=false;list();return}photos=(await folder('photos',/\.(jpe?g|png|webp|gif)$/i)).filter(x=>!look.photos[decodeURIComponent(x.url.split('/').pop())]?.hide);list();if(!photos.length){hint.textContent='Add pictures to the photos folder ♥';hint.hidden=false}else{hint.hidden=true;slide()}renderMemoryPreview()}catch(error){console.error(error);photos=[];p=0;turn++;layers.forEach(img=>{img.removeAttribute('src');img.style.opacity='0'});$('wall').replaceChildren();hint.textContent='Photos are temporarily unavailable ♥';hint.hidden=false}}
loadPhotos();
folder('songs',/\.(mp3|m4a|ogg|wav)$/i).then(f=>{songs=f.concat(songs);let last={};try{last=JSON.parse(localStorage.getItem('dilse-last'))||{}}catch(e){}const i=songs.findIndex(x=>x.name===last.name);load(Math.max(i,0));if(i>=0)a.addEventListener('loadedmetadata',()=>{if(a.src.endsWith(songs[i].url))a.currentTime=last.time||0},{once:true})});
$('full').onclick=e=>{e.stopPropagation();if(document.fullscreenElement)document.exitFullscreen();else if($('stage').requestFullscreen)$('stage').requestFullscreen();else $('stage').classList.toggle('pseudo')};
$('stage').addEventListener('click',()=>{if(document.fullscreenElement||$('stage').classList.contains('pseudo'))$('play').click()});
let saved=0;function remember(){if(!songs[cur])return;try{localStorage.setItem('dilse-last',JSON.stringify({name:songs[cur].name,time:a.currentTime}))}catch(e){}}
a.addEventListener('timeupdate',()=>{if(Date.now()-saved>3000){saved=Date.now();remember()}});a.addEventListener('pause',remember);addEventListener('pagehide',remember);
if('mediaSession'in navigator){const ms=navigator.mediaSession;a.addEventListener('play',()=>{ms.metadata=new MediaMetadata({title:songs[cur]?.name||'Dil Se',artist:'Dil Se'})});ms.setActionHandler('play',()=>a.play());ms.setActionHandler('pause',()=>a.pause());ms.setActionHandler('previoustrack',()=>step(-1));ms.setActionHandler('nexttrack',()=>step(1))}
let startX=null,swiped=false;const stage=$('stage');stage.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;startX=e.clientX;swiped=false;held=true});addEventListener('pointerup',e=>{if(startX===null)return;const dx=e.clientX-startX,n=photos.length;startX=null;held=false;if(Math.abs(dx)>50&&n){swiped=true;if(dx>0)p=(p-2+n*2)%n;slide()}});addEventListener('pointercancel',()=>{startX=null;held=false});stage.addEventListener('click',e=>{if(swiped){e.stopImmediatePropagation();swiped=false}},true);



/* Original Dil Se intro animation: skip only when returning from the gallery */
let skipIntroOnce=false;
try{skipIntroOnce=sessionStorage.getItem('dilse-skip-intro-once')==='1';if(skipIntroOnce)sessionStorage.removeItem('dilse-skip-intro-once')}catch(error){}
document.querySelector('.memory-more')?.addEventListener('click',()=>{try{sessionStorage.setItem('dilse-skip-intro-once','1')}catch(error){}});
addEventListener('pageshow',event=>{if(event.persisted){try{sessionStorage.removeItem('dilse-skip-intro-once')}catch(error){}}});
if(!skipIntroOnce){
const intro=document.createElement('div');
intro.id='intro';
intro.innerHTML='<div class="box"><div class="big" aria-hidden="true">♥</div><svg class="word love" viewBox="0 0 600 240" role="img" aria-label="Dil Se"><text x="300" y="165" text-anchor="middle" xml:space="preserve"><tspan style="animation-delay:0.3s">D</tspan><tspan style="animation-delay:0.9s">i</tspan><tspan style="animation-delay:1.3s">l</tspan><tspan style="animation-delay:1.3s"> </tspan><tspan style="animation-delay:1.9s">S</tspan><tspan style="animation-delay:2.5s">e</tspan><tspan class="tiny-heart" dx="18" dy="-8">\u2665\uFE0E</tspan></text></svg></div>';
document.body.append(intro);
const closeIntro=()=>{intro.classList.add('gone');setTimeout(()=>intro.remove(),900)};
intro.onclick=closeIntro;
setTimeout(closeIntro,6200);
}


/* Keep sidebar navigation highlight in sync with the section being viewed */
const sidebarLinks=[...document.querySelectorAll('.sidebar .nav-link')];
const navTargets=sidebarLinks.map(link=>document.querySelector(link.getAttribute('href'))).filter(Boolean);
function setActiveNav(targetId){
  sidebarLinks.forEach(link=>{
    const active=link.getAttribute('href')==='#'+targetId;
    link.classList.toggle('active',active);
    if(active)link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
}
sidebarLinks.forEach(link=>link.addEventListener('click',()=>{
  const id=link.getAttribute('href').slice(1);
  setActiveNav(id);
}));
if('IntersectionObserver'in window){
  const navObserver=new IntersectionObserver(entries=>{
    const visible=entries.filter(entry=>entry.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio);
    if(visible.length)setActiveNav(visible[0].target.id);
  },{rootMargin:'-22% 0px -58% 0px',threshold:[0,.15,.35,.6]});
  navTargets.forEach(section=>navObserver.observe(section));
}

// Keyboard: space plays or pauses, Shift + arrows change song
addEventListener('keydown',e=>{
  if(e.target.closest('input,button,a'))return;
  if(e.code==='Space'){e.preventDefault();$('play').click()}
  if(e.shiftKey&&e.code==='ArrowRight')step(1);
  if(e.shiftKey&&e.code==='ArrowLeft')step(-1);
});
