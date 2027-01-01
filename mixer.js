// Mixer beside the player: live graph, 3D surround and balance (uploaded songs only)
(()=>{
const hero=document.querySelector('.hero');
if(!hero)return;
let saved={};try{saved=JSON.parse(localStorage.getItem('dilse-mixer'))||{}}catch(e){}
const set={pan:saved.pan||0,surround:!!saved.surround,reverb:!!saved.reverb,speed:+saved.speed||1};
const panel=document.createElement('section');
panel.className='mixer';panel.setAttribute('aria-label','Sound mixer');
panel.innerHTML='<p class="eyebrow">SOUND MIXER</p><canvas width="300" height="110" aria-hidden="true"></canvas><label class="balance">L<input type="range" min="-1" max="1" step="0.1" aria-label="Balance">R</label><button type="button" class="v3-btn surround"></button><button type="button" class="v3-btn reverb"></button><label class="balance">Speed<select class="speed" aria-label="Playback speed"><option value="0.75">0.75× slowed</option><option value="1">Normal</option><option value="1.25">1.25× faster</option></select></label><button type="button" class="v3-btn slowed">🌙 Slowed + Reverb</button><small>For your uploaded songs</small>';
hero.append(panel);
const balance=panel.querySelector('.balance input'),surround=panel.querySelector('.surround'),canvas=panel.querySelector('canvas'),g=canvas.getContext('2d');
let nodes=null;
function build(){
  startAudioVisualizer();
  if(nodes||!audioContext)return;
  const c=audioContext;
  const pan=c.createStereoPanner(),graph=c.createAnalyser();
  graph.fftSize=64;
  audioAnalyser.disconnect();
  [audioAnalyser,pan,graph,c.destination].reduce((from,to)=>(from.connect(to),to));
  const wide=[[.018,-.9],[.031,.9]].map(([time,side])=>{
    const delay=c.createDelay(),p=c.createStereoPanner(),gain=c.createGain();
    delay.delayTime.value=time;p.pan.value=side;gain.gain.value=0;
    graph.connect(delay);delay.connect(p);p.connect(gain);gain.connect(c.destination);
    return gain;
  });
  const room=c.createConvolver(),wet=c.createGain(),impulse=c.createBuffer(2,c.sampleRate*2,c.sampleRate);
  for(let ch=0;ch<2;ch++){const d=impulse.getChannelData(ch);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**3}
  room.buffer=impulse;wet.gain.value=0;
  graph.connect(room);room.connect(wet);wet.connect(c.destination);
  nodes={pan,graph,wide,wet};
}
function show(){
  balance.value=set.pan;
  surround.textContent='◎ 3D Surround: '+(set.surround?'On':'Off');
  surround.setAttribute('aria-pressed',set.surround);
  const echo=panel.querySelector('.reverb');
  echo.textContent='≋ Reverb: '+(set.reverb?'On':'Off');echo.setAttribute('aria-pressed',set.reverb);
  panel.querySelector('.speed').value=set.speed;
  a.preservesPitch=set.speed>=1;a.defaultPlaybackRate=set.speed;a.playbackRate=set.speed;
}
function apply(){
  show();
  try{localStorage.setItem('dilse-mixer',JSON.stringify(set))}catch(e){}
  try{
    build();
    if(!nodes)return;
    nodes.pan.pan.value=set.pan;
    nodes.wet.gain.value=set.reverb?.25:0;
    nodes.wide.forEach(w=>w.gain.value=set.surround?.45:0);
  }catch(e){panel.querySelector('small').textContent='Sound effects aren’t supported here'}
}
balance.oninput=()=>{set.pan=+balance.value;apply()};
surround.onclick=()=>{set.surround=!set.surround;apply()};
a.addEventListener('play',apply);
panel.querySelector('.reverb').onclick=()=>{set.reverb=!set.reverb;apply()};
panel.querySelector('.speed').onchange=e=>{set.speed=+e.target.value;apply()};
panel.querySelector('.slowed').onclick=()=>{const on=set.speed===.75&&set.reverb;set.speed=on?1:.75;set.reverb=!on;apply()};
show();
(function draw(){
  requestAnimationFrame(draw);
  const data=new Uint8Array(32);
  if(nodes&&!a.paused)nodes.graph.getByteFrequencyData(data);
  g.clearRect(0,0,300,110);g.fillStyle='#ff8cae';
  for(let i=0;i<24;i++){const h=Math.max(3,data[i]/255*106);g.fillRect(i*12.5+1,110-h,9,h)}
})();
})();
