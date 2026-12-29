# Tổ Ấm: one horn for each vehicle. The rarer the vehicle, the richer its horn:
# a bell or a squeeze (0), a beep (1), a pair of notes (2), a chord or a figure of
# its own (3), a whole call with a hall around it (4). No recording is used here.
import numpy as np
from scipy.signal import butter,fftconvolve,sosfiltfilt
from cars import SR,ends,engine,high,low,path
F={}
CALLS=set()            # the long ones, in a pack of their own
def fx(name,db,*takes): F[name]=(db,takes)
def call(name,db,*takes): fx(name,db,*takes);CALLS.add(name)
def clock(d): return np.arange(int(d*SR))/SR
def hz(m): return 440*2**((m-69)/12)
def mix(*parts):       # (sound, second, loudness)
    y=np.zeros(max(int(at*SR)+len(x) for x,at,_ in parts))
    for x,at,g in parts:a=int(at*SR);y[a:a+len(x)]+=g*x
    return y
def peak(x,f,db,w=.6): # a smooth bump in the spectrum, w in octaves
    q=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(np.fft.rfft(x)*10**(db/20*np.exp(-.5*(np.log2(np.maximum(q,1)/f)/w)**2)),len(x))
def shape(x,a,b):      # in and out without a click
    n,m=max(2,int(a*SR)),max(2,int(b*SR));x=x.copy();x[:n]*=np.sin(np.linspace(0,np.pi/2,n))**2;x[-m:]*=np.cos(np.linspace(0,np.pi/2,m))**2;return x
def tone(f,d,dark=1.,top=6500,bend=None,shake=0,rate=5.5,seed=1):
    # A steady voice of many partials; `dark` is how fast they fade upwards.
    t=clock(d);g=np.random.default_rng(seed);f=f*(path(bend,len(t)) if bend else 1)*(1+shake*np.sin(2*np.pi*rate*t)*np.minimum(1,t*4));ph=2*np.pi*np.cumsum(np.broadcast_to(f,t.shape))/SR
    x=np.zeros(len(t));base=float(np.mean(f))
    for k in range(1,int(min(48,top/base))+1):x+=np.sin(k*ph+g.uniform(0,6.28))/k**dark
    return x/np.abs(x).max()
def disc(f,d,seed=1,bright=0,a=.012,b=.05):  # the electric horn behind a grille
    x=np.tanh(1.6*tone(f,d,.55,7000,seed=seed));x=high(peak(peak(x,f*2.1,5),2700,7+bright,.45),180);return shape(low(x,6500),a,b)/np.abs(x).max()
def pair(f,g,d,**o): return disc(f,d,1,**o)+.9*disc(g,d,2,**o)
def air(f,d,seed=1,a=.05,b=.16):   # a trumpet blown by compressed air
    t=clock(d);x=tone(f,d,.8,5500,[(0,.955),(min(.09,d*.4),1.004),(min(.16,d*.75),1),(d,.994)],seed=seed);n=high(low(np.random.default_rng(seed).standard_normal(len(t)),3500),700)
    return shape(peak(np.tanh(1.8*x),1100,5,.7)+.05*n,a,b)/1.6
def brass(f,d,seed=1,a=.045,b=.12):   # it opens up as it is blown
    t=clock(d);soft,loud=tone(f,d,1.9,5000,[(0,.985),(.05,1),(d,1)],.0035,seed=seed),tone(f,d,.95,7000,[(0,.985),(.05,1),(d,1)],.0035,seed=seed);k=path([(0,0),(.08,1),(.2,.62),(max(d,.21),.5)],len(t))
    return shape(peak(soft*(1-k)+loud*k,1300,4),a,b)
def bell(f,d,parts=((1,1,1),(2.76,.55,1.7),(5.4,.3,2.9),(8.9,.14,4.5)),fall=5.):
    t=clock(d);x=sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-fall*q*t) for r,a,q in parts if f*r<15000);return shape(x/np.abs(x).max(),.0008,min(.08,d/3))
