// Online songs: server search, YouTube's player, controlled by the bottom player
(()=>{
const $=id=>document.getElementById(id),songs=$('songs'),audio=$('a');
if(!songs)return;
const box=document.createElement('div');
box.innerHTML='<p class="eyebrow">ONLINE SONGS</p><div class="search-wrap"><input type="search" placeholder="Search any song, then press Enter" aria-label="Search online songs"></div><p role="status"></p><ul class="track-list" style="margin:10px 0 28px"></ul>';
songs.prepend(box);
const dock=document.createElement('div');
dock.id='yt-dock';dock.hidden=true;dock.innerHTML='<button type="button" aria-label="Close online song">×</button><div id="yt-player"></div>';
document.body.append(dock);
const style=document.createElement('style');
style.textContent='#yt-dock{position:fixed;right:18px;bottom:130px;z-index:35;width:320px;height:200px;border-radius:14px;overflow:hidden;background:#000;box-shadow:0 12px 40px #000a}#yt-dock[hidden]{display:none}#yt-dock iframe{width:100%;height:100%;border:0}#yt-dock button{position:absolute;left:0;top:-0px;z-index:1;background:#000a;color:#fff;border:0;width:32px;height:32px}@media(max-width:850px){#yt-dock{right:8px;bottom:210px;width:240px;height:200px}}';
document.head.append(style);
const input=box.querySelector('input'),status=box.querySelector('[role=status]'),list=box.querySelector('ul');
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
  icon(e.data===1);
  if(e.data!==0)return;
  if($('rep').getAttribute('aria-label')==='Repeat this song'){player.seekTo(0);player.playVideo()}else move(1);
}
async function play(i){
  at=(i+results.length)%results.length;
  const song=results[at];
  pauseAudio();online=true;dock.hidden=false;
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
function stop(){if(!online)return;online=false;player?.stopVideo?.();dock.hidden=true;icon(false)}
audio.addEventListener('play',stop);
dock.querySelector('button').onclick=()=>{
  stop();
  const name=audio.src?decodeURIComponent(audio.src.split('/').pop()).replace(/\.[^.]+$/,'').replace(/_+/g,' '):'Choose a song';
  $('now').textContent=$('player-title').textContent=name;
};

// While an online song is active, the bottom player controls it
document.addEventListener('click',e=>{
  const id=e.target.closest('#play,#next,#prev')?.id;
  if(!online||!id)return;
  e.stopImmediatePropagation();e.preventDefault();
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
      name.textContent=s.title+' · '+s.artist;b.append(name);b.onclick=()=>play(i);li.append(b);return li;
    }));
  }catch(e){status.textContent='Search is unavailable right now.'}
}
input.addEventListener('keydown',e=>{if(e.key==='Enter'&&input.value.trim())search(input.value.trim())});
})();
