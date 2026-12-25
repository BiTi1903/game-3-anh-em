# Tools for cutting, cleaning, bending and layering recordings.
import glob,subprocess,tempfile,zlib
import librosa,numpy as np,soundfile as sf
from scipy.signal import butter,sosfiltfilt,sosfilt,fftconvolve,resample_poly,istft,stft
SR=44100
_c={}
def path(i):
    p=glob.glob(f'src/{i}.*') or glob.glob(f'src/{i}')
    if not p: raise Exception(f'no source {i}, run fetch.py')
    return p[0]
USED={}
def raw(i,off=0,dur=None):
    k=(i,off,dur)
    if k not in _c: _c[k]=librosa.load(path(i),sr=SR,mono=True,offset=off,duration=dur)[0]
    USED[str(i)]=1
    return _c[k].copy()
def hp(x,f,o=2): return sosfiltfilt(butter(o,f,'hp',fs=SR,output='sos'),x) if len(x)>40 else x
def lp(x,f,o=2): return sosfiltfilt(butter(o,min(f,SR*.49),'lp',fs=SR,output='sos'),x) if len(x)>40 else x
def bell(x,f,db,w=1.):   # smooth gain bump in the spectrum, w in octaves
    X=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/SR);g=db*np.exp(-.5*(np.log2(np.maximum(q,1)/f)/w)**2);return np.fft.irfft(X*10**(g/20),len(x))
def shelf(x,f,db):       # tilt everything above f
    X=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/SR);g=db/(1+(f/np.maximum(q,1))**2);return np.fft.irfft(X*10**(g/20),len(x))