def glass(f,d,fall=3.4): return bell(f,d,((1,1,1),(1.003,.6,1),(2.01,.3,1.8),(3.98,.2,2.6),(6.7,.08,4)),fall)
def bulb(f,d,seed=1,nasal=1150):   # a rubber bulb behind a reed
    t=clock(d);x=tone(f,d,.35,6000,[(0,.86),(.035,1.03),(d*.6,1),(d,.8)],seed=seed);x=peak(peak(x,nasal,12,.35),nasal*2.6,6,.3);n=high(np.random.default_rng(seed).standard_normal(len(t)),1500)
    return shape(x/np.abs(x).max()+.05*n*np.exp(-t*14),.012,d*.35)
def beep(f,d,dark=1.6): return shape(tone(f,d,dark,7000),.006,.03)
def pad(f,d,a=.12,b=.4,seed=1):   # three voices a little apart, slowly beating
    return shape(sum(tone(f*c,d,1.5,5000,seed=seed*3+i) for i,c in enumerate((.996,1,1.0045)))/2.2,a,b)
def chord(voice,notes,d,**o): return sum(voice(hz(m),d,seed=i+1,**o) for i,m in enumerate(notes))/len(notes)**.6
def hall(x,size=1.,wet=.22,dark=4500):   # an echo from the houses around
    n=int(size*SR);g=np.random.default_rng(9);h=low(high(g.standard_normal(n)*10**(-3*np.arange(n)/n),250),dark);h/=np.sqrt((h*h).sum());y=fftconvolve(x,h);y[:len(x)]+=x/wet;return y*wet
def done(x,b=.12): return ends(high(x,70),.002,b)
def ring(f,times,d=.9,**o): return mix(*[(bell(f,d,**o),t,g) for t,g in times])

# 0: something small under the thumb
fx('h.bicycle',-25,lambda:done(ring(2350,[(i*.045,.8) for i in range(5)]+[(.42+i*.045,1) for i in range(5)],.7)))
fx('h.trike',-25,lambda:done(mix((bulb(620,.17,1,1500),0,.9),(bulb(700,.2,2,1500),.24,1))))
fx('h.kickscooter',-26,lambda:done(ring(3100,[(0,1)],.9,fall=4)))
def whistled():
    t=clock(.72);f=path([(0,1500),(.16,2250),(.27,2300),(.31,1550),(.5,2050),(.72,1350)],len(t));x=np.sin(2*np.pi*np.cumsum(f)/SR)*path([(0,0),(.05,.9),(.24,1),(.29,.06),(.35,1),(.55,.8),(.72,0)],len(t));n=high(np.random.default_rng(3).standard_normal(len(t)),1400)
    return done(x+.035*low(n,5000)*np.abs(x))
fx('h.skateboard',-27,whistled)
# 1: one plain beep, each in its own voice
fx('h.ebike',-27,lambda:done(mix((beep(1760,.09),0,1),(beep(1760,.09),.14,1),(beep(2093,.16),.28,1))))
fx('h.tandem',-25,lambda:done(mix((ring(2093,[(i*.05,1) for i in range(4)],.6),0,1),(ring(2637,[(i*.05,1) for i in range(4)],.8),.34,1))))
fx('h.scooter',-25,lambda:done(mix((disc(466,.11,1,2),0,1),(disc(466,.22,1,2),.17,1))))
fx('h.xemay',-25,lambda:done(mix((peak(disc(392,.12,3),900,8),0,.9),(peak(disc(392,.12,3),900,8),.18,.9),(peak(disc(392,.3,3),900,8),.36,1))))
fx('h.xichlo',-25,lambda:done(mix((bell(1480,.5,fall=9),0,1),(bell(1480,.5,fall=9),.16,.8),(bell(1480,.9,fall=6),.32,1),(bell(1110,.9,fall=6),.32,.4))))
# 2: two notes
fx('h.sportbike',-24,lambda:done(mix((pair(554,698,.1,bright=3),0,1),(pair(554,698,.34,bright=3),.16,1))))
fx('h.foodcart',-24,lambda:done(mix((bulb(330,.2,1,900),0,1),(bulb(247,.34,2,800),.25,1))))
fx('h.tuktuk',-24,lambda:done(mix((bulb(208,.15,3,700),0,1),(bulb(208,.15,4,700),.19,1),(bulb(277,.32,5,850),.38,1))))
fx('h.golfcart',-26,lambda:done(mix((glass(1047,.8,5),0,1),(beep(1047,.12,2),0,.35),(glass(784,1.,4.5),.2,1),(beep(784,.18,2),.2,.35)),.3))
fx('h.car',-25,lambda:done(mix((pair(587,740,.12),0,1),(pair(587,740,.2),.18,1))))
fx('h.pickup',-23,lambda:done(pair(349,440,.55)))
fx('h.tractor',-23,lambda:done(np.tanh(2*(disc(147,.75,4,b=.12)+.6*disc(175,.75,5,b=.12)))*(1+.22*np.sin(2*np.pi*23*clock(.75)))))
# 3: a chord, or a figure everybody knows it by
fx('h.jeep',-23,lambda:done(hall(mix((pair(311,392,.13),0,1),(pair(311,392,.13),.19,1),(pair(311,392,.5),.38,1)),.5,.14)))
def firetruck():       # two tones in turn, then the air horn
    x=mix(*[(shape(np.tanh(1.5*tone(f,.33,.8,5000,seed=i)),.02,.04),i*.31,.7) for i,f in enumerate((440,587,440,587))],(chord(air,(46,53,58),.62),1.18,1));return done(hall(x,.7,.16),.2)
