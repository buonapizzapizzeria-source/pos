"""cssfast: i selettori che finiscono con «:is(#a,.b,…)» o «:where(…)» vengono provati dal browser su OGNI elemento.
Qui, solo nel file costruito, ogni ramo diventa un selettore suo con «:where(ramo)» davanti: stessa specificita', stesso risultato, ma il browser guarda solo gli elementi giusti."""
import re
def _skip_str(s,i):
    q=s[i]; i+=1
    while i<len(s) and s[i]!=q: i+=2 if s[i]=='\\' else 1
    return i+1
def _split(s,seps):
    """divide al livello 0 sui caratteri seps, ritorna [(pezzo, separatore)]"""
    out=[]; d=0; a=0; i=0
    while i<len(s):
        c=s[i]
        if c in '"\'': i=_skip_str(s,i); continue
        if c=='\\': i+=2; continue
        if c in '([': d+=1
        elif c in ')]': d-=1
        elif d==0 and c in seps: out.append((s[a:i],c)); a=i+1
        i+=1
    out.append((s[a:],'')); return out
def _last(sel):
    """indice dove comincia l'ultimo composto"""
    d=0; i=0; last=0
    while i<len(sel):
        c=sel[i]
        if c in '"\'': i=_skip_str(sel,i); continue
        if c=='\\': i+=2; continue
        if c in '([': d+=1
        elif c in ')]': d-=1
        elif d==0 and c in ' >+~\n\t': last=i+1
        i+=1
    return last
def _parts(c):
    """pezzi semplici di un composto: (tipo, testo, argomento)"""
    out=[]; i=0; n=len(c)
    while i<n:
        ch=c[i]; a=i
        if ch=='*': i+=1; out.append(('*',c[a:i],'')); continue
        if ch=='&': return None
        if ch=='[':
            d=0
            while i<n:
                if c[i] in '"\'': i=_skip_str(c,i); continue
                d+= c[i]=='['; d-= c[i]==']'; i+=1
                if d==0: break
            out.append(('[',c[a:i],'')); continue
        t=ch
        if ch in '#.': i+=1
        elif ch==':': i+=1; 
        if ch==':' and i<n and c[i]==':': i+=1; t='::'
        while i<n and (c[i].isalnum() or c[i] in '-_' or ord(c[i])>127 or c[i]=='\\'): i+=2 if c[i]=='\\' else 1
        name=c[a:i]; arg=''
        if t in(':','::') and i<n and c[i]=='(':
            d=0; b=i
            while i<n:
                if c[i] in '"\'': i=_skip_str(c,i); continue
                if c[i]=='\\': i+=2; continue
                d+= c[i]=='('; d-= c[i]==')'; i+=1
                if d==0: break
            arg=c[b+1:i-1]
        if i==a: return None
        out.append((t if t in '#.::' else 'tag',c[a:i],arg if t in(':','::') else ''))
        if t in(':','::'): out[-1]=(t,c[a:i],(name.lower(),arg))
    return out
def fast(sel,stat):
    s=sel.strip(); k=_last(s); P=_parts(s[k:])
    if not P or any(t in('#','.','tag','[') for t,_,_ in P): return [sel]
    for t,x,a in P:
        if t==':' and a[0] in(':is',':where'):
            br=[b.strip() for b,_ in _split(a[1],',')]
            if len(br)<2: return [sel]
            stat[0]+=1; stat[1]+=len(br)
            pre=s[k:]; star=pre.startswith('*'); body=pre[1:] if star else pre
            return [s[:k]+('*' if star else '')+':where('+b+')'+body for b in br]
    return [sel]
def css(s,stat=None):
    stat=stat if stat is not None else [0,0]; out=[]; i=0; a=0; n=len(s); ctx=[]
    while i<n:
        c=s[i]
        if c=='/' and s[i:i+2]=='/*': j=s.find('*/',i+2); i=n if j<0 else j+2; continue
        if c in '"\'': i=_skip_str(s,i); continue
        if c=='{':
            raw=s[a:i]; m=re.match(r'(?:\s|/\*.*?\*/)*',raw,re.S); lead=raw[:m.end()]; pre=raw[m.end():]
            if pre.lstrip().startswith('@'):
                g=pre.strip().lower(); grp=g.startswith(('@media','@supports','@layer','@container')); ctx.append('g' if grp else 'x'); out.append(raw+'{')
            elif ctx and ctx[-1]!='g': ctx.append('x'); out.append(raw+'{')
            else:
                if '/*' in pre or ':is(' not in pre and ':where(' not in pre: out.append(raw+'{')
                else:
                    L=[]; [L.extend(fast(x,stat)) for x,_ in _split(pre,',')]; out.append(lead+','.join(L)+'{')
                ctx.append('d')
            i+=1; a=i; continue
        if c=='}': out.append(s[a:i+1]); i+=1; a=i; ctx and ctx.pop(); continue
        if c==';' and (not ctx or ctx[-1]=='g'): out.append(s[a:i+1]); i+=1; a=i; continue
        i+=1
    out.append(s[a:]); return ''.join(out)
def html(t):
    stat=[0,0]; r=re.sub(r'(<style\b[^>]*>)(.*?)(</style>)',lambda m:m.group(1)+css(m.group(2),stat)+m.group(3),t,flags=re.S); return r,stat
if __name__=='__main__':
    import sys; t=open(sys.argv[1],encoding='utf8').read(); r,st=html(t); open(sys.argv[2],'w',encoding='utf8').write(r); print('regole',st[0],'rami',st[1],'da',len(t),'a',len(r))
