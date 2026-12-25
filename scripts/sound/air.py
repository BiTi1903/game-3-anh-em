# Quiet loops of real places. Each loop closes on itself: the last two seconds
# are blended into the first two, and a margin is kept on both sides so the
# player can loop inside the file (mp3 adds a little silence at the ends).
from sfx import *
def loop(x,L,fade_=2.):
    n=int(L*SR);m=int(fade_*SR);assert len(x)>=n+m,(len(x)/SR,L)
    y=x[:n].copy();t=np.linspace(0,np.pi/2,m);y[:m]=x[:m]*np.sin(t)+x[n:n+m]*np.cos(t);k=int(.25*SR);return np.concatenate([y[-k:],y,y[:k]])
def lay(d,*L):
    o=np.zeros(int(d*SR))
    for x,a,g in L:s=int(a*SR);e=min(len(o),s+len(x));o[s:e]+=x[:e-s]*g
    return o
def breeze(d,f=700,seed=3):
    r=np.random.default_rng(seed);n=r.standard_normal(int(d*SR));n=lp(hp(n,120),f);t=np.arange(len(n))/SR;return n/np.abs(n).max()*(.65+.35*np.sin(2*np.pi*t/7.3+1)*np.sin(2*np.pi*t/11.9))
def bird(i,a,d,g=1):x=raw(i,a,d);x=den(hp(x,1100),hp(quiet(i),1100),1.2,.04);return fade(pk(lp(x,9000)),.3,.6)
A={}
def waves():
    a=lp(hp(raw(388408),130),6500);b=lp(hp(raw(333923,2,20),130),6500);b*=np.sqrt((a**2).mean()/(b**2).mean());m=int(3*SR);t=np.linspace(0,np.pi/2,m)
    return np.concatenate([a[:-m],a[-m:]*np.cos(t)+b[:m]*np.sin(t),b[m:]])
A['beach']=(20,waves)
A['garden']=(24,lambda:lay(27,(bird(391277,0,9.5),.5,.5),(bird(414710,.4,6.3),11,.3),(bird(389739,0,8.5),16.5,.45),(breeze(27,900),0,.05)))
A['night']=(18,lambda:lay(21,(lp(hp(raw(253645,0,21),500),7000)/np.abs(raw(253645,0,21)).max(),0,1),(breeze(21,500,5),0,.05)))
A['sea']=(20,lambda:lay(23,(lp(hp(raw(239044,0,22.9),90),1300)/np.abs(raw(239044,0,22.9)).max(),0,.5),(breeze(23,260,9),0,.35)))
def level_(x): return x/np.sqrt((x**2).mean())
def ring(x,d):   # lengthen a steady recording by overlapping it with itself
    m=int(2*SR);t=np.linspace(0,np.pi/2,m);y=x.copy()
    while len(y)<d*SR:z=x.copy();z[:m]=y[-m:]*np.cos(t)+x[:m]*np.sin(t);y=np.concatenate([y[:-m],z])
    return y[:int(d*SR)]
def gusts(d,seed=11,top=1500):   # moving air: bands of noise that swell one after another
    r=np.random.default_rng(seed);n=int(d*SR);o=np.zeros(n);t=np.arange(n)/SR
    for k,f in enumerate(np.geomspace(170,top,7)):
        w=lp(hp(r.standard_normal(n),f*.75),f*1.35);w/=np.sqrt((w**2).mean());a,b=r.uniform(5,8),r.uniform(9,14)
        o+=w*(.35+.65*(.5+.5*np.sin(2*np.pi*(t/a+r.random())))*(.5+.5*np.sin(2*np.pi*(t/b+k*.07))))*(170/f)**.45
    return level_(o)
A['rain']=(16,lambda:np.tanh(level_(ring(lp(hp(raw(395415),160),7500),19))*.25))
A['storm']=(18,lambda:np.tanh((level_(ring(lp(hp(raw(395415),160),6000),21))+gusts(21)*.9)*.22))
A['snow']=(18,lambda:lay(21,(gusts(21,5,1900),0,1)))
A['fire']=(18,lambda:lay(21,(np.tanh(level_(ring(lp(hp(raw(370938),70),6500),21))*.3),0,1),(breeze(21,240,4),0,.35)))
