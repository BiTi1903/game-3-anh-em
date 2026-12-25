# Tổ Ấm: what each instrument plays when somebody touches it (our own phrases)
from guard import *
F={}
def fx(name,db,*takes): F[name]=(db,takes)
def note_(table,m,dur,back=.5):
    k=min(table,key=lambda n:abs(n-m));i,a=table[k];r=2**((m-k)/12);return pk(fade(trim(vs(raw(i,a,dur*r+.1),r),-46)[:int(dur*SR)],.002,dur*back))
PN={69:(68437,0),70:(68439,0),73:(68440,0),76:(68443,0),75:(68444,0),78:(68445,0),79:(68448,0)}
UK={60:(81471,.02),61:(81475,.01),62:(81476,0),63:(81477,.02),69:(81472,0),70:(81473,0),71:(81474,0)}
RC={71:(242023,0),69:(242025,0),83:(242024,0),86:(242027,0),84:(242029,0),72:(242030,0),67:(242035,0)}
P=lambda m,d=1.:note_(PN,m,d);U=lambda m,d=1.2:note_(UK,m,d,.6);Rr=lambda m,d=.3:note_(RC,m,d,.25)
snare=lambda i=375422,d=.25:pk(fade(raw(i,0,d),.001,d*.6))
kick=lambda:pk(lp(raw(332661,.01,.24),900))
fx('t.piano',-22,lambda:mix(*[(P(m,.9),t,g) for m,t,g in [(72,0,.9),(76,.18,.8),(79,.36,.85),(76,.54,.7),(81,.72,.9),(79,.9,1)]],*[(P(m,1.6),0,.4) for m in (64,67)]))
fx('t.grand',-21,lambda:room(mix(*[(P(m,1.6),t,g) for m,t,g in [(65,0,.7),(69,.02,.6),(72,.04,.7),(77,.3,.8),(79,.45,.8),(81,.6,.9),(84,.78,1),(64,.8,.6),(67,.82,.6),(72,.84,.6)]]),1.1,.25,4500))
fx('t.guitar',-22,lambda:mix(*[(U(m),t,g) for m,t,g in [(60,0,1),(64,.05,.9),(67,.1,.9),(72,.15,.9),(65,.55,.9),(69,.6,.85),(72,.65,.9),(67,1.,.9),(71,1.05,.85),(74,1.1,1)]]))
fx('t.drums',-20,lambda:mix((kick(),0,1),(snare(),.24,.8),(kick(),.42,.8),(kick(),.54,.9),(snare(375365),.72,.8),(snare(),.84,.4),(snare(),.9,.5),(kick(),.98,1),(pk(fade(raw(375499,0,1.3),.002,.9)),.98,.45)))
fx('t.flute',-23,lambda:room(mix(*[(Rr(m,d),t,1) for m,t,d in [(76,0,.26),(79,.22,.26),(81,.44,.36),(79,.76,.24),(84,.96,.7)]]),.7,.2,5000))
fx('t.radio',-25,lambda:hp(lp(mix(*[(U(m,.5),t,.8) for m,t in [(60,0),(67,.17),(64,.34),(67,.51),(65,.68),(72,.85),(69,1.02),(72,1.19)]],*[(W(m,.3),t,.5) for m,t in [(84,.0),(88,.34),(91,.51),(89,.85),(93,1.19)]],*[(snare(375422,.12),t,.25) for t in (.34,1.02)]),4500),220))
def bit(m,d):
    n=int(d*SR);t=np.arange(n)/SR;f=440*2**((m-69)/12);return fade(lp(np.sign(np.sin(2*np.pi*f*t))*.5+np.sin(2*np.pi*f*t)*.5,4200),.002,d*.4)
fx('t.arcade',-26,lambda:mix(*[(bit(m,.11),i*.085,.8) for i,m in enumerate([72,76,79,84,79,84,88])]))
fx('t.swing',-27,lambda:mix((pk(lp(vs(c(264135,.06,.79,0,.05,.3,150),.95),3800)),0,1),(pk(lp(vs(c(264135,.06,.79,0,.05,.3,150),1.1),3800)),.75,.7)))
fx('t.fountain',-26,lambda:pk(lp(c(193784,.5,2.2,0,.3,1.,200),6500)))
# things that stand outside the house
fx('o.motor',-22,lambda:pk(lp(c(119774,.52,2.6,0,.02,1.2,70),5500)))
fx('o.car',-22,lambda:pk(lp(bell(c(95056,.02,2.6,0,.01,.8,60),700,6,1),5000)))
fx('o.horn',-23,lambda:pk(lp(c(254678,1.0,.5,0,.005,.04,150),5000)))
fx('o.bike',-24,lambda:kn(267900,.07,1.3,1.,600,.6))
fx('o.heli',-23,lambda:pk(lp(c(181071,0,2.8,0,.5,1.1,60),4500)))
fx('o.plane',-23,lambda:pk(lp(c(182786,.2,2.8,0,.25,1.1,70),4500)))
fx('o.burner',-23,lambda:pk(lp(vs(c(249809,3.52,.58,0,.04,.3,90),.72),5000)))
fx('o.skate',-26,lambda:pk(lp(c(105053,.0,1.5,0,.02,.5,90),6000)))
fx('o.siren',-25,lambda:pk(lp(c(159753,.56,2.3,.8,.04,.5,300),4500)))
fx('o.sleigh',-28,lambda:pk(lp(c(235465,.09,1.25,0,.01,.35,900),9000)))
fx('o.whinny',-24,lambda:pk(lp(c(149024,3.4,1.6,1.2,.02,.3,200),7000)))
fx('o.moo',-24,lambda:pk(bell(vs(c('bison-3',6.03,1.3,1,.02,.25),1.),700,7,1)))
fx('o.icecream',-24,lambda:mix(*[(G(m,.7),t,g) for m,t,g in [(91,0,.8),(88,.16,.6),(91,.32,.8),(96,.48,.9),(95,.72,.7),(93,.88,.7),(91,1.04,.8),(88,1.28,.7),(84,1.44,.9)]],*[(W(m,.3),t,.3) for m,t in [(72,0),(76,.32),(72,.72),(67,1.04),(72,1.44)]]))
# playing in the yard
spring=lambda r:mix((kick(),0,.6),(pk(lp(squeal([150*r,240*r,430*r],.28,(1,.35,.14)),2400)),.02,.9))
fx('o.boing',-24,lambda:spring(1.),lambda:spring(1.12))
fx('o.basket',-24,lambda:seq(kn(13959,0,.3,1.,60),[0,.42,.7,.88],[1,.6,.36,.2]))
fx('o.slide',-26,lambda:pk(bend(sw(425704,.09,.38,.8,5000),[1.2,1.,.75])))
fx('o.tom',-22,lambda:mix((timp('C3',1.5,.5),0,1),(snare(375422,.18),.16,.5)),lambda:mix((timp('A2',1.5,.5),0,1),(kick(),.16,.7)))
fx('o.door',-23,lambda:kn(379916,3.65,.8,1.,60,.3))
fx('o.doorbell',-23,lambda:pk(lp(c(182879,1.36,2.2,0,.004,1.2,300),7000)))
fx('o.snow',-26,lambda:pk(lp(c(187381,2.57,.44,0,.02,.12,200),6000)))
