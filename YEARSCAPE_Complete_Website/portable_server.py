#!/usr/bin/env python3
"""Optional YEARSCAPE portable host: static files + anonymous aggregate counts."""
import argparse, datetime, hashlib, http.server, json, os, pathlib, re, sqlite3, urllib.parse
ROOT=pathlib.Path(__file__).resolve().parent
SITES={"invitation","collection"}
FORMATS={"mobile","pc","download-mobile","download-pc"}
FEEDBACK={"more-images","easier-reading","more-global-stories","more-music-video","love-it"}
EDITIONS={f"{y}-{c}" for y in range(2023,2027) for c in ("movies","music","sports","technology","business-and-economy","science-and-discovery","travel-and-culture")}
UUID=re.compile(r"^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$",re.I)
class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.mjs':'application/javascript','.wasm':'application/wasm','.pdf':'application/pdf','.mp3':'audio/mpeg'}
    def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(ROOT),**kwargs)
    def respond(self,body,status=200):
        b=json.dumps(body).encode('utf-8')
        self.send_response(status);self.send_header('Content-Type','application/json');self.send_header('Cache-Control','no-store');self.send_header('Content-Length',str(len(b)));self.end_headers();self.wfile.write(b)
    def db(self):return sqlite3.connect(self.server.database,timeout=10)
    def path_only(self):return urllib.parse.urlparse(self.path).path
    def do_GET(self):
        path=self.path_only()
        if path=='/api/status':return self.respond({'analytics':True})
        if path=='/api/visitors':
            site=urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query).get('site',[''])[0]
            if site not in SITES:return self.respond({'error':'Invalid site'},400)
            with self.db() as db: total=db.execute('SELECT COUNT(*) FROM visitors WHERE site=?',(site,)).fetchone()[0]
            return self.respond({'total':total})
        if path.startswith('/api/'):return self.respond({'error':'Unknown endpoint'},404)
        if path.endswith('/') and path!='/':return self.send_error(404)
        return super().do_GET()
    def do_POST(self):
        path=self.path_only()
        if path not in {'/api/visitors','/api/engagement'}:return self.respond({'error':'Unknown endpoint'},404)
        # Same-origin only; no CORS headers. Reverse proxies must preserve Host.
        origin=self.headers.get('Origin')
        if origin and urllib.parse.urlparse(origin).netloc!=self.headers.get('Host'):return self.respond({'error':'Invalid origin'},403)
        if self.headers.get_content_type()!='application/json':return self.respond({'error':'Expected JSON'},415)
        try:
            length=int(self.headers.get('Content-Length','0'))
            if not 0<length<=2048:return self.respond({'error':'Invalid request size'},400)
            body=json.loads(self.rfile.read(length))
            if not isinstance(body,dict):raise ValueError()
        except (ValueError,TypeError):return self.respond({'error':'Invalid JSON'},400)
        try:
            with self.db() as db:
                if path=='/api/visitors':
                    site=body.get('site');ident=body.get('id')
                    if not isinstance(site,str) or site not in SITES or not isinstance(ident,str) or not UUID.fullmatch(ident):return self.respond({'error':'Invalid visitor'},400)
                    key=hashlib.sha256((site+':'+ident.lower()).encode()).hexdigest()
                    db.execute('INSERT OR IGNORE INTO visitors(site,browser_hash) VALUES(?,?)',(site,key))
                    total=db.execute('SELECT COUNT(*) FROM visitors WHERE site=?',(site,)).fetchone()[0]
                    db.commit();return self.respond({'total':total})
                metric=body.get('metric');value=body.get('value')
                options={'edition_open':EDITIONS,'reading_format':FORMATS,'feedback':FEEDBACK}
                if not isinstance(metric,str) or not isinstance(value,str) or value not in options.get(metric,set()):return self.respond({'error':'Invalid event'},400)
                day=datetime.datetime.now(datetime.timezone.utc).date().isoformat()
                db.execute('INSERT INTO engagement_daily(day,metric,value,total) VALUES(?,?,?,1) ON CONFLICT(day,metric,value) DO UPDATE SET total=total+1',(day,metric,value))
                db.commit();return self.respond({'ok':True})
        except sqlite3.Error:return self.respond({'error':'Counter unavailable'},503)
    def list_directory(self,path):return self.send_error(403)
    def log_message(self,fmt,*args):pass
def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--host',default='127.0.0.1');p.add_argument('--port',type=int,default=8000);p.add_argument('--database',type=pathlib.Path,default=pathlib.Path.home()/'.yearscape-data'/'yearscape.sqlite3');a=p.parse_args()
    db=a.database.expanduser().resolve()
    if db==ROOT or ROOT in db.parents:p.error('Database must be outside the website folder.')
    db.parent.mkdir(mode=0o700,parents=True,exist_ok=True)
    with sqlite3.connect(db) as con:
        con.executescript('CREATE TABLE IF NOT EXISTS visitors(site TEXT NOT NULL,browser_hash TEXT NOT NULL,PRIMARY KEY(site,browser_hash));CREATE TABLE IF NOT EXISTS engagement_daily(day TEXT NOT NULL,metric TEXT NOT NULL,value TEXT NOT NULL,total INTEGER NOT NULL,PRIMARY KEY(day,metric,value));')
    try:os.chmod(db,0o600)
    except OSError:pass
    with http.server.ThreadingHTTPServer((a.host,a.port),Handler) as server:
        server.database=db
        print(f'YEARSCAPE running at http://{a.host}:{a.port}/',flush=True)
        server.serve_forever()
if __name__=='__main__':main()
