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
B=60/112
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
c1=T['run']['t0']-.12;c2=T['slow']['t0']-.05;c3=T['axes']['t0']-.08;hush=w('day',9);n0=T['night']['t0'];eng=w('night',4);s0=T['sister']['t0']-.1;a0=T['arrive']['t0']-.12;e0=T['end']['t0']-.35
seq(.02,w('hook2',5)-.1,[Dm,Bb],'k',1.0,inst=pizz)
for c,t0,t1 in[(Dm,c1,c1+3),(Bb,c1+3,c2),(Gm,c2,c2+1.9),(A,c2+1.9,T['cant']['t0']-.1),(Dm,T['cant']['t0']-.1,c3-.25)]:
    for m in c[:3]:add(mus,string(m-12,t1-t0+.3,.25,.4),t0,.085,(m%5-2)*.2)
t=c1;k=0
while t<c3-.4:
    add(mus,drum(48,.8),t,.55 if k%4==0 else .3);add(mus,pizz(50-12*(k%2==0)+(0 if t<c2 else -4+(k//8)%2*4)),t,.26);t+=B/2*(1 if k%4 else 1);k+=1
seq(w('axes',6),hush-.02,[F,C,Dm,Bb],'bdsk',1.05)
add(mus,sum(marimba(m,1.2) for m in(65,69,72)),w('one',6),.1);[add(mus,pizz(m),T['one']['t0']-.05+i*B,.13) for i,m in enumerate((62,None,65,None,69)) if m]
[add(mus,pizz(m-12),n0+i*B/2,.16) for i,m in enumerate((62,65,69,65))]
seq(eng+.5,s0-.05,[Dm,Bb],'bds',1.0,inst=pizz)
for m,g in((38,.14),(50,.1),(57,.08),(62,.06),(65,.06)):add(mus,string(m,a0-s0+.35,.3,.6),s0,g)
for i,k in enumerate((4,5,7)):add(mus,marimba([69,65,62][i],1.5),w('sister',k),.16)
seq(a0+.05,e0-.4,[Dj,G],'bdsk',1.05);
for c,t0,t1 in[(Dj,a0,a0+2.1),(G,a0+2.1,e0-.1)]:
    for m in c:add(mus,string(m,t1-t0+.5,.35,.6),t0,.05,(m%5-2)*.2)
seq(e0+.4,w('end',9)-.05,[Dj,G],'k',.8,inst=pizz)
for m in(50,62,66,69,74):add(mus,string(m,2.2,.05,1.3),w('end',14),.045);add(mus,marimba(m+12,1.6),w('end',14)+(m-50)*.004,.09)
[add(mus,pizz(m),w('end',14)+.62+i*.17,.17) for i,m in enumerate((69,66,62))]
# --- effects
def whoosh(d=.45,a=400,b=2600):
    x=nz(d);t=tt(d)/d;return (filt(x,a,'high')*.0+filt(filt(x,b),a,'high'))*np.sin(np.pi*t)**2
def pop(f=420):t=tt(.13);return np.sin(2*np.pi*(f*t+f*3*t*t))*np.exp(-t*28)*np.minimum(1,t*900)
def thunk(f=130):t=tt(.35);return np.sin(2*np.pi*f*t)*np.exp(-t*22)+.7*filt(nz(.35),2600)*np.exp(-t*60)
def rustle(d=.35):t=tt(d)/d;return filt(nz(d),2500,'high')*(np.sin(np.pi*t)**1.5)*(.6+.4*np.sin(t*70))
def engine(d,f0=82,f1=82):
    t=tt(d);f=np.linspace(f0,f1,len(t));p=2*np.pi*np.cumsum(f)/SR;return filt(sum(np.sin(k*p+.3*np.sin(p*.5))/k**.8 for k in range(1,12)),1400)*(.8+.2*np.sin(2*np.pi*21*t))
def horn(d=1.1,f=155):t=tt(d);return filt(sum(np.sin(2*np.pi*f*k*t)/k for k in range(1,8))+sum(np.sin(2*np.pi*f*1.26*k*t)/k for k in range(1,8)),1200)*np.clip(t/.08,0,1)*np.clip((d-t)/.25,0,1)
h=w('hook2',1)-.06;add(fx,whoosh(.5),h-.25,.5);p=w('hook2',5);add(fx,rustle(.4),p-.05,.5);add(fx,pop(380),p+.08,.4);add(fx,block(1500),p+.62,.12)
add(fx,whoosh(.5,150,1200),c1-.25,.5);[add(fx,filt(nz(1.6),130)*np.exp(-tt(1.6)*2.6),c1+x,g,q) for x,g,q in((.5,1.6,-.4),(2.1,1.2,.5),(3.9,1.3,0))]
t=c2
while t<w('slow',7)-.1:add(fx,thunk(75),t,.16);t+=.22
g=w('slow',9)
q=tt(.3);add(fx,np.sin(2*np.pi*(500*q-600*q*q))*np.exp(-q*5)*.8,g+.02,.16);add(fx,thunk(210),g+.24,.38)
sk=T['sky']['t0']
for f,pn in((78,-.5),(83,.4),(91,0)):
    d=T['cant']['t0']-.1-sk+.5;x=engine(d,f*1.06,f*.96);add(fx,x*np.linspace(.15,1,len(x))**1.5*np.clip((d-tt(d))/.4,0,1),sk-.05,.13,pn)
x=engine(1.8,95,82);add(fx,x*np.sin(np.pi*np.linspace(0,1,len(x)))**2,T['cant']['t0']-.1,.13)
add(fx,pop(500),w('cant',5),.12);add(fx,marimba(86,.8),w('cant',8,1)-.05,.16);add(fx,marimba(93,.8),w('cant',8,1)+.05,.13)
[add(fx,thunk(100),T['axes']['t0']+i*.16,.12) for i in range(6)]
[add(fx,whoosh(.18,900,6000),w('axes',6)+i*.05-.05,.22,(i-2)*.3) for i in range(5)];m=tt(.7);add(fx,sum(np.sin(2*np.pi*f*m)*np.exp(-m*9) for f in(2100,3340,4800)),w('axes',6)+.12,.06)
for i in(1,2):add(fx,thunk(170),w('trees',i)+.05,.75);add(fx,whoosh(.18,600,4000),w('trees',i)-.13,.2)
f=w('trees',2)+.1;cr=np.zeros(int(.7*SR))
for i in range(16):j=int(rg.random()*.5*SR);cr[j:j+int(.05*SR)]+=(filt(nz(.05),1800)*np.exp(-tt(.05)*90))
add(fx,cr,f,.6);add(fx,whoosh(.6,200,1800),f+.1,.35);add(fx,thunk(62),f+.62,.8)
a,b=w('trees',5)-.1,w('trees',10,1)
for i in range(26):u=i/26;add(fx,pop(260+rg.random()*330),a+u*(b-a),.17,rg.random()*1.4-.7);add(fx,rustle(.22),a+u*(b-a),.1,rg.random()-.5)
t=T['paint']['t0']+.15
while t<w('paint',8,1):add(fx,filt(nz(.24),[700,3200],'band')*np.sin(np.pi*tt(.24)/.24)**2,t,.32);t+=.571/2
add(fx,pop(520),w('paint',8,1),.25)
c=w('day',3)
for i in range(12):add(fx,sum(np.sin(2*np.pi*f*tt(.1)) for f in(1900+90*(i%3),2870,4100))*np.exp(-tt(.1)*55),c+i*.045,.05,.4)
add(fx,filt(nz(.7),1400)*np.exp(-tt(.7)*6),c+.55,.5)
pas=T['one']['t0']-1.05;x=tt(4.2);tr=x-2.45;v=24;dist=np.sqrt((tr*v)**2+7**2);dop=1-(v*v*tr/dist)/340*2.2;ph=2*np.pi*np.cumsum(92*dop)/SR
pl=filt(sum(np.sin(k*ph+.4*np.sin(ph*.5))/k**.7 for k in range(1,14)),2200)*(8/dist)**1.1+.5*filt(nz(4.2),900)[:len(x)]*(8/dist)**2;add(fx,pl*np.clip(x/.8,0,1)*np.clip((4.2-x)/1.2,0,1),pas-2.45,.34)
add(fx,rustle(.3),hush+.35,.12);ch=tt(.09)
for z in(hush+.78,hush+.92,pas+.75):add(fx,np.sin(2*np.pi*(2600*ch+9000*ch*ch))*np.sin(np.pi*ch/.09),z,.07)
x=engine(T['night']['t0']-T['one']['t0'],70,66);add(fx,x*np.linspace(1,.4,len(x)),T['one']['t0']-.1,.05)
t=eng+.02;gap=.3
while t<s0-.05:add(fx,thunk(58)+.5*thunk(92),t,.5);t+=gap;gap=max(.125,gap*.88)
for i,k in enumerate((4,5,7)):add(fx,filt(nz(1.8),110)*np.exp(-tt(1.8)*2.4),w('sister',k)+.03,1.7,[-.3,.3,-.1][i]);add(fx,block(700),w('sister',k),.12)
add(fx,horn(),a0+.15,.09,-.2);add(fx,pop(600),w('arrive',4,1),.16);y=w('arrive',9)+.45;add(fx,thunk(320),y,.2)
for z in(e0+.75,e0+.95,D-1.0):add(fx,np.sin(2*np.pi*(2500*ch+9000*ch*ch))*np.sin(np.pi*ch/.09),z,.08)
add(fx,rustle(.4),w('end',14)+.6,.3)
# --- sea bed
L=nz(D);s=filt(L,[250,1400],'band');ti=np.arange(N)/SR;am=.5+.5*np.sin(2*np.pi*ti/4.7)**2;amb[:,0]=s[:N]*am;amb[:,1]=np.roll(s[:N],1900)*(1.1-.4*am);amb*=.05
i,j=int(hush*SR),int((T['one']['t0']-.1)*SR)
cic=filt(nz((j-i)/SR+.01),[5200,6800],'band')[:j-i]*(.5+.5*np.sign(np.sin(2*np.pi*17*ti[:j-i])));amb[i:j]+=(cic*.06)[:,None]
# --- room
ir=nz(1.1)*np.exp(-tt(1.1)*5.5);ir=filt(filt(ir,4500),250,'high');ir/=np.sqrt((ir**2).sum())
wet=np.stack([fftconvolve(mus[:,0]+.4*fx[:,0],ir)[:N],fftconvolve(mus[:,1]+.4*fx[:,1],np.roll(ir,331))[:N]],1);mus+=wet*.16
v,sr=sf.read('voice.wav');v=resample_poly(v,2,1)[:N];v=np.pad(v,(0,N-len(v)));v=filt(v,75,'high');v=v+.25*filt(v,2800,'high')
v=np.tanh(v/np.abs(v).max()*1.7)*.62
env=filt(np.abs(v),4);env=np.clip(env/.12,0,1);duck=(1-.52*env)[:,None]
mix=mus*.95*duck+fx*.85*(1-.3*env)[:,None]+amb+v[:,None]*.95
mix*=np.minimum(1,(N-np.arange(N))/(.12*SR))[:,None]
rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9);vm=env>.5
print('voice',rms(v[vm]),'music under',rms((mus*.95*duck)[vm]),'fx under',rms((fx*.85*(1-.3*env)[:,None])[vm]),'peak',abs(mix).max())
sf.write('mix_raw.wav',mix/abs(mix).max()*.95,SR,subtype='PCM_24')
