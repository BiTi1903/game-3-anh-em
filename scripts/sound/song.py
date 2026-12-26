# The lobby song, our own tune. Eight parts of eight bars that can follow each
# other in any order, so that a small download plays for minutes without
# repeating itself the same way. The player overlaps the tail of one part with
# the start of the next. An old upright piano with the felt down, a double bass,
# a harp, a soft pad and very light percussion.
from fx import *
BPM=72;BEAT=60/BPM;BARS=8;LENGTH=BARS*4*BEAT;TAIL=2.6
# ---- players: midi note, loudness 0 to 1, seconds. Each returns a mono note.
UPRIGHT={51:(83127,155.7),54:(83132,185.2),57:(83116,220.6),60:(83122,262.3),66:(83133,370.6),75:(83129,622.7),81:(83118,882.5),84:(83124,1050.)}
hz=lambda m:440*2**((m-69)/12)
def pitch_of(i,guess):   # the old piano is a little out of tune, so measure each string
    x=raw(i,.08,1.2);n=2**18;X=np.abs(np.fft.rfft(x*np.hanning(len(x)),n));f=np.fft.rfftfreq(n,1/SR);k=(f>guess*.97)&(f<guess*1.03);return float(f[k][np.argmax(X[k])])
_tuned={}
def upright(m,vel,d):
    k=min(UPRIGHT,key=lambda n:abs(n-m));i,guess=UPRIGHT[k]
    if k not in _tuned:_tuned[k]=pitch_of(i,guess)
    r=hz(m)/_tuned[k];x=vs(raw(i,0,(d+.5)*r+.1),r)[:int((d+.45)*SR)];x=x/np.abs(raw(i,0,1.5)).max()
    x=lp(lp(x,1800+3600*vel,1),4800+3200*vel);return fade(bell(x,3000,6,.6),.007,.42)*vel
BASS={33:383551,36:383569,38:383575,40:383682,41:383690,43:383706}
def double_bass(m,vel,d):
    x=raw(BASS[m],0,d+.3);x=x/np.abs(raw(BASS[m],0,1.5)).max();x=lp(bell(hp(x,34),110,-2,.8),1100);return fade(x[:int((d+.2)*SR)],.004,.18)*vel
def harp(m,vel,d): return lp(play('Harp',m,d+1.2),3600+4200*vel)*vel
def mallet(m,vel,d): return lp(play('Marimba',m,d+.5),2400)*vel
def pad(ms,d,top=900):   # slow strings made of a few detuned waves
    n=int((d+1.4)*SR);t=np.arange(n)/SR;L=np.zeros(n);R=np.zeros(n)
    for j,m in enumerate(ms):
        for k,(cents,side) in enumerate(((-5,.2),(4,.8),(0,.5))):
            f=hz(m)*2**(cents/1200);p=2*np.pi*(f*t+.0009*f*np.sin(2*np.pi*(.17+.05*k)*t+j)+.31*(3*j+k));w=np.sin(p)+.28*np.sin(2*p)+.12*np.sin(3*p);L+=w*(1-side);R+=w*side
    e=np.minimum(1,t/1.3)*np.clip((d+1.4-t)/1.5,0,1);e=e*e*(3-2*e);return np.stack([lp(L*e,top),lp(R*e,top)])/len(ms)/3
def thump(vel):
    t=np.arange(int(.22*SR))/SR;return fade(np.sin(2*np.pi*(46*t+30*(1-np.exp(-t*38))/38))*np.exp(-t*15),.004,.05)*vel
def egg(vel,i=0): return hp(lp(pk(raw((388685,388687,388690)[i%3],0,.16)),7500),2200)*np.exp(-np.arange(int(.16*SR))[:int(.16*SR)]/SR*16)*vel
def knock(vel): return lp(hp(pk(raw(406278,0,.12)),300),2600)*vel
# ---- the desk
def glue(x,ratio=2.4,under=9):   # a slow compressor that rounds off the loud downbeats
    e=np.sqrt(np.convolve((x**2).mean(0),np.ones(int(.03*SR))/int(.03*SR),'same')+1e-9);step=int(.005*SR);e=20*np.log10(e[::step]);top=np.percentile(e,97)-under
    want=np.minimum(0,(top-e)*(1-1/ratio));g=np.empty_like(want);now=0.
    for i,w in enumerate(want):now+=(w-now)*(.35 if w<now else .018);g[i]=now
    return x*10**(np.interp(np.arange(x.shape[1]),np.arange(len(g))*step,g)/20)
