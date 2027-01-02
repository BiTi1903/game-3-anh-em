# Tổ Ấm: one horn for each vehicle, and nothing but horns: no tune, no chord of an
# instrument. They are recordings of real ones (sources.json): bells and bulbs for what
# has no engine, one or two electric discs for scooters and cars, air horns for what is
# heavy, whole sets of trumpets for the finest, and ships' horns for what sails through
# space. The rarer the vehicle, the deeper and wider its horn and the longer it rings.
# Only bulbs, the klaxon, the whistle and the tractor are made by the computer.
import numpy as np
from cars import SR,ends,high,low,path
from sfx import cut,den,drive,mix,noise,pk,quiet,raw,room,trim,vs
F={}
CALLS=set()            # those of the finest vehicles, in a pack of their own
def fx(name,db,*takes): F[name]=(db,takes)
def call(name,db,*takes): fx(name,db,*takes);CALLS.add(name)
def clock(d): return np.arange(int(d*SR))/SR
def splice(p,q,w=.02,reach=.05):   # q goes on where p ends, at the spot where their waves agree
    w=int(w*SR);reach=min(int(reach*SR),len(p)-w-1,(len(q)-w)//3);b=q[:w];best,at=-2,0
    for s in range(0,reach,3):
        a=p[len(p)-w-s:len(p)-s];c=float((a*b).sum()/np.sqrt((a*a).sum()*(b*b).sum()+1e-12))
        if c>best:best,at=c,s
    k=np.linspace(0,1,w);e=len(p)-at;even=np.sqrt(k*k+(1-k)**2+2*max(0,best)*k*(1-k));return np.concatenate([p[:e-w],(p[e-w:e]*(1-k)+b*k)/even,q[w:]])
def press(i,a,b,d,r=1.,gate=0,deep=130,top=0,tail=.1):
    # A horn that sounds from a to b in recording i, pressed for d seconds. Its own start and
    # its own end stay, the middle is made shorter or goes round. r turns the pitch.
    x=raw(i,max(0,a-.03),b-a+.03+tail+.02)
    if gate:x=den(x,quiet(i),gate,.02)
    x=vs(high(x,deep),r);on=int(min(a,.03)/r*SR);off=on+int((b-a)/r*SR);body=x[:off];want=on+int(d*SR)
    while len(body)<want:body=splice(body,x[on+int((off-on)*.34):off],.03)
    y=splice(body[:want],x[off-int(.02*SR):]);y=low(y,top) if top else y;y=pk(y);m=max(40,int(.03*SR));y[-m:]*=np.linspace(1,0,m)**2;y[:60]*=np.linspace(0,1,60);return y
def trumpets(i,a,b,d,rates,**o):   # the same horn in several lengths, each a hair later
    return mix(*[(press(i,a,b,d,r,**o),n*.006,g) for n,(r,g) in enumerate(rates)])
def beat(one,times): return mix(*[(one(d) if callable(one) else one,t,1) for t,d in times])   # (second, how long)
def street(x,wide=0.):   # the walls around give it back, a little late and dull
    y=mix(pk(x),*[(low(pk(x),f),t,g) for t,g,f in ((.041,.13,2800),(.073,.1,2400),(.117,.07,2000))],*[(low(pk(x),f),t,g*wide) for t,g,f in ((.21,.2,1700),(.34,.14,1300),(.52,.08,1000))])
    return room(y,.45+.6*wide,.05+.05*wide,3000)
def done(x,b=.08): return ends(trim(high(x,70),-38),.002,b)
def tone(f,d,dark=1.,top=6500,bend=None,seed=1):   # many partials, each weaker than the one below
    t=clock(d);g=np.random.default_rng(seed);f=f*(path(bend,len(t)) if bend else 1);ph=2*np.pi*np.cumsum(np.broadcast_to(f,t.shape))/SR;x=sum(np.sin(k*ph+g.uniform(0,6.28))/k**dark for k in range(1,int(min(48,top/np.mean(f)))+1));return pk(x)
def peak(x,f,db,w=.6):
    q=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(np.fft.rfft(x)*10**(db/20*np.exp(-.5*(np.log2(np.maximum(q,1)/f)/w)**2)),len(x))
def shape(x,a,b):
    n,m=max(2,int(a*SR)),max(2,int(b*SR));x=x.copy();x[:n]*=np.sin(np.linspace(0,np.pi/2,n))**2;x[-m:]*=np.cos(np.linspace(0,np.pi/2,m))**2;return x
def bulb(f,d,seed=1,nasal=1150):   # a rubber bulb behind a reed
    t=clock(d);x=peak(peak(tone(f,d,.35,6000,[(0,.8),(.04,1.03),(d*.55,1),(d,.72)],seed),nasal,13,.35),nasal*2.6,7,.3);n=high(np.random.default_rng(seed).standard_normal(len(t)),1500)
    return shape(pk(x)+.06*n*np.exp(-t*14),.012,d*.4)

# 0: a bell or a whistle
fx('h.bicycle',-25,lambda:done(cut(348325,.76,.96,0,.003,.2,900)))
fx('h.trike',-25,lambda:done(mix((bulb(640,.16,1,1500),0,.9),(bulb(640,.2,2,1500),.25,1))))
fx('h.kickscooter',-26,lambda:done(cut(78970,0,.9,0,.001,.4,1500)))
def whistled():        # a pea whistle, twice
    def blow(d,seed):
        t=clock(d);f=path([(0,.9),(.03,1.01),(d-.03,1),(d,.93)],len(t));pea=.62+.38*np.sin(2*np.pi*41*t+seed);x=sum(a*np.sin(2*np.pi*np.cumsum(f*q)/SR) for q,a in ((2900,1),(3170,.8),(5810,.16)));return shape((x*pea+.22*high(np.random.default_rng(seed).standard_normal(len(t)),2200)),.012,.05)
    return done(mix((blow(.14,1),0,.9),(blow(.42,2),.2,1)))
fx('h.skateboard',-27,whistled)
# 1: a second bell, or one small disc
fx('h.tandem',-25,lambda:done(mix((cut(168709,.03,.5,0,.001,.3,1500),0,1),(vs(cut(168709,.03,1.1,0,.001,.5,1500),.84),.26,1))))
fx('h.xichlo',-25,lambda:done(mix(*[(cut(206080,.02,d,0,.001,d*.5,900),t,1) for t,d in ((0,.3),(.19,.3),(.38,1.))])))
fx('h.ebike',-27,lambda:done(beat(lambda d:press(17124,.08,.27,d,1.3,deep=500),((0,.08),(.14,.1)))))
fx('h.scooter',-25,lambda:done(beat(lambda d:press(331540,1.83,2.16,d,1.08,deep=250),((0,.1),(.17,.22)))))
fx('h.xemay',-25,lambda:done(beat(lambda d:press(32417,.11,.33,d,1.12,deep=250),((0,.1),(.16,.1),(.32,.26)))))
# 2: a good horn of its kind
fx('h.sportbike',-24,lambda:done(street(beat(lambda d:press(185479,.03,.38,d,1.1,deep=250),((0,.1),(.16,.34))))))
fx('h.foodcart',-24,lambda:done(mix((bulb(262,.2,1,900),0,1),(bulb(262,.34,2,880),.27,1))))
fx('h.tuktuk',-24,lambda:done(street(beat(lambda d:press(406173,1.55,1.65,d,.97,gate=1.5,deep=250),((0,.09),(.15,.09),(.3,.24))))))
fx('h.golfcart',-26,lambda:done(street(beat(lambda d:press(377302,.85,1.01,d,1.,deep=250,top=3800),((0,.12),(.2,.17))))))
fx('h.car',-24,lambda:done(street(beat(lambda d:press(322130,1.19,1.33,d,1.,deep=250),((0,.13),(.21,.2))))))
fx('h.pickup',-23,lambda:done(street(trumpets(182474,1.32,2.5,.62,((.86,1),(1.06,.7)),gate=1.2,deep=180))))
fx('h.tractor',-23,lambda:done(street(shape(np.tanh(2.2*peak(tone(168,.72,.6,5000,[(0,.9),(.05,1),(.72,.99)],4)+.7*tone(203,.72,.6,5000,[(0,.9),(.06,1),(.72,.985)],5),1900,7,.5))*(1+.2*np.sin(2*np.pi*23*clock(.72))),.02,.07))))
# 3: heavier, with the street around it
fx('h.jeep',-23,lambda:done(street(beat(lambda d:trumpets(379034,1.33,1.88,d,((.86,1),(.72,.5)),gate=1.2),((0,.14),(.23,.52))),.3)))
fx('h.icecream',-24,lambda:done(street(beat(lambda d:press(136642,.25,.43,d,.96,deep=330),((0,.1),(.18,.1),(.36,.3))))))
fx('h.firetruck',-22,lambda:done(street(beat(lambda d:trumpets(68999,.38,1.4,d,((.78,1),(.96,.75))),((0,.28),(.5,.95))),.5),.15))
fx('h.digger',-23,lambda:done(street(beat(lambda d:press(164627,.36,1.38,d,.66),((0,.2),(.32,.55))),.2)))
fx('h.camper',-23,lambda:done(street(beat(lambda d:trumpets(349922,2.56,2.92,d,((.84,1),(1.02,.8))),((0,.13),(.22,.44))),.3)))
def ahooga():          # a hand turned klaxon
    d=1.1;t=clock(d);f=path([(0,140),(.13,325),(.3,345),(.36,480),(.6,460),(d,120)],len(t));x=np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*.4
    x=low(np.cumsum(x-x.mean())/60+x,5200)+.3*np.sin(2*np.pi*np.cumsum(f*2)/SR);return done(street(peak(peak(x,820,9,.4),2100,8,.35)*path([(0,0),(.08,.8),(.3,.7),(.4,1),(.7,.9),(d,0)],len(t)),.2))
fx('h.hotrod',-23,ahooga)
fx('h.convertible',-23,lambda:done(street(beat(lambda d:press(371833,.1,.58,d,1.06),((0,.14),(.24,.46))),.3)))
fx('h.bus',-22,lambda:done(street(beat(lambda d:trumpets(377496,.92,2.2,d,((.72,1),(.87,.8))),((0,.22),(.42,.85))),.5),.15))
fx('h.hbumper',-26,lambda:done(beat(lambda d:press(210254,.28,1.1,d,1.18,deep=250),((0,.08),(.13,.08),(.26,.22)))))
fx('h.gcloud',-25,lambda:done(street(beat(lambda d:press(71778,.55,2.7,d,1.9,gate=1.2,deep=400),((0,.14),(.23,.36))),.3)))
# 4: nobody else has one like it
call('h.racecar',-22,lambda:done(street(beat(lambda d:trumpets(322129,3.42,3.66,d,((1.14,1),(1.34,.55)),deep=250),((0,.1),(.15,.1),(.3,.55))),.45),.15))
call('h.carriage',-23,lambda:done(street(mix((bulb(233,.24,3,760),0,1),(bulb(233,.62,4,760),.33,1),(vs(cut(235465,.08,.85,0,.002,.3,900),.9),.02,.22)),.4),.15))
call('h.sleigh',-25,lambda:done(street(mix(*[(cut(369506,0,.4,0,.001,.2,700),t,g) for t,g in ((0,1),(.24,.75),(.48,1),(.72,.75),(.96,1))]),.3),.15))
call('h.airballoon',-22,lambda:done(street(press(68999,.38,1.9,1.15,1.16),.6),.2))
call('h.helicopter',-22,lambda:done(street(beat(lambda d:press(400894,.64,1.1,d,1.12,deep=200),((0,.3),(.42,.3),(.84,.5)))*1.,.5),.15))
call('h.biplane',-23,lambda:done(street(beat(lambda d:press(367437,.04,.76,d,1.05,gate=1.2,deep=300),((0,.18),(.3,.75))),.5),.2))
call('h.coralgt',-22,lambda:done(street(beat(lambda d:trumpets(331542,4.4,5.02,d,((1.1,1),(1.3,.45)),deep=250),((0,.11),(.18,.5))),.4),.15))
call('h.tide',-22,lambda:done(street(beat(lambda d:trumpets(125520,1.95,3.85,d,((.94,1),(.79,.55)),deep=180),((0,.13),(.22,.7))),.5),.2))
call('h.auroragt',-22,lambda:done(street(beat(lambda d:trumpets(254678,.42,.72,d,((.84,1),(1.05,.8),(1.26,.4)),deep=200),((0,.1),(.16,.1),(.32,.62))),.5),.2))
def panther():         # an octave of growl under two deep discs
    def one(d):
        x=trumpets(331542,4.4,5.02,d,((.72,1),(.9,.6)),deep=110);g=press(331542,4.4,5.02,d,.36,deep=60,top=900);return mix((drive(x,1.6),0,1),(pk(g),0,.5))
    return done(street(beat(one,((0,.14),(.24,.85))),.6),.2)
call('h.panthergt',-21,panther)
call('h.neptunegt',-22,lambda:done(street(beat(lambda d:trumpets(120832,3.1,4.0,d,((1.05,1),(1.25,.8),(1.57,.45)),gate=1.3,deep=150),((0,.2),(.33,1.05))),.7),.25))
call('h.royallimo',-22,lambda:done(street(beat(lambda d:mix((trumpets(371833,.1,.58,d,((.74,1),(.93,.85),(1.11,.5)),deep=120),0,1),(press(125520,1.95,3.85,d,.62,deep=120,top=2600),.004,.45)),((0,.34),(.52,1.15))),.7),.25))
call('h.diamondgt',-23,lambda:done(street(beat(lambda d:trumpets(432641,.39,.61,d,((1.18,1),(1.48,.5)),deep=300),((0,.09),(.14,.09),(.28,.6))),.55),.2))
call('h.dragongt',-20,lambda:done(street(beat(lambda d:mix((drive(trumpets(278176,11.56,12.4,d,((.66,1),(.79,.7)),gate=1.2,deep=80),1.5),0,1),(press(278176,11.56,12.4,d,.33,gate=1.2,deep=50,top=700),0,.45)),((0,.28),(.42,1.15))),.9),.3))
call('h.novagt',-21,lambda:done(street(beat(lambda d:trumpets(99630,.5,4.3,d,((1.5,1),(1.9,.7),(2.26,.5)),gate=1.2,deep=150),((0,.16),(.26,.16),(.52,1.))),.9),.3))
# The ships. What is large sounds low and takes its time.
call('h.moonufo',-22,lambda:done(street(mix(*[(x*path([(0,1),(len(x)/SR,g)],len(x)),t,1) for t,d,g in ((0,.2,.9),(.36,.2,.9),(.72,.75,.7)) for x in [trumpets(353433,2.,4.7,d,((1.2,1),(1.43,.7)),gate=1.6,deep=150,tail=.06)]]),.9),.3))
call('h.starshuttle',-21,lambda:done(street(beat(lambda d:trumpets(68999,.38,1.4,d,((.9,1),(1.13,.85),(1.35,.6),(.68,.5))),((0,.16),(.25,1.05))),.8),.25))
call('h.mantaship',-21,lambda:done(street(beat(lambda d:trumpets(371290,.4,3.4,d,((1.15,1),(1.45,.6)),gate=1.2,deep=90),((0,.34),(.5,1.3))),1.),.35))
call('h.starsail',-22,lambda:done(street(mix((cut(353233,.11,.5,0,.001,.3,700),0,.55),(cut(353233,.11,1.1,0,.001,.6,700),.3,.55),(trumpets(261847,.3,2.8,1.45,((.98,1),(.78,.8)),gate=1.2,deep=120),.72,1)),.9),.35))
call('h.galaxyacht',-20,lambda:done(street(mix((press(252866,1.1,6.2,1.9,.8,gate=1.,deep=90),0,1),(press(420716,.3,4.9,1.9,1.,gate=1.,deep=60),0,.75),(press(317386,1.4,4.8,1.9,1.55,deep=100),.01,.4)),1.1),.4))
