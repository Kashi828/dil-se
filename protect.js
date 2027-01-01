// Deterrents only: screenshots and screen recording cannot be blocked by a website
for(const type of ['contextmenu','dragstart'])addEventListener(type,e=>{if(!e.target.closest('input,textarea'))e.preventDefault()});
const veil=on=>document.documentElement.classList.toggle('veiled',on);
addEventListener('blur',()=>setTimeout(()=>{if(document.activeElement?.tagName!=='IFRAME')veil(true)}));
addEventListener('focus',()=>veil(false));
document.addEventListener('visibilitychange',()=>veil(document.hidden));