class Desk:
    def __init__(self,seed):n=int((LENGTH+TAIL)*SR);self.dry=np.zeros((2,n));self.wet=np.zeros((2,n));self.r=np.random.default_rng(seed)
    def put(self,x,beat,pan=.5,send=.2,loose=.007):   # beat counts from the start of the part
        swing=.07 if abs(beat*4%2-1)<1e-6 else 0      # late off-sixteenths
        s=max(0,int(((beat+swing)*BEAT+(self.r.uniform(-loose,loose) if beat else 0))*SR));x=np.atleast_2d(x);x=np.stack([x[0]*np.cos(pan*np.pi/2),x[0]*np.sin(pan*np.pi/2)])*1.2 if len(x)==1 else x
        n=min(x.shape[1],self.dry.shape[1]-s);self.dry[:,s:s+n]+=x[:,:n];self.wet[:,s:s+n]+=x[:,:n]*send
    def out(self):
        n=self.dry.shape[1];o=self.dry+np.stack([fftconvolve(self.wet[c],ir(1.9,3800,21+c))[:n] for c in (0,1)])
        o=glue(np.stack([lp(hp(c,42),8200,1) for c in o]));m=int(1.1*SR);o[:,-m:]*=.5+.5*np.cos(np.pi*np.arange(m)/m);return o
