#!/usr/bin/env python3
"""python3 tools/images.py : rend en SVG statiques les affiches de l'exemple fictif (accueil, exemple sans JavaScript) et l'image de partage.
Utilise _t.html (page d'essai locale, non versionnée) recréée ici."""
import os,re,io,base64,threading,functools,http.server
from PIL import Image
from playwright.sync_api import sync_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));O=R+'/assets/img/'
S=['config.js','kit/pdf.js','kit/kit.js']+['assets/'+x+'.js' for x in 'glyphes lois conventions annuaire tabac regles affiches fiches documents'.split()]
T=R+'/_img.html';open(T,'w').write('<!doctype html><html lang="fr"><meta charset="utf-8"><title>i</title><link rel="icon" href="data:,"><body>'+''.join(f'<script src="{s}"></script>' for s in S))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=R));threading.Thread(target=srv.serve_forever,daemon=True).start()
IDS='secours incendie inspection medecin horaires equipes repos vapoter duerp cse harcsexuel harcmoral discriminations egalite convention conges syndicats eau licence jeunes'.split()
with sync_playwright() as p:
    b=p.chromium.launch();t=b.new_page();t.on('pageerror',lambda e:print('ERR',e));t.goto(f'http://127.0.0.1:{srv.server_port}/_img.html')
    def w(n,ex):
        s=t.evaluate(ex);s=re.sub(r'(\d+\.\d)\d+',r'\1',s) if not n.startswith(('a3','mail')) else s;open(O+n+'.svg','w').write(s);return len(s)
    n=0
    for i in IDS:n+=w('a4-'+i,f"PACK.seule('{i}',REGLES.exemple()).svg(0)")
    w('a4-chantier',"PACK.seule('chantier',Object.assign(REGLES.exemple(),{metier:'btp',loc:{permis:true},ent:{nom:'Ferrand Maçonnerie',adresse:'ZA des Tilleuls',cp:'35500',ville:'Vitré',exemple:true}})).svg(0)")
    w('a4-video',"PACK.seule('video',Object.assign(REGLES.exemple(),{loc:{video:'public',vid:{}}})).svg(0)")
    w('plan',"PACK.affiches(REGLES.exemple()).svg(0)");w('a3-1',"PACK.panneau(REGLES.exemple()).svg(0)");w('a3-2',"PACK.panneau(REGLES.exemple()).svg(1)");w('mail-1',"PACK.courriel(REGLES.exemple()).svg(0)");w('registre-1',"PACK.registre(REGLES.exemple()).svg(0)")
    i=Image.open(io.BytesIO(base64.b64decode(t.evaluate('TABAC').split(',')[1])));i.resize((620,932),Image.LANCZOS).save(O+'tabac.jpg',quality=80,optimize=True,progressive=True)
    # vignettes légères de la galerie d'exemple
    for f in sorted(os.listdir(O)):
        if f.endswith('.svg'):
            l=f.startswith(('a3','registre','a4-chantier'));w,h=(600,424) if l else (420,594);t.set_viewport_size(dict(width=w,height=h));t.goto(f'http://127.0.0.1:{srv.server_port}/assets/img/{f}');Image.open(io.BytesIO(t.screenshot())).convert('RGB').save(O+f[:-4]+'.webp',quality=72,method=6)
    # image de partage 1200 x 630
    open(R+'/_img.html','w').write('''<!doctype html><html lang="fr"><meta charset="utf-8"><link rel="stylesheet" href="assets/fonts/fonts.css"><style>*{box-sizing:border-box}body{margin:0;width:1200px;height:630px;overflow:hidden;background:#0b5d3b;color:#fff;font:600 31px/1.3 "Sofia Sans";position:relative}h1{position:absolute;left:64px;top:70px;margin:0;width:600px;font:900 116px/.88 "Sofia Sans Extra Condensed"}p{position:absolute;left:66px;bottom:52px;margin:0;width:520px}.f{position:absolute;width:264px;box-shadow:0 22px 34px -14px rgb(0 0 0/.55)}.f img{display:block;width:100%}.f i{position:absolute;left:50%;top:-14px;width:34px;height:34px;margin-left:-17px;border-radius:50%;background:radial-gradient(circle at 38% 34%,#ff8a80 0 14%,#ef4a40 30%,#d61f17 62%,#a5130d)}</style><h1>Vos affiches<br>obligatoires,<br>prêtes à épingler</h1><p>Affichage Obligatoire Express<br>29 € une seule fois</p>'''.replace('obliga&shy;toires','obligatoires')+''.join(f'<div class="f" style="left:{x}px;top:{y}px;rotate:{r}deg"><i></i><img src="assets/img/a4-{n}.svg"></div>' for n,x,y,r in (('horaires',690,250,3),('conges',930,300,-3),('secours',660,52,-4),('medecin',914,34,3))))
    t.set_viewport_size(dict(width=1200,height=630));t.goto(f'http://127.0.0.1:{srv.server_port}/_img.html');t.wait_for_timeout(700);t.screenshot(path=R+'/og.png');b.close()
i=Image.open(R+'/og.png').convert('RGB').quantize(200,method=Image.Quantize.MEDIANCUT,dither=0);i.save(R+'/og.png',optimize=True)
os.remove(T);print({f:round(os.path.getsize(O+f)/1024) for f in sorted(os.listdir(O))})
