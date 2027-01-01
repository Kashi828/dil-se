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

let on=false,gains=null;
function build(){
  if(gains||!audioContext||!audioAnalyser)return;
  gains=[[.018,-.9],[.031,.9]].map(([time,side])=>{
    const delay=audioContext.createDelay(),pan=audioContext.createStereoPanner(),gain=audioContext.createGain();
    delay.delayTime.value=time;pan.pan.value=side;gain.gain.value=0;
    audioAnalyser.connect(delay);delay.connect(pan);pan.connect(gain);gain.connect(audioContext.destination);
    return gain;
  });
}
const button=document.createElement('button');
button.type='button';button.className='v3-btn';button.style.marginTop='14px';
const show=()=>{button.textContent=on?'◎ 3D Surround: On':'◎ 3D Surround: Off';button.setAttribute('aria-pressed',on)};
const apply=()=>{
  try{
    if(on){startAudioVisualizer();build()}
    gains?.forEach(g=>g.gain.value=on?.45:0);
  }catch(e){on=false;show();button.textContent='3D sound isn’t supported here'}
};
button.onclick=()=>{on=!on;show();apply()};
a.addEventListener('play',apply);
show();eq.after(button);
})();
