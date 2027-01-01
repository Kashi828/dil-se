// Songs added from this device are saved in this browser as a playlist
(()=>{
const input=document.getElementById('file');
if(!input||!window.indexedDB)return;
let db;
const say=t=>{const e=document.getElementById('track-count');if(e)e.textContent=t};
const store=mode=>db.transaction('songs',mode).objectStore('songs');
const clean=n=>n.replace(/\.[^.]+$/,'');
const open=indexedDB.open('dilse-playlist',1);
open.onupgradeneeded=()=>open.result.createObjectStore('songs',{keyPath:'name'});
open.onsuccess=()=>{
  db=open.result;
  store('readonly').getAll().onsuccess=e=>{
    const saved=e.target.result;
    if(!saved.length)return;
    for(const s of saved)if(!songs.some(x=>x.name===s.name))songs.push({name:s.name,url:URL.createObjectURL(s.file)});
    list();addClear();
  };
};
input.addEventListener('change',()=>{
  if(!db)return;
  const files=[...input.files];
  const tx=db.transaction('songs','readwrite');
  for(const f of files)tx.objectStore('songs').put({name:clean(f.name),file:f});
  tx.oncomplete=()=>{say('SAVED TO YOUR PLAYLIST');addClear()};
  tx.onabort=()=>say('NOT ENOUGH SPACE TO SAVE');
},true);
function addClear(){
  if(document.getElementById('clear-saved'))return;
  const b=document.createElement('button');
  b.id='clear-saved';b.type='button';b.className='filter-btn';b.textContent='Remove saved songs';
  let sure=false;
  b.onclick=()=>{
    if(!sure){sure=true;b.textContent='Tap again to remove';return}
    const r=store('readwrite').clear();r.onsuccess=()=>location.reload();
  };
  input.closest('label').after(b);
}
})();
