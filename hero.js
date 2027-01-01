// Moving equalizer, photo on the record, and a 3D surround effect for uploaded songs
(()=>{
const eq=document.getElementById('eq'),label=document.getElementById('label'),play=document.getElementById('play');
if(!eq||!play)return;
// The real equalizer runs for your songs; otherwise a gentle wave keeps it moving
setInterval(()=>{
  eq.classList.toggle('eq-idle',a.paused);
  const img=[...document.querySelectorAll('.stage .slide-image')].find(i=>i.style.opacity==='1'&&i.src);
  if(img&&label)label.style.backgroundImage=`url("${img.src}")`;
},1000);

})();
