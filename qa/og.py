"""Gera public/og.png (1200x630) a partir da própria abertura, às 17h. Uso: python3 qa/og.py PORTA (depois do build; rode de novo quando a cena mudar)"""
import sys, http.server, threading, functools, pathlib
from playwright.sync_api import sync_playwright
port=int(sys.argv[1]); root=pathlib.Path(__file__).resolve().parent.parent
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',port),functools.partial(H,directory=str(root/'dist'))); threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']); g=b.new_context(viewport={'width':1200,'height':630},reduced_motion='reduce').new_page()
    g.clock.set_fixed_time('2026-12-22T17:00:00'); g.goto(f'http://127.0.0.1:{port}/index.html')
    g.add_style_tag(content=':root{--faixa:0px!important;--topo:6.5rem!important;--quadro:24rem!important;--barra:3rem!important}.faixa,.topo nav,.topo .visita,.estado,.pedido,.convite,.paradas,.trilho,.chao::after{display:none!important}.barra .chao{top:0!important}.marca{font-size:2.6rem!important}.marca svg{width:3.4rem!important;height:3.4rem!important}.quadro{width:62vw!important}')
    g.wait_for_timeout(1500); g.screenshot(path=str(root/'public/og.png')); b.close()
