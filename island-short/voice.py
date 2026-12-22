import json,re,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
from scipy.signal import resample_poly
from pocketsphinx import Decoder,Config,get_model_path
# (id, text, gap after in seconds)
L=[("hook1","This island isn't on any map.",.12),
("hook2","Because last night, it was somewhere else.",.45),
("run","March, nineteen forty-two. Japan is taking Java, and the Allied ships are running for Australia.",.12),
("slow","But this little Dutch minesweeper is slow. And barely armed.",.1),
("sky","And Japan owns the sky.",.35),
("cant","It can't outrun the planes. It can't outfight them.",.25),
("axes","So the crew goes ashore. With axes.",.35),
("trees","They cut down trees, and bury the whole ship in jungle.",.12),
("paint","Whatever still shows, they paint to look like rock.",.35),
("day","By day, they anchor close to shore. And nobody moves.",2.3),
("one","From the air? Just one more island.",.45),
("night","But every night, the island starts its engines.",.8),
("sister","Her three sister ships never made it out.",.45),
("arrive","But one small forest sailed all the way to Australia.",.8),
("end","The last ship to escape Java wasn't the fastest. It was the one with trees.",1.3)]
k=Kokoro('kokoro.onnx','voices.bin')
cfg=Config(hmm=get_model_path('en-us/en-us'),dict=get_model_path('en-us/cmudict-en-us.dict'),samprate=16000,loglevel='FATAL'); 
D=Decoder(cfg)
for w,p in [('minesweeper','M AY N S W IY P ER'),('outfight','AW T F AY T'),('java','JH AA V AH')]:
    if D.lookup_word(w) is None: D.add_word(w,p,True)
sr=24000;out=[np.zeros(int(.12*sr))];t=.12;J=[]
for id,txt,gap in L:
    a,_=k.create(txt,voice='bm_george',speed=1.15,lang='en-gb'); a=np.asarray(a).squeeze()
    i=np.where(abs(a)>.01)[0]; a=a[max(0,i[0]-400):i[-1]+1500]
    p=(np.clip(resample_poly(np.concatenate([np.zeros(4800),a,np.zeros(4800)]),2,3),-1,1)*32767).astype('<i2')
    show=txt.replace('nineteen forty-two','1942').split()
    spoken=re.sub(r"[^a-z' ]",' ',txt.lower()).split()
    D.set_align_text(' '.join(spoken)); D.start_utt(); D.process_raw(p.tobytes(),False,True); D.end_utt()
    seg=[(re.sub(r'\(\d\)','',s.word),s.start_frame/100-.2,(s.end_frame+1)/100-.2) for s in D.seg() if s.word[0] not in '<[(']
    assert [s[0] for s in seg]==spoken,(seg,spoken)
    if '1942.' in show: seg=[seg[0],('1942',seg[1][1],seg[3][2])]+seg[4:]
    J.append(dict(id=id,t0=t,t1=t+len(a)/sr,words=[[w,round(t+s[1],3),round(t+s[2],3)] for w,s in zip(show,seg)]))
    out+= [a,np.zeros(int(gap*sr))]; t+=len(a)/sr+int(gap*sr)/sr
v=np.concatenate(out); sf.write('voice.wav',v/abs(v).max()*.9,sr)
json.dump(dict(dur=t,lines=J),open('timing.json','w'))
for l in J: print(l['id'],round(l['t0'],2),round(l['t1'],2),l['words'])
print(t)
