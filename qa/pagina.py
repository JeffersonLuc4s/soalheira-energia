"""Testes da página. Uso: python3 qa/pagina.py PORTA (depois do build)"""
import sys, http.server, threading, functools, pathlib, subprocess, json
from playwright.sync_api import sync_playwright
port=int(sys.argv[1]); root=pathlib.Path(__file__).resolve().parent.parent; U=f'http://127.0.0.1:{port}/index.html'; ruins=[]; feitos=0
def ok(c,nome,extra=''):
    global feitos; feitos+=1
    if not c: ruins.append(nome); print('RUIM',nome,extra)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
    def end_headers(self):
        for l in (root/'public/_headers').read_text().splitlines()[1:]:
            k,_,v=l.strip().partition(':')
            if k=='Content-Security-Policy': self.send_header(k,v.strip().replace('; upgrade-insecure-requests',''))
        super().end_headers()
s=http.server.ThreadingHTTPServer(('127.0.0.1',port),functools.partial(H,directory=str(root/'dist'))); threading.Thread(target=s.serve_forever,daemon=True).start()
def node(c): return json.loads(subprocess.check_output(['node','--input-type=module','-e',c],cwd=root))
VEZ=node("import {tituloPadrao} from './src/scripts/frase.js';import {repouso} from './src/lib/paleta.js';const o={};for(const r of [0.25,3,5,5.5,5.6,7.3,10.5,12,14.5,16.2,17.8,17.97,18.1,19,23.9])o[r]=tituloPadrao(repouso(r<5?r+24:r));console.log(JSON.stringify(o))")
CORES=node("import {cores,css,repouso} from './src/lib/paleta.js';import {periodo} from './src/lib/dia.js';const o={};for(const r of [0.25,3,5,5.5,5.6,7.3,10.5,12,14.5,16.2,17.8,17.97,18.1,19,23.9]){const h=repouso(r<5?r+24:r),c=cores(h);o[r]={p:periodo(h),v:Object.fromEntries(Object.entries(c).filter(([,v])=>typeof v==='string').map(([k,v])=>[css(k),v]))}}console.log(JSON.stringify(o))")
FRASES=node("""import {titulo,frase,TITULOS} from './src/scripts/frase.js';import {estado} from './src/lib/energia.js';import {periodo} from './src/lib/dia.js';const o=[];
for(const sistema of ['bateria','rede'])for(const tempo of ['sol','nublado'])for(const queda of [false,true])for(let hora=5;hora<=29;hora+=.25){const opcoes={sistema,tempo,queda},energia=estado(hora,opcoes),e={hora,opcoes,energia,periodo:periodo(hora)};o.push({sistema,tempo,queda,hora,t:titulo(e),existe:!!TITULOS[titulo(e)],f:frase(e),lig:energia.ligada,carga:energia.carga,rede:energia.rede,bat:energia.bateria,g:energia.geracao,c:energia.consumo})}console.log(JSON.stringify(o))""")
for x in FRASES:
    q=f"{x['sistema']} {x['tempo']} queda={x['queda']} {x['hora']}"
    ok(x['existe'],'titulo existe '+q); ok(len(x['f'])<=125,'frase curta '+q,x['f'])
    if x['sistema']=='rede' and not x['queda']: ok('bateria' not in x['f'].lower() and x['t'] not in('tarde','noite'),'sem bateria não fala de bateria '+q,x['f'])
    if x['queda']: ok(x['t']==('queda' if x['lig'] else x['t']) and 'crédito' not in x['f'],'queda '+q,x['f'])
    if x['t'] in('solAlto','meiodia'): ok(x['g']>x['c'],'sobra sol de verdade '+q)
    if x['t']=='meiodia': ok(11.5<=x['hora']<=13,'meio-dia só perto do meio-dia '+q)
    if x['t']=='tardeBateria': ok(x['bat']<-.02,'bateria ajuda '+q)
    if x['t']=='tardeNublada': ok(x['rede']<-.02,'rua completa '+q)
    if x['sistema']=='bateria' and x['queda'] and 'bateria segura' in x['f'].lower(): ok(x['carga']>0,'bateria com carga '+q)
    if x['t']=='tarde': ok(x['carga']>.9,'bateria cheia de verdade '+q,x['carga'])
    if 'sobra' in x['f'] and 'rua' in x['f']: ok(x['rede']>0,'sobra vai para a rua '+q)
