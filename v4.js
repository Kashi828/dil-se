// V4: the current photo tints the background behind the glass
(()=>{
const glow=document.createElement('div');
glow.id='ambient';glow.setAttribute('aria-hidden','true');
document.body.append(glow);
let last='';
setInterval(()=>{
  const img=[...document.querySelectorAll('.stage .slide-image')].find(i=>i.style.opacity==='1'&&i.src);
  if(img&&img.src!==last){last=img.src;glow.style.backgroundImage=`url("${last}")`}
},1200);
})();

// Photos switched off: colour glows only, no photo is loaded into the background
(async()=>{
try{
  const settings=await (await fetch('/api/photos',{cache:'no-store'})).json();
  if(settings.photosEnabled!==false)return;
  document.body.classList.add('photos-off');
  const moods=[['#ff5c8a','#7c3aed'],['#f59e7a','#be185d'],['#6366f1','#db2777'],['#14b8a6','#6d28d9'],['#e11d48','#f97316']];
  const layers=[0,1].map(()=>{const d=document.createElement('div');d.className='mood';d.setAttribute('aria-hidden','true');document.body.append(d);return d});
  let i=0;
  const next=()=>{
    const [x,y]=moods[i%moods.length],show=layers[i++%2];
    show.style.background=`radial-gradient(circle at 25% 30%,${x},transparent 55%),radial-gradient(circle at 75% 70%,${y},transparent 55%)`;
    layers.forEach(l=>l.style.opacity=l===show?'.32':'0');
  };
  next();setInterval(next,8000);
}catch(e){}
})();
