// Gallery page: go back home when photos are switched off
fetch('/api/photos',{cache:'no-store'}).then(r=>r.json()).then(s=>{if(s.photosEnabled===false)location.replace('index.html')}).catch(()=>{});
