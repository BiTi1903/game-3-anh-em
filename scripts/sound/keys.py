# The instruments of Tổ Ấm that a player can perform on. One recorded note every few
# keys, each named by its MIDI number; the game bends the nearest one to the rest.
#   git clone --filter=blob:none https://github.com/sgossner/VCSL
#   python <repo>/scripts/sound/keys.py VCSL <repo>/public/art/sound <repo>/public/sound-keys-list.js
# The Versilian Community Sample Library is CC0. Its octave names differ between
# instruments, so the real pitch is measured here and the file is refused if it is off.
import json,os,struct,subprocess,sys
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
def mp3(x,rate): return subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a',f'{rate}k','-write_xing','0','-id3v2_version','0','-f','mp3','-'],input=np.float32(x).tobytes(),capture_output=True,check=True).stdout
if __name__=='__main__':
    root,out,listing=sys.argv[1:4];table={}
    for pack,(_,_,_,rate,_,keys) in T.items():
        rows=sorted((note(root,pack,k) for k in keys.split()),key=lambda r:r[0]);at=0;ix={};blob=b''
        for m,x in rows:
            d=mp3(x,rate);ix[m]=[at,len(d)];at+=len(d);blob+=d
        head=json.dumps(ix,separators=(',',':')).encode();head+=b' '*(-(len(head)+4)%4)
        open(f'{out}/keys-{pack}.bin','wb').write(struct.pack('<I',len(head))+head+blob);table[pack]=[m for m,_ in rows]
        print(pack,len(rows),(len(head)+at)//1024,'KB',*table[pack])
    open(listing,'w').write('// Written by scripts/sound/keys.py. The recorded keys of each instrument, as MIDI numbers.\nexport const recorded={\n'+',\n'.join(f' {k}:{json.dumps(v,separators=(",",":"))}' for k,v in table.items())+'\n};\n')
