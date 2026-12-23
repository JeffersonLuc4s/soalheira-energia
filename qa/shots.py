"""Uso: python3 qa/shots.py PORTA  -> tira prints e checa overflow, console e links."""
import sys, http.server, threading, functools, pathlib
from playwright.sync_api import sync_playwright
port=int(sys.argv[1]); root=pathlib.Path(__file__).resolve().parent.parent
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
    def end_headers(self):
        for l in (root/'public/_headers').read_text().splitlines()[1:]:
            k,_,v=l.strip().partition(':')
            if k=='Content-Security-Policy': self.send_header(k,v.strip().replace('; upgrade-insecure-requests',''))
        super().end_headers()
s=http.server.ThreadingHTTPServer(('127.0.0.1',port),functools.partial(H,directory=str(root/'dist')))
threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    for w,h in((375,812),(768,1024),(1440,900)):
        pg=b.new_page(viewport={'width':w,'height':h}); errs=[]
        pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None); pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.goto(f'http://127.0.0.1:{port}/index.html'); pg.wait_for_timeout(900)
        pg.screenshot(path=str(root/f'qa/{w}-topo.png'))
        H_=pg.evaluate('document.documentElement.scrollHeight'); y=0
        while y<H_: pg.evaluate(f'scrollTo(0,{y})'); pg.wait_for_timeout(120); y+=h
        pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(200)
        pg.screenshot(path=str(root/f'qa/{w}-inteira.png'),full_page=True)
        print(w,'altura',H_,'overflow-x',pg.evaluate('document.documentElement.scrollWidth')-w,'erros',errs)
        if w==375: print('ancoras quebradas',pg.evaluate("[...document.querySelectorAll('a[href^=\"#\"]')].map(a=>a.getAttribute('href')).filter(h=>h.length>1&&!document.querySelector(h))"))
    b.close()
