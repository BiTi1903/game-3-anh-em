# The instruments of Tổ Ấm that a player can perform on. One recorded note every few
# keys, each named by its MIDI number; the game bends the nearest one to the rest.
#   git clone --filter=blob:none https://github.com/sgossner/VCSL
#   python <repo>/scripts/sound/keys.py VCSL <repo>/public/art/sound <repo>/public/sound-keys-list.js
# Names after that make only those instruments again and leave the others as they are.
# The Versilian Community Sample Library is CC0. Its octave names differ between
# instruments, so the real pitch is measured here and the file is refused if it is off.
import json,os,re,struct,subprocess,sys
import librosa,numpy as np,soundfile as sf
from scipy.signal import butter,sosfiltfilt
SR=44100
Z='Chordophones/Zithers/';C='Chordophones/Composite Chordophones/'
STEP=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11)
def midi(n): return STEP[n[0]]+('#' in n)+12*(int(n[-1])+1)
# pack: how many octaves the names are off, seconds of a low and of a high note, kbit/s, file, notes
T={
 'grand':(0,4.2,1.7,64,Z+'Grand Piano, Steinway B/Sus/JHPiano_Sus_Close_{}_vl3_rr1.wav','C2 E2 G#2 C3 E3 G#3 C4 E4 G#4 C5 E5 G#5 C6 E6 G#6'),
 'upright':(1,3.6,1.4,64,Z+'Upright Piano, Yamaha/Sustains/Upright1_Sus_{}_vl2_rr1.wav','C1 G1 C2 G2 C3 G3 C4 G4 C5 G5 C6'),
 'crystal':(0,4,2.2,64,'FMPiano_{}_vl2.wav','C2 G#2 E3 C4 G#4 E5 C6 G#6'),
 'neon':(0,3.4,1.6,64,'FMPiano_{}_vl2.wav','C2 G#2 E3 C4 G#4 E5 C6 G#6'),
 'harp':(0,4,1.8,64,C+'Concert Harp/KSHarp_{}_mf1.wav','F2 A2 E3 G3 B3 D4 F4 A4 C5 E5 G5 B5 D6 F6'),
 'tranh':(1,3.6,1.6,64,Z+'Dan Tranh/Normal/{}_f_1.wav','B1 D#2 F#2 G#2 B2 D#3 F#3 G#3 B3 C#4 D#4 F#4 G#4 B4'),
 'guitar':(None,3.4,1.4,64,'Strumstick_Finger_{}_vl2_rr1.wav','Str1_Main_D2 Str2_Main_A2 Str2_Main_D3 Str3_Main_F#3 Str3_Main_A3 Str3_Main_D4 Str3_Main_F#4 Str3_Main_A4'),
 'marimba':(1,2.4,1,64,'Marimba_hit_Outrigger_{}_med_01.wav','F1 C2 G2 B2 F3 C4 G4 B4 F5')
}
# The drum kit. Every piece has a key to itself, numbered as MIDI numbers its drums, and
# no key bends another. seconds, how fast it dies (0 is as recorded), peak, lowest and
# highest Hz, half tones lower, then the recordings that sound together and how much.
KIT={
 36:(.75,.17,.92,34,9000,2,{'BDrumNew_hit_v7_rr1_Sum.wav':1}),
 38:(.6,.2,.8,110,16000,0,{'Snare2_HitSN_v9_rr1_Mid.wav':1}),
 41:(1.3,.42,.85,45,12000,5,{'TomL_HitS_v4_rr1_Mid.wav':1}),
 42:(.32,.1,.34,500,17000,0,{'HiHat_HitC_v4_rr1_Mid.wav':1}),
 45:(1.1,.38,.82,60,12000,0,{'TomL_HitS_v4_rr1_Mid.wav':1}),
 46:(1.7,.6,.36,420,17000,0,{'HiHat_HitO_rr1_Mid.wav':1}),
 48:(.95,.32,.8,75,13000,-2,{'TomH_HitS_v4_rr1_Mid.wav':1}),
 49:(3.4,1.1,.6,260,17000,0,{'susCymb1_hit_stick_f1.wav':1,'cymbal_crash1_ff2.wav':.55}),
 51:(2.6,.9,.36,380,17000,0,{'susCymb2_hit_stick_mf1.wav':1,'susCymb2_hit_bell_f1.wav':.45})
}
def filt(x,f,kind,o=2): return sosfiltfilt(butter(o,f,kind,fs=SR,output='sos'),x)
def shelf(x,f,db):
    X=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(X*10**(db/20/(1+(f/np.maximum(q,1))**2)),len(x))
def find(root,name):
    if '/' in name:return os.path.join(root,name)
    for at,_,files in os.walk(root):
        if name in files:return os.path.join(at,name)
    raise SystemExit('Không thấy '+name)
def pitch(x):
    y=librosa.resample(x[:SR*2],orig_sr=SR,target_sr=22050);a=int(np.argmax(np.abs(y)>np.abs(y).max()*.2))+1500
    return 69+12*np.log2(np.median(librosa.yin(y[a:a+22050] if len(y)>a+4000 else y,fmin=30,fmax=2300,sr=22050,frame_length=4096))/440)
