import json,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly,fftconvolve
SR=48000;J=json.load(open('timing.json'));D=J['dur'];N=int(D*SR);T={l['id']:l for l in J['lines']};w=lambda i,k,e=0:T[i]['words'][k][1+e]
rg=np.random.default_rng(5);mus=np.zeros((N,2));fx=np.zeros((N,2));amb=np.zeros((N,2))
def add(b,x,t,g=1,p=0):
    i=int(t*SR)
    if i<0:x=x[-i:];i=0
    n=min(len(x),N-i)
    if n>0:b[i:i+n,0]+=x[:n]*g*np.cos((p+1)*np.pi/4);b[i:i+n,1]+=x[:n]*g*np.sin((p+1)*np.pi/4)
tt=lambda d:np.arange(int(d*SR))/SR
def filt(x,f,k='low',o=2):return sosfilt(butter(o,f,k,fs=SR,output='sos'),x)
nz=lambda d:rg.standard_normal(int(d*SR))
mf=lambda m:440*2**((m-69)/12)
def string(m,d,a=.4,r=.5):
    t=tt(d);x=0
    for c in(-6,0,7):
        f=mf(m)*2**(c/1200);ph=2*np.pi*f*t+.03*np.sin(2*np.pi*5.1*t+c)*f/40;x=x+sum(np.sin(k*ph)/k for k in range(1,9))
    return filt(x/3,1500)*np.clip(t/a,0,1)*np.clip((d-t)/r,0,1)
def drum(f=60,d=.5):t=tt(d);return np.sin(2*np.pi*(f*t+f*.9*(1-np.exp(-t*28))/28))*np.exp(-t*8)+.15*filt(nz(d),1200)*np.exp(-t*50)

from scipy.signal import lfilter
def gtr(m,d=2.2,br=.5):
    f=mf(m);n=SR/f-.5;P=int(n);x=np.zeros(int(d*SR));e=rg.uniform(-1,1,P);e=filt(e,1800+2600*br);x[:P]=e-e.mean();g=.9965
    a=np.zeros(P+2);a[0]=1;a[P]=-.5*g*(1-(n-P)*.0);a[P+1]=-.5*g
    y=lfilter([1],a,x);y/=np.abs(y).max()+1e-9;return filt(y,5200)*np.clip((d-tt(d))/.3,0,1)
def cello(m,d,g=1):
    t=tt(d);f=mf(m);v=np.clip((t-.25)/.5,0,1)*.012*np.sin(2*np.pi*5.2*t);ph=2*np.pi*np.cumsum(f*(1+v))/SR
    x=sum(np.sin(k*ph+k)/k**1.15*(1.5 if k in(2,3,5) else 1) for k in range(1,14));return filt(x,2100)*np.clip(t/.16,0,1)*np.clip((d-t)/.28,0,1)*(.8+.2*np.sin(np.pi*np.clip(t/d,0,1)))/3
Q=60/86;BAR=3*Q
CH=dict(Dm=(38,[57,62,65]),Gm=(43,[58,62,67]),A7=(45,[55,61,64]),Bb=(46,[58,62,65]),F=(41,[57,60,65]),D=(38,[57,62,66]),G=(43,[59,62,67]),A=(45,[57,61,64]),Em=(40,[59,64,67]))
def waltz(t0,ch,g=1,roll=1):
    for i,c in enumerate(ch):
        b,u=CH[c];t=t0+i*BAR;add(mus,gtr(b,2.6,.3),t,.30*g,-.15)
        for k,(j,h) in enumerate([(0,.5),(1,1),(2,1.5),(1,2),(2,2.5)] if roll else [(0,1),(1,1.015),(2,1.03),(0,2),(1,2.015),(2,2.03)]):add(mus,gtr(u[j],1.9,.5),t+h*Q+.004*rg.standard_normal(),.17*g*(1.1 if h%1==0 else .85),.2)
    return t0+len(ch)*BAR
def mel(t0,ns,g=.1,p=-.1,f=cello):
    t=t0
    for m,b in ns:
        if m:add(mus,f(m,b*Q+.12),t,g,p)
        t+=b*Q
