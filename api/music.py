# Song search through ytmusicapi (unofficial YouTube Music API). It returns details only, not audio.
from http.server import BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs
import json
from ytmusicapi import YTMusic

class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        query = parse_qs(urlparse(self.path).query).get('q', [''])[0].strip()[:80]
        status, data = 200, []
        try:
            if query:
                for s in YTMusic().search(query, filter='songs', limit=15)[:15]:
                    if s.get('videoId'):
                        data.append({'id': s['videoId'], 'title': s.get('title', ''),
                                     'artist': ', '.join(a['name'] for a in s.get('artists') or [])})
        except Exception as error:
            print('music search failed:', error)
            status, data = 502, {'error': 'Search is unavailable right now.'}
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Cache-Control', 's-maxage=3600' if status == 200 else 'no-store')
        self.end_headers()
        self.wfile.write(json.dumps(data).encode())
