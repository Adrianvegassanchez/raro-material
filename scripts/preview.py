from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
import os
os.chdir('dist')
headers=Path('_headers').read_text().splitlines()[1:]
class Preview(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
    def end_headers(self):
        for line in headers:
            if not line.startswith(' '): break
            key,value=line.strip().split(': ',1)
            # La vista previa se sirve solo por HTTP en la interfaz de bucle local.
            # WebKit intentaría cargar sus propios enlaces y recursos por HTTPS.
            if key.lower()=='content-security-policy':
                value='; '.join(d.strip() for d in value.split(';')
                                if d.strip()!='upgrade-insecure-requests')
            self.send_header(key,value)
        super().end_headers()
    def send_head(self):
        route=urlsplit(self.path).path
        if route=='/': self.path='/index.html'
        elif route=='/_headers' or Path(self.translate_path(route)).is_dir(): return self.send_error(404)
        elif '.' not in route: self.path=route+'.html'
        return super().send_head()
    def list_directory(self,path): self.send_error(404)
    def guess_type(self,path):
        return 'text/plain; charset=utf-8' if path.endswith('.md') else super().guess_type(path)
ThreadingHTTPServer(('127.0.0.1',4173),Preview).serve_forever()
