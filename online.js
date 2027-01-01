// Online songs: server search and suggestions; results open in YouTube Music
(()=>{
const $=id=>document.getElementById(id),songs=$('songs'),audio=$('a');
if(!songs)return;
const box=document.createElement('div');
box.innerHTML='<p class="eyebrow">ONLINE SONGS · OPEN IN YOUTUBE MUSIC</p><p role="status"></p><ul class="track-list" style="margin:10px 0 28px"></ul>';
songs.prepend(box);
box.style.scrollMarginTop='90px';
const bar=document.createElement('form');
bar.id='topsearch';bar.setAttribute('role','search');
bar.innerHTML='<span aria-hidden="true">⌕</span><input type="search" placeholder="Search any song..." aria-label="Search online songs" enterkeyhint="search"><button type="submit">Search</button>';
document.querySelector('.main').prepend(bar);
const style=document.createElement('style');
style.textContent='#topsearch{position:sticky;top:10px;z-index:25;display:flex;align-items:center;gap:10px;max-width:640px;margin:0 auto 18px;padding:5px 5px 5px 18px;border-radius:999px;border:1px solid #ffdce640;background:#24122ceb;backdrop-filter:blur(18px);box-shadow:0 10px 30px #0007;color:#ff8cae}#topsearch:focus-within{border-color:#ff8cae;box-shadow:0 0 0 3px #ff8cae33}#topsearch input{flex:1;min-width:0;background:none;border:0;outline:0;color:#fff;font-size:16px;padding:8px 0}#topsearch button{border:0;border-radius:999px;padding:10px 20px;font-weight:700;color:#2a0a1c;background:linear-gradient(120deg,#f4c0ce,#ff8cae)}@media(max-width:850px){#topsearch{top:8px;margin-bottom:12px}#topsearch button{padding:10px 14px}}#suggest{position:absolute;top:calc(100% + 6px);left:0;right:0;margin:0;padding:6px;list-style:none;border-radius:18px;border:1px solid #ffdce640;background:#24122cfa;box-shadow:0 16px 40px #000a}#suggest[hidden]{display:none}#suggest li{padding:10px 14px;border-radius:12px;cursor:pointer;color:#fff}#suggest li:hover,#suggest li.on{background:#ff8cae33}';
document.head.append(style);
const input=bar.querySelector('input'),status=box.querySelector('[role=status]'),list=box.querySelector('ul');
async function search(q){
  status.textContent='Searching…';list.replaceChildren();
  try{
    const r=await fetch('/api/music?q='+encodeURIComponent(q));
    if(!r.ok)throw Error();
    const found=await r.json();
    status.textContent=found.length?'':'No songs found.';
    list.replaceChildren(...found.map((s,i)=>{
      const li=document.createElement('li'),b=document.createElement('button'),name=document.createElement('span');
      b.className='track-row';b.style.width='100%';b.style.color='inherit';name.className='track-name';name.style.textAlign='left';
      name.textContent=s.title+' · '+s.artist;b.append(name);b.onclick=()=>{audio.pause();window.open('https://music.youtube.com/watch?v='+encodeURIComponent(s.id),'_blank','noopener')};li.append(b);return li;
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
