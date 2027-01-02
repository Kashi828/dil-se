// Recently played, suggestions and genre blocks; the bottom bar appears once there is something to play
(()=>{
const songs=document.getElementById('songs'),audio=document.getElementById('a');
if(!songs)return;
let recent=[];try{recent=JSON.parse(localStorage.getItem('dilse-recent'))||[]}catch(e){}
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
const box=el('div','','discover-box');songs.append(box);
function row(title){
  const wrap=el('div'),line=el('div','','dc-grid');
  wrap.append(el('h3',title),line);
  return {wrap,line};
}
function fill(line,list){
  line.replaceChildren(...list.map((s,i)=>{
    const b=el('button','','dc-card'),img=el('img');
    b.type='button';img.alt='';img.loading='lazy';img.src='https://i.ytimg.com/vi/'+encodeURIComponent(s.id)+'/mqdefault.jpg';
    b.append(img,el('b',s.title),el('span',s.artist));
    b.onclick=()=>window.playOnline?.(list,i,true,left(s));
    return b;
  }));
}
// Where the last song stopped
let spot={};try{spot=JSON.parse(localStorage.getItem('dilse-spot'))||{}}catch(e){}
const left=s=>s&&spot.id===s.id&&spot.time>3?spot.time:0;
const clock=v=>Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0');
function remember(){
  const s=window.currentOnline?.(),time=window.onlineTime?.();
  if(!s||!(time>0))return;
  spot={id:s.id,time,percent:+document.getElementById('seek').value,length:document.getElementById('d').textContent};
  try{localStorage.setItem('dilse-spot',JSON.stringify(spot))}catch(e){}
}
setInterval(remember,2000);
addEventListener('pagehide',remember);
document.addEventListener('visibilitychange',()=>{if(document.hidden)remember()});
async function get(query){
  try{const r=await fetch('/api/music?'+query);return r.ok?await r.json():[]}catch(e){return []}
}
const past=row('Recently played'),ideas=row('Suggested for you'),genre=row('');
const chips=el('div','','genres');
const genres={'💗 Romantic':'hindi romantic songs','💔 Heartbreak':'hindi sad songs','🎉 Party':'bollywood party songs','🕊 Sufi':'hindi sufi songs','🌙 Lofi':'hindi lofi songs','🎻 Unplugged':'hindi unplugged songs','📻 90s':'90s hindi songs','🌴 Malayalam':'malayalam romantic songs'};
const loaded={};
let picked='';
for(const [name,query] of Object.entries(genres)){
  const b=el('button',name,'genre');b.type='button';
  b.onclick=async()=>{
    picked=name;
    [...chips.children].forEach(c=>c.setAttribute('aria-pressed',c===b));
    genre.wrap.hidden=false;genre.wrap.firstChild.textContent=name;genre.line.textContent='Loading…';
    const list=loaded[name]||=await get('q='+encodeURIComponent(query));
    if(picked!==name)return;
    if(list.length)fill(genre.line,list);else{delete loaded[name];genre.line.textContent='Couldn’t load songs. Tap again.'}
  };
  chips.append(b);
}
genre.wrap.hidden=true;
box.append(past.wrap,ideas.wrap,el('h3','Browse by mood and genre'),chips,genre.wrap);

function showRecent(){past.wrap.hidden=!recent.length;if(recent.length)fill(past.line,recent)}
function showPlayer(on){document.body.classList.toggle('nothing-played',!on)}
showRecent();showPlayer(recent.length>0);
if(recent.length)document.getElementById('player-title').textContent=recent[0].title+' · '+recent[0].artist;
if(left(recent[0])){
  document.getElementById('seek').value=spot.percent;
  document.getElementById('t').textContent=clock(spot.time);
  document.getElementById('d').textContent=spot.length;
}
get(recent.length?'radio='+encodeURIComponent(recent[0].id):'q='+encodeURIComponent('trending hindi love songs')).then(list=>{
  ideas.wrap.hidden=!list.length;fill(ideas.line,list.slice(0,14));
});

let last='';
setInterval(()=>{
  const s=window.currentOnline?.();
  if(s||!audio.paused)showPlayer(true);
  if(!s||s.id===last)return;
  last=s.id;
  recent=[{id:s.id,title:s.title,artist:s.artist},...recent.filter(x=>x.id!==s.id)].slice(0,12);
  try{localStorage.setItem('dilse-recent',JSON.stringify(recent))}catch(e){}
  showRecent();
},700);

// Play on a fresh visit resumes the most recent song
document.addEventListener('click',e=>{
  if(!e.target.closest('#play')||window.currentOnline?.()||audio.src||!recent.length)return;
  e.stopImmediatePropagation();window.playOnline?.(recent,0,true,left(recent[0]));
},true);
})();