def note(root,pack,key):
    off,low,high,_,name,_=T[pack];x,r=sf.read(find(root,name.format(key)),always_2d=True);x=x.mean(1)
    if r!=SR:x=librosa.resample(x,orig_sr=r,target_sr=SR)
    m0=pitch(x);m=round(m0)
    # A plucked string can be measured an octave high. The name then decides.
    if off is not None:
        want=midi(key)+12*off
        if abs((m0-want+6)%12-6)>.6:raise SystemExit(f'{pack} {key}: cao độ {m0:.2f}, cần {want}')
        m,m0=want,want+(m0-want+6)%12-6
    a=np.abs(x);x=x[max(0,int(np.argmax(a>a.max()*.06))-int(.002*SR)):]
    q=np.clip((m-40)/50,0,1);n=int(SR*(low+(high-low)*q));x=np.pad(x,(0,max(0,n-len(x))))[:n]
    # Bend it exactly onto its key.
    if abs(m0-m)>.03:x=np.interp(np.arange(0,len(x)-1,2**((m-m0)/12)),np.arange(len(x)),x)
    x=filt(x,max(28,440*2**((m-69)/12)*.6),'hp')
    t=np.arange(len(x))/SR;f=440*2**((m-69)/12)
    if pack=='crystal':    # a glass bell on top of a soft electric piano
        x=x/np.abs(x).max()*.5
        for k,(ratio,g,life) in enumerate([(1,.34,1.7),(2,.22,1.1),(3.01,.12,.7),(5.4,.08,.35),(8.9,.04,.16)]):
            if f*ratio<15000:x=x+g*np.sin(2*np.pi*f*ratio*t+k)*np.exp(-t/life)*(1+.12*np.sin(2*np.pi*4.6*t))
    if pack=='neon':       # two slightly different copies make it wide and warm
        wob=.0011*np.sin(2*np.pi*.9*t);x=x+.7*np.interp(t+wob+.0014,t,x);x=x+.12*np.tanh(6*x/np.abs(x).max())*np.abs(x).max()*np.exp(-t/1.2)
    if pack=='guitar':x=shelf(x,2600,-7)
    if pack=='harp':x=shelf(x,5000,-4)
    # Every key equally loud to the ear for the first half second, a little less at the top.
    y=filt(x,300,'hp',1)[:SR//2];x=x*10**((-21-3*q)/20)/np.sqrt((y**2).mean())
    top=np.abs(x).max();x=x if top<.9 else np.tanh(x/top*1.2)/np.tanh(1.2)*.9
    e=int(len(x)*.45);x[-e:]*=.5+.5*np.cos(np.pi*np.arange(e)/e);x[:44]*=np.arange(44)/44
    return m,x
def drum(root,key):
    long,life,peak,low,high,down,parts=KIT[key];n=int(SR*long);x=np.zeros(n)
    for name,much in parts.items():
        y,r=sf.read(find(root,name),always_2d=True);y=y.mean(1)
        if r!=SR:y=librosa.resample(y,orig_sr=r,target_sr=SR)
        a=np.abs(y);y=y[max(0,int(np.argmax(a>a.max()*.08))-int(.001*SR)):]
        if down:q=2**(-down/12);y=np.interp(np.arange(0,len(y)-1,q),np.arange(len(y)),y)
        y=y[:n]/a.max();x[:len(y)]+=much*y
    x=filt(filt(x,low,'hp'),high,'lp',1);t=np.arange(n)/SR
    # A big drum of an orchestra becomes one for the foot: short, with a knock in front.
    if key==36:x=x/np.abs(x).max()+.35*np.sin(2*np.pi*(52*t+3.2*(1-np.exp(-t*28))))*np.exp(-t/.13)+.5*filt(x/np.abs(x).max(),1800,'hp')*np.exp(-t/.02)
    x*=np.exp(-np.maximum(0,t-life*.25)/life);e=n//4;x[-e:]*=.5+.5*np.cos(np.pi*np.arange(e)/e);x[:22]*=np.arange(22)/22
    # Squeezed a little, so that a phone lets the body of the drum be heard.
    x=np.tanh(1.7*x/np.abs(x).max())/np.tanh(1.7);return key,x*peak
def mp3(x,rate): return subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a',f'{rate}k','-write_xing','0','-id3v2_version','0','-f','mp3','-'],input=np.float32(x).tobytes(),capture_output=True,check=True).stdout
if __name__=='__main__':
    root,out,listing=sys.argv[1:4];only=sys.argv[4:]
    table={k:json.loads(v) for k,v in re.findall(r'(\w+):(\[[\d,]+\])',open(listing).read())} if only else {}
    for pack in only or [*T,'kit']:
        rows=[drum(root,k) for k in KIT] if pack=='kit' else sorted((note(root,pack,k) for k in T[pack][5].split()),key=lambda r:r[0])
        rate=80 if pack=='kit' else T[pack][3];at=0;ix={};blob=b''
        for m,x in rows:
            d=mp3(x,rate);ix[m]=[at,len(d)];at+=len(d);blob+=d
        head=json.dumps(ix,separators=(',',':')).encode();head+=b' '*(-(len(head)+4)%4)
        open(f'{out}/keys-{pack}.bin','wb').write(struct.pack('<I',len(head))+head+blob);table[pack]=[m for m,_ in rows]
        print(pack,len(rows),(len(head)+at)//1024,'KB',*table[pack])
    open(listing,'w').write('// Written by scripts/sound/keys.py. The recorded keys of each instrument, as MIDI numbers.\nexport const recorded={\n'+',\n'.join(f' {k}:{json.dumps(v,separators=(",",":"))}' for k,v in table.items())+'\n};\n')
