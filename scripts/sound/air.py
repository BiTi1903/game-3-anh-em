# The steady air of real places. Nothing in it stands out, because the player
# hears it again and again: calls, gusts and drops are in wild.py. Each loop
# closes on itself: the last two seconds are blended into the first two, and a
# margin is kept on both sides so the player can loop inside the file (mp3 adds
# a little silence at the ends). A place is (seconds, loudness, sound).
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
A={}
def waves():
    a=lp(hp(raw(388408),130),6500);b=lp(hp(raw(333923,2,20),130),6500);b*=np.sqrt((a**2).mean()/(b**2).mean());m=int(3*SR);t=np.linspace(0,np.pi/2,m)
    return np.concatenate([a[:-m],a[-m:]*np.cos(t)+b[:m]*np.sin(t),b[m:]])
A['beach']=(20,-39,waves)
A['garden']=(16,-47,lambda:lay(19,(level_(ring(lp(hp(raw(390849),160),2600),19)),0,1),(level_(breeze(19,700)),0,.8)))
def chorus():   # one meadow laid over itself at three speeds: a field, and no single cricket to count
    x=lp(hp(raw(253645,0,21),900),6000);return lay(21,*[(level_(ring(np.roll(vs(x,r),int(k*SR)),21)),0,g) for r,k,g in ((.9,0,1),(1.,6.3,.7),(1.08,12.1,.6))],(level_(breeze(21,500,5)),0,.5))
A['night']=(18,-47,chorus)
A['sea']=(20,-40,lambda:lay(23,(lp(hp(raw(239044,0,22.9),90),1300)/np.abs(raw(239044,0,22.9)).max(),0,.5),(breeze(23,260,9),0,.35)))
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
A['rain']=(16,-39,lambda:np.tanh(level_(ring(lp(hp(raw(395415),160),7500),19))*.25))
A['storm']=(18,-37,lambda:np.tanh((level_(ring(lp(hp(raw(395415),160),6000),21))+gusts(21)*.9)*.22))
A['snow']=(18,-44,lambda:gusts(21,5,1300))
A['gale']=(18,-37,lambda:gusts(21,8,1900))
A['fire']=(18,-40,lambda:lay(21,(np.tanh(level_(ring(lp(hp(raw(370938),70),6500),21))*.3),0,1),(breeze(21,240,4),0,.35)))
