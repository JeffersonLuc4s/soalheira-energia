"""Uso: python3 qa/momentos.py PORTA [larguras] -> topo e página inteira nos três momentos do dia, e confere fontes e rede."""
import sys, http.server, threading, functools, pathlib
from playwright.sync_api import sync_playwright
port=int(sys.argv[1]); root=pathlib.Path(__file__).resolve().parent.parent
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',port),functools.partial(H,directory=str(root/'dist')))
threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for w in map(int,(sys.argv[2] if len(sys.argv)>2 else '375,1440').split(',')):
        for m,h in (('manha',9),('tarde',16),('noite',21)):
            c=b.new_context(viewport={'width':w,'height':812 if w<700 else 900},reduced_motion='reduce'); pg=c.new_page(); rede=[]
            pg.on('response',lambda r:rede.append((r.status,r.url.split('/',3)[3])))
            pg.clock.set_fixed_time(f'2026-12-22T{h:02d}:00:00'); pg.goto(f'http://127.0.0.1:{port}/index.html'); pg.wait_for_timeout(500)
            pg.screenshot(path=str(root/f'qa/{w}-{m}-topo.png'))
            pg.screenshot(path=str(root/f'qa/{w}-{m}-inteira.png'),full_page=True)
            if m=='tarde': print(w,'rede',rede,'fontes',pg.evaluate("[...document.fonts].map(f=>f.family+' '+f.status)"))
            c.close()
    b.close()
