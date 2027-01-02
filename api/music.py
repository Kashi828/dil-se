# Song search through ytmusicapi (unofficial YouTube Music API). It returns details only, not audio.
from http.server import BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs
import json
import random
from ytmusicapi import YTMusic

class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        params = parse_qs(urlparse(self.path).query)
        query = params.get('q', [''])[0].strip()[:80]
        seed = params.get('radio', [''])[0].strip()[:20]
        status, data = 200, []
        try:
            if seed:
                for s in YTMusic().get_watch_playlist(videoId=seed, radio=True, limit=25)['tracks']:
                    if s.get('videoId'):
                        data.append({'id': s['videoId'], 'title': s.get('title', ''),
                                     'artist': ', '.join(a['name'] for a in s.get('artists') or [])})
            elif query and 'suggest' in params:
                data = YTMusic().get_search_suggestions(query)[:7]
            elif query:
                found = YTMusic().search(query, filter='songs', limit=50)
                # Keep the best match first, then a different mix each search
                for s in found[:1] + random.sample(found[1:], min(14, len(found[1:]))):
                    if s.get('videoId'):
                        data.append({'id': s['videoId'], 'title': s.get('title', ''),
                                     'artist': ', '.join(a['name'] for a in s.get('artists') or [])})
        except Exception as error:
            print('music search failed:', error)
            status, data = 502, {'error': 'Search is unavailable right now.'}
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(json.dumps(data).encode())
