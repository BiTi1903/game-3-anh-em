# More takes of what is heard often. The player never hears the same take twice
# in a row (public/sound.js), so a second and a third one go a long way.
import fx as effects,tune as home
from tune import *
HA,GL,MA='Harp','Glockenspiel','Marimba'
def more(name,*takes):
    F=next(q for q in (effects.F,home.F) if name in q);db,ts=F[name];F[name]=(db,ts+takes)
def tune_(name,db,*takes): home.F[name]=(db,takes)
# ---- small signals: the same sound, touched a little differently
more('tap',*[(lambda p,w,g:lambda:mix((W(84,.13),0,g),(pop(p)[:int(.1*SR)],0,.5),(hp(wood(w),700),0,.17)))(*q) for q in ((1.29,1.55,.68),(1.38,1.36,.78))])
more('tick',lambda:mix((W(89,.09),0,.7),(hp(wood(1.75),900),0,.2)))
more('coin',lambda:mix((kn(336576,.01,.5,1.18,900,.2),0,.65),(G(100,.6),0,.2)),lambda:mix((kn(211453,2.13,.6,1.1,900,.3),0,.55),(G(95,.6),.02,.22)))
more('gem',lambda:mix((glass(1.5,1.),0,.3),*run(GL,[96,91,100],.07,1.1,.4),(kn(255654,0,.55,1.6,600,.4),0,.2)))
more('jewel',lambda:mix((G(98,.7),0,.4),(G(105,.8),.06,.32),(kn(255654,0,.5,1.55,600,.4),0,.25)))
# ---- prizes: other little tunes in the same colours
more('buy',lambda:mix((coin(),0,.7),*run(GL,[91,96],.09,.9,.42,.06),*run(MA,[79,84],.09,.5,.5,.06)),lambda:mix((coin(),0,.65),*run(GL,[95,91,98],.07,.9,.38,.05),*run(MA,[74,79],.1,.5,.5,.06)))
more('sold',lambda:mix((kn(181760,1.08,.9,1.12,500,.4),.02,.5),(kn(336576,.01,.55,1.1,900,.2),.24,.4),*run(GL,[88,84,91],.08,.9,.36)))
prize=lambda h,g,s=.07:mix(*run(HA,h,s,1.2,.6),*run(GL,g,s,1.2,.36,.14),(shimmer(1.05,1.2),.18,.22),(coin(),.1,.25))
more('reward',lambda:prize([76,72,79,84],[91,88,96],.075),lambda:prize([77,81,84,89],[93,89,96],.065),lambda:prize([67,74,79,83],[86,91,95],.08))
grab=lambda h,g:mix((coin(),0,.5),*run(HA,h,.06,1.1,.55),*run(GL,g,.06,1.1,.36,.12))
more('claim',lambda:grab([79,76,84,91],[88,96,100]),lambda:grab([74,79,83,86],[91,95,98]),lambda:grab([81,77,84,89],[93,96,101]))
more('unlock',lambda:mix(*run(HA,[65,69,72,77,81,84,89],.05,1.5,.55),*run(GL,[89,84,93,96],.085,1.4,.38,.3),(shimmer(1.05,1.7),.3,.3),(W(65,.8),0,.5),(W(77,.9),.35,.45)))
more('upgrade',lambda:mix((kn(182821,.04,.19,1.05,400),0,.28),(kn(182821,7.46,.19,1.15,400),.18,.25),*run(HA,[72,67,76,84],.075,1.2,.6,.26),*run(GL,[96,91],.09,1.2,.4,.42),(swell(.6,420,2400),.1,.12)))
more('level',lambda:mix(*run(HA,[65,69,72,77,81,84,89],.055,1.4,.5),*run(GL,[89,93,96,101],.08,1.4,.4,.3),(shimmer(1.1,1.6),.25,.3)))
more('win',lambda:mix(*run(MA,[65,69,72,77],.12,.5,.7),*run(HA,[77,81,84,81],.12,1.4,.6),(mix((W(60,1.3),0),(W(67,1.3),0,.8),(W(72,1.3),0,.8),(W(76,1.3),0,.8)),.52,.6),*run(GL,[91,88,96,100],.06,1.5,.42,.52),(shimmer(.95,1.8),.5,.3),(timp('C3',1.,1.3),.5,.35)))
# ---- gardens and the kitchen
more('eat',lambda:mix((kn(382650,3.49,.2,1.,200),0,.75),(kn(382650,.92,.3,1.2,200),.28,.7),(kn(382650,5.13,.2,1.05,200),.62,.55)),lambda:mix((kn(382650,5.13,.2,1.,200),0,.75),(kn(382650,3.49,.2,1.18,200),.25,.65),(kn(382650,.92,.3,1.,200),.5,.6)))
more('dig',lambda:mix((soil(1,1.2),0,1),(kn(174941,2.83,.16,.7,200),.06,.3),(soil(1,.5),.2,.8)))
more('sow',lambda:mix((soil(1,1.7),0,1),(kn(398892,.06,.12,1.,600),.07,.24),(desk(.76),.2,.5)))
more('gather',lambda:mix((leaf(.3),0,.5),(pop(1.12),.09,.8),(leaf(.13),.13,.45),(pop(.98),.21,.8),(pop(1.25),.32,.8),(G(88,.8),.33,.25)))
more('water',lambda:pk(lp(c(199383,3.1,1.1,0,.08,.4,250),6500)))
more('cut',lambda:mix((chop(1.62),0,1),(chop(1.12,1.04),.17,1),(chop(1.62,.96),.31,1)))
more('mill',lambda:pk(lp(vs(c(418790,6.2,1.1,0,.06,.25,150),.84),4200)))
# ---- Tổ Ấm, its instruments: another phrase every time somebody plays
def keys(k,notes,chord=(),at=0,d=.9): return mix(*[(k(m,d),t,g) for m,t,g in notes],*[(k(m,1.6),at,.4) for m in chord])
more('t.piano',lambda:keys(P,[(79,0,.9),(76,.18,.8),(74,.36,.8),(72,.54,.85),(74,.72,.8),(76,.9,1)],(60,67)),lambda:keys(P,[(69,0,.8),(72,.2,.8),(76,.4,.9),(81,.6,1),(79,.9,.8),(76,1.1,.85)],(57,64)),lambda:keys(P,[(74,0,.9),(77,.16,.8),(81,.32,.9),(79,.56,.9),(76,.8,1)],(62,65)))
hall=lambda x:room(x,1.1,.25,4500)
more('t.grand',lambda:hall(keys(P,[(60,0,.7),(67,.03,.6),(76,.06,.8),(79,.34,.8),(84,.52,1),(83,.72,.8),(79,.9,.9)],(57,64),.9,1.6)),lambda:hall(keys(P,[(62,0,.7),(69,.02,.6),(77,.05,.8),(81,.3,.8),(79,.5,.8),(77,.68,.8),(76,.86,1)],(60,67),.86,1.6)))
more('t.guitar',lambda:keys(U,[(57,0,1),(64,.05,.9),(69,.1,.9),(72,.15,.9),(76,.45,.9),(74,.65,.85),(72,.85,.9),(65,1.05,.9),(69,1.1,.85),(72,1.15,1)],(),0,1.2),lambda:keys(U,[(67,0,.9),(71,.15,.85),(74,.3,.9),(79,.45,1),(74,.6,.8),(71,.75,.85),(60,.95,.9),(64,1.,.85),(67,1.05,.9),(72,1.1,1)],(),0,1.2))
K,S,C=kick,snare,lambda:pk(fade(raw(375499,0,1.3),.002,.9))
beat=lambda *q:mix(*[({'k':K,'s':S,'r':lambda:snare(375365),'c':C}[a](),t,g) for a,t,g in q])
more('t.drums',lambda:beat(('k',0,1),('k',.18,.7),('s',.36,.9),('s',.54,.35),('k',.63,.9),('s',.81,.9),('s',.9,.5),('s',.99,.7),('c',1.08,.45),('k',1.08,1)),lambda:beat(('s',0,.5),('s',.1,.6),('s',.2,.7),('r',.3,.9),('k',.5,1),('s',.74,.9),('k',.9,.8),('k',1.02,.9),('r',1.2,.9),('c',1.2,.35)))
blowing=lambda *q:room(mix(*[(Rr(m,d),t,1) for m,t,d in q]),.7,.2,5000)
more('t.flute',lambda:blowing((84,0,.3),(83,.26,.2),(79,.42,.3),(81,.7,.24),(76,.92,.7)),lambda:blowing((72,0,.26),(76,.2,.26),(79,.4,.26),(84,.6,.44),(81,1.,.24),(79,1.2,.6)))
def wireless(low,high): return hp(lp(mix(*[(U(m,.5),i*.17,.8) for i,m in enumerate(low)],*[(W(m,.3),t,.5) for m,t in high],*[(snare(375422,.12),t,.25) for t in (.34,1.02)]),4500),220)
more('t.radio',lambda:wireless((57,64,60,64,62,69,65,69),((88,0),(84,.34),(81,.51),(86,.85),(89,1.19))),lambda:wireless((55,62,59,62,60,67,64,67),((86,.17),(91,.34),(86,.68),(84,.85),(88,1.02))))
more('t.arcade',lambda:mix(*[(bit(m,.11),i*.085,.8) for i,m in enumerate([84,79,76,79,84,91,88])]),lambda:mix(*[(bit(m,.1),i*.075,.8) for i,m in enumerate([72,72,79,76,84,81,84,91])]))
# ---- the sky: thunder far and near, the dragon by day, the whale of the stars by night
def roll(i,a,d,r=1.,top=1400,boost=5): return pk(fade(lp(bell(hp(vs(raw(i,a,d*r),r),38),180,boost,1.2),top),.03,d*.55))
tune_('o.thunder',-19,
 lambda:mix((kn(181566,.09,.12,.9,600),0,.2),(roll(2689,.5,3.4,.95,5000,2),.01,1)),
 lambda:roll(238689,.35,4.2,1.,2600,3),lambda:roll(434352,16.3,4.2,.95,1800),lambda:roll(238690,0,3.8,.9,1700),lambda:roll(194849,3.9,4.,1.,2200,3))
