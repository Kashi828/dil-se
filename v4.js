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
  const layers=[0,1].map(()=>{const d=document.createElement('div');d.className='mood';d.setAttribute('aria-hidden','true');document.body.append(d);return d});
  let i=0;
  const next=()=>{
    // Every change is new: random colours, places and sizes, like a blurred photo
    const show=layers[i++%2],any=(min,max)=>Math.round(min+Math.random()*(max-min));
    const colour=()=>`hsl(${any(0,359)} ${any(30,75)}% ${any(22,64)}%)`;
    show.style.background=Array.from({length:9},()=>`radial-gradient(ellipse ${any(25,55)}% ${any(25,60)}% at ${any(0,100)}% ${any(0,100)}%,${colour()},transparent 72%)`).join(',')+','+colour();
    layers.forEach(l=>l.style.opacity=l===show?'.55':'0');
  };
  next();setInterval(next,(settings.speed||5)*1000);
}catch(e){}
})();