# ---- the tune
F9,E7,D9,C9,C69,A7,A9,G13,G6,CE=((41,(57,60,64,67)),(40,(55,59,62,64)),(38,(53,57,60,64)),(36,(52,55,59,62)),(36,(52,55,57,62)),(33,(55,60,64,67)),(33,(55,59,60,64)),(43,(53,57,60,64)),(43,(55,59,62,64)),(40,(55,60,62,67)))
VERSE=[(0,4,F9),(4,4,E7),(8,4,D9),(12,4,C9),(16,4,F9),(20,2,E7),(22,2,A7),(24,2,D9),(26,2,G13),(28,4,C69)]
CHORUS=[(0,4,A9),(4,4,F9),(8,4,C9),(12,4,G6),(16,4,A9),(20,4,F9),(24,4,D9),(28,4,G13)]
QUIET=[(0,4,F9),(4,4,CE),(8,4,D9),(12,4,A7),(16,4,F9),(20,4,CE),(24,4,D9),(28,4,G13)]
STROLL=[(0,4,C9),(4,4,A9),(8,4,D9),(12,4,G13),(16,4,E7),(20,4,A7),(24,2,D9),(26,2,G13),(28,4,C69)]
CLIMB=[(0,4,F9),(4,4,G6),(8,4,E7),(12,4,A9),(16,4,D9),(20,4,E7),(24,4,F9),(28,4,G13)]
ALONE=[(0,4,C9),(4,4,F9),(8,4,C9),(12,4,G6),(16,4,A9),(20,4,F9),(24,4,D9),(28,4,G13)]
ROUND=[(0,4,D9),(4,4,G13),(8,4,C9),(12,4,A7),(16,4,D9),(20,4,G13),(24,4,C69),(28,2,E7),(30,2,A7)]
SONG1=[(1,69,.5),(1.5,72,.5),(2,76,1.75),(4,74,.75),(4.75,76,.25),(5,71,2.5),(9,69,.5),(9.5,72,.5),(10,74,1.25),(11.25,76,.5),(12,74,.5),(12.5,71,.5),(13,67,2.5),(17,69,.5),(17.5,72,.5),(18,76,1),(19,79,1),(20,79,.75),(20.75,76,.75),(21.5,74,.5),(22,72,1.75),(24,69,1),(25,72,.5),(25.5,74,.5),(26,76,1),(27,74,1),(28,72,3)]
SONG2=[(1,76,.5),(1.5,79,.5),(2,81,1.5),(3.5,79,.5),(4,76,.5),(4.5,74,2),(9,72,.5),(9.5,74,.5),(10,76,1.5),(12,79,.75),(12.75,76,.25),(13,74,2),(17,76,.5),(17.5,79,.5),(18,84,1.25),(19.25,83,.5),(20,79,1.5),(22,76,1),(23,72,1),(24,74,1),(25,76,.5),(25.5,74,.5),(26,72,1),(27,69,1),(28,67,3)]
SONG3=[(0,76,1.5),(1.5,79,.5),(2,83,1.5),(4,81,1),(5,79,.5),(5.5,76,2),(8,74,1),(9,76,.5),(9.5,79,1.5),(12,74,2.5),(16,76,1.5),(17.5,79,.5),(18,83,1),(19,84,1),(20,81,1.5),(21.5,79,.5),(22,76,1.5),(24,77,1),(25,76,.5),(25.5,74,.5),(26,72,1.5),(28,74,1.5),(29.5,72,.5),(30,69,1.5)]
SONG4=[(2,84,1),(3,79,1),(6,76,1.5),(10,81,1),(11,77,1),(14,76,1.5),(18,84,.5),(18.5,88,1.5),(22,79,1.5),(25,77,.5),(25.5,81,.5),(26,84,1.5),(29,81,1),(30,79,1.5)]
SONG5=[(.5,67,.5),(1,72,.5),(1.5,74,.5),(2,76,1.5),(4.5,76,.5),(5,79,.5),(5.5,76,.5),(6,72,1.5),(8.5,69,.5),(9,72,.5),(9.5,74,.5),(10,77,1.5),(12.5,76,.5),(13,74,.5),(13.5,69,.5),(14,74,1.5),(16.5,71,.5),(17,74,.5),(17.5,76,.5),(18,79,1.5),(20.5,81,.5),(21,79,.5),(21.5,76,.5),(22,72,1.5),(24.5,74,.5),(25,77,.75),(26,76,.5),(26.5,74,.5),(27,72,1),(28,67,3)]
SONG6=[(0,81,1.5),(1.5,79,.5),(2,76,2),(4,79,1.5),(5.5,76,.5),(6,74,2),(8,74,.5),(8.5,76,.5),(9,79,1.5),(10.5,83,1.5),(12,84,1),(13,83,.5),(13.5,79,.5),(14,76,2),(16,77,1.5),(17.5,76,.5),(18,74,2),(20,79,1.5),(21.5,76,.5),(22,71,2),(24,72,.5),(24.5,76,.5),(25,79,1),(26,81,2),(28,79,1.5),(29.5,76,.5),(30,74,1.5)]
SONG7=[(1,79,1),(2,76,2),(6,72,.5),(6.5,76,.5),(7,81,2),(10,79,1),(11,74,1),(12,71,3),(17,76,1),(18,79,1),(19,83,2),(22,81,1),(23,76,2),(26,74,1),(27,72,1),(28,69,1),(29,74,2.5)]
SONG8=[(0,77,.5),(.5,81,.5),(1,84,1.5),(3,81,.5),(3.5,79,.5),(4,81,1.5),(5.5,79,.5),(6,76,1.5),(8,76,.5),(8.5,79,.5),(9,83,1.5),(11,79,.5),(11.5,76,.5),(12,79,1.5),(13.5,76,.5),(14,72,1.5),(16,74,.5),(16.5,77,.5),(17,81,1.5),(19,79,.5),(19.5,77,.5),(20,76,1.5),(21.5,74,.5),(22,69,1.5),(24,72,.5),(24.5,76,.5),(25,79,2.5),(28,83,1),(29,81,1),(30,79,1.5)]
def comp(d,chords,vel=.4,rolled=.024,again=True):
    for at,n,(_,v) in chords:
        for j,m in enumerate(v):d.put(upright(m,vel*(.92+.05*j),n*BEAT*.96)*.55,at+j*rolled/BEAT,.36+.06*j,.2)
        if again and n==4:
            for j,m in enumerate(v[1:]):d.put(upright(m,vel*.6,1.3*BEAT)*.55,at+2.5+j*rolled/BEAT,.4+.06*j,.16)
def walk(d,chords,vel=.54):
    for at,n,(b,_) in chords:
        d.put(double_bass(b,vel,n*BEAT*(.6 if n==4 else .9)),at,.5,.03)
        if n==4:d.put(double_bass(b,vel*.7,1.1*BEAT),at+2.5,.5,.03)
def sing(d,notes,who,vel,gain,pan=.58,send=.3):
    for at,m,n in notes:d.put(who(m,vel*(1.06 if at%1==0 else .92),n*BEAT)*gain,at,pan,send)
