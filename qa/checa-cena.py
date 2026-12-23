"""Na página de verdade: reserva x 3D, sem WebGL, sem JS, movimento reduzido, laço parado, contraste do texto. Uso: python3 qa/checa-cena.py"""
import sys, http.server, threading, functools, pathlib, io
from PIL import Image
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parent.parent
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
    def end_headers(self):
        for l in (root/'public/_headers').read_text().splitlines()[1:]:
            k,_,v=l.strip().partition(':')
            if k=='Content-Security-Policy': self.send_header(k,v.strip().replace('; upgrade-insecure-requests',''))
        super().end_headers()
s=http.server.ThreadingHTTPServer(('127.0.0.1',5410),functools.partial(H,directory=str(root/'dist'))); threading.Thread(target=s.serve_forever,daemon=True).start()
U='http://127.0.0.1:5410/index.html'; A=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']
CONTA="""(()=>{const P=WebGL2RenderingContext.prototype;window.__d=0;for(const n of['drawArrays','drawElements','drawElementsInstanced','drawArraysInstanced']){const f=P[n];P[n]=function(...a){window.__d++;return f.apply(this,a)}};const r=CanvasRenderingContext2D.prototype,c=r.clearRect;window.__c=0;r.clearRect=function(...a){window.__c++;return c.apply(this,a)}})()"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=A)
    def pag(w,h,**k):
        c=b.new_context(viewport={'width':w,'height':h},**k); g=c.new_page(); g.errs=[]; g.on('response',lambda r:g.errs.append(r.url) if r.status>399 else None); g.on('console',lambda m:g.errs.append(m.text[:200]) if m.type=='error' else None); g.on('pageerror',lambda e:g.errs.append(str(e)[:200])); return g
    for w,h in ((390,844),(1440,900)):
        g=pag(w,h); g.add_init_script(CONTA); g.goto(U); g.wait_for_selector('[data-pronta]',state='attached',timeout=30000); g.wait_for_timeout(1200)
        d0,c0=g.evaluate('[__d,__c]'); g.wait_for_timeout(1500); d1,c1=g.evaluate('[__d,__c]'); g.evaluate('scrollTo(0,3000)'); g.wait_for_timeout(400); c2=g.evaluate('__c'); g.wait_for_timeout(1000); c3=g.evaluate('__c')
        print(w,'WebGL parado:',d1-d0,'desenhos em 1,5s | pulsos na tela:',c1-c0,'| pulsos fora da tela:',c3-c2,'| chamadas por quadro',d0,'| erros',g.errs)
        print('  alt:',g.get_attribute('[data-cena]','aria-label')); g.context.close()
        g=pag(w,h); g.route('**/palco*',lambda r:r.abort()); g.goto(U); g.wait_for_timeout(1500); g.screenshot(path=str(root/f'qa/c-sem3d-{w}.png')); g.context.close()
        g=pag(w,h); g.goto(U); g.wait_for_selector('[data-pronta]',state='attached'); g.wait_for_timeout(900); g.screenshot(path=str(root/f'qa/c-3d-{w}.png')); g.context.close()
        g=pag(w,h,java_script_enabled=False); g.goto(U); g.wait_for_timeout(600); g.screenshot(path=str(root/f'qa/c-semjs-{w}.png')); g.context.close()
        g=pag(w,h,reduced_motion='reduce'); g.add_init_script(CONTA); g.goto(U); g.wait_for_selector('[data-pronta]',state='attached'); g.wait_for_timeout(900); a=g.evaluate('__c'); g.wait_for_timeout(800); print('  movimento reduzido, redesenhos em 0,8s:',g.evaluate('__c')-a); g.screenshot(path=str(root/f'qa/c-calmo-{w}.png')); g.context.close()
    g=pag(1440,900); g.goto(U); g.wait_for_selector('[data-pronta]',state='attached')
    if g.evaluate('!!window.__mudar'):
        L=lambda q:sum(k*((v/255/12.92) if v/255<=.04045 else ((v/255+.055)/1.055)**2.4) for k,v in zip((.2126,.7152,.0722),q))
        for h in (6,8,12,14,16,17,17.75,18.2,20,26):
            g.evaluate(f'__mudar({h})'); g.wait_for_timeout(150); tx=tuple(int(v) for v in g.evaluate("getComputedStyle(document.querySelector('#estado')).color.match(/\\d+/g).slice(0,3)")); r=[]
            g.evaluate("document.querySelector('.chamada').style.setProperty('visibility','hidden')")
            cx=[g.evaluate(f"(()=>{{const r=document.querySelector('{q}').getBoundingClientRect();return [r.x,r.y,r.right,r.bottom]}})()") for q in ('.quadro','#estado','.pedido')]; im=Image.open(io.BytesIO(g.screenshot())).convert('RGB'); g.evaluate("document.querySelector('.chamada').style.removeProperty('visibility')")
            for x in cx:
                q=sorted(L(c) for n,c in im.crop([int(v) for v in x]).getcolors(1<<24) if n>40); t=L(tx); r.append(round(min((max(t,v)+.05)/(min(t,v)+.05) for v in q),1))
            print('  contraste mínimo',h,'título/frase/linha:',r)
    b.close()
