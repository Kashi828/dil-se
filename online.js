
// Online songs: server search, YouTube player, controlled by bottom player
(()=>{
const $=id=>document.getElementById(id);
const songs=$('songs'),audio=$('a');
if(!songs||!audio)return;

const box=document.createElement('div');
box.innerHTML='<p class="eyebrow">ONLINE SONGS</p><p role="status"></p><ul class="track-list" style="margin:10px 0 28px"></ul>';
songs.prepend(box);
box.style.scrollMarginTop='90px';

// Search bar
const bar=document.createElement('form');
bar.id='topsearch';
bar.setAttribute('role','search');
bar.innerHTML='<span aria-hidden="true">⌕</span><input type="search" placeholder="Search any song..." aria-label="Search online songs" enterkeyhint="search"><button type="submit">Search</button>';
document.querySelector('.main').prepend(bar);

// YouTube player, shown at the end of the page while an online song is in use
const dock=document.createElement('div');
dock.id='yt-dock';
dock.hidden=true;
dock.innerHTML='<button type="button">▼ Hide video (pauses)</button><div id="yt-player"></div>';
// Hiding pauses, because the video must be visible while it plays
dock.querySelector('button').onclick=()=>{player?.pauseVideo?.();dock.hidden=true};

const main=document.querySelector('.main');
const foot=main.querySelector('.footer-note');
main.insertBefore(dock,foot?.parentNode===main?foot:null);

// Styling
const style=document.createElement('style');

style.textContent=`
#topsearch{
position:sticky;
top:10px;
z-index:25;
display:flex;
align-items:center;
gap:10px;
max-width:640px;
margin:0 auto 18px;
padding:5px 5px 5px 18px;
border-radius:999px;
border:1px solid #ffdce640;
background:#24122ceb;
backdrop-filter:blur(18px);
box-shadow:0 10px 30px #0007;
color:#ff8cae;
}

#topsearch:focus-within{
border-color:#ff8cae;
box-shadow:0 0 0 3px #ff8cae33;
}

#topsearch input{
flex:1;
min-width:0;
background:none;
border:0;
outline:0;
color:#fff;
font-size:16px;
padding:8px 0;
}

#topsearch button{
border:0;
border-radius:999px;
padding:10px 20px;
font-weight:700;
color:#2a0a1c;
background:linear-gradient(120deg,#f4c0ce,#ff8cae);
}

@media(max-width:850px){
#topsearch{
top:8px;
margin-bottom:12px;
}
#topsearch button{
padding:10px 14px;
}
}

/* Keep the YouTube IFrame API running, but hide its visual player completely. */
#yt-dock{
position:fixed!important;left:-10000px!important;top:0!important;
width:200px!important;height:200px!important;min-width:200px!important;
max-width:200px!important;margin:0!important;padding:0!important;
overflow:hidden!important;opacity:0!important;visibility:hidden!important;
pointer-events:none!important;border:0!important;background:transparent!important;
z-index:-1!important;
}
#yt-dock[hidden]{display:none!important}
#yt-dock iframe{
display:block!important;width:200px!important;height:200px!important;
min-height:200px!important;border:0!important;pointer-events:none!important;
}
#yt-dock button{display:none!important}

#suggest{
position:absolute;
top:calc(100% + 6px);
left:0;
right:0;
margin:0;
padding:6px;
list-style:none;
border-radius:18px;
border:1px solid #ffdce640;
background:#24122cfa;
box-shadow:0 16px 40px #000a;
}

#suggest[hidden]{
display:none;
}

#suggest li{
padding:10px 14px;
border-radius:12px;
cursor:pointer;
color:#fff;
}

#suggest li:hover,
#suggest li.on{
background:#ff8cae33;
}
`;

document.head.append(style);

const input=bar.querySelector('input');
const status=box.querySelector('[role=status]');
const list=box.querySelector('ul');

let results=[],at=0,online=false,player,ready,startAt=0;
window.currentOnline=()=>online?results[at]:null;
window.onlineTime=()=>online?player?.getCurrentTime?.()||0:0;

const pauseAudio=audio.pause.bind(audio);

audio.pause=()=>{
pauseAudio();
if(online)player?.pauseVideo?.();
};

// YouTube API
function api(){
return ready||=new Promise(done=>{
window.onYouTubeIframeAPIReady=done;

const s=document.createElement('script');
s.src='https://www.youtube.com/iframe_api';
document.head.append(s);
});
}

// Bottom player icon
function icon(on){
$('play').textContent=on?'Ⅱ':'▶';
$('play').setAttribute('aria-label',on?'Pause':'Play');
document.body.classList.toggle('playing',on);
}

// YouTube playback state
function changed(e){
if(!online)return;
if(e.data===1)dock.hidden=false;

icon(e.data===1);

if(e.data!==0)return;

if($('rep').getAttribute('aria-label')==='Repeat this song'){
player.seekTo(0);
player.playVideo();
}else{
move(1);
}
}

// Play online song
async function play(i){
if(!results.length)return;

at=(i+results.length)%results.length;

const song=results[at];

pauseAudio();
online=true;
if(dock.hidden){dock.hidden=false;dock.scrollIntoView({behavior:'smooth',block:'center'})}

$('now').textContent=
$('player-title').textContent=
song.title+' · '+song.artist;

await api();

if(!online)return;

if(player){
player.loadVideoById({videoId:results[at].id,startSeconds:startAt});startAt=0;
}else{
player=new YT.Player('yt-player',{
width:200,
height:200,
videoId:results[at].id,

playerVars:{
autoplay:1,
playsinline:1,
controls:0
},

events:{
onReady:e=>{
e.target.setVolume($('vol').value*100);
e.target.loadVideoById({videoId:results[at].id,startSeconds:startAt});startAt=0;
},

onStateChange:changed,

onError:()=>{
status.textContent='That video can’t play here. Try another result.';
}
}
});
}
}

// Next / previous / shuffle
let endless=false;
const key=x=>x.title.toLowerCase().replace(/[([|-].*$/,'').replace(/[^\p{L}\p{N}]+/gu,'')||x.id;
async function fresh(url,list){
  try{
    const r=await fetch(url);
    if(!r.ok)return [];
    const ids=new Set(list.map(x=>x.id)),names=new Set(list.map(key));
    const more=(await r.json()).filter(x=>!ids.has(x.id)&&!names.has(key(x))&&names.add(key(x)));
    for(let i=more.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[more[i],more[j]]=[more[j],more[i]]}
    return more;
  }catch(e){return []}
}
// After the last liked song, continue with random songs related to it
async function extend(){
  const last=results[at],list=results;
  let more=await fresh('/api/music?radio='+encodeURIComponent(last.id),list);
  // If there is no radio, look for other songs by the same singer
  if(!more.length)more=await fresh('/api/music?q='+encodeURIComponent(last.artist.split(',')[0]||last.title),list);
  if(results!==list||!online)return;
  if(!more.length){icon(false);status.textContent='No new song found. Search for another one.';return}
  list.push(...more);play(at+1);
}
function move(d){
if(!results.length)return;
if(d===1&&(results.length<2||(endless&&at===results.length-1&&$('shuf').getAttribute('aria-pressed')!=='true')))return extend();

const random=
$('shuf').getAttribute('aria-pressed')==='true'&&
results.length>1;

play(
random
?at+1+Math.floor(Math.random()*(results.length-1))
:at+d
);
}

// Stop online playback
function stop(){
if(!online)return;

online=false;
dock.hidden=true;
player?.stopVideo?.();
icon(false);
}

audio.addEventListener('play',stop);

// Bottom player controls
document.addEventListener('click',e=>{
const id=e.target.closest('#play,#next,#prev')?.id;

if(!online||!id)return;

e.stopImmediatePropagation();
e.preventDefault();

if(id==='next'){
move(1);
}
else if(id==='prev'){
move(-1);
}
else{
player?.getPlayerState?.()===1
?player.pauseVideo()
:player.playVideo();
}
},true);

// Volume and seek
document.addEventListener('input',e=>{
if(!online||!player?.getDuration)return;

if(e.target.id==='seek'){
e.stopImmediatePropagation();

player.seekTo(
e.target.value/100*player.getDuration(),
true
);
}

if(e.target.id==='vol'){
player.setVolume(e.target.value*100);
audio.volume=e.target.value;
}
},true);

// Time display
const time=v=>
Math.floor(v/60)+':'+
String(Math.floor(v%60)).padStart(2,'0');

setInterval(()=>{
if(!online||!player?.getDuration)return;

const d=player.getDuration()||0;
const t=player.getCurrentTime()||0;

$('t').textContent=time(t);
$('d').textContent=time(d);
$('seek').value=d?t/d*100:0;
},500);

// External playlist playback
// A searched song is followed by random songs related to it
async function radio(song){
  endless=true;const list=results=[song];play(0);
  const more=await fresh('/api/music?radio='+encodeURIComponent(song.id),list);
  if(results===list)list.push(...more.filter(x=>!list.some(y=>y.id===x.id)));
}

window.playOnline=(items,i,more,start)=>{
startAt=start||0;
document.body.classList.remove('nothing-played');
if(!items?.length)return;
endless=!!more;

results=[...items];
play(i);
};

// Online song search
async function search(q){
status.textContent='Searching…';
list.replaceChildren();

try{
const r=await fetch('/api/music?q='+encodeURIComponent(q));

if(!r.ok)throw Error();

const found=await r.json();

if(found.length){
results=found;
at=0;
}

status.textContent=found.length?'':'No songs found.';

list.replaceChildren(...found.map((s,i)=>{
const li=document.createElement('li');

const b=document.createElement('button');
b.className='track-row';
b.style.width='100%';
b.style.color='inherit';

const name=document.createElement('span');
name.className='track-name';
name.style.textAlign='left';
name.textContent=s.title+' · '+s.artist;

const art=document.createElement('img');
art.src='https://i.ytimg.com/vi/'+
encodeURIComponent(s.id)+'/mqdefault.jpg';
art.alt='';
art.loading='lazy';

b.append(art,name);
b.onclick=()=>radio(s);

const plus=document.createElement('button');
plus.type='button';
plus.className='filter-btn';
plus.textContent='＋ Playlist';
plus.onclick=()=>window.addToPlaylist?.(s,li);

li.append(b,plus);

return li;
}));

}catch(e){
status.textContent='Search is unavailable right now.';
}
}

// Search submit
bar.addEventListener('submit',e=>{
e.preventDefault();

const q=input.value.trim();
if(!q)return;

input.blur();
hideHints();

document.querySelector('.sidebar a[href="#songs"]')?.click();

search(q);
box.scrollIntoView({block:'start'});
});

// Search suggestions
const hints=document.createElement('ul');

hints.id='suggest';
hints.hidden=true;
bar.append(hints);

input.autocomplete='off';

let wait,latest=0,picked=-1;

function hideHints(){
clearTimeout(wait);
latest++;
hints.hidden=true;
picked=-1;
}

function choose(text){
input.value=text;
bar.requestSubmit();
}

input.addEventListener('input',()=>{
hideHints();

const q=input.value.trim();
if(q.length<2)return;

const mine=latest;

wait=setTimeout(async()=>{
try{
const r=await fetch(
'/api/music?suggest=1&q='+encodeURIComponent(q)
);

const words=r.ok?await r.json():[];

if(mine!==latest||!words.length)return;

hints.replaceChildren(...words.map(w=>{
const li=document.createElement('li');

li.textContent=w;
li.onpointerdown=e=>e.preventDefault();
li.onclick=()=>choose(w);

return li;
}));

hints.hidden=false;

}catch(e){}
},250);
});

// Keyboard suggestions
input.addEventListener('keydown',e=>{
if(e.key==='Escape')return hideHints();

const rows=hints.children;

if(hints.hidden||!rows.length)return;

if(e.key==='ArrowDown'||e.key==='ArrowUp'){
e.preventDefault();

picked=(
picked+
(e.key==='ArrowDown'?1:picked<0?0:-1)+
rows.length
)%rows.length;

[...rows].forEach((r,i)=>{
r.classList.toggle('on',i===picked);
});
}

if(e.key==='Enter'&&picked>=0){
e.preventDefault();
choose(rows[picked].textContent);
}
});

input.addEventListener('blur',hideHints);

})();
