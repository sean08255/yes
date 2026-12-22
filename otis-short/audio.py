import json,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly,fftconvolve
SR=48000;J=json.load(open('timing.json'));D=J['dur'];N=int(D*SR);T={l['id']:l for l in J['lines']};w=lambda i,k,e=0:T[i]['words'][k][1+e]
rg=np.random.default_rng(3);mus=np.zeros((N,2));fx=np.zeros((N,2));amb=np.zeros((N,2))
def add(b,x,t,g=1,p=0):
    i=int(t*SR)
    if i<0:x=x[-i:];i=0
    n=min(len(x),N-i)
    if n>0:b[i:i+n,0]+=x[:n]*g*np.cos((p+1)*np.pi/4);b[i:i+n,1]+=x[:n]*g*np.sin((p+1)*np.pi/4)
tt=lambda d:np.arange(int(d*SR))/SR
def filt(x,f,k='low',o=2):return sosfilt(butter(o,f,k,fs=SR,output='sos'),x)
nz=lambda d:rg.standard_normal(int(d*SR))
mf=lambda m:440*2**((m-69)/12)
def marimba(m,d=.5):t=tt(d);f=mf(m);return (np.sin(2*np.pi*f*t)*np.exp(-t*7)+.35*np.sin(2*np.pi*f*3.93*t)*np.exp(-t*22)+.1*np.sin(2*np.pi*f*9.2*t)*np.exp(-t*45))*np.minimum(1,t*600)
def pizz(m,d=.45):
    f=mf(m);t=tt(d);return filt(sum(np.sin(2*np.pi*f*k*t)/k*np.exp(-t*(6+k*3)) for k in range(1,7)),2600)*np.minimum(1,t*400)
def string(m,d,a=.4,r=.5):
    t=tt(d);x=0
    for c in(-6,0,7):
        f=mf(m)*2**(c/1200);ph=2*np.pi*f*t+.03*np.sin(2*np.pi*5.1*t+c)*f/40;x=x+sum(np.sin(k*ph)/k for k in range(1,9))
    return filt(x/3,1500)*np.clip(t/a,0,1)*np.clip((d-t)/r,0,1)
