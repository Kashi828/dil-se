// Free Spotify playlist bridge: paste copied track rows, then match them to the existing YouTube Music search.
(()=>{
const bar=document.querySelector('#songs .music-toolbar');
if(!bar)return;
const btn=document.createElement('button');
btn.type='button';btn.className='filter-btn';btn.textContent='♫ Import Spotify list';
bar.append(btn);
const modal=document.createElement('div');modal.id='spotify-import-modal';modal.hidden=true;
modal.innerHTML='<div class="si-panel" role="dialog" aria-modal="true" aria-labelledby="si-title"><button class="si-close" type="button" aria-label="Close">×</button><p class="eyebrow">FREE PLAYLIST IMPORT</p><h3 id="si-title">Bring a Spotify playlist to Dil Se</h3><p class="si-help">In Spotify, open a playlist, select and copy its song rows, then paste them here. Dil Se will find matching tracks through its existing YouTube Music search. No Spotify API key or billing account is used.</p><label class="si-label">Playlist name<input id="si-name" maxlength="40" placeholder="My Spotify playlist"></label><label class="si-label">Copied song list<textarea id="si-tracks" rows="8" placeholder="Song title    Artist\nAnother song    Artist"></textarea></label><p id="si-status" role="status" class="si-status">Up to 30 tracks per import.</p><button id="si-start" class="primary-btn" type="button">Import songs</button></div>';
document.body.append(modal);
const css=document.createElement('style');css.textContent=`#spotify-import-modal[hidden]{display:none}#spotify-import-modal{position:fixed;inset:0;z-index:9999;background:#09050bd9;backdrop-filter:blur(10px);display:grid;place-items:center;padding:18px}.si-panel{position:relative;width:min(620px,100%);max-height:90vh;overflow:auto;padding:26px;border:1px solid #ffdce644;border-radius:22px;background:#24122c;color:#fff;box-shadow:0 24px 80px #000a}.si-panel h3{font-size:23px;margin:4px 0 10px}.si-help{color:#e9cad7;line-height:1.55;font-size:14px}.si-label{display:block;margin:15px 0 6px;font-size:13px;color:#ffd2e0}.si-label input,.si-label textarea{display:block;width:100%;margin-top:7px;padding:12px;border:1px solid #ffdce655;border-radius:12px;background:#170d1b;color:white;font:inherit;box-sizing:border-box}.si-label textarea{resize:vertical}.si-close{position:absolute;right:16px;top:12px;border:0;background:none;color:#fff;font-size:28px;cursor:pointer}.si-status{font-size:13px;color:#ffd2e0;min-height:20px}`;
document.head.append(css);
const $=id=>document.getElementById(id);
const close=()=>{modal.hidden=true};
btn.addEventListener('click',()=>{modal.hidden=false;$('si-tracks').focus()});
modal.querySelector('.si-close').addEventListener('click',close);
modal.addEventListener('click',e=>{if(e.target===modal)close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden)close()});
function parse(text){
 const rows=text.split(/\\r?\\n/).map(x=>x.trim()).filter(Boolean),out=[];
 for(const raw of rows){
  if(/^(#|track name|title)\\b/i.test(raw))continue;
  let title='',artist='';
  if(raw.includes('\\t')){const c=raw.split('\\t').map(x=>x.trim()).filter(Boolean);if(/^\\d+$/.test(c[0]))c.shift();title=c[0]||'';artist=c[1]||'';}
  else{const m=raw.match(/^(.+?)\\s+[-–—]\\s+(.+)$/);title=m?m[1]:raw;artist=m?m[2]:'';}
  title=title.replace(/^\\d+[.)]\\s*/, '').trim();
  if(title&&title.toLowerCase()!=='title')out.push({title,artist});
 }
 return out.slice(0,30);
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
$('si-start').addEventListener('click',async()=>{
 const name=$('si-name').value.trim()||'Spotify Import';
 const tracks=parse($('si-tracks').value);
 if(!tracks.length){$('si-status').textContent='Paste a song list first.';return}
 const start=$('si-start');start.disabled=true;start.textContent='Importing…';
 const matched=[];let failed=0;
 try{
  for(let i=0;i<tracks.length;i++){
   $('si-status').textContent='Matching '+(i+1)+' of '+tracks.length+': '+tracks[i].title;
   const q=[tracks[i].title,tracks[i].artist].filter(Boolean).join(' ');
   try{
    const r=await fetch('/api/music?q='+encodeURIComponent(q));
    if(!r.ok)throw Error('search');
    const found=await r.json();
    if(found&&found.length){const s=found[0];matched.push({id:s.id,title:s.title||tracks[i].title,artist:s.artist||tracks[i].artist});}else failed++;
   }catch(e){failed++}
   await sleep(180);
  }
  if(!matched.length)throw Error('No tracks could be matched. Check that online song search is working.');
  if(!window.importDilSePlaylist?.(name,matched))throw Error('Could not save the imported playlist.');
  $('si-status').textContent='Imported '+matched.length+' songs'+(failed?' · '+failed+' not matched':'')+'. Open your playlist to review and play.';
  start.textContent='Imported ✓';
  setTimeout(close,1600);
 }catch(e){$('si-status').textContent=e.message||'Import failed.';start.disabled=false;start.textContent='Try again'}
});
})();
