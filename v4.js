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

// Photos switched off: remove the photo box but keep the soft changing backdrop
(async()=>{
try{
  const settings=await (await fetch('/api/photos',{cache:'no-store'})).json();
  if(settings.photosEnabled!==false)return;
  document.body.classList.add('photos-off');
  const files=(await (await fetch('files.json',{cache:'no-store'})).json()).photos.filter(n=>!settings.photos?.[n]?.hide);
  const glow=document.getElementById('ambient');
  if(!files.length||!glow)return;
  let i=Math.floor(Math.random()*files.length);
  const next=()=>{
    const url='photos/'+encodeURIComponent(files[i++%files.length]),img=new Image();
    img.onload=()=>glow.style.backgroundImage=`url("${url}")`;
    img.src=url;
  };
  next();setInterval(next,(settings.speed||5)*1000);
}catch(e){}
})();
