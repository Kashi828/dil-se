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
