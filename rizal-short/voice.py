import sys,json,re,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
from scipy.signal import resample_poly
from pocketsphinx import Decoder,Config,get_model_path
# (id, text, gap after in seconds)
L=[("hook","The night before he was shot, a man gave his sister a lamp, and whispered a secret.",.3),
("who","It's Manila, eighteen ninety-six. José Rizal is thirty-five. A doctor. A writer.",.2),
("why","His books told the world how Spain treated his people. So tomorrow, at seven in the morning, he dies.",.4),
("fam","His family gets a few minutes. His mother can't stop crying. And a guard listens to every word.",.2),
("lamp","So he hands his sister Trinidad a little lamp, and says, in English, so the guard won't understand:",.3),
("ins","There is something inside.",.8),
("dawn","At dawn, he asks to face the guns. They say no.",.35),
("men","The men who have to shoot him are Filipino, too. And behind them stand Spanish soldiers, with rifles of their own.",3.6),
("poem","Back home, his sisters open the lamp. A piece of paper falls out. It's a poem. His goodbye.",.6),
("bury","They buried him in secret. No coffin. No name.",.3),
("narc","His sister Narcisa searched until she found fresh earth, and marked it with his initials, backwards, so only they would know.",.6),
("end","The last line of his poem says: to die, is to rest.",1.9)]
PH=[("ɹˈɪzəl","ɹizˈɑːl"),("nˈɑːɹsɪsə","nɑːɹsˈiːsə"),("tɹˈɪnɪdˌæd","tɹˌiniːdˈɑːd"),("hoʊsˈeɪ","hoʊzˈeɪ")]
k=Kokoro('kokoro.onnx','voices.bin')
cfg=Config(hmm=get_model_path('en-us/en-us'),dict=get_model_path('en-us/cmudict-en-us.dict'),samprate=16000,loglevel='FATAL'); 
D=Decoder(cfg)
for w,p in [('minesweeper','M AY N S W IY P ER'),('outfight','AW T F AY T'),('rizal','R IY Z AA L'),('narcisa','N AA R S IY S AH'),('trinidad','T R IH N IY D AA D'),('manila','M AH N IH L AH'),('filipino','F IH L AH P IY N OW'),('jose','HH OW Z EY'),('coffin','K AO F IH N'),('elisha','AH L AY SH AH'),('hoists','HH OY S T S'),('penthouse','P EH N T HH AW S'),('laughing','L AE F IH NG')]:
    if D.lookup_word(w) is None: D.add_word(w,p,True)
VOICE,SPEED=sys.argv[1],float(sys.argv[2]);sr=24000;out=[np.zeros(int(.07*sr))];t=.07;J=[]
for id,txt,gap in L:
    ph=k.tokenizer.phonemize(txt,"en-us")
    for x,y in PH: ph=ph.replace(x,y)
    print(ph)
    a,_=k.create(ph,voice=VOICE,speed=SPEED,lang="en-us",is_phonemes=True); a=np.asarray(a).squeeze()
    i=np.where(abs(a)>.01)[0]; a=a[max(0,i[0]-400):i[-1]+1500]
    p=(np.clip(resample_poly(np.concatenate([np.zeros(4800),a,np.zeros(4800)]),2,3),-1,1)*32767).astype('<i2')
    show=txt.replace('eighteen ninety-six.','1896.').split()
    spoken=re.sub(r"[^a-z' ]",' ',txt.lower().replace('é','e')).split()
    D.set_align_text(' '.join(spoken)); D.start_utt(); D.process_raw(p.tobytes(),False,True); D.end_utt()
    seg=[(re.sub(r'\(\d\)','',s.word),s.start_frame/100-.2,(s.end_frame+1)/100-.2) for s in D.seg() if s.word[0] not in '<[(']
    assert [s[0] for s in seg]==spoken,(seg,spoken)
    if '1896.' in show: seg=seg[:2]+[('1896',seg[2][1],seg[4][2])]+seg[5:]
    if 'thirty-five.' in show:
        i=next(i for i,x in enumerate(seg) if x[0]=='thirty'); seg=seg[:i]+[('35',seg[i][1],seg[i+1][2])]+seg[i+2:]
    assert len(seg)==len(show),(seg,show)
    J.append(dict(id=id,t0=t,t1=t+len(a)/sr,words=[[w,round(t+s[1],3),round(t+s[2],3)] for w,s in zip(show,seg)]))
    out+= [a,np.zeros(int(gap*sr))]; t+=len(a)/sr+int(gap*sr)/sr
v=np.concatenate(out); sf.write('voice.wav',v/abs(v).max()*.9,sr)
json.dump(dict(dur=t,lines=J),open('timing.json','w'))
for l in J: print(l['id'],round(l['t0'],2),round(l['t1'],2),l['words'])
print(t)