def drum(f=60,d=.5):t=tt(d);return np.sin(2*np.pi*(f*t+f*.9*(1-np.exp(-t*28))/28))*np.exp(-t*8)+.15*filt(nz(d),1200)*np.exp(-t*50)
def shaker(d=.08):t=tt(d);return filt(nz(d),6000,'high')*np.exp(-t*55)
def block(f=900,d=.12):t=tt(d);return np.sin(2*np.pi*f*t)*np.exp(-t*45)
def bass(m,d=.4):t=tt(d);f=mf(m);return np.tanh(1.6*np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t))*np.exp(-t*4)*np.minimum(1,t*200)*np.clip((d-t)/.05,0,1)
# --- score
B=60/126
def seq(t0,t1,chords,kit,g=1,step=.5,inst=marimba,oct=0):
    t=t0;k=0
    while t<t1-.05:
        bar=int(k*step//4);c=chords[bar%len(chords)];pat=[0,2,1,3,2,1,3,2];n=c[pat[k%8]%len(c)]+oct
        add(mus,inst(n),t,.17*g*(1.15 if k%4==0 else .8),.35*np.sin(k*1.7))
        b=k*step
        if 'b' in kit and b%2==0:add(mus,bass(c[0]-24),t,.3*g)
        if 'b' in kit and b%4==3.5:add(mus,bass(c[0]-17),t,.2*g)
        if 'd' in kit and b%2==0:add(mus,drum(58),t,.42*g)
        if 's' in kit:add(mus,shaker(),t,.06*g*(1.5 if k%2 else .7),.4)
        if 'k' in kit and b%2==1:add(mus,block(),t,.09*g,-.4)
        k+=1;t+=step*B
Dm=[62,65,69,74];Bb=[58,62,65,70];Gm=[55,58,62,67];A=[57,61,64,69];F=[60,65,69,72];C=[60,64,67,72];Dj=[62,66,69,74];G=[59,62,67,71];AA=[61,64,69,73]

tR=w('up',5)-.05;tTop=w('up',14);tC=w('nod',4)+.12;tDr=tC+.52;tSee=w('see',0)-.05;tC2=w('snap',5);tSt=w('store',0)-.12;tSoon=w('store',13)-.05;tF=w('top',0)-.1;tN=w('top',16)-.04
E7=[52,56,59,62];Cj=[60,64,67,72];Am=[57,60,64,69];G7=[55,59,62,65];F_=[53,57,60,65];Em=[52,55,59,64]
seq(.03,T['fair']['t0']-.1,[Am,E7],'k',1.0,inst=pizz);[add(mus,string(m,4.6,.6,.5),.0,.06) for m in(45,57,60)]
seq(T['fair']['t0']-.05,T['why']['t0']-.05,[Cj,F_,Cj,G7],'bdsk',1.0)
seq(T['why']['t0'],w('why',13)-.05,[Am,E7],'bk',.9,inst=pizz)
seq(tR,w('up',11)-.05,[Cj,F_,G7],'bds',.9);
seq(w('up',11),T['mad']['t0']-.05,[Am],'',.8,inst=pizz)
seq(T['mad']['t0'],T['rope']['t0']-.1,[Am,E7],'bk',.9,inst=pizz)
r0=T['rope']['t0'];[add(mus,string(m,tC-r0,.8,.03),r0,.075) for m in(45,52,57,60)]
t=r0;q=.6
while t<tC-.3:add(mus,drum(50,.5),t,.5);q=max(.24,q*.9);t+=q
seq(tSee+.1,T['snap']['t0']-.1,[F_,G7,Cj,Am],'bs',.85)
seq(T['snap']['t0'],T['safe']['t0']-.15,[F_,G7],'bdsk',.95)
seq(T['safe']['t0']+.1,tSt,[Cj,G7],'bdsk',1.05);[add(mus,string(m,2.4,.1,.6),T['safe']['t0'],.055) for m in(60,64,67,72)]
seq(tSt,tF-.05,[Cj,F_,Am,G7],'bdsk',1.05);[add(mus,string(m,tF-tSoon+.3,.7,.5),tSoon,.05,(m%3-1)*.3) for m in(55,60,64,67,72)]
seq(tF,tN-.1,[Am,E7],'k',.85,inst=pizz)
[add(mus,string(m,1.7,.04,.6),tN,.055) for m in(48,60,64,67,72)];[add(mus,marimba(m,1.5),tN+i*.06,.15) for i,m in enumerate((72,76,79,84))]
# --- effects
def whoosh(d=.45,a=400,b=2600):
    x=nz(d);t=tt(d)/d;return (filt(x,a,'high')*.0+filt(filt(x,b),a,'high'))*np.sin(np.pi*t)**2
def pop(f=420):t=tt(.13);return np.sin(2*np.pi*(f*t+f*3*t*t))*np.exp(-t*28)*np.minimum(1,t*900)
def thunk(f=130):t=tt(.35);return np.sin(2*np.pi*f*t)*np.exp(-t*22)+.7*filt(nz(.35),2600)*np.exp(-t*60)
def rustle(d=.35):t=tt(d)/d;return filt(nz(d),2500,'high')*(np.sin(np.pi*t)**1.5)*(.6+.4*np.sin(t*70))
def engine(d,f0=82,f1=82):
    t=tt(d);f=np.linspace(f0,f1,len(t));p=2*np.pi*np.cumsum(f)/SR;return filt(sum(np.sin(k*p+.3*np.sin(p*.5))/k**.8 for k in range(1,12)),1400)*(.8+.2*np.sin(2*np.pi*21*t))
def horn(d=1.1,f=155):t=tt(d);return filt(sum(np.sin(2*np.pi*f*k*t)/k for k in range(1,8))+sum(np.sin(2*np.pi*f*1.26*k*t)/k for k in range(1,8)),1200)*np.clip(t/.08,0,1)*np.clip((d-t)/.25,0,1)

CAM=[w('hook',10)-.05,w('hook',13)-.08,T['fair']['t0']-.1,w('sell',0)-.08,w('sell',8)-.1,w('why',0)-.1,T['up']['t0']-.08,T['mad']['t0']-.1,r0-.1,T['safe']['t0']-.08,w('safe',5)-.08,tC+.27]
[add(fx,whoosh(.4,300,2400),c-.08,.3,(-1)**i*.3) for i,c in enumerate(CAM)]
def crowd(d,f=600,g=1):x=filt(filt(nz(d),f*2.2),f*.6,'high');m=filt(nz(d),9);m=m/np.abs(m).max();return x*(.55+.45*m)*g
def creak(d=.5,f=190):t=tt(d);p=2*np.pi*np.cumsum(f*(1+.25*np.sin(t*9)))/SR;return filt(np.sign(np.sin(p))*(rg.random(len(t))>.5),1500)*np.sin(np.pi*t/d)
def clang(f=520,d=1.2):t=tt(d);return sum(np.sin(2*np.pi*f*r_*t)*np.exp(-t*(5+3*i))/(i+1) for i,r_ in enumerate((1,1.51,2.33,3.17,4.4)))+.6*filt(nz(d),4000)*np.exp(-t*70)
def cheer(d):
    x=0
    for i in range(16):
        t=tt(d);f=rg.uniform(170,420)*(1+.12*np.sin(t*rg.uniform(2,5)+i));p=2*np.pi*np.cumsum(f)/SR;v=sum(np.sin(k_*p)/k_ for k_ in range(1,7));x=x+filt(filt(v,1500),500,'high')*(.5+.5*np.sin(t*rg.uniform(3,7)+i))
    return (x/9+crowd(d,1500)*.7)*np.clip(tt(d)/.15,0,1)*np.clip((d-tt(d))/.8,0,1)
def gasp(d=.5):t=tt(d);return filt(filt(nz(d),3800),900,'high')*np.sin(np.pi*(t/d)**.6)**2
a=crowd(tSt,480);add(amb,filt(a,900)*np.interp(tt(tSt)[:len(a)],[0,w('up',11),w('up',14),T['mad']['t0'],T['safe']['t0'],tSt],[.8,.8,.15,.25,.25,.6]),0,.12)
add(fx,creak(.5),.35,.1);add(fx,creak(.6,160),1.7,.08)
t=tG=T['fair']['t0']
for i in range(9):add(fx,thunk(100),tG+.2+i*.34,.07,(-1)**i*.5)
sn=filt(nz(1.1),420)*np.sin(np.pi*tt(1.1)/1.1)**2*(1+.8*np.sign(np.sin(tt(1.1)*2*np.pi*32)));add(fx,sn,w('sell',9),.5,.3)
p1=w('why',7);p3=w('why',10)+.6;add(fx,pop(300),T['why']['t0'],.3);add(fx,block(1700),p1+.1,.35);q=tt(.6);add(fx,np.sin(2*np.pi*(900*q-600*q*q))*np.exp(-q*1.5),p3-.55,.09);add(fx,thunk(70),p3,.55);add(fx,marimba(84,1),w('why',13),.12);add(fx,marimba(91,1),w('why',13)+.12,.1)
[add(fx,thunk(110),T['up']['t0']+.1+i*.22,.16) for i in range(4)]
t=tR
while t<tTop+.2:add(fx,block(1250,.05),t,.1);add(fx,creak(.12,150),t,.03);t+=.13
[add(fx,crowd(.09,900)*np.hanning(int(.09*SR)),T['up']['t0']+i*.17,.25,(i%3-1)*.5) for i in range(int((w('up',11)-T['up']['t0'])/.17))]
add(fx,creak(.7,140),r0+1.2,.09);add(fx,clang(1700,.8),w('rope',14),.05)
add(fx,whoosh(.3,300,4200),tC-.24,.9);add(fx,thunk(170),tC,.8);add(fx,filt(nz(.2),3500)*np.exp(-tt(.2)*30),tC,.4);q=tt(.5);add(fx,np.sin(2*np.pi*(220+90*np.exp(-q*4))*q+2*np.sin(q*70))*np.exp(-q*7),tC+.03,.3)
add(fx,gasp(.5),tC+.12,.4)
add(fx,whoosh(.25,100,900),tDr-.06,.6);add(fx,clang(330),tDr+.14,.4);add(fx,drum(45,.9),tDr+.14,1.3);add(fx,thunk(80),tDr+.14,.6)
add(fx,creak(.5,200),w('drop',7),.07)
add(fx,whoosh(.7,80,700),tSee-.1,.6);add(fx,pop(420),w('see',20)-.03,.3);add(fx,creak(.5,240),w('see',20)+.25,.06)
add(fx,block(1500),tC2,.3);q=tt(.7);add(fx,np.sin(2*np.pi*150*q+3*np.sin(2*np.pi*28*q)*np.exp(-q*4))*np.exp(-q*6),tC2+.02,.35);add(fx,clang(420),tC2+.13,.25);[add(fx,clang(700+i*140,.6),w('snap',10+i),.12,(-1)**i*.4) for i in range(2)]
add(fx,cheer(T['store']['t0']-w('safe',2)+.4),w('safe',2)+.05,.16)
add(fx,whoosh(.7,200,3000),tSt-.35,.8);[add(fx,marimba(m,1.1),w('store',5)+i*.13,.1) for i,m in enumerate((88,84))]
x=filt(sum(np.sin(2*np.pi*f*tt(4.6))/i for i,f in((1,73),(2,146),(3,220))),500)*np.sin(np.pi*tt(4.6)/4.6);add(fx,x,tSt+.4,.1)
for i in range(10):add(fx,pop(230+i*38),tSoon+.2+i*.13,.22,(-1)**i*.3);add(fx,thunk(95),tSoon+.2+i*.13,.14)
add(fx,whoosh(.8,150,1800),tF-.2,.5)
for i in range(7):add(fx,thunk(85),tF+.45+i*.36,.13);
[add(fx,gasp(.35),tF+1.2+i*.9,.11) for i in range(3)]
add(fx,pop(300),tN,.45);add(fx,whoosh(.35,300,3500),tN-.12,.5);[add(fx,marimba(m,1.4),w('top',20)+i*.02,.09) for i,m in enumerate((96,100))]
# --- mix
vo,sr=sf.read('voice.wav');vo=vo if vo.ndim==1 else vo[:,0];from math import gcd
vo=resample_poly(vo,SR//gcd(SR,sr),sr//gcd(SR,sr))[:N];vo=np.pad(vo,(0,N-len(vo)));vo=filt(vo,75,'high');vo/=np.abs(vo).max()
env=np.sqrt(np.maximum(1e-9,filt(vo**2,6)));duck=1-.5*np.clip(env/.08,0,1)
ir=nz(.7)*np.exp(-tt(.7)*8);ir/=np.sqrt((ir**2).sum());rv=np.stack([fftconvolve((mus*.5+fx)[:,c],ir)[:N] for c in(0,1)],1)
bed=mus*.62+fx*.8+amb+.13*rv
mix=vo[:,None]*.86+bed*duck[:,None]*.62;e=int(.08*SR);mix[-e:]*=np.linspace(1,0,e)[:,None]
print('peak',np.abs(mix).max(),'voice/bed dB',20*np.log10(np.sqrt((vo**2).mean())*.86/np.sqrt(((bed*duck[:,None]*.62)**2).mean())));sf.write('mix_raw.wav',mix/max(1,np.abs(mix).max()),SR)