far=lambda x,s=2.,w=.35:room(x,s,w,2600)
hiss=lambda a,d,r:pk(vs(c(320345,a,d*r,1.,.05,.5,70),r))
tune_('o.dragon',-19,
 lambda:far(mix((hiss(3.0,2.4,.78),0,.8),(pk(bell(lion(3.4,2.1,.72),160,6,1)),.05,1),(roll(434352,16.3,2.6,.8,500),0,.35))),
 lambda:far(mix((pk(bell(lion(19.74,.98,.66),160,6,1)),0,.8),(hiss(3.1,2.2,.7),.5,.9),(pk(bell(lion(3.4,2.1,.64),150,6,1)),.55,1))),
 lambda:far(mix((pk(lp(vs(c(154637,5.6,1.7,1,.1,.4,70),.7),3000)),0,.55),(pk(bell(lion(3.4,2.1,.8),170,6,1)),.25,1),(hiss(1.45,.6,.75),1.9,.4))))
space=lambda x:room(x,3.2,.75,3600)
tune_('o.whale',-22,
 lambda:space(mix((whale(7.6,2.4,1.35),0),(whale(13.2,1.6,1.9),1.5,.5),(shimmer(.6,1.6),.3,.1))),
 lambda:space(mix((whale(17.3,1.5,1.2),0),(whale(8.3,1.2,1.7),1.1,.7),(shimmer(.5,1.8),.8,.1))),
 lambda:space(mix((whale(13.2,1.6,1.1),0),(whale(7.6,2.4,1.6),.9,.8),(G(91,1.6),.2,.07),(G(98,1.6),1.4,.05))))