LUM="(c)=>{const k=document.createElement('canvas').getContext('2d',{willReadFrequently:true});k.fillStyle=c;k.fillRect(0,0,1,1);const v=[...k.getImageData(0,0,1,1).data].slice(0,3).map(n=>n/255).map(n=>n<=.03928?n/12.92:((n+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2]}"
RAZAO=f"([a,pa,b,pb])=>{{const L={LUM},q=(s,p)=>getComputedStyle(document.querySelector(s))[p],[x,y]=[L(q(a,pa)),L(q(b,pb))].sort((m,n)=>n-m);return (x+.05)/(y+.05)}}"
hora=lambda g:g.locator('#hora-grande').inner_text()
def nova(b,w=1440,h=900,quando='12:00',**k):
    c=b.new_context(viewport={'width':w,'height':h},**k); g=c.new_page(); g.erros=[]
    g.on('console',lambda m:g.erros.append(m.text) if m.type=='error' else None); g.on('pageerror',lambda e:g.erros.append(str(e)))
    g.clock.install(time=f'2026-12-22T{quando}:00'); g.goto(U); g.clock.run_for(300); return g
def sol(g): r=g.locator('.disco').bounding_box(); return r['x']+r['width']/2,r['y']+r['height']/2
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    # hora.js igual a dia.js, e a barra legível, em várias horas
    c=b.new_context(viewport={'width':1440,'height':900}); g=c.new_page()
    for k_,e in CORES.items():
        r=float(k_); g.clock.set_fixed_time(f'2026-12-22T{int(r):02d}:{round(r%1*60):02d}:00')
        g.route('**/_astro/*.js',lambda x:x.abort()); g.goto(U)
        v=g.evaluate("n=>[document.documentElement.dataset.periodo,Object.fromEntries(n.map(k=>[k,document.documentElement.style.getPropertyValue(k)]))]",list(e['v']))
        perto=all(abs(int(v[1][k][i:i+2],16)-int(e['v'][k][i:i+2],16))<=2 for k in e['v'] for i in(1,3,5))
        ok(g.evaluate('document.documentElement.dataset.vez')==VEZ[k_] and g.locator('h1 > .vez:visible').count()==1,f'título certo antes do script às {r}')
        ok(v[0]==e['p'] and perto,f'hora.js às {r}',(v,e)); g.unroute('**/_astro/*.js'); g.goto(U); g.wait_for_timeout(150)
        for a,pa,x,px in(('.barra','color','.chao','backgroundColor'),('.faixa','color','.faixa','backgroundColor'),('.balao','color','.balao','backgroundColor'),('footer','color','footer','backgroundColor')):
            z=g.evaluate(RAZAO,[a,pa,x,px]); ok(z>=4.5,f'contraste {a} às {r}',z)
    c.close()
    # mouse: arrastar o sol
    g=nova(b); ok(hora(g)=='12h','abre na hora do visitante',hora(g)); ok(g.locator('#convite').is_visible(),'convite na primeira visita')
    x,y=sol(g); g.mouse.move(x,y); g.mouse.down(); vistos=set()
    for i in range(1,13):
        g.mouse.move(x+i*25.2,y-10); g.clock.run_for(60); vistos.add(g.evaluate("getComputedStyle(document.body).backgroundColor"))
    ok(g.evaluate("document.documentElement.classList.contains('arrastando')"),'marca arraste'); g.mouse.up(); g.clock.run_for(100)
    ok(len(vistos)>8,'cor muda durante o arraste',len(vistos)); ok(hora(g).startswith('17'),'arraste chega nas 17h',hora(g)); ok(abs(sol(g)[0]-(x+302.4))<14,'sol fica no ponteiro',sol(g))
    ok(not g.locator('#convite').is_visible(),'convite some depois de usar'); ok(not g.evaluate("document.documentElement.className").count('arrastando'),'solta o arraste')
    ok('pode ir' in g.locator('h1').inner_text(),'título acompanha',g.locator('h1').inner_text())
    g.mouse.move(*sol(g)); g.mouse.down(); g.mouse.move(-50,y); g.clock.run_for(900); g.mouse.up(); g.clock.run_for(50); ok(hora(g)=='5h','ponta esquerda',hora(g))
    g.mouse.move(*sol(g)); g.mouse.down(); g.mouse.move(1500,y); g.clock.run_for(900); g.mouse.up(); g.clock.run_for(50); ok(g.locator('#hora-do-dia').input_value()=='29','ponta direita')
    # paradas e toque no chão
    for n,h,q in(('Manhã','8h','acorda'),('Meio-dia','12h','Sobra'),('Tarde','17h','pode ir'),('Noite','20h','nem')):
        g.get_by_role('button',name=n,exact=True).click(); g.clock.run_for(1700)
        ok(hora(g)==h and q in g.locator('h1').inner_text(),f'parada {n}',hora(g)); ok(g.locator('[data-parada][aria-current]').inner_text()==n,f'parada marcada {n}'); ok(g.locator('h1 span span:visible, h1 > span:visible').count()>0,'h1 visível')
        r=g.get_by_role('button',name=n,exact=True).bounding_box(); ok(abs(r['x']+r['width']/2-sol(g)[0])<2,f'sol em cima de {n}'); ok(r['height']>=44 and r['width']>=44,f'alvo {n}',r)
    g.mouse.click(1300,880); g.clock.run_for(800); ok(hora(g) in('2h','2h05','2h30','2h45','3h','3h05','3h10','3h15','3h20') or int(hora(g).split('h')[0]) in(1,2,3,4),'tocar no chão leva até lá',hora(g))
    g.reload(); g.clock.run_for(300); ok(not g.locator('#convite').is_visible(),'convite não volta')
    # teclado
    i=g.locator('#hora-do-dia'); i.focus(); a=hora(g); g.keyboard.press('ArrowRight'); ok(hora(g)=='12h30','seta',hora(g)); g.keyboard.press('ArrowLeft'); ok(hora(g)=='12h','seta volta',hora(g))
    g.keyboard.press('PageUp'); g.clock.run_for(700); ok(hora(g)=='15h','PageUp',hora(g)); g.keyboard.press('PageDown'); g.clock.run_for(700); ok(hora(g)=='12h','PageDown',hora(g))
    g.keyboard.press('Home'); ok(hora(g)=='5h','Home',hora(g)); horas=[hora(g)]
    for _ in range(48): g.keyboard.press('ArrowRight'); horas.append(hora(g))
    ok(len(set(horas))==48 and i.input_value()=='29','setas atravessam as 24 horas sem prender',horas); ok(i.get_attribute('aria-valuetext')=='5h, noite','valuetext',i.get_attribute('aria-valuetext'))
    ok(g.evaluate("getComputedStyle(document.querySelector('.disco')).outlineStyle")=='solid','foco visível no sol'); ok(g.locator('h1[aria-live],h1 [aria-live],#estado[aria-live]').count()==0,'título não fala sozinho')
    ok(not g.erros,'console limpo no computador',g.erros); g.context.close()
    # montador, todas as opções, em dois tamanhos
    for w,h in((1440,900),(390,844),(360,640)):
        g=nova(b,w,h,'16:00'); T=f' {w}'
        ok(g.evaluate('document.documentElement.scrollWidth')<=w,'sem rolagem lateral'+T); g.locator('#ver').click(); ok('o que você quer, onde é e quanto' in g.locator('[data-falta=motivo]').inner_text(),'aviso junto do que falta'+T); ok(g.evaluate("document.activeElement.value")=='conta','foco no que falta'+T)
        for o in g.locator('#form-mensagem input').all():
            try: o.check(force=True,timeout=3000)
            except Exception as erro: ok(False,'marcar'+T,(o.get_attribute('value'),o.bounding_box(),o.evaluate("e=>{const r=e.getBoundingClientRect(),t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return t&&t.outerHTML.slice(0,160)}"))); continue
            f=o.get_attribute('data-frase'); ok(f in g.locator('#balao').inner_text(),'frase '+f+T); ok(o.evaluate("e=>e.parentElement.getBoundingClientRect().height")>=44,'alvo da opção'+T)
        ok(all(not t for t in g.locator('.falta').all_inner_texts()),'aviso some'+T)
        for m in('conta','bateria','escuro','entender'):
            g.locator(f'#form-mensagem input[value={m}]').check(force=True); ok(g.locator('#painel-empresa').is_hidden(),'trocar fecha a conversa'+T); g.locator('#ver').click(); g.wait_for_timeout(60)
            ok(g.locator('#painel-empresa').is_visible() and g.locator('#texto-recebido').inner_text()==g.locator('#balao').text_content(),f'conversa {m}'+T); ok(g.locator('#texto-resposta').inner_text().startswith('Oi!'),'resposta'+T)
        if w>400: g.locator('#painel-empresa').scroll_into_view_if_needed()
        g.locator('#painel-empresa').evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})"); g.screenshot(path=str(root/f'qa/montador-{w}.png'))
        g.locator('#voltar').click(); ok(g.locator('#painel-empresa').is_hidden(),'voltar'+T); ok(not g.locator('#previa').is_hidden(),'mensagem de volta'+T)
        if w<900:
            g.locator('fieldset[data-grupo=valor]').evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})"); ok(abs(g.locator('#previa').bounding_box()['y'])<1,'mensagem presa no alto'+T,g.locator('#previa').bounding_box())
            g.screenshot(path=str(root/f'qa/montador-{w}-escolha.png'))
        # nada fica embaixo da barra: o foco rola até aparecer, e o fim da página passa inteiro
        g.locator('#ver').evaluate("e=>e.scrollIntoView({block:'nearest',behavior:'instant'})"); r=g.locator('#ver').bounding_box(); t=g.locator('#barra-sol').bounding_box()['y']; ok(r['y']+r['height']<=t,'botão acima da barra'+T,(r,t))
        g.evaluate("scrollTo({top:1e6,behavior:'instant'})"); r=g.locator('footer .demo').bounding_box(); ok(r['y']+r['height']<=t,'rodapé acima da barra'+T,(r,t)); ok(not g.erros,'console limpo'+T,g.erros); g.context.close()
    # dedo: arraste na horizontal move o sol, na vertical rola a página
    g=nova(b,390,844,'12:00',has_touch=True,is_mobile=True); d=g.context.new_cdp_session(g)
    def dedo(pts):
        d.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':pts[0][0],'y':pts[0][1]}]})
        for a,c_ in pts[1:]: d.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':a,'y':c_}]}); g.clock.run_for(40)
        d.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); g.clock.run_for(80)
    x,y=sol(g); dedo([(x+k*9,y) for k in range(16)]); ok(hora(g).startswith('20') or hora(g).startswith('19') or hora(g).startswith('2'),'dedo arrasta',hora(g)); ok(g.evaluate('scrollY')==0,'arraste não rola')
    a=hora(g); x,y=sol(g); dedo([(x,y-k*14) for k in range(20)]); g.wait_for_timeout(200); ok(g.evaluate('scrollY')>60,'dedo na vertical rola a página',g.evaluate('scrollY')); ok(hora(g)==a,'rolar não muda a hora',(a,hora(g)))
    g.evaluate("scrollTo({top:0,behavior:'instant'})"); g.wait_for_timeout(700); r=g.get_by_role('button',name='Manhã',exact=True).bounding_box(); g.touchscreen.tap(r['x']+20,r['y']+20); g.clock.run_for(1700); ok(hora(g)=='8h','toque na parada',hora(g)); g.context.close()
    # abertura cabe: texto acima da casa, botão fora da barra
    for w,h in((360,640),(375,667),(390,844),(768,1024),(1366,650),(1440,900),(1920,1080)):
        for q in('08:00','12:00','17:00','20:00'):
            g=nova(b,w,h,q,reduced_motion='reduce'); t=g.locator('#barra-sol').bounding_box()['y']; k=g.locator('.pedido .botao, .topo .visita').filter(visible=True).last.bounding_box(); ok(k['y']+k['height']<t,f'botão livre {w}x{h} {q}',(k,t))
            r=g.evaluate("(()=>{const q=document.querySelector('.quadro').getBoundingClientRect();return [...document.querySelectorAll('h1 span')].every(s=>{const g=document.createRange();g.selectNodeContents(s);const r=g.getBoundingClientRect();return r.right<=Math.max(q.right,0)+1&&r.right<=innerWidth})})()"); ok(r,f'título cabe {w}x{h} {q}')
            liv=g.evaluate("getComputedStyle(document.querySelector('#abertura')).getPropertyValue('--livre-a')"); ok(int(liv[:-2])>=150,f'lugar da casa {w}x{h} {q}',liv); g.context.close()
    # menu numa linha só; hora nunca encosta em "Noite"; celular deitado
    for w in(900,1023,1024,1100):
        g=nova(b,w,800); ok(all(g.evaluate("[...document.querySelectorAll('.topo a')].filter(a=>a.offsetWidth).map(a=>{const r=document.createRange();r.selectNodeContents(a);return r.getBoundingClientRect().height<34||!!a.querySelector('svg')})")) and g.evaluate('document.documentElement.scrollWidth')<=w,f'menu em uma linha {w}'); g.context.close()
    for w in(320,360,390,768,1440):
        for q in('20:50','22:45','00:55','04:50'):
            g=nova(b,w,800,q); a=g.locator('[data-parada=noite]').evaluate("e=>{const r=document.createRange();r.selectNodeContents(e);return r.getBoundingClientRect().right}"); z=g.locator('#hora-grande').bounding_box()['x']; ok(z>a+5,f'hora livre de Noite {w} {q}',(a,z)); g.context.close()
    g=nova(b,844,390,'17:00',reduced_motion='reduce'); r=g.locator('#chamada').bounding_box(); ok(r['x']+r['width']<460 and int(g.evaluate("getComputedStyle(document.querySelector('#abertura')).getPropertyValue('--livre-a')")[:-2])>=160,'deitado: duas colunas',r); k=g.locator('#estado').bounding_box(); ok(k['y']+k['height']<g.locator('#barra-sol').bounding_box()['y'],'deitado: frase livre'); g.context.close()
    # faltou luz, perto da cena
    for w,h in((1440,900),(390,844),(375,667),(844,390)):
        g=nova(b,w,h,'20:00',reduced_motion='reduce'); q=g.locator('#queda'); r=q.bounding_box(); ok(r['height']>=44 and r['y']+r['height']<g.locator('#barra-sol').bounding_box()['y'],f'botão da falta de luz livre {w}',r); a=g.evaluate("getComputedStyle(document.querySelector('#abertura')).getPropertyValue('--livre-a')")
        q.click(); ok(q.inner_text()=='A luz voltou' and 'da porta' in g.locator('h1').inner_text(),f'falta de luz muda o título {w}',g.locator('h1').inner_text()); ok('segura' in g.locator('#queda-aviso').text_content(),f'avisa o leitor de tela {w}'); ok(g.locator('.umdia').get_attribute('data-queda')=='true',f'mesma chave de Um dia na casa {w}'); ok(g.evaluate("getComputedStyle(document.querySelector('#abertura')).getPropertyValue('--livre-a')")==a,f'casa não pula {w}')
        q.click(); ok(q.inner_text()=='E se faltar luz?' and 'percebeu' in g.locator('h1').inner_text(),f'a luz volta {w}'); g.context.close()
    # fora da abertura o morro abaixa, sem mexer na página; encostar traz de volta
    g=nova(b,390,844,'12:00',reduced_motion='reduce'); alto=lambda:g.evaluate("parseFloat(getComputedStyle(document.querySelector('.morro')).height)"); A=alto(); D=g.evaluate('document.documentElement.scrollHeight')
    g.locator('#visita').evaluate("e=>e.scrollIntoView({behavior:'instant'})"); g.wait_for_timeout(200); g.clock.run_for(3000); ok(alto()<19 and A>38,'morro abaixa',(A,alto())); ok(g.evaluate('document.documentElement.scrollHeight')==D,'nada se mexe'); x,y=sol(g); g.mouse.move(x,y); g.mouse.down(); g.clock.run_for(50); ok(alto()==A,'encostar levanta'); g.mouse.move(x+60,y); g.clock.run_for(300); g.mouse.up(); ok(hora(g)!='12h','arrasta de lá também',hora(g)); g.clock.run_for(3000); ok(alto()<19,'abaixa de novo',alto()); g.locator('#hora-do-dia').focus(); g.keyboard.press('ArrowRight'); g.clock.run_for(3000); ok(alto()==A,'com o teclado fica cheio',alto()); g.context.close()
    # reduced-motion: parada muda na hora, sem animação
    g=nova(b,reduced_motion='reduce'); g.get_by_role('button',name='Noite',exact=True).click(); ok(hora(g)=='20h','reduced-motion vai direto',hora(g)); ok(g.evaluate("getComputedStyle(document.querySelector('.disco')).animationName")=='none','sem animação'); g.context.close()
    # sem JS
    c=b.new_context(viewport={'width':390,'height':844},java_script_enabled=False); g=c.new_page(); g.goto(U); ok('Sobra sol' in g.locator('h1').inner_text() and 'telhado' not in g.locator('h1').inner_text(),'sem JS mostra meio-dia',g.locator('h1').inner_text()); ok(g.locator('#barra-sol').is_hidden(),'sem JS sem barra'); ok(g.locator('#form-mensagem').is_hidden(),'sem JS sem montador'); g.screenshot(path=str(root/'qa/sem-js.png'),full_page=True); c.close()
    b.close()
print(f'{feitos-len(ruins)} de {feitos} passaram'); sys.exit(bool(ruins))