pad=lambda t0,t1,ms,g=.04:[add(mus,string(m,t1-t0,min(1.2,(t1-t0)/3),min(1.2,(t1-t0)/3)),t0,g,(m%3-1)*.35) for m in ms]
tIn=T['ins']['t0'];tInE=T['ins']['t1'];tDa=T['dawn']['t0'];tNo=w('dawn',8);tMe=T['men']['t0'];tSp=w('men',10);tE=T['men']['t1'];tV=tE+1.75;tPo=T['poem']['t0'];tBu=T['bury']['t0'];tNa=T['narc']['t0'];tEn=T['end']['t0']
# minor kundiman, up to the whisper
n1=int((tIn-.1-.05)//BAR);prog=['Dm','Gm','A7','Dm','Bb','Gm','A7','Dm','Gm','Dm','A7','A7','A7']
waltz(.05,prog[:n1],.95)
mel(T['who']['t0']+.3,[(69,2),(67,1),(65,2),(64,1),(62,3)],.055)
tF=.05+BAR*np.ceil((T['fam']['t0']-.05)/BAR);mel(tF,[(62,1),(65,1),(69,1),(74,2),(72,1),(70,2),(69,1)],.075)
pad(tIn-1.0,tInE+1.0,(50,57,62),.03);add(mus,gtr(74,2.5,.7),tInE+.32,.2);add(mus,gtr(81,2.5,.7),tInE+.5,.13)
# dawn: drone, slow field drum
pad(tDa-.3,tV-.45,(38,45,50),.055);pad(tMe,tSp+.2,(62,65),.028);pad(tSp-.1,tV-.4,(57,62,65),.034)
def snare(g=1):t=tt(.22);return (filt(nz(.22),1500,'high')*np.exp(-t*26)*.6+np.sin(2*np.pi*185*t)*np.exp(-t*30))*g
t=tDa+.1
while t<tE-.1:
    for dt,g in((0,.5),(Q*.5,.22),(Q*.75,.25),(Q,.42)):add(fx,filt(snare(),3200),t+dt,g*.38,.25)
    add(fx,drum(52,.6),t,.42);t+=2*Q
t=tE+.15
while t<tV-.42:add(fx,filt(snare(),3000),t,.05+.12*(t-tE)/1.4,.2);t+=.052
for h in(tE+.35,tE+.95):add(fx,drum(46,.4),h,.5);add(fx,drum(42,.4),h+.17,.35)
# the lamp opens: guitar comes back, cello carries it
n2=['Dm','Gm','A7'];waltz(tPo-.25,n2,.9);mel(w('poem',13)-.05,[(69,1.5),(70,.5),(69,1),(65,1),(64,1),(62,2)],.085)
pad(tBu-.2,tNa-.1,(38,45,53),.05);waltz(tNa-.1,['Gm','Dm','A7'],.85);mel(tNa+.2,[(67,2),(70,1),(69,2),(65,1),(64,2),(61,1)],.07)
# minor turns to major
tM=tEn-.12;add(mus,gtr(45,2,.4),tM-Q*.9,.2)
waltz(tM,['D','G'],1.0);pad(tM,D-.05,(50,57,62,66),.05)
mel(tM,[(66,1.5),(69,.5),(74,1),(71,1.5),(69,.5),(66,1),(62,2.2)],.085)
tL=tM+2*BAR
for i,m in enumerate((38,45,50,57,62,66,74)):add(mus,gtr(m,min(3,D-tL-i*.05-.02),.5),tL+i*.05,.2)
# ---- effects
def whoosh(d=.45,a=400,b=2600):x=nz(d);t=tt(d)/d;return filt(filt(x,b),a,'high')*np.sin(np.pi*t)**2
def rustle(d=.35):t=tt(d)/d;return filt(nz(d),2500,'high')*(np.sin(np.pi*t)**1.5)*(.6+.4*np.sin(t*70))
def thunk(f=130):t=tt(.35);return np.sin(2*np.pi*f*t)*np.exp(-t*22)+.5*filt(nz(.35),1800)*np.exp(-t*60)
def ting(f=2100,d=.9):t=tt(d);return sum(np.sin(2*np.pi*f*r*t)*np.exp(-t*(6+4*i))/(i+1) for i,r in enumerate((1,1.47,2.09,2.9)))
def cricket(d):t=tt(d);return np.sin(2*np.pi*4300*t)*np.clip(np.sin(2*np.pi*31*t),0,1)*(np.sin(2*np.pi*1.05*t)>.1)
def lap(b,x,t0,t1,g,p=0):n=min(len(x),int((t1-t0)*SR));f=int(.25*SR);y=x[:n].copy();y[:f]*=np.linspace(0,1,f);y[-f:]*=np.linspace(1,0,f);add(b,y,t0,g,p)
def chirp(f):d=.11;t=tt(d);return np.sin(2*np.pi*(f*t+f*2.2*t*t))*np.sin(np.pi*t/d)**2
wnd=filt(filt(nz(D),500),120,'high')*(.6+.4*np.sin(2*np.pi*.13*tt(D)))
night=filt(cricket(D),6000)+.6*np.roll(cricket(D),9000)*.8
lap(amb,night,.0,T['who']['t0'],.006,.4);lap(amb,night,T['who']['t0']-.12,w('who',3),.022,.3);lap(amb,night,w('who',3),tDa,.005,.4);lap(amb,night,tPo,tBu,.005,.4);lap(amb,night,tBu-.1,w('narc',9),.02,-.3)
lap(amb,wnd,tDa-.15,tPo-.1,.16);lap(amb,wnd,tBu-.1,D-.02,.10)
def pen(t0,t1):
    t=t0
    while t<t1:d=rg.uniform(.07,.2);add(fx,filt(filt(nz(d),7000),2600,'high')*np.sin(np.pi*tt(d)/d),t,.10,.15);t+=d+rg.uniform(.03,.12)
pen(w('who',3),w('who',7)-.05);pen(w('who',9)+.2,T['why']['t0']-.15);pen(w('why',10)-.1,w('why',13)+.3)
[add(fx,thunk(95),T['who']['t0']+.05+i*.52,.13,-.4+i*.1) for i in range(4)]
add(fx,rustle(.4),w('why',1),.09)
for t0,g in((w('hook',10),.055),(w('lamp',6),.08)):add(fx,ting(),t0,g);add(fx,ting(2700,.6),t0+.09,g*.6)
[add(fx,filt(filt(nz(.28),1500),500,'high')*np.sin(np.pi*tt(.28)/.28)**2,w('fam',7)+i*.52,.10,-.3) for i in range(3)]
[add(fx,thunk(80),w('fam',14)-.1+i*.4,.13,.2) for i in range(2)]
# volley: heard far off, never shown
def shot(d=2.6):t=tt(d);return filt(nz(d),2600)*np.exp(-t*16)*1.2+filt(nz(d),420)*np.exp(-t*2.6)*1.1+np.sin(2*np.pi*(50*t+22*(1-np.exp(-t*18))/18))*np.exp(-t*7)
for i in range(7):add(fx,shot(),tV+.0+rg.uniform(0,.075),.30,rg.uniform(-.5,.5))
for i,(dt,g) in enumerate(((.42,.16),(.85,.08),(1.3,.04))):add(fx,filt(shot(1.6),700),tV+dt,g,(-1)**i*.6)
for i in range(26):d=.07;add(fx,filt(filt(nz(d),1800),500,'high')*np.sin(np.pi*tt(d)/d)**2,tV+.12+i*.055+rg.uniform(0,.02),.26*np.exp(-i/14),np.sin(i)*.7)
for i in range(12):add(fx,ting(1500+i*60,.08) if 0 else chirp(rg.uniform(1900,2600)),tV+.25+i*.11+rg.uniform(0,.05),.045,np.sin(i*2)*.7)
add(fx,ting(1800,.7),w('poem',4),.07);[add(fx,ting(2500+i*200,.2),w('poem',6)-.1+i*.08,.035) for i in range(5)];add(fx,rustle(.5),w('poem',11),.3);add(fx,rustle(.35),w('poem',13)-.05,.18)
[add(fx,thunk(70),tBu+.1+i*.52,.12,-.3-i*.08) for i in range(6)]
[add(fx,rustle(.22),tNa+i*.57,.07,.4-i*.1) for i in range(4)];add(fx,rustle(.4),w('narc',7),.12)
a,e=w('narc',10),w('narc',14,1)
for i in range(6):add(fx,filt(filt(nz(.17),5200),1500,'high')*np.sin(np.pi*tt(.17)/.17),a+i*(e-a)/6,.13,-.1)
for i in range(16):t=tEn+.6+i*.27+rg.uniform(0,.12);f=rg.uniform(2300,3400);[add(fx,chirp(f*(1+.08*j)),t+j*.1,.022,np.sin(i*3)*.8) for j in range(1+i%3)]
# --- mix
vo,sr=sf.read('voice.wav');vo=vo if vo.ndim==1 else vo[:,0];from math import gcd
vo=resample_poly(vo,SR//gcd(SR,sr),sr//gcd(SR,sr))[:N];vo=np.pad(vo,(0,N-len(vo)));vo=filt(vo,75,'high');vo/=np.abs(vo).max()
env=np.sqrt(np.maximum(1e-9,filt(vo**2,6)));duck=1-.42*np.clip(env/.08,0,1)
ir=filt(nz(1.6),4200)*np.exp(-tt(1.6)*3.6);ir/=np.sqrt((ir**2).sum());rv=np.stack([fftconvolve((mus*.5+fx)[:,c],ir)[:N] for c in(0,1)],1)
bed=mus*1.2+fx*.95+amb*1.4+.2*rv
mix=vo[:,None]*.86+bed*duck[:,None]*.62;e=int(.35*SR);mix[-e:]*=np.linspace(1,0,e)[:,None]
print('peak',np.abs(mix).max(),'voice/bed dB',20*np.log10(np.sqrt((vo**2).mean())*.86/np.sqrt(((bed*duck[:,None]*.62)**2).mean())));sf.write('mix_raw.wav',mix/max(1,np.abs(mix).max()),SR)

for n,a,b in[('hook',0,4.4),('whisper',tIn,tInE+.6),('dawn',tDa,tE),('volley',tV,tV+.4),('after',tV+.8,tPo-.2),('end',tEn,D)]:
    q=lambda x:20*np.log10(np.sqrt((x[int(a*SR):int(b*SR)]**2).mean())+1e-9)
    print(n,'mix %.1f voice %.1f bed %.1f'%(q(mix),q(vo*.86),q(bed*duck[:,None]*.62)))