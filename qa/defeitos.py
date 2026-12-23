"""Confere os defeitos achados na revisão: python3 qa/defeitos.py PORTA"""
import sys,http.server,threading,functools,pathlib
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parent.parent; P=int(sys.argv[1]); U=f'http://127.0.0.1:{P}/'
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(H,directory=str(root/'dist'))).serve_forever,daemon=True).start()
def ok(c,n,x=''): print('ok  ' if c else 'RUIM',n,x)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    def abre(w=390,h=844,hora='12:00',**k):
        g=b.new_context(viewport={'width':w,'height':h},**k).new_page(); g.clock.install(time=f'2026-12-23T{hora}:00') if False else g.clock.set_fixed_time(f'2026-12-23T{hora}:00'); g.add_init_script("window.cls=0;new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(!e.hadRecentInput)cls+=e.value})).observe({type:'layout-shift',buffered:true})"); g.goto(U); g.wait_for_selector('.cena[data-pronta]',state='attached',timeout=40000); return g
    for w,h in((360,640),(390,844),(1440,900)):
        g=abre(w,h); g.wait_for_timeout(500); c=g.evaluate('cls'); ok(c<.1,f'casa não pula {w}x{h}',round(c,3)); g.context.close()
    g=abre(); g.evaluate("window.L=document.querySelector('[data-gl]').getContext('webgl2').getExtension('WEBGL_lose_context');L.loseContext()"); g.wait_for_timeout(500); g.evaluate("document.querySelector('[data-parada=noite]').click()"); g.wait_for_timeout(3500)
    ok(g.evaluate("!document.querySelector('.cena').hasAttribute('data-pronta')&&getComputedStyle(document.querySelector('.reserva')).visibility=='visible'"),'WebGL perdido mostra a imagem'); g.evaluate('L.restoreContext()'); g.wait_for_timeout(3000); ok(g.evaluate("document.querySelector('.cena').hasAttribute('data-pronta')"),'WebGL volta'); g.context.close()
    g=abre(1440,900,'08:00'); g.click('#um-dia label:has(input[value=rede])',force=True); g.goto('about:blank'); g.go_back(); g.wait_for_timeout(2500)
    ok(g.evaluate("(document.querySelector('#um-dia input[value=rede]').checked)===(document.querySelector('[data-kit]').dataset.bat==='fora')"),'voltar do navegador: chave e casa iguais'); g.context.close()
    g=abre(390,844); g.evaluate("scrollTo({top:document.querySelector('#duvidas').offsetTop,behavior:'instant'})"); g.wait_for_timeout(800); ok(g.evaluate("document.getAnimations().filter(a=>a.playState==='running').length")==0,'nada anima fora da tela',g.evaluate("document.getAnimations().filter(a=>a.playState==='running').length")); g.context.close()
    g=abre(390,844); g.evaluate("document.documentElement.style.fontSize='32px'"); g.wait_for_timeout(800)
    ok(g.evaluate("document.documentElement.scrollWidth")<=391,'letra 200% sem rolar de lado',g.evaluate("document.documentElement.scrollWidth")); ok(g.evaluate("(()=>{const r=[...document.querySelectorAll('.paradas button')].map(b=>b.getBoundingClientRect());return r.every((x,i)=>!i||x.left>=r[i-1].right-6)})()"),'letra 200%: paradas separadas'); g.screenshot(path=str(root/'qa/letra200.png')); g.context.close()
    g=abre(844,390,'17:00'); print('deitado livre-a',g.evaluate("getComputedStyle(document.querySelector('#abertura')).getPropertyValue('--livre-a')"))
    b.close()
