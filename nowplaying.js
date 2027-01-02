// Tap an empty part of the bottom bar to open the full player; Back closes it
(()=>{
const player=document.querySelector('.player'),art=document.getElementById('disc');
if(!player)return;
const close=document.createElement('button');
close.type='button';close.className='np-close';close.textContent='⌄';close.setAttribute('aria-label','Close player');
player.prepend(close);
const isOpen=()=>player.classList.contains('np');
function show(on){
  player.classList.toggle('np',on);
  document.body.classList.toggle('np-open',on);
}
player.addEventListener('click',e=>{
  if(isOpen()||e.target.closest('button,input,label,a,select,.now-menu'))return;
  show(true);history.pushState({player:true},'');
});
close.onclick=()=>history.back();
addEventListener('popstate',()=>show(false));
addEventListener('keydown',e=>{if(e.key==='Escape'&&isOpen())history.back()});
// Large artwork: follow the current slideshow photo
setInterval(()=>{
  if(!isOpen()||!art)return;
  const img=[...document.querySelectorAll('.stage .slide-image')].find(i=>i.style.opacity==='1'&&i.src);
  if(img&&!document.body.classList.contains('photos-off'))art.style.backgroundImage=`url("${img.src}")`;
},1000);
})();
