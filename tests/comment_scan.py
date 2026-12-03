# Detecta código "tragado" por comentarios // en mitad de una línea (error que ya ha pasado varias veces).
import re,glob,sys
bad=0
for p in glob.glob('/home/claude/w/proj/dbgame/js/**/*.js',recursive=True):
    if 'spriteManifest' in p: continue
    for i,l in enumerate(open(p,encoding='utf8'),1):
        q=None; j=0; pos=-1
        while j<len(l)-1:
            c=l[j]
            if q:
                if c=='\\': j+=2; continue
                if c==q: q=None
            elif c in '\'"`': q=c
            elif l[j:j+2]=='//' and (j==0 or l[j-1]!=':'): pos=j; break
            j+=1
        if pos<0: continue
        com=l[pos+2:]
        if (re.search(r'(this|ctx|world|w|p|e|f|DB)\.[a-zA-Z.]+(\(|\s*=[^=])', com) and ';' in com) or re.search(r'\b(return|const|let)\s+[a-zA-Z_{\[]', com) and re.search(r'[;{}]\s*$', com.rstrip()): print('COMENTARIO CON CÓDIGO:',p.split('dbgame/')[1],i,com.strip()[:120]); bad+=1
sys.exit(1 if bad else 0)
