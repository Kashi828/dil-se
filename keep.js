// Keep uploaded songs playing on phones and while browsing Memories
(()=>{
// Phones often pause Web Audio in the background, so play songs directly there
if(matchMedia('(pointer:coarse)').matches)window.startAudioVisualizer=()=>{};

// Open the gallery on top of this page, so the player is never unloaded
let box=null;
const close=()=>{box?.remove();box=null};
document.addEventListener('click',e=>{
  const link=e.target.closest('a[href="gallery.html"]');
  if(!link||box)return;
  e.preventDefault();
  box=document.createElement('iframe');
  box.title='Memories';box.src='gallery.html';
  box.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:45;background:#1a0713';
  box.onload=()=>box.contentDocument?.addEventListener('click',ev=>{
    if(ev.target.closest('a[href^="index.html"],a[href="/"],a[href="./"]')){ev.preventDefault();history.back()}
  });
  document.body.append(box);
  history.pushState({gallery:true},'');
});
// The phone's Back button closes the gallery instead of leaving the site
addEventListener('popstate',close);
})();
