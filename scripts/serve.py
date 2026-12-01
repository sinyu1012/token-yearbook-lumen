from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import re
import urllib.request
import urllib.error
root=Path(__file__).resolve().parent.parent/'dist'
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*args,**kwargs):
  super().__init__(*args,directory=str(root),**kwargs)
 def log_message(self,format,*args):
  pass
 def do_GET(self):
  if self.path.startswith('/api/'):
   self.proxy();return
  if re.fullmatch(r'/[A-Za-z0-9_-]{24}',self.path):self.path='/index.html'
  super().do_GET()
 def do_POST(self):
  if self.path=='/api/reports':self.proxy()
  else:self.send_error(404)
 def proxy(self):
  body=self.rfile.read(int(self.headers.get('Content-Length','0'))) if self.command=='POST' else None
  request=urllib.request.Request('http://127.0.0.1:4287'+self.path,data=body,method=self.command,headers={'Content-Type':'application/json',**({'Origin':self.headers['Origin']} if 'Origin' in self.headers else {})})
  try:response=urllib.request.urlopen(request,timeout=20)
  except urllib.error.HTTPError as e:response=e
  self.send_response(response.status);self.send_header('Content-Type','application/json');self.end_headers();self.wfile.write(response.read());response.close()
 def end_headers(self):
  self.send_header('Cache-Control','no-store')
  self.send_header('X-Content-Type-Options','nosniff')
  self.send_header('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; font-src 'self'; connect-src 'self'; worker-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'")
  super().end_headers()
print('Token Yearbook: http://127.0.0.1:4286',flush=True)
ThreadingHTTPServer(('127.0.0.1',4286),Handler).serve_forever()
