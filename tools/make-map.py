# Turns the geoBoundaries regions and Natural Earth lake into small SVG paths.
import json,sys,math
adm,lake,out=sys.argv[1:4]
K=100;C=math.cos(math.radians(7.9))
P=lambda c:((c[0]+3.35)*C*K,(11.3-c[1])*K)
def dp(p,e):
    if len(p)<3:return p
    (a,b),(c,d)=p[0],p[-1];L=math.hypot(c-a,d-b);m=0;j=0
    for i in range(1,len(p)-1):
        x,y=p[i];q=abs((d-b)*x-(c-a)*y+c*b-d*a)/L if L else math.hypot(x-a,y-b)
        if q>m:m,j=q,i
    return dp(p[:j+1],e)[:-1]+dp(p[j:],e) if m>e else [p[0],p[-1]]
def area(r):return sum(r[i][0]*r[i-1][1]-r[i-1][0]*r[i][1] for i in range(len(r)))/2
def path(g,e,mn=2):
    ps=[g['coordinates']] if g['type']=='Polygon' else g['coordinates'];d='';big=None
    for poly in ps:
        for r in poly[:1] if e<.4 else poly:
            q=[P(c) for c in r];A=abs(area(q))
            if A<mn:continue
            h=len(q)//2;s=dp(q[:h+1],e)[:-1]+dp(q[h:],e)
            if len(s)<4:continue
            d+='M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in s[:-1])+'Z'
            if not big or A>big[0]:
                a=area(q);cx=sum((q[i-1][0]+q[i][0])*(q[i][0]*q[i-1][1]-q[i-1][0]*q[i][1]) for i in range(len(q)))/(6*a);cy=sum((q[i-1][1]+q[i][1])*(q[i][0]*q[i-1][1]-q[i-1][0]*q[i][1]) for i in range(len(q)))/(6*a);xs=[x for x,_ in q];ys=[y for _,y in q];big=(A,cx,cy,min(xs),min(ys),max(xs),max(ys))
    return d,[round(v,1) for v in big[1:]]
o={'regions':{}}
for f in json.load(open(adm))['features']:
    d,c=path(f['geometry'],.35);o['regions'][f['properties']['shapeName'].replace(' Region','').lower().replace(' ','-')]={'d':d,'c':c[:2],'b':c[2:]}
o['lake']=''.join(path(f['geometry'],.5)[0] for f in json.load(open(lake)))
json.dump(o,open(out,'w'));print({k:(len(v['d']),v['c']) for k,v in o['regions'].items()},len(o['lake']))