def fade(x,a=.004,b=.03):
    x=np.array(x,float);n=max(1,int(a*SR));m=max(1,int(b*SR));n=min(n,len(x)//2);m=min(m,len(x)-n)
    x[:n]*=.5-.5*np.cos(np.pi*np.arange(n)/n)
    if m>0:x[-m:]*=.5+.5*np.cos(np.pi*np.arange(m)/m)
    return x
def den(x,prof,k=1.6,floor=.06):    # spectral gate against a noise profile
    n=1024;f,t,X=stft(x,SR,nperseg=n,noverlap=n*3//4);_,_,N=stft(prof,SR,nperseg=n,noverlap=n*3//4)
    mu=np.mean(np.abs(N),1,keepdims=True)+np.std(np.abs(N),1,keepdims=True)*k
    A=np.abs(X);m=np.clip((A-mu)/(A+1e-9),0,1)**.8
    from scipy.ndimage import uniform_filter
    m=np.maximum(uniform_filter(m,(3,3)),floor);_,y=istft(X*m,SR,nperseg=n,noverlap=n*3//4);return y[:len(x)]
def quiet(i,d=.25,limit=60):   # quietest stretch of a recording, for den()
    x=raw(i,0,limit);h=int(.05*SR);n=len(x)//h;e=np.array([np.mean(x[a*h:(a+1)*h]**2)+1e-14 for a in range(n)]);w=max(2,int(d/.05))
    if n<=w:return x*.0+1e-6
    s=np.convolve(np.log(e),np.ones(w),'valid');s[np.convolve(e,np.ones(w),'valid')<1e-12*w]=1e9;a=int(np.argmin(s));return x[a*h:(a+w)*h]
def cut(i,at,dur,gate=0,a=.006,b=.05,low=60,floor=.05):
    x=raw(i,max(0,at-.02),dur+.12)
    if gate:x=den(x,quiet(i),gate,floor)
    x=x[int(min(at,.02)*SR):][:int(dur*SR)]
    return fade(hp(x,low),a,b)
def vs(x,r):               # varispeed: r>1 is higher and shorter
    if abs(r-1)<1e-3:return x
    n=int(len(x)/r);X=x if r<=1 else lp(x,SR*.47/r,4)
    return np.interp(np.arange(n)*r,np.arange(len(X)),X) if r<1.02 and r>.98 else librosa.resample(np.asarray(X,dtype=np.float64),orig_sr=int(round(48000*r)),target_sr=48000,res_type='soxr_hq')
def rb(x,semi=0,time=1,formant=False):   # rubberband: pitch and length apart
    with tempfile.TemporaryDirectory() as d:
        sf.write(d+'/a.wav',np.asarray(x)/max(1,np.abs(x).max()*1.05),SR)
        subprocess.run(['ffmpeg','-v','error','-y','-i',d+'/a.wav','-af',f'rubberband=pitch={2**(semi/12)}:tempo={1/time}:formant={"preserved" if formant else "shifted"}:pitchq=quality:transients=smooth',d+'/b.wav'],check=True)
        return sf.read(d+'/b.wav')[0]
def bend(x,path):          # varispeed that follows a pitch path (multipliers)
    n=len(x);t=np.linspace(0,1,2000);r=np.interp(t,np.linspace(0,1,len(path)),path);pos=np.concatenate([[0],np.cumsum(1/r)]);total=pos[-1]/2000*n
    out=np.linspace(0,1,int(total));inv=np.interp(out,pos/pos[-1],np.linspace(0,1,len(pos)));return np.interp(inv*(n-1),np.arange(n),x)
_rng=np.random.default_rng(7)
def reseed(name): # the same clip always gets the same noise
    global _rng;_rng=np.random.default_rng(zlib.crc32(name.encode()))
def noise(d): return _rng.standard_normal(int(d*SR))
def ir(size,dark=5000,seed=1):
    r=np.random.default_rng(seed);n=int(size*SR);t=np.arange(n)/SR;y=r.standard_normal(n)*10**(-3*t/size);y=lp(y,dark);y=hp(y,250);y[:int(.004*SR)]=0
    return y/np.sqrt((y**2).sum())
def room(x,size=.5,wet=.2,dark=5000,tail=True):
    y=fftconvolve(x,ir(size,dark));y[:len(x)]+=0;o=np.zeros(len(y));o[:len(x)]=x
    return fade(o+y*wet,.001,size*.5) if tail else fade((o+y*wet)[:len(x)],.001,.02)
def mix(*L):               # (signal, seconds, gain)
    L=[l if isinstance(l,tuple) else (l,) for l in L];L=[(l+(0,1))[:3] if len(l)==1 else (l+(1,))[:3] for l in L]
    n=max(int(a*SR)+len(x) for x,a,g in L);o=np.zeros(n)
    for x,a,g in L:s=int(a*SR);o[s:s+len(x)]+=np.asarray(x)*g
    return o
def pk(x,v=1.): return np.asarray(x)/max(1e-9,np.abs(x).max())*v
def seq(x,times,gains=None,rates=None): return mix(*[(vs(x,rates[i] if rates else 1),t,gains[i] if gains else 1) for i,t in enumerate(times)])
def drive(x,k): return np.tanh(pk(x)*k)/np.tanh(k)
def phone(x):              # what a small speaker keeps, roughly A-weighted
    X=np.fft.rfft(x);f=np.maximum(np.fft.rfftfreq(len(x),1/SR),1);f2=f*f
    A=(12194**2*f2*f2)/((f2+20.6**2)*np.sqrt((f2+107.7**2)*(f2+737.9**2))*(f2+12194**2))*1.2589
    return np.fft.irfft(X*A/np.sqrt(1+(330/f)**6),len(x))
def loud(x,w=.12):         # loudest 120 ms, dB
    y=np.concatenate([phone(x),np.zeros(int(w*SR))]);c=np.cumsum(y*y);n=int(w*SR);return 10*np.log10(max(1e-12,(c[n:]-c[:-n]).max()/n))
def trim(x,db=-52):
    e=np.abs(x);m=e.max()*10**(db/20);k=np.where(e>m)[0];return x[max(0,k[0]-60):k[-1]+1] if len(k) else x
def level(x,target=-20,peak=.89):
    x=trim(np.asarray(x,float));x=x*10**((target-loud(x))/20)
    m=np.abs(x).max()
    if m>peak:           # soft knee, so short clicks lose a peak and not their body
        k=peak*.6;y=np.abs(x);o=np.where(y>k,k+(peak-k)*np.tanh((y-k)/(peak-k)),y);x=np.sign(x)*o
    return fade(x,.0008,.012)

def head(x,thr=.22,pre=.007):   # start an impact right where it is heard
    n=int(.003*SR);e=np.array([np.sqrt((x[i:i+n]**2).mean()) for i in range(0,max(1,len(x)-n),n)]);k=int(np.argmax(e>e.max()*thr))*n;a=max(0,k-int(pre*SR));return fade(x[a:],.003,.002) if a else x
