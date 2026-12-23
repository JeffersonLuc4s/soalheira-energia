"""Uso: python3 qa/ver.py PORTA [larguraxaltura,...] [horas] [seletor] -> folha de prints em qa/folha-LxA[-seletor].png (uma coluna por hora)"""
import sys, http.server, threading, functools, pathlib
from playwright.sync_api import sync_playwright
from PIL import Image
port=int(sys.argv[1]); root=pathlib.Path(__file__).resolve().parent.parent
tel=(sys.argv[2] if len(sys.argv)>2 else '390x844').split(','); horas=(sys.argv[3] if len(sys.argv)>3 else '8,12,17,20').split(','); alvo=sys.argv[4] if len(sys.argv)>4 else ''
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',port),functools.partial(H,directory=str(root/'dist'))); threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    for t in tel:
        w,h=map(int,t.split('x')); ims=[]
        for hr in horas:
            c=b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce'); g=c.new_page(); e=[]
            g.on('pageerror',lambda x:e.append(str(x))); m=float(hr); g.clock.set_fixed_time(f'2026-12-22T{int(m)%24:02d}:{round(m%1*60):02d}:00'); g.goto(f'http://127.0.0.1:{port}/index.html'); g.wait_for_timeout(600)
            if alvo: g.evaluate("s=>document.querySelector(s).scrollIntoView({block:'start',behavior:'instant'})",alvo); g.wait_for_timeout(250)
            f=f'/tmp/v{len(ims)}.png'; g.screenshot(path=f); ims.append(Image.open(f).convert('RGB').copy()); c.close()
            if e: print(t,hr,e)
        n=len(ims); cols=n if w<700 else 2; ln=-(-n//cols); F=Image.new('RGB',(cols*(w+12)-12,ln*(h+12)-12),'#888')
        for i,im in enumerate(ims): F.paste(im,((i%cols)*(w+12),(i//cols)*(h+12)))
        F.save(root/f"qa/folha-{t}{'-'+alvo.strip('#.') if alvo else ''}.png")
    b.close()
