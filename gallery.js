const grid=document.getElementById('gallery-grid'),count=document.getElementById('gallery-count');
const viewer=document.getElementById('photo-viewer'),viewerImage=document.getElementById('viewer-image'),caption=document.getElementById('viewer-caption');
let photos=[],current=0,zoom=1;
async function loadGallery(){
 try{
  const settingsResponse=await fetch('/api/photos',{cache:'no-store'});
  if(!settingsResponse.ok)throw new Error('Photo settings unavailable');
  const settings=await settingsResponse.json();
  if(settings.photosEnabled!==true){count.textContent='MEMORIES ARE HIDDEN RIGHT NOW';grid.innerHTML='<p class="gallery-empty">Photos are hidden right now ♥</p>';return}
  const response=await fetch('files.json',{cache:'no-store'});if(!response.ok)throw new Error('Photo list unavailable');
  const data=await response.json();
  photos=(data.photos||[]).filter(name=>/\.(jpe?g|png|webp|gif)$/i.test(name)).map(name=>({name,url:'photos/'+encodeURIComponent(name)}));
  count.textContent=photos.length+' '+(photos.length===1?'MEMORY':'MEMORIES');
  if(!photos.length){grid.innerHTML='<p class="gallery-empty">No photos found yet ♥</p>';return}
  photos.forEach((photo,index)=>{
   const button=document.createElement('button');button.className='gallery-card';button.type='button';button.setAttribute('aria-label','Open photo '+(index+1));
   const image=new Image();image.src=photo.url;image.alt=photo.name;image.loading='lazy';button.append(image);button.addEventListener('click',()=>openPhoto(index));grid.append(button);
  });
 }catch(error){console.error(error);count.textContent='COULDN’T LOAD MEMORIES';grid.innerHTML='<p class="gallery-empty">Photos are temporarily unavailable. Please try again later.</p>'}
}
function showPhoto(){const photo=photos[current];if(!photo)return;viewerImage.src=photo.url;viewerImage.alt=photo.name;caption.textContent=(current+1)+' / '+photos.length+' · '+photo.name;zoom=1;viewerImage.style.setProperty('--zoom',zoom);viewerImage.style.transform='scale(1)'}
function openPhoto(index){current=index;showPhoto();viewer.classList.add('open');document.body.style.overflow='hidden';document.getElementById('viewer-close').focus()}
function closePhoto(){viewer.classList.remove('open');document.body.style.overflow='';viewerImage.removeAttribute('src')}
function movePhoto(direction){if(!photos.length)return;current=(current+direction+photos.length)%photos.length;showPhoto()}
function setZoom(value){zoom=Math.max(1,Math.min(4,value));viewerImage.style.transform='scale('+zoom+')'}
document.getElementById('viewer-close').addEventListener('click',closePhoto);
document.getElementById('viewer-prev').addEventListener('click',()=>movePhoto(-1));
document.getElementById('viewer-next').addEventListener('click',()=>movePhoto(1));
document.getElementById('zoom-in').addEventListener('click',()=>setZoom(zoom+.35));
document.getElementById('zoom-out').addEventListener('click',()=>setZoom(zoom-.35));
document.getElementById('zoom-reset').addEventListener('click',()=>setZoom(1));
viewer.addEventListener('click',event=>{if(event.target===viewer)closePhoto()});
viewerImage.addEventListener('wheel',event=>{event.preventDefault();setZoom(zoom+(event.deltaY<0?.2:-.2))},{passive:false});
document.addEventListener('keydown',event=>{if(!viewer.classList.contains('open'))return;if(event.key==='Escape')closePhoto();if(event.key==='ArrowRight')movePhoto(1);if(event.key==='ArrowLeft')movePhoto(-1);if(event.key==='+'||event.key==='=')setZoom(zoom+.25);if(event.key==='-')setZoom(zoom-.25)});
loadGallery();