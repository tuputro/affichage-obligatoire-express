#!/usr/bin/env python3
"""python3 tools/images.py : rend en SVG statiques les affiches de l'exemple fictif (accueil, exemple sans JavaScript) et l'image de partage.
Utilise _t.html (page d'essai locale, non versionnée) recréée ici."""
import os,threading,functools,http.server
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
        s=t.evaluate(ex);open(O+n+'.svg','w').write(s);return len(s)
    n=0
    for i in IDS:n+=w('a4-'+i,f"PACK.seule('{i}',REGLES.exemple()).svg(0)")
    w('a4-chantier',"PACK.seule('chantier',Object.assign(REGLES.exemple(),{metier:'btp',loc:{permis:true},ent:{nom:'Ferrand Maçonnerie',adresse:'ZA des Tilleuls',cp:'35500',ville:'Vitré',exemple:true}})).svg(0)")
    w('a4-video',"PACK.seule('video',Object.assign(REGLES.exemple(),{loc:{video:'public',vid:{}}})).svg(0)")
    w('plan',"PACK.affiches(REGLES.exemple()).svg(0)");w('a3-1',"PACK.panneau(REGLES.exemple()).svg(0)");w('a3-2',"PACK.panneau(REGLES.exemple()).svg(1)");w('mail-1',"PACK.courriel(REGLES.exemple()).svg(0)");w('registre-1',"PACK.registre(REGLES.exemple()).svg(0)")
    import base64;d=t.evaluate("TABAC").split(',')[1];open(O+'tabac.jpg','wb').write(base64.b64decode(d));b.close()
os.remove(T);print({f:round(os.path.getsize(O+f)/1024) for f in sorted(os.listdir(O))})
