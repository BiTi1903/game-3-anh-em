# What lives in a place: one call, one gust, one drop at a time. The player lays
# them over the steady air of air.py at random moments, near or far, left or
# right (public/sound-scene.js), so that no minute sounds like the one before.
from fx import *
L={}
OWL=((3.13,1.08,.95),(5.15,1.69,.9));GULL=((4.99,1.5,.95),(6.45,1.55,1.),(10.8,1.05,.9))
def life(place,name,db,*takes): L.setdefault(place,{})[name]=(db,takes)
out=lambda x,size=1.1,wet=.1:room(x,size,wet,4200)      # the open air answers a little
def bird_(i,a,d,r=1.,low=900,gate=1.2,wet=.1): return out(pk(vs(c(i,a,d,gate,.02,.09,low),r)),1.1,wet)
# ---- by day: every take is another bird, or another song of one
life('garden','bird',-27,
 lambda:bird_(394239,.3,1.75,1.,1500),lambda:bird_(394239,8.05,1.45,1.05,1500),lambda:bird_(394239,11.2,2.4,.94,1500),
 lambda:bird_(429156,0,1.55,.94,2500),lambda:bird_(429156,.4,.82,1.02,2500),
 lambda:bird_(152326,8.32,1.2,1.05,1000,0),lambda:bird_(152326,15.0,.62,.98,1000,0),
 lambda:bird_(152327,4.95,1.35,1.12,1500,0),lambda:bird_(152327,2.2,2.5,1.05,1500,0),
 lambda:bird_(386713,.42,.64,1.,1800,1.4),lambda:bird_(369546,0,.5,.95,2500),lambda:bird_(369546,.9,1.75,.9,2500),
 lambda:bird_(431746,5.75,1.75,.9,1800,1.3),lambda:bird_(431748,8.6,.95,.92,1800,1.3),lambda:bird_(241333,1.5,1.1,.95,1800,1.3))
life('garden','cuckoo',-28,lambda:bird_(152325,1.0,4.05,.92,1500,0,.16),lambda:bird_(152325,1.0,4.05,1.03,1500,0,.16))
life('garden','coo',-28,lambda:bird_(319512,.55,2.45,1.,180,0),lambda:bird_(319512,3.35,2.6,1.05,180,0),lambda:bird_(319512,6.3,1.6,.96,180,0))
# ---- moving air
def blow(i,a,d,r=1.,top=2600,low=140,in_=.8): return pk(fade(lp(hp(vs(raw(i,a,d*r),r),low),top),in_,d*.45))
life('wind','gust',-27,lambda:blow(379468,.05,3.1,.7,1600),lambda:blow(327771,3.2,4.6,1.15,1500),lambda:blow(327771,15.6,3.,1.05,1500),lambda:blow(371719,2.5,5.,.85,1300),lambda:blow(400992,.4,4.2,.9,1500))
life('wind','leaves',-30,lambda:blow(368453,3.,2.4,.8,6500,900),lambda:blow(368453,5.2,2.9,.7,6000,900),lambda:blow(390849,.4,2.2,.8,5500,900),lambda:blow(390849,4.6,2.8,.72,5000,900))
# ---- by night
chirp_=lambda i,a,d,r=1.,low=2200:out(pk(vs(c(i,a,d,1.2,.01,.04,low),r)),.8,.07)
life('night','cricket',-31,lambda:chirp_(134772,4.4,.95),lambda:chirp_(134772,6.0,1.55,.94),lambda:chirp_(268866,1.15,1.3,.92),lambda:chirp_(268866,3.0,.75,1.),lambda:chirp_(263865,2.,1.1,.82),lambda:chirp_(164482,0,.36,1.1))
frogs=(lambda:out(pk(c(251495,6.2,.42,0,.01,.06,500)),1.2,.12),lambda:out(pk(vs(c(251495,7.72,.42,0,.01,.06,500),.86)),1.2,.12),lambda:out(pk(vs(c(354132,.58,.42,0,.01,.06,400),.9)),1.2,.12),lambda:out(pk(vs(c(251938,.02,.47,0,.02,.06,250),1.1)),1.2,.12))
life('night','frog',-29,*frogs);life('rain','frog',-29,*frogs)
life('night','owl',-29,lambda:out(owl(*OWL[0]),1.8,.2),lambda:out(owl(*OWL[1]),1.8,.2),lambda:out(pk(lp(c(157870,2.72,3.3,2.,.03,.4,250),1400)),1.8,.15))
life('night','bird',-30,lambda:bird_(240131,7.55,1.35,.95,700,0,.2),lambda:bird_(240131,7.55,1.35,.85,700,0,.2))
# ---- water
dab=lambda i,a,r=1.,d=.16,top=5200:pk(lp(vs(c(i,a,d*r,0,.002,d*.6,250),r),top))
life('rain','drip',-41,lambda:dab(336404,.40),lambda:dab(336404,.85,.85),lambda:dab(336410,.57,1.1),lambda:dab(336410,1.26,.9),lambda:pk(lp(drop(234528,.06,.21,.8),3000)),lambda:pk(lp(drop(166315,.2,.18,1.1),3200)))
life('sea','bubble',-30,lambda:bubbles(3.1,.7,.7),lambda:bubbles(5.6,.5,.85),lambda:bubbles(8.2,.9,.6),lambda:bubbles(9.7,.4,1.))
life('sea','whale',-28,lambda:room(whale(7.6,2.4,1.25),2.4,.5,2200),lambda:room(whale(13.2,1.6,1.05),2.4,.5,2200),lambda:room(whale(17.3,1.5,1.2),2.4,.5,2200))
life('beach','gull',-30,*[(lambda a,d,r:lambda:out(pk(vs(c(318092,a,d,1.2,.03,.15,900),r)),1.6,.15))(*q) for q in GULL])
# ---- fire
life('fire','pop',-42,*[(lambda a,r:lambda:pk(lp(vs(c(164471,a,.3*r,1.,.002,.18,200),r),6500)))(*q) for q in ((.05,1.),(2.1,.9),(4.62,1.1),(6.1,.8),(8.0,1.),(3.3,.7))])
