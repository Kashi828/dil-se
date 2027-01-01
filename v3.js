// v3: tabs on phones, expandable player and sleep timer
(()=>{
if(!document.querySelector('.player'))return;
const phone=matchMedia('(max-width:850px)');
const links=[...document.querySelectorAll('.sidebar .nav-link')];
function tab(name){
  document.body.dataset.tab=name;
  links.forEach(l=>l.classList.toggle('tab-on',(l.hash.slice(1)||'top')===(name==='home'?'top':name)));
}
links.forEach(l=>l.addEventListener('click',e=>{
  if(!phone.matches)return;
  e.preventDefault();
  tab(l.hash==='#top'?'home':l.hash.slice(1));
  scrollTo(0,0);
}));
const start=location.hash.slice(1);
const setUp=()=>phone.matches?tab(['songs','mem','more'].includes(start)?start:'home'):delete document.body.dataset.tab;
phone.addEventListener('change',setUp);setUp();

const button=(text,parent)=>{const b=document.createElement('button');b.type='button';b.className='v3-btn';b.textContent=text;parent.append(b);return b};
const player=document.querySelector('.player'),extra=player.querySelector('.player-extra');

const more=button('⋯',player.querySelector('.player-main'));
more.classList.add('v3-more');more.setAttribute('aria-label','More controls');
more.onclick=()=>more.setAttribute('aria-expanded',player.classList.toggle('open'));

const shuffle=button('⤨ Shuffle',extra);
shuffle.classList.add('v3-more');
shuffle.onclick=()=>{document.getElementById('shuf').click();shuffle.textContent=document.getElementById('shuf').getAttribute('aria-pressed')==='true'?'⤨ Shuffle on':'⤨ Shuffle'};

let left=null,id;
const sleep=button('☾ Sleep',extra);
sleep.onclick=()=>{
  const steps=[0,15,30,60];
  const next=steps[(steps.indexOf(left?.choice||0)+1)%4];
  clearTimeout(id);left=next?{choice:next}:null;
  if(next)id=setTimeout(()=>{document.getElementById('a').pause();left=null;sleep.textContent='☾ Sleep'},next*60000);
  sleep.textContent=next?`☾ ${next} min`:'☾ Sleep';
};

})();

// v3: sections and photos fade up as they scroll into view
(()=>{
if(!('IntersectionObserver' in window))return;
const seen=new IntersectionObserver(list=>list.forEach(e=>{
  if(!e.isIntersecting)return;
  e.target.classList.add('seen');seen.unobserve(e.target);
  setTimeout(()=>e.target.classList.remove('reveal','seen'),900);
}),{threshold:.05});
const watch=()=>document.querySelectorAll('.section,.gallery-card:not([data-v3])').forEach(el=>{el.dataset.v3=1;el.classList.add('reveal');seen.observe(el)});
watch();
const grid=document.getElementById('gallery-grid');
if(grid)new MutationObserver(watch).observe(grid,{childList:true});
})();
