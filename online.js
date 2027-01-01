// Online songs: search on our server, play in YouTube's own player
(()=>{
const songs=document.getElementById('songs'),audio=document.getElementById('a');
if(!songs)return;
const box=document.createElement('div');
box.innerHTML='<p class="eyebrow">ONLINE SONGS</p><div class="search-wrap"><input type="search" placeholder="Search any song, then press Enter" aria-label="Search online songs"></div><p role="status"></p><iframe title="YouTube player" allow="autoplay; encrypted-media; fullscreen" referrerpolicy="strict-origin-when-cross-origin" hidden style="width:100%;max-width:560px;aspect-ratio:16/9;border:0;border-radius:16px"></iframe><ul class="track-list" style="margin:10px 0 28px"></ul>';
songs.prepend(box);
const input=box.querySelector('input'),status=box.querySelector('[role=status]'),frame=box.querySelector('iframe'),list=box.querySelector('ul');
function play(id){audio.pause();frame.hidden=false;frame.src='https://www.youtube.com/embed/'+encodeURIComponent(id)+'?autoplay=1&playsinline=1'}
audio.addEventListener('play',()=>{frame.removeAttribute('src');frame.hidden=true});
async function search(q){
  status.textContent='Searching…';list.replaceChildren();
  try{
    const r=await fetch('/api/music?q='+encodeURIComponent(q));
    if(!r.ok)throw Error();
    const found=await r.json();
    status.textContent=found.length?'':'No songs found.';
    list.replaceChildren(...found.map(s=>{
      const li=document.createElement('li'),b=document.createElement('button'),name=document.createElement('span');
      b.className='track-row';b.style.width='100%';b.style.color='inherit';name.className='track-name';name.style.textAlign='left';
      name.textContent=s.title+' · '+s.artist;b.append(name);b.onclick=()=>play(s.id);li.append(b);return li;
    }));
  }catch(e){status.textContent='Search is unavailable right now.'}
}
input.addEventListener('keydown',e=>{if(e.key==='Enter'&&input.value.trim())search(input.value.trim())});
})();
