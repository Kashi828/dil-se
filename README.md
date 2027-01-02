# Dil Se

Add pictures (jpg, png, webp) to `photos/` and audio (mp3, m4a) to `songs/`, then commit and push.
Edit `REPO` and `NOTE` at the top of `script.js`.

## Online music search

The online search endpoint is `/api/music`. It uses the YouTube Data API v3 on the server and returns embeddable music-video results to the existing Dil Se player.

### Vercel setup

1. Open your project in Vercel.
2. Go to **Settings → Environment Variables**.
3. Add `YOUTUBE_API_KEY` with a Google Cloud API key that has **YouTube Data API v3** enabled.
4. Apply it to the environments you use (Production and Preview).
5. Redeploy the project.

Keep this key in Vercel only. Do not put it in `index.html`, `online.js`, or any browser-side JavaScript. Restrict the key to the YouTube Data API v3 in Google Cloud Console.

The player continues to use YouTube's official embedded IFrame Player API. This endpoint searches public YouTube videos; it does not download or host music files.