fx('h.firetruck',-23,firetruck)
fx('h.digger',-23,lambda:done(mix((beep(1150,.16,1.2),0,.55),(beep(1150,.16,1.2),.27,.55),(chord(air,(41,48),.5),.54,1))))
fx('h.camper',-24,lambda:done(hall(mix(*[(disc(hz(m),d,1,a=.01)+.6*disc(hz(m-5),d,2),t,1) for m,t,d in ((67,0,.13),(67,.16,.13),(72,.32,.13),(76,.48,.42))]),.6,.16),.2))
def ahooga():          # a hand turned klaxon
    d=1.15;t=clock(d);f=path([(0,150),(.13,330),(.3,345),(.36,470),(.62,455),(d,130)],len(t));x=np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*.4
    x=low(np.cumsum(x-x.mean())/60+x,5200)+.3*np.sin(2*np.pi*np.cumsum(f*2)/SR);return done(hall(peak(peak(x,820,9,.4),2100,8,.35)*path([(0,0),(.08,.8),(.3,.7),(.4,1),(.7,.9),(d,0)],len(t)),.5,.12))
fx('h.hotrod',-23,ahooga)
fx('h.convertible',-24,lambda:done(hall(mix((chord(disc,(65,69,72),.14),0,1),(chord(disc,(65,69,72,77),.55,b=.1),.22,1)),.7,.18),.25))
fx('h.bus',-22,lambda:done(hall(mix((chord(air,(43,50,55),.24),0,.9),(chord(air,(43,50,55,59),.8),.33,1)),.8,.18),.25))
fx('h.hbumper',-26,lambda:done(mix(*[(beep(hz(m),.075,1.1),i*.075,.8) for i,m in enumerate((72,79,84,79,84,91))],(np.sign(np.sin(2*np.pi*118*clock(.26)))*shape(np.ones(int(.26*SR)),.01,.08)*.35,.48,1))))
fx('h.gcloud',-26,lambda:done(hall(mix(*[(glass(hz(m),1.1,3.6),i*.11,.8) for i,m in enumerate((79,83,86,90))],(pad(hz(67),1.1),0,.45)),1.,.3,6000),.5))
# 4: a call of its own, with a hall around it
call('h.racecar',-22,lambda:done(hall(mix((chord(air,(62,69,74),.11,a=.02,b=.05),0,.9),(chord(air,(62,69,74),.11,a=.02,b=.05),.15,.9),(chord(air,(64,71,76),.11,a=.02,b=.05),.3,.9),(chord(air,(66,73,78),.62),.45,1)),.8,.2),.3))
call('h.carriage',-24,lambda:done(hall(mix(*[(brass(hz(m),d),t,.8) for m,t,d in ((67,0,.14),(72,.16,.14),(76,.32,.14),(79,.48,.62))],(chord(brass,(60,64,72),.62),.48,.5),*[(glass(hz(m),1.,4),.5+i*.07,.35) for i,m in enumerate((84,88,91,96,100))]),1.1,.24),.5))
def sleigh():          # the refrain of "Jingle Bells" (1857) over the harness
    g=np.random.default_rng(6);tune=[(76,0),(76,.2),(76,.4),(76,.8),(79,1.),(72,1.2),(74,1.5),(76,1.6)]
    return done(hall(mix(*[(glass(hz(m+12),.9,4.5),t,.9) for m,t in tune],*[(bell(g.uniform(4200,5400),.14,fall=18),i*.1+g.uniform(0,.012),.22 if i%2 else .32) for i in range(18)]),.9,.22,7000),.5)
