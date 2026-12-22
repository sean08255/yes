import json,re,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
from scipy.signal import resample_poly
from pocketsphinx import Decoder,Config,get_model_path
# (id, text, gap after in seconds)
L=[("hook","In eighteen fifty-four, a man stood high above a crowd, and ordered someone to cut his rope.",.12),
("fair","It's New York, at a giant fair under a glass roof.",.08),
("sell","Elisha Otis is trying to sell a hoist, and almost nobody wants one.",.1),
("why","Because everyone knows what hoists do. The rope snaps, the platform drops, and down you go.",.15),
("up","So Otis climbs on, and goes up. Past the hats. Past the balcony. Up to where people stop laughing.",.12),
("mad","He's lost his mind, says one man. He's about to lose the rest of him, says another.",.12),
("rope","One rope is holding him up. And right next to it, there's a man with an axe.",.2),
("nod","Otis nods. The axe swings.",.45),
("drop","The platform drops. A few inches. And stops.",.55),
("see","You see, that rope was doing two jobs. It held up the platform, and it kept a big wagon spring bent, like an archer's bow.",.1),
("snap","Cut the rope, and the spring snaps straight, and shoves two iron teeth into the rails. The fall sets off its own brake.",.2),
("safe","All safe, gentlemen, says Otis. All safe.",.25),
("store","Three years later, his elevator is carrying shoppers up a store on Broadway. And soon, buildings stop being short.",.15),
("top","And the top floor? It used to be the cheap one, because of all those stairs. Now, they call it the penthouse.",.45)]
k=Kokoro('kokoro.onnx','voices.bin')
cfg=Config(hmm=get_model_path('en-us/en-us'),dict=get_model_path('en-us/cmudict-en-us.dict'),samprate=16000,loglevel='FATAL'); 
D=Decoder(cfg)
for w,p in [('minesweeper','M AY N S W IY P ER'),('outfight','AW T F AY T'),('otis','OW T IH S'),('elisha','AH L AY SH AH'),('hoists','HH OY S T S'),('penthouse','P EH N T HH AW S'),('laughing','L AE F IH NG')]:
    if D.lookup_word(w) is None: D.add_word(w,p,True)
sr=24000;out=[np.zeros(int(.07*sr))];t=.07;J=[]
for id,txt,gap in L:
    a,_=k.create(txt,voice="am_michael",speed=1.33,lang="en-us"); a=np.asarray(a).squeeze()
    i=np.where(abs(a)>.01)[0]; a=a[max(0,i[0]-400):i[-1]+1500]
    p=(np.clip(resample_poly(np.concatenate([np.zeros(4800),a,np.zeros(4800)]),2,3),-1,1)*32767).astype('<i2')
    show=txt.replace('eighteen fifty-four,','1854,').split()
    spoken=re.sub(r"[^a-z' ]",' ',txt.lower()).split()
    D.set_align_text(' '.join(spoken)); D.start_utt(); D.process_raw(p.tobytes(),False,True); D.end_utt()
    seg=[(re.sub(r'\(\d\)','',s.word),s.start_frame/100-.2,(s.end_frame+1)/100-.2) for s in D.seg() if s.word[0] not in '<[(']
    assert [s[0] for s in seg]==spoken,(seg,spoken)
    if '1854,' in show: seg=[seg[0],('1854',seg[1][1],seg[3][2])]+seg[4:]
    J.append(dict(id=id,t0=t,t1=t+len(a)/sr,words=[[w,round(t+s[1],3),round(t+s[2],3)] for w,s in zip(show,seg)]))
    out+= [a,np.zeros(int(gap*sr))]; t+=len(a)/sr+int(gap*sr)/sr
v=np.concatenate(out); sf.write('voice.wav',v/abs(v).max()*.9,sr)
json.dump(dict(dur=t,lines=J),open('timing.json','w'))
for l in J: print(l['id'],round(l['t0'],2),round(l['t1'],2),l['words'])
print(t)
