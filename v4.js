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
  // Each mood: four colours, in the spirit of flowers, sunsets, sea and forest
  const moods=['ff4f8b ff9f43 c026d3 ffd166','38bdf8 fde68a 2563eb f472b6','22c55e a3e635 0d9488 facc15','fb923c ef4444 fbbf24 be185d',
    'f472b6 a78bfa fb7185 60a5fa','facc15 84cc16 f59e0b 10b981','e11d48 7c3aed f97316 db2777','2dd4bf 818cf8 38bdf8 c084fc','fda4af fdba74 f0abfc fcd34d']
    .map(m=>m.split(' ').map(c=>'#'+c));
  const layers=[0,1].map(()=>{const d=document.createElement('div');d.className='mood';d.setAttribute('aria-hidden','true');document.body.append(d);return d});
  let i=0;
  const next=()=>{
    const colours=moods[i%moods.length],show=layers[i++%2],spot=v=>Math.round(v+Math.random()*25-12);
    show.style.background=[[18,22],[82,25],[28,80],[76,72]].map(([x,y],k)=>`radial-gradient(circle at ${spot(x)}% ${spot(y)}%,${colours[k]},transparent 48%)`).join(',');
    layers.forEach(l=>l.style.opacity=l===show?'.48':'0');
  };
  next();setInterval(next,(settings.speed||5)*1000);
}catch(e){}
})();
