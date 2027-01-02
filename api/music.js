// Dil Se music search API
// Provider-based backend. YouTube is the first playable provider;
// additional providers can be registered here without changing the player UI.

const CACHE_TTL = 5 * 60 * 1000;
const cache = new Map();

function send(res, status, data) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store, max-age=0");
  return res.status(status).json(data);
}

function cleanText(value, max = 120) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function cacheGet(key) {
  const entry = cache.get(key);
  if (!entry || entry.expires < Date.now()) {
    cache.delete(key);
    return null;
  }
  return entry.value;
}

function cacheSet(key, value) {
  cache.set(key, { value, expires: Date.now() + CACHE_TTL });
  if (cache.size > 100) {
    const oldest = cache.keys().next().value;
    cache.delete(oldest);
  }
}

async function youtubeRequest(endpoint, params) {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) {
    const error = new Error("YOUTUBE_API_KEY is not configured in Vercel.");
    error.status = 503;
    throw error;
  }

  const url = new URL("https://www.googleapis.com/youtube/v3/" + endpoint);
  for (const [name, value] of Object.entries({ ...params, key })) {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(name, String(value));
    }
  }

  const response = await fetch(url.toString(), {
    headers: { Accept: "application/json" }
  });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = data?.error?.message || "YouTube search request failed.";
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }
  return data;
}

function mapYouTubeItems(items = []) {
  return items
    .filter(item => item?.id?.videoId && item?.snippet)
    .map(item => ({
      id: item.id.videoId,
      title: cleanText(item.snippet.title, 180),
      artist: cleanText(item.snippet.channelTitle, 100) || "YouTube",
      thumbnail:
        item.snippet.thumbnails?.medium?.url ||
        item.snippet.thumbnails?.default?.url ||
        "",
      source: "youtube",
      url: "https://www.youtube.com/watch?v=" + encodeURIComponent(item.id.videoId)
    }));
}

// Provider contract: each playable provider returns the same track shape.
// The existing online.js player can therefore keep using id/title/artist.
const providers = {
  youtube: {
    async search(query, maxResults = 12) {
      const data = await youtubeRequest("search", {
        part: "snippet",
        q: query,
        type: "video",
        videoCategoryId: "10",
        videoEmbeddable: "true",
        videoSyndicated: "true",
        regionCode: "IN",
        relevanceLanguage: "en",
        safeSearch: "moderate",
        maxResults
      });
      return mapYouTubeItems(data.items);
    },

    async radio(videoId) {
      const details = await youtubeRequest("videos", {
        part: "snippet",
        id: videoId
      });
      const item = details.items?.[0];
      if (!item) return [];

      const title = cleanText(item.snippet?.title, 160);
      const channel = cleanText(item.snippet?.channelTitle, 100);
      const query = [title, channel, "songs"].filter(Boolean).join(" ");
      return this.search(query, 12);
    }
  }
};

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return send(res, 405, { error: "Method not allowed." });
  }

  const query = cleanText(req.query?.q, 120);
  const suggestionMode = req.query?.suggest === "1";
  const radioId = cleanText(req.query?.radio, 30);

  if (!query && !radioId) {
    return send(res, 400, { error: "Enter a song name to search." });
  }

  if (query.length < 2 && !radioId) {
    return send(res, 200, []);
  }

  const cacheKey = radioId
    ? "radio:" + radioId
    : (suggestionMode ? "suggest:" : "search:") + query.toLowerCase();

  const cached = cacheGet(cacheKey);
  if (cached) return send(res, 200, cached);

  try {
    let tracks;

    if (radioId) {
      if (!/^[A-Za-z0-9_-]{11}$/.test(radioId)) {
        return send(res, 400, { error: "Invalid YouTube video ID." });
      }
      tracks = await providers.youtube.radio(radioId);
      tracks = tracks.filter(track => track.id !== radioId);
    } else {
      tracks = await providers.youtube.search(query, suggestionMode ? 5 : 15);
    }

    const result = suggestionMode
      ? [...new Set(tracks.map(track => track.title).filter(Boolean))].slice(0, 5)
      : tracks;

    cacheSet(cacheKey, result);
    return send(res, 200, result);
  } catch (error) {
    console.error("Dil Se music API:", error.message);
    const status = error.status === 403 ? 503 : (error.status >= 400 && error.status < 500 ? 502 : 500);
    return send(res, status, {
      error: process.env.YOUTUBE_API_KEY
        ? "Music search is temporarily unavailable. Please try again."
        : "Music search is not configured yet. Add YOUTUBE_API_KEY in Vercel."
    });
  }
};