call('h.sleigh',-26,sleigh)
call('h.airballoon',-23,lambda:done(hall(mix((chord(brass,(48,55,60),.5,a=.09,b=.2),0,.9),(chord(brass,(53,60,65,69),1.,a=.09,b=.4),.5,1)),1.3,.28,3500),.6))
def rotor():           # two whoops, cut by the blades
    x=mix(*[(shape(np.tanh(1.7*tone(520,.5,.8,6000,[(0,.72),(.4,1.5),(.5,1.55)],seed=i)),.02,.06),i*.56,.9) for i in (0,1)],(chord(air,(57,64),.5),1.12,1));t=np.arange(len(x))/SR;return done(hall(x*(1-.35*(np.sin(2*np.pi*15*t)>.3)),.7,.18),.3)
call('h.helicopter',-23,rotor)
def steam():           # a steam whistle of three pipes
    d=1.15;t=clock(d);n=low(high(np.random.default_rng(8).standard_normal(len(t)),900),5000);v=path([(0,.88),(.12,1),(.75,1),(.95,.97),(d,.86)],len(t))
    x=sum(np.sin(2*np.pi*np.cumsum(hz(m)*v)/SR)+.3*np.sin(6*np.pi*np.cumsum(hz(m)*v)/SR) for m in (69,73,76,81))/3+.13*n;return done(hall(mix((shape(x[:int(.2*SR)],.03,.06),0,.8),(shape(x,.05,.3),.27,1)),1.,.24),.5)
call('h.biplane',-24,steam)
call('h.coralgt',-23,lambda:done(hall(mix((chord(disc,(64,71),.13),0,.8),(chord(disc,(66,73),.13),.16,.8),(chord(disc,(68,71,76),.6,b=.14),.32,1),*[(glass(hz(m),.8,5),.34+i*.06,.25) for i,m in enumerate((88,92,95))]),.9,.22),.4))
def conch():           # a shell blown over the surf
    d=1.25;x=tone(233,d,1.5,3200,[(0,.8),(.2,1),(.6,1),(.72,1.335),(d,1.33)],.006);n=low(high(np.random.default_rng(5).standard_normal(len(x)),500),3000)*path([(0,.1),(.7,1),(d,.2)],len(x))
    return done(hall(mix((shape(peak(x,700,7),.09,.3),0,1),(shape(tone(466,.55,1.6,4000,[(0,.99),(.06,1),(.55,1)],.006),.08,.25),.7,.5),(n,0,.07)),1.2,.28,4000),.6)
call('h.tide',-23,conch)
call('h.auroragt',-24,lambda:done(hall(mix(*[(shape(tone(hz(m),.3,1.3,7000,seed=i),.008,.2),i*.075,.6) for i,m in enumerate((69,73,76,80,81,85,88))],(chord(pad,(57,64,69,73),1.1),.4,.9)),1.1,.28,6500),.6))
def panther():         # two stabs and a chord with a growl under it
    v=chord(disc,(50,57,62,65),.95,b=.2);t=clock(.95);growl=engine(.95,[(0,1500),(.3,3400),(.95,1800)],[(0,.5),(.3,1),(.95,.2)],12,[(140,2.2,1),(420,2.4,.7)],5,.2,3);growl/=np.abs(growl).max()
    return done(hall(mix((chord(disc,(50,57,62),.11),0,.95),(chord(disc,(50,57,62),.11),.17,.95),(v*(1+.12*np.sin(2*np.pi*29*t))+.4*shape(growl,.05,.3),.34,1)),1.,.2),.4)
