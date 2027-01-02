// Playlists: the uploaded songs folder plus your own YouTube playlists (saved in this browser)
(()=>{
const songs=document.getElementById('songs'),bar=songs?.querySelector('.music-toolbar');
if(!bar)return;
const make=(tag,text,cls,click)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;if(click){e.type='button';e.onclick=click}return e};
let data={};try{data=JSON.parse(localStorage.getItem('dilse-playlists'))||{}}catch(e){}
const save=()=>{try{localStorage.setItem('dilse-playlists',JSON.stringify(data))}catch(e){}};
const view=make('div','','pl');bar.before(view);
const style=make('style','#songs.pl-closed #list,#songs.pl-closed .music-toolbar,#songs.pl-closed .section-head .search-wrap{display:none!important}.pl{display:flex;flex-wrap:wrap;gap:10px;margin:12px 0}.pl .card{flex:1 1 160px;text-align:left;padding:18px;border-radius:18px;border:1px solid #ffdce633;background:#ffffff0f;color:inherit;font:600 15px inherit}.pl .song{display:flex;gap:8px;width:100%}.pl .song button:first-child{flex:1;text-align:left;min-width:0}');
document.head.append(style);
const button=(text,click)=>make('button',text,'filter-btn',click);

function create(){
  const name=(prompt('Name your playlist')||'').trim().slice(0,40);
  if(!name||name==='__proto__')return null;
  if(!Object.hasOwn(data,name))data[name]=[];
  save();return name;
}
function home(){
  songs.classList.add('pl-closed');
  view.replaceChildren(
    make('button','📁 Uploaded songs','card',folder),
    ...Object.keys(data).map(n=>make('button',`♫ ${n} (${data[n].length})`,'card',()=>show(n))),
    make('button','＋ New playlist','card',()=>{if(create())home()}));
}
function folder(){songs.classList.remove('pl-closed');view.replaceChildren(button('← Playlists',home))}
function show(name){
  songs.classList.add('pl-closed');
  let sure=false;
  const remove=button('Delete playlist',()=>{
    if(!sure){sure=true;remove.textContent='Tap again to delete';return}
    delete data[name];save();home();
  });
  const rows=data[name].map((s,i)=>{
    const row=make('div','','song');
    row.append(button(`${s.title} · ${s.artist}`,()=>{
      if(s.file){const k=songs.findIndex(x=>x.name===s.file);if(k>=0)load(k,true);return}
      const list=data[name].filter(x=>!x.file);window.playOnline?.(list,list.indexOf(s),name===LIKED);
    }),button('×',()=>{data[name].splice(i,1);save();show(name)}));
    return row;
  });
  view.replaceChildren(button('← Playlists',home),make('b',name),remove,...(rows.length?rows:[make('p','Search a song at the top, then tap ＋ Playlist.')]));
}
window.addToPlaylist=(song,row)=>{
  row.querySelector('.pl')?.remove();
  const menu=make('div','','pl pl-menu');
  const add=name=>{
    if(!data[name].some(x=>x.id===song.id))data[name].push({id:song.id,title:song.title,artist:song.artist,file:song.file});
    save();menu.textContent='Added to '+name+' ✓';
    setTimeout(()=>menu.remove(),700);
    if(songs.classList.contains('pl-closed'))home();
  };
  menu.append(...Object.keys(data).map(n=>button(n,()=>add(n))),button('＋ New playlist',()=>{const n=create();if(n)add(n)}));
  row.append(menu);
};
// Save the song that is playing, from the bottom player
const spot=document.querySelector('.player .player-song');
if(spot){
  const holder=make('div','','now-menu');
  const plus=make('button','＋','v3-btn',()=>{
    if(holder.firstChild){holder.replaceChildren();return}
    let song=window.currentOnline?.();
    if(!song&&a.src&&songs[cur])song={id:'file:'+songs[cur].name,title:songs[cur].name,artist:'Uploaded',file:songs[cur].name};
    if(!song){holder.replaceChildren(make('p','Play a song first.'));place();setTimeout(()=>holder.replaceChildren(),2000);return}
    window.addToPlaylist(song,holder);place();
  });
  plus.setAttribute('aria-label','Save to playlist');plus.title='Save to playlist';
  spot.append(plus);document.body.append(holder);
  // Sit directly above the ＋ button, without leaving the screen
  function place(){
    const r=plus.getBoundingClientRect(),w=holder.offsetWidth;
    holder.style.left=Math.max(8,Math.min(r.left+r.width/2-w/2,innerWidth-w-8))+'px';
    holder.style.bottom=(innerHeight-r.top+10)+'px';
  }
  addEventListener('resize',()=>holder.replaceChildren());
}
// Liked songs: a heart in the bottom player
const LIKED='♥ Liked songs';
let queue=null;
const playing=()=>window.currentOnline?.()||(a.src&&songs[cur]?{id:'file:'+songs[cur].name,title:songs[cur].name,artist:'Uploaded',file:songs[cur].name}:null);
const heart=make('button','♡','v3-btn',()=>{
  const s=playing();if(!s)return;
  const list=data[LIKED]||=[],k=list.findIndex(x=>x.id===s.id);
  if(k>=0)list.splice(k,1);else list.push({id:s.id,title:s.title,artist:s.artist,file:s.file});
  save();mark();if(view.querySelector('.card'))home();
});
heart.setAttribute('aria-label','Like this song');
function mark(){
  const s=playing(),on=!!s&&!!data[LIKED]?.some(x=>x.id===s.id);
  heart.textContent=on?'♥':'♡';heart.setAttribute('aria-pressed',on);
}
spot?.append(heart);setInterval(mark,1000);

// Uploaded liked songs play in order, then random uploaded songs follow
view.addEventListener('click',e=>{
  if(!e.target.closest('.song'))return;
  const title=view.querySelector('b')?.textContent;
  queue=title===LIKED?(data[LIKED]||[]).filter(x=>x.file).map(x=>x.file):null;
});
const usual=a.onended;
a.onended=e=>{
  const k=queue?queue.indexOf(songs[cur]?.name):-1;
  if(k<0||$rep()==='Repeat this song')return usual?.call(a,e);
  let next=songs.findIndex(x=>x.name===queue[k+1]);
  if(next<0){queue=null;next=songs.length>1?(cur+1+Math.floor(Math.random()*(songs.length-1)))%songs.length:cur}
  load(next,true);
};
function $rep(){return document.getElementById('rep')?.getAttribute('aria-label')}

// Tapping anywhere else, or pressing Escape, closes the popup
const closeMenus=except=>document.querySelectorAll('.pl-menu,.now-menu>p').forEach(m=>{if(!except||!m.contains(except))m.remove()});
document.addEventListener('pointerdown',e=>{
  if(!e.target.closest('[aria-label="Save to playlist"]'))closeMenus(e.target);
},true);
addEventListener('keydown',e=>{if(e.key==='Escape')closeMenus()});
home();
})();