def beat(d,vel=1,knocks=True,first=0):
    for bar in range(first,8):
        d.put(thump(.3*vel),bar*4,.5,.02);d.put(thump(.2*vel),bar*4+2.5,.5,.02)
        for k in (1,3):
            if knocks:d.put(knock(.15*vel),bar*4+k,.45,.25)
        for k in range(8):d.put(egg(.4*vel*(1 if k%2 else .55),bar+k),bar*4+k*.5,.66,.08)
def strings(d,chords,g):
    for at,n,(_,v) in chords:d.put(pad([m for m in v[:3]]+[v[0]-12],n*BEAT)*g,at,send=.25,loose=0)
def ripple(d,chords,vel):   # broken chords on the harp
    for at,n,(_,v) in chords:
        up=[v[0]+12,v[1]+12,v[2]+12,v[3]+12,v[2]+12,v[1]+12]
        for k in range(int(n*2)):
            if k%8 not in (0,7):d.put(harp(up[(k-1)%6],vel*(1 if k%2 else .8),.8),at+k*.5,.3+.05*(k%4),.34)
def one():
    d=Desk(1);comp(d,VERSE);walk(d,VERSE);strings(d,VERSE,.25);sing(d,SONG1,upright,.6,.72);beat(d,.6,False,4)
    for j,m in enumerate((79,81,86,91)):d.put(harp(m,.2,1.2),30+j*.25,.35,.4)
    return d
def two():
    d=Desk(2);comp(d,VERSE,.37);walk(d,VERSE);strings(d,VERSE,.27);sing(d,SONG2,harp,.44,.95,.42,.34);beat(d)
    for at,m in ((6,67),(6.5,71),(7,74),(14.5,67),(15,71),(22.5,64),(31,67),(31.5,72)):d.put(mallet(m,.2,.4),at,.68,.3)
    return d
def three():
    d=Desk(3);comp(d,CHORUS,.36,again=False);walk(d,CHORUS);strings(d,CHORUS,.3);ripple(d,CHORUS,.2);sing(d,SONG3,upright,.62,.75);beat(d);return d
def four():
    d=Desk(4);comp(d,QUIET,.34,.05,False);strings(d,QUIET,.32);sing(d,SONG4,harp,.42,1.1,.45,.45)
    for at,n,(b,_) in QUIET:d.put(double_bass(b,.45,n*BEAT*.9),at,.5,.03)
    return d
def five():    # a stroll: the marimba sings and the harp answers
    d=Desk(5);comp(d,STROLL,.36);walk(d,STROLL);strings(d,STROLL,.24);sing(d,SONG5,mallet,.5,1.,.58,.36);beat(d,.8)
    for at,m in ((3,84),(3.25,88),(7,83),(7.25,84),(11,81),(11.25,84),(15,79),(15.25,81),(19,83),(19.25,86),(23,84),(23.25,88),(30,79),(30.25,84),(30.5,88)):d.put(harp(m,.26,1.2),at,.36,.4)
    return d
def six():     # the widest one
    d=Desk(6);comp(d,CLIMB,.36,again=False);walk(d,CLIMB);strings(d,CLIMB,.31);ripple(d,CLIMB,.17);sing(d,SONG6,upright,.6,.74);beat(d,.6,False);return d
def seven():   # the piano alone, late in the evening
    d=Desk(7);comp(d,ALONE,.36,.06,False);strings(d,ALONE,.2);sing(d,SONG7,upright,.5,.86,.55,.42)
    for at,n,(b,_) in ALONE:d.put(upright(b+12,.34,n*BEAT)*.6,at,.4,.25)
    return d
def eight():   # the harp goes round, the marimba keeps it company
    d=Desk(8);comp(d,ROUND,.35);walk(d,ROUND);strings(d,ROUND,.26);sing(d,SONG8,harp,.44,.95,.44,.34);beat(d,.9)
    for bar in range(0,7,2):
        for k,m in enumerate((60,64,67)):d.put(mallet(m,.17,.4),bar*4+6.5+k*.5,.7,.3)
    return d
PARTS={'1':one,'2':two,'3':three,'4':four,'5':five,'6':six,'7':seven,'8':eight};CALM='47'
def part(k):   # stereo, all parts equally loud
    x=PARTS[k]().out();y=phone(x.mean(0));return x*10**((-33-10*np.log10((y**2).mean()))/20)
