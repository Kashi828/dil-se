// Online songs: server search, YouTube's player, controlled by the bottom player
(()=>{
const $=id=>document.getElementById(id),songs=$('songs'),audio=$('a');
if(!songs)return;
const box=document.createElement('div');
box.innerHTML='<p class="eyebrow">ONLINE SONGS</p><p role="status"></p><ul class="track-list" style="margin:10px 0 28px"></ul>';
songs.prepend(box);
box.style.scrollMarginTop='90px';
const bar=document.createElement('form');
bar.id='topsearch';bar.setAttribute('role','search');
bar.innerHTML='<span aria-hidden="true">⌕</span><input type="search" placeholder="Search any song..." aria-label="Search online songs" enterkeyhint="search"><button type="submit">Search</button>';
document.querySelector('.main').prepend(bar);
const dock=document.createElement('div');
dock.id='yt-dock';dock.hidden=true;dock.innerHTML='<button type="button">▼ Hide video (pauses)</button><div id="yt-player"></div>';
const main=document.querySelector('.main'),foot=main.querySelector('.footer-note');
main.insertBefore(dock,foot?.parentNode===main?foot:null);
const chip=document.createElement('button');
chip.id='yt-chip';chip.type='button';chip.hidden=true;chip.textContent='▲ Show video';
dock.after(chip);
const style=document.createElement('style');
style.textContent='#topsearch{position:sticky;top:10px;z-index:25;display:flex;align-items:center;gap:10px;max-width:640px;margin:0 auto 18px;padding:5px 5px 5px 18px;border-radius:999px;border:1px solid #ffdce640;background:#24122ceb;backdrop-filter:blur(18px);box-shadow:0 10px 30px #0007;color:#ff8cae}#topsearch:focus-within{border-color:#ff8cae;box-shadow:0 0 0 3px #ff8cae33}#topsearch input{flex:1;min-width:0;background:none;border:0;outline:0;color:#fff;font-size:16px;padding:8px 0}#topsearch button{border:0;border-radius:999px;padding:10px 20px;font-weight:700;color:#2a0a1c;background:linear-gradient(120deg,#f4c0ce,#ff8cae)}@media(max-width:850px){#topsearch{top:8px;margin-bottom:12px}#topsearch button{padding:10px 14px}}#yt-dock{width:100%;max-width:640px;margin:28px auto;border-radius:18px;overflow:hidden;background:#000;border:1px solid #ffdce640}#yt-dock[hidden],#yt-chip[hidden]{display:none}#yt-dock iframe{display:block;width:100%;height:auto;aspect-ratio:16/9;min-height:200px;border:0}#yt-dock button{width:100%;border:0;padding:10px;background:#24122c;color:#ffb3c9;font-weight:700}#yt-chip{display:block;margin:28px auto;border:1px solid #ff8cae;border-radius:999px;padding:10px 18px;background:#24122c;color:#fff}#suggest{position:absolute;top:calc(100% + 6px);left:0;right:0;margin:0;padding:6px;list-style:none;border-radius:18px;border:1px solid #ffdce640;background:#24122cfa;box-shadow:0 16px 40px #000a}#suggest[hidden]{display:none}#suggest li{padding:10px 14px;border-radius:12px;cursor:pointer;color:#fff}#suggest li:hover,#suggest li.on{background:#ff8cae33}';
document.head.append(style);
const input=bar.querySelector('input'),status=box.querySelector('[role=status]'),list=box.querySelector('ul');
let results=[],at=0,online=false,player,ready;
const pauseAudio=audio.pause.bind(audio);
audio.pause=()=>{pauseAudio();if(online)player?.pauseVideo?.()};

function api(){
  return ready||=new Promise(done=>{
    window.onYouTubeIframeAPIReady=done;
    const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';document.head.append(s);
  });
}
function icon(on){$('play').textContent=on?'Ⅱ':'▶';$('play').setAttribute('aria-label',on?'Pause':'Play');document.body.classList.toggle('playing',on)}
function changed(e){
  if(!online)return;
  if(e.data===1&&dock.hidden){player.pauseVideo();return}
  icon(e.data===1);
  if(e.data!==0)return;
  if($('rep').getAttribute('aria-label')==='Repeat this song'){player.seekTo(0);player.playVideo()}else move(1);
}
async function play(i){
  at=(i+results.length)%results.length;
  const song=results[at];
  pauseAudio();online=true;dock.hidden=false;chip.hidden=true;
  dock.scrollIntoView({behavior:'smooth',block:'center'});
  $('now').textContent=$('player-title').textContent=song.title+' · '+song.artist;
  await api();
  if(!online)return;
  if(player)player.loadVideoById?.(results[at].id);
  else player=new YT.Player('yt-player',{videoId:results[at].id,playerVars:{autoplay:1,playsinline:1},events:{
    onReady:e=>{e.target.setVolume($('vol').value*100);e.target.loadVideoById(results[at].id)},
    onStateChange:changed,onError:()=>{status.textContent='That video can’t play here. Try another result.'}}});
}
function move(d){
  const random=$('shuf').getAttribute('aria-pressed')==='true'&&results.length>1;
  play(random?at+1+Math.floor(Math.random()*(results.length-1)):at+d);
}
function stop(){if(!online)return;online=false;player?.stopVideo?.();dock.hidden=true;chip.hidden=true;icon(false)}
audio.addEventListener('play',stop);
// Hiding pauses playback, because the video must be visible while it plays
function showVideo(){dock.hidden=false;chip.hidden=true;player?.playVideo?.()}
dock.querySelector('button').onclick=()=>{player?.pauseVideo?.();dock.hidden=true;chip.hidden=false};
chip.onclick=showVideo;

// While an online song is active, the bottom player controls it
document.addEventListener('click',e=>{
  const id=e.target.closest('#play,#next,#prev')?.id;
  if(!online||!id)return;
  e.stopImmediatePropagation();e.preventDefault();
  if(id==='play'&&dock.hidden)return showVideo();
  if(id==='next')move(1);
  else if(id==='prev')move(-1);
  else if(player?.getPlayerState)player.getPlayerState()===1?player.pauseVideo():player.playVideo();
},true);
document.addEventListener('input',e=>{
  if(!online||!player?.getDuration)return;
  if(e.target.id==='seek'){e.stopImmediatePropagation();player.seekTo(e.target.value/100*player.getDuration(),true)}
  if(e.target.id==='vol'){player.setVolume(e.target.value*100);audio.volume=e.target.value}
},true);
const time=v=>Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0');
setInterval(()=>{
  if(!online||!player?.getDuration)return;
  const d=player.getDuration()||0,t=player.getCurrentTime()||0;
  $('t').textContent=time(t);$('d').textContent=time(d);$('seek').value=d?t/d*100:0;
},500);

window.playOnline=(items,i)=>{results=[...items];play(i)};

async function search(q){
  status.textContent='Searching…';list.replaceChildren();
  try{
    const r=await fetch('/api/music?q='+encodeURIComponent(q));
    if(!r.ok)throw Error();
    const found=await r.json();
    if(found.length){results=found;at=0}
    status.textContent=found.length?'':'No songs found.';
    list.replaceChildren(...found.map((s,i)=>{
      const li=document.createElement('li'),b=document.createElement('button'),name=document.createElement('span');
      b.className='track-row';b.style.width='100%';b.style.color='inherit';name.className='track-name';name.style.textAlign='left';
      name.textContent=s.title+' · '+s.artist;b.append(name);b.onclick=()=>play(i);
      const plus=document.createElement('button');
      plus.type='button';plus.className='filter-btn';plus.textContent='＋ Playlist';
      plus.onclick=()=>window.addToPlaylist?.(s,li);
      const art=document.createElement('img');
      art.src='https://i.ytimg.com/vi/'+encodeURIComponent(s.id)+'/mqdefault.jpg';art.alt='';art.loading='lazy';
      b.prepend(art);
      li.append(b,plus);return li;
    }));
  }catch(e){status.textContent='Search is unavailable right now.'}
}
bar.addEventListener('submit',e=>{
  e.preventDefault();
  const q=input.value.trim();
  if(!q)return;
  input.blur();hideHints();
  document.querySelector('.sidebar a[href="#songs"]')?.click();
  search(q);
  box.scrollIntoView({block:'start'});
});

// Suggestions while typing
const hints=document.createElement('ul');
hints.id='suggest';hints.hidden=true;bar.append(hints);
input.autocomplete='off';
let wait,latest=0,picked=-1;
function hideHints(){clearTimeout(wait);latest++;hints.hidden=true;picked=-1}
function choose(text){input.value=text;bar.requestSubmit()}
input.addEventListener('input',()=>{
  hideHints();
  const q=input.value.trim();
  if(q.length<2)return;
  const mine=latest;
  wait=setTimeout(async()=>{
    try{
      const r=await fetch('/api/music?suggest=1&q='+encodeURIComponent(q));
      const words=r.ok?await r.json():[];
      if(mine!==latest||!words.length)return;
      hints.replaceChildren(...words.map(w=>{const li=document.createElement('li');li.textContent=w;li.onpointerdown=e=>e.preventDefault();li.onclick=()=>choose(w);return li}));
      hints.hidden=false;
    }catch(e){}
  },250);
});
input.addEventListener('keydown',e=>{
  if(e.key==='Escape')return hideHints();
  const rows=hints.children;
  if(hints.hidden||!rows.length)return;
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    e.preventDefault();
    picked=(picked+(e.key==='ArrowDown'?1:picked<0?0:-1)+rows.length)%rows.length;
    [...rows].forEach((r,i)=>r.classList.toggle('on',i===picked));
  }
  if(e.key==='Enter'&&picked>=0){e.preventDefault();choose(rows[picked].textContent)}
});
input.addEventListener('blur',hideHints);
})();