call('h.panthergt',-22,panther)
call('h.neptunegt',-22,lambda:done(hall(mix((chord(air,(41,48,53),.5,a=.09),0,.9),(chord(air,(46,53,58,62),1.05,a=.09,b=.35),.52,1),*[(glass(hz(m),1.,4),.62+i*.065,.3) for i,m in enumerate((70,74,77,82,86,89,94))]),1.4,.28,4200),.7))
def limo():            # a fanfare for an emperor
    lead=[(67,0,.13),(67,.15,.13),(67,.3,.13),(72,.45,.36),(71,.83,.13),(72,.98,.13),(76,1.13,.85)]
    return done(hall(mix(*[(brass(hz(m),d),t,.8) for m,t,d in lead],*[(brass(hz(m-5 if m!=71 else 62),d,2),t,.45) for m,t,d in lead],(chord(brass,(48,55,60),.36),.45,.55),(chord(brass,(48,55,60,67),.85,b=.3),1.13,.8),*[(low(tone(65.4,.5,2,500)*np.exp(-9*clock(.5)),300),t,.9) for t in (.45,1.13)],(glass(hz(96),.9,4),1.16,.25)),1.4,.26),.7)
call('h.royallimo',-22,limo)
call('h.diamondgt',-24,lambda:done(hall(mix((chord(disc,(68,75),.1),0,.45),(chord(disc,(68,72,75,80),.6,b=.2),.15,.6),*[(glass(hz(m),1.3,3.2),.12+i*.07,.55) for i,m in enumerate((80,84,87,91,92,96,99,103))],(chord(pad,(68,75,80),1.1),.2,.35)),1.3,.3,8000),.7))
def dragon():          # a roar that ends in war horns
    d=1.15;t=clock(d);g=np.random.default_rng(12);f=path([(0,95),(.25,165),(.6,150),(d,70)],len(t));rough=1+.6*low(g.standard_normal(len(t)),45)/.045*.08;ph=np.cumsum(f*(1+.02*np.sin(2*np.pi*31*t)))/SR
    x=sum(np.sin(2*np.pi*k*ph+g.uniform(0,6))/k**.6 for k in range(1,26));x=peak(peak(x/np.abs(x).max(),480,10,.4),1300,8,.4)*rough;n=peak(high(low(g.standard_normal(len(t)),3500),250),800,8)
    roar=(np.tanh(1.8*x/np.abs(x).max())+.5*n/np.abs(n).max()*(1+.5*np.sin(2*np.pi*31*t)))*path([(0,0),(.12,.9),(.5,1),(d,0)],len(t))
    return done(hall(mix((roar,0,1),(chord(brass,(38,45,50),.95,a=.12,b=.35),.62,1),(chord(brass,(57,62),.6,a=.08,b=.3),.95,.6)),1.3,.24,4000),.6)
call('h.dragongt',-21,dragon)
def nova():            # a warp: a sweep, five notes to the stars, a wide chord
    d=.55;t=clock(d);f=path([(0,90),(.4,900),(d,1500)],len(t));sweep=shape(np.sin(2*np.pi*np.cumsum(f)/SR+3*np.sin(2*np.pi*np.cumsum(f*.5)/SR)),.05,.12)
    return done(hall(mix((sweep,0,.45),*[(shape(tone(hz(m),.2,1.2,8000,seed=i),.006,.12)+.5*glass(hz(m+12),.2),.42+i*.12,.65) for i,m in enumerate((67,74,79,76,83))],(chord(pad,(48,55,60,64,71),1.2,a=.08,b=.6),1.,1.1),(low(np.sin(2*np.pi*49*clock(.9))*np.exp(-3*clock(.9)),200),1.,.7)),1.5,.3,6500),.8)
call('h.novagt',-22,nova)
