# The voice of every pet: pet(id, call, soft, play). Most start from a real
# animal of that kind. Made-up animals mix the ones they are made of.
from sfx import *
import json,os
SOURCES=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'sources.json')))
def ins(name,note):   # a real instrument note from the Versilian set
    for k,title,*_ in SOURCES:
        if title.startswith(name+' - '+note+' '): return k
    raise Exception(name+note)
N=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B']
def midi(n):   # in this set the files called E# hold an F and the ones called F# hold a G
    n=n.replace('F#','G').replace('E#','F');return N.index(n[:-1])+12*(int(n[-1])+1)
OFF={'Glockenspiel':.15,'Harp':-.1,'Marimba':0}   # how far each set is from concert pitch, in semitones
SETS={'Glockenspiel':['C5','C6','C7','F#4','F#5','F#6'],'Harp':['A2','A4','A6','B1','B3','B5','B6','C3','C5','D2','D4','D6','D7','E#2','E#4','E#6','E1','E3','E5','F#3','F#5'],'Marimba':['B3','B5','C3','C5','C7','E#2','E#4','E#6','F#3','F#5']}
def play(inst,m,dur=1.2,soft=True):
    best=min(SETS[inst],key=lambda n:abs(midi(n)-m));x=trim(raw(ins(inst,best)),-46);x=vs(x[:int(dur*SR*2.2)],2**((m-midi(best)-OFF[inst])/12))[:int(dur*SR)]
    return pk(fade(x,.0008,dur*.6))
def bells(ms,step=.07,g=.3,dur=1.,inst='Glockenspiel'): return mix(*[(play(inst,m,dur),i*step,g*(.9 if i%2 else 1)) for i,m in enumerate(ms)])
def shimmer(rate=1,d=1.1): return pk(fade(vs(cut(361427,.23,d*rate+.1,0),rate)[:int(d*SR)],.05,d*.7))
def glass(rate=1,d=1.): return pk(fade(vs(cut(423495,10.81,d*rate+.1),rate)[:int(d*SR)],.004,d*.6))
def bubbles(at=7.4,d=.5,rate=1.): return pk(fade(vs(cut(420869,at,d*rate),rate),.01,.08))
def fire(d=.8):
    n=noise(d);n=bell(lp(hp(n,180),3200),700,8,1);t=np.arange(len(n))/SR;return pk(fade(n*(.6+.4*np.abs(lp(noise(d),14)*30).clip(0,1)),.05,d*.6))
def air(d=.6,f0=500,f1=1800):
    n=noise(d);t=np.linspace(0,1,len(n));o=np.zeros(len(n));w=[lp(hp(n,f*.6),f*1.6) for f in np.geomspace(f0,f1,6)]
    for i,x in enumerate(w):o+=x*np.exp(-.5*((t*5-i)/.9)**2)
    return pk(fade(o,.08,d*.4))
R={}
def pet(i,call,soft,play_): R[i]=(call,soft,play_)
c=cut
# voices that several pets use
thump=lambda r=1.:pk(lp(c(386007,.03,.3,.5,.002),1800))
def trumpet(r=1.5):
    x=c(233133,1.05,.95);x=bend(x,[r*.8,r*1.15,r*1.25,r*1.1,r*.85]);return pk(shelf(bell(x,1100,6,.8),3500,-6))
eagle=lambda a,d,r:pk(vs(c('goldeneagle-1',a,d,1.2,.01,.06,900),r))
whale=lambda a,d,r:pk(bell(vs(c('Meno',a,d,1),r),900,6,1))
fox=lambda a,d,r:pk(vs(c('redfox-1',a,d,1),r))
flap=lambda n=2,g=.17:mix(*[(pk(lp(air(.2,260,700),1500)),i*g,1-.15*i) for i in range(n)])
seal=lambda a,d,r:pk(bell(vs(c('harbor-seal',a,d,1),r),900,6,1))
lion=lambda a,d,r:pk(bell(vs(c(223978,a,d,1),r),650,7,.9))
def flutter(d=.6,f=26):
    n=hp(noise(d),900);n=lp(n,6500);t=np.arange(len(n))/SR;return pk(fade(n*(.5+.5*np.sin(2*np.pi*f*t))**3,.04,d*.5))
owl=lambda a,d,r:pk(vs(c(72718,a,d),r))
gong=lambda d=1.6,r=1.:pk(fade(vs(raw(375533,0,d*r+.2),r)[:int(d*SR)],.002,d*.7))
crane=lambda a,d,r:pk(vs(c('sandhillcrane-1',a,d,1),r))
gliss=lambda ms,s=.045,g=.3,d=1.2:bells(ms,s,g,d,'Harp')
loon=lambda a,d,r:pk(vs(c('commonloon-1',a,d,1.6,.03,.2,500,.02),r))
stomp=lambda:pk(lp(c(386007,.03,.35,.5,.002),500))
snort=lambda r:pk(vs(c(397236,1.92,.45),r))
bison=lambda a,d,r:pk(bell(vs(c('bison-3',a,d,1),r),700,7,1))
peacock=lambda a,d,r:pk(vs(c('Indian_Peafowl.ogg',a,d,1.2,.01,.08,400),r))
# The calls of the pink dolphin are drawn along the pitch of a real whistle.
def clicks(n=14,a=.03,b=.012,f=2600):
    o=np.zeros(int((n*a+.1)*SR));t=0
    for i in range(n):
        g=a+(b-a)*i/n;k=np.arange(int(.006*SR))/SR;s=int(t*SR);o[s:s+len(k)]+=np.sin(2*np.pi*f*(1+.02*(i%3))*k)*np.exp(-k*900);t+=g
    return pk(o[:int((t+.02)*SR)])
bellow=lambda a,d,r,p=(.8,1.1,1.2,1.1,.85):pk(drive(bend(c(347036,a,d,1,.02,.12,250),[r*q for q in p]),1.6))
def smooth_path(p,n):
    x=np.linspace(0,len(p)-1,n);i=np.minimum(x.astype(int),len(p)-2);t=x-i;t=t*t*(3-2*t);p=np.asarray(p,float);return p[i]*(1-t)+p[i+1]*t
def squeal(path,d=.35,h=(1,.3,.1),am=None):
    n=int(d*SR);f=smooth_path(path,n);ph=2*np.pi*np.cumsum(f)/SR;y=sum(a*np.sin((k+1)*ph) for k,a in enumerate(h));e=np.interp(np.linspace(0,1,n),np.linspace(0,1,len(am)),am) if am is not None else 1
    y=y*e*(.88+.12*np.sin(2*np.pi*23*np.arange(n)/SR));b=hp(lp(noise(d),6000),1500);return pk(fade(y+.02*b*e,.025,.09))
def trace(a,d,lo=4800,hi=12500):   # follow the loudest ridge of the wild dolphin's whistle
    x=raw('Stfr',a,d);f,t,X=stft(x,SR,nperseg=1024,noverlap=896);A=np.abs(X);k=(f>lo)&(f<hi);A=A[k]/np.median(A[k],1,keepdims=True);F=f[k]
    cost=np.log(A+1e-6);best=cost[:,0];back=[]
    J=np.abs(np.arange(len(F))[:,None]-np.arange(len(F))[None])*.55
    for j in range(1,cost.shape[1]):
        m=best[None]-J;b=m.argmax(1);back.append(b);best=m[np.arange(len(F)),b]+cost[:,j]
    p=[int(best.argmax())]
    for b in back[::-1]:p.append(int(b[p[-1]]))
    p=np.array(p[::-1]);from scipy.ndimage import uniform_filter1d as u
    return u(F[p],9),u(A[p,np.arange(len(p))],9)
def wild(a,d,slow=2.4,octave=.42):
    f,m=trace(a,d);m=np.clip(m/np.percentile(m,90),.15,1);return squeal(f[::4]*octave,d*slow,(1,.22,.07),m[::4])
neigh=lambda r=1:pk(vs(c(398091,19.5,1.0,1.2,.02,.35,250),r))
# 1 Bé Mochi
pet(1,lambda:mix((vs(c(200336,6.08,.52,1),1.75),0),(vs(c(200336,5.2,.5,1),2.05),.33,.9)),
 lambda:vs(c(200336,.1,.6,1),1.6),
 lambda:mix((vs(c(200336,12.4,.55,1),1.95),0),(vs(c(200336,6.08,.52,1),2.1),.24),(vs(c(200336,5.2,.5,1),2.3),.46,.9)))
# 2 Mèo cam
pet(2,lambda:c(214759,5.67,.84),
 lambda:mix((vs(c(200336,9.84,.42,1),1.05),0,.8),(c(213346,10.05,1.25,0,.12,.4,60),.18,2.2)),
 lambda:mix((vs(c(214759,14.08,.72),1.08),0),(vs(c(262312,.02,.5),1.05),.6,.8)))
# 3 Thỏ tuyết
pet(3,lambda:mix((pk(vs(c(143125,9.35,.22),1.05)),0,.5),(pk(vs(c(143125,6.9,.19),1.25)),.2,.45),(thump(),.46,1),(thump(),.62,.7)),
 lambda:seq(pk(vs(c(233158,.07,.27),2.1)),[0,.17,.33],[.8,1,.7],[1,1.08,.98]),
 lambda:mix((thump(),0,1),(thump(),.13,.9),(pk(vs(c(143125,7.85,.22),1.3)),.3,.5),(pk(vs(c(143125,9.79,.22),1.45)),.48,.5)))
# 4 Tiên dâu
pet(4,lambda:mix((pk(rb(c(343991,.12,.66,1),3)),0,1),(bells([84,88,91,96],.08,.33,.9),.05)),
 lambda:mix((pk(rb(c(343991,.36,.42,1),2)),0,.8),(bells([91,96],.1,.3,.8),.1)),
 lambda:mix((pk(rb(c(343991,.12,.66,1),5,.85)),0,1),(bells([96,91,96,100],.07,.3,.8),.12)))
# 5 Cá nóc
pet(5,lambda:mix((pk(bend(c(251495,4.68,.33),[.75,1.,1.5])),.02,.8),(bubbles(7.4,.8),0,.5),(pk(bend(c(251495,6.24,.33),[.9,1.2,1.7])),.36,.7)),
 lambda:mix((bubbles(8.2,.9,1.1),0,.8),(pk(vs(c(251495,1.53,.33),.8)),.12,.35)),
 lambda:mix((pk(bend(c(24731,.5,.32),[.55,.7,.95])),0,.5),(bubbles(9.1,.6,1.25),.15,.6),(pk(bend(c(251495,7.77,.33),[1.6,1.1,.8])),.38,.8)))
# 6 Rồng sương
pet(6,lambda:mix((pk(vs(c(154637,8.43,.58,.8),1.3)),.05,1),(air(.8,500,2200),0,.22)),
 lambda:mix((pk(vs(c(154637,2.8,.24),1.35)),0,.7),(pk(vs(c(154637,2.39,.2),1.5)),.2,.7),(air(.5,900,600),.05,.14)),
 lambda:mix((pk(vs(c(154637,12.17,.35),1.3)),0,1),(pk(vs(c(154637,10.95,.49),1.45)),.27,.9)))
# 7 Cáo sao
pet(7,lambda:mix((pk(vs(c('redfox-1',.67,.62,1),1.18)),0,1),(pk(vs(c('redfox-1',2.39,.36,1),1.25)),.5,.75)),
 lambda:mix((pk(rb(c('redfox-1',4.25,.4,1),6,1.1)),0,.7),(bells([88],.1,.18,.7),.08)),
 lambda:seq(pk(c('redfox-1',2.39,.34,1)),[0,.2,.4],[.8,.9,1],[1.35,1.45,1.55]))
# 8 Cá heo hồng: whistles follow the pitch of a wild spotted dolphin, slowed into hearing range
pet(8,lambda:mix((clicks(16),0,.22),(wild(3.05,.5,1.5),.28,1),(wild(4.12,.4,1.2),1.0,.9)),
 lambda:mix((squeal([1900,2700,2300],.34),0,.6),(clicks(9,.028,.02),.3,.25)),
 lambda:mix((squeal([2100,3300,2600],.2),0,.8),(squeal([2400,3700,2900],.2),.22,.9),(wild(4.12,.4,.9,.48),.45,1),(clicks(16,.02,.01),.75,.3)))
# 9 Ma mút
pet(9,lambda:mix((fade(bellow(1.2,1.25,.72)[:int(1.5*SR)],.01,.35),0,1),(pk(drive(vs(c('elk-7',6.8,1.1),1.02),4)),.05,.35),(pk(vs(c(177253,5.94,1.2),.75)),.1,.4)),
 lambda:fade(bellow(1.3,.6,.62)[:int(.75*SR)],.03,.3),
 lambda:mix((fade(trumpet(1.8)[:int(.36*SR)],.004,.1),0,.8),(trumpet(1.95),.34,1)))
# 10 Hổ nanh lửa
pet(10,lambda:mix((pk(vs(c(97892,8.71,1.1,1,.02,.3),.62)),0,1),(pk(vs(c(389708,1.2,1.,0,.1,.35),.72)),.05,.4)),
 lambda:pk(bell(vs(c(146968,.7,1.1,1),.8),700,6,.9)),
 lambda:mix((pk(vs(c(316916,15.19,.95),.6)),0,1),(pk(vs(c(389708,1.9,.6),.8)),.1,.4)))
# 11 Sư tử bờm nắng
pet(11,lambda:pk(bell(vs(c(223978,3.4,2.1,1),1.12),650,7,.9)),
 lambda:pk(bell(vs(c(223978,21.67,.63,1),1.05),650,7,.9)),
 lambda:mix((pk(bell(vs(c(223978,19.74,.98,1),1.2),700,7,.9)),0,1),(pk(bell(vs(c(223978,22.44,.6,1),1.25),700,7,.9)),.6,.7)))
# 12 Rồng Thiên Vân
pet(12,lambda:mix((pk(bell(vs(c(185069,7.49,1.7),1.3),900,7,.9)),0,1),(air(1.3,350,1500),0,.35)),
 lambda:pk(bell(vs(c(185069,4.1,1.1),1.45),900,6,.9)),
 lambda:mix((pk(bell(vs(c(185069,8.2,.9),1.6),1000,6,.9)),0,1),(air(.7,700,2600),.1,.35)))
# 13 Phượng Vũ
pet(13,lambda:mix((eagle(25.41,.55,.9),0,1),(eagle(25.98,.55,.86),.42,1),(eagle(26.55,.55,.8),.84,.9),(fire(1.3),0,.05),(bells([79,86],.5,.08,1.),.2)),
 lambda:eagle(26.55,.5,.75),
 lambda:mix((eagle(25.41,.5,1.02),0,1),(eagle(25.98,.5,1.1),.32,1)))
# 14 Rồng Hỏa Ngọc
pet(14,lambda:mix((pk(bend(c(154637,5.5,1.8,0,.04,.3),[.95,1.05,1.15,1.])),0,1),(fire(1.5),.4,.35)),
 lambda:mix((pk(vs(c(154637,.2,.95),1.0)),0,1),(fire(.7),.1,.18)),
 lambda:mix((pk(vs(c(154637,6.2,1.1),1.1)),0,1),(fire(.8),.3,.4)))
# 15 Phượng Băng Tinh
pet(15,lambda:room(mix((eagle(24.87,.42,1.12),0,.9),(pk(vs(c('elk-7',.3,1.2),2.0)),.3,.55),(glass(1.4,1.1),.1,.3)),.7,.25,7000),
 lambda:room(mix((pk(vs(c('elk-7',6.8,1.),2.3)),0,.7),(glass(1.9,.7),.05,.3)),.6,.25,7000),
 lambda:room(mix((pk(vs(c('elk-7',.3,.7),2.5)),0,.9),(pk(vs(c('elk-7',3.6,.8),2.7)),.26,.9),(glass(1.8,.9),.2,.3)),.6,.2,7000))
# 16 Hươu Thần Rừng
pet(16,lambda:room(pk(c('elk-1',3.5,1.75,1.2)),.7,.15),
 lambda:pk(vs(c('elk-7',3.47,1.0),.92)),
 lambda:mix((pk(vs(c('elk-7',.22,.85),1.05)),0,1),(pk(vs(c('elk-7',6.8,.7),1.12)),.6,.8)))
# 17 Cá Voi Đảo Mây
pet(17,lambda:room(mix((whale(7.6,2.4,2.3),0),(whale(13.2,1.6,2.0),.75,.6)),1.2,.35,3500),
 lambda:room(whale(17.3,1.5,2.0),1.,.35,3500),
 lambda:room(mix((whale(13.2,1.6,3.0),0),(whale(8.3,1.2,3.2),.4,.8)),.9,.3,4000))
# 18 Hồ Ly Cửu Vĩ
pet(18,lambda:room(mix((fox(.67,.64,.84),0),(fox(7.64,.5,.95),.62,.8),(shimmer(.8,1.3),0,.3)),.9,.35),
 lambda:room(mix((pk(rb(c('redfox-1',7.64,.5,1),3,1.35)),0,.7),(shimmer(1,.9),0,.25)),.8,.3),
 lambda:room(mix((fox(2.39,.36,1.0),0),(fox(4.25,.4,1.1),.24),(fox(.67,.6,1.0),.5),(shimmer(1.2,1.),0,.3)),.7,.3))
# 19 Thiên Mã
pet(19,lambda:mix((pk(c(149024,3.4,1.75,1.2,.02,.2,200)),0,1),(flap(3),.5,.4)),
 lambda:pk(c(397236,.42,.49)),
 lambda:mix((flap(2),0,.6),(pk(vs(c(149024,5.49,1.2,1.2,.01,.1,200),1.08)),.12,1)))
# 20 Hải Long Ngọc Bích
pet(20,lambda:mix((seal(4.7,1.7,1.15),0,1),(pk(bell(vs(c(185069,.5,1.4),1.1),800,5,1)),0,.6),(bubbles(7.5,1.3,.8),.1,.35)),
 lambda:pk(bell(vs(c('harbor-seal',2.32,.9,1,.04,.25),1.15),900,6,1)),
 lambda:mix((seal(2.32,.9,1.5),0,1),(bubbles(7.4,.9,1.1),.2,.5),(seal(5.6,.7,1.45),.5,.8)))
# 21 Sư Ưng
pet(21,lambda:mix((eagle(25.41,.55,.72),0,.8),(lion(3.6,1.4,1.0),.25,1)),
 lambda:mix((lion(21.67,.6,1.15),0,1),(eagle(24.87,.4,.8),.1,.25)),
 lambda:mix((eagle(25.41,.5,.84),0,.9),(eagle(25.98,.5,.88),.4,.9),(lion(19.8,.7,1.15),.5,.7)))
# 22 Gấu Trúc
pet(22,lambda:pk(lp(vs(c(380042,.33,1.2),.82),6000)),
 lambda:mix((pk(lp(vs(c(200333,3.21,.54),.86),5000)),0,.6),(pk(lp(vs(c(266688,7.51,.6,1),.8),4000)),.42,.6)),
 lambda:mix((pk(lp(vs(c(200333,1.33,.8),.98),6500)),0,.9),(pk(lp(vs(c(200333,4.79,.7),1.06),6500)),.62,.9)))
# 23 Bướm Tiên
pet(23,lambda:mix((flutter(.8),0,.3),(bells([86,91,95,98,103],.075,.5,.8),.05),(pk(vs(c(379237,0,.1),.8)),.02,.3)),
 lambda:mix((flutter(.6,20),0,.35),(bells([91,98],.12,.5,.8),.08)),
 lambda:mix((flutter(.9,32),0,.35),(bells([98,95,98,103,98,107],.06,.45,.7),.05)))
# 24 Rùa San Hô
pet(24,lambda:mix((pk(lp(bell(vs(c(149092,3.42,.48,1),.55),600,5,1),1800)),.1,.7),(pk(bend(c(251495,4.68,.33),[.4,.5,.75])),.0,.35),(pk(bend(c(251495,4.68,.33),[.45,.6,.9])),.75,.35),(pk(lp(air(.9,900,400),1800)),0,.1)),
 lambda:mix((pk(lp(air(.7,900,350),2200)),0,.3),(pk(bend(c(251495,4.68,.33),[.45,.6,.9])),.3,.5)),
 lambda:mix((pk(lp(bell(vs(c(149092,6.74,.48,1),.66),700,5,1),2200)),0,.9),(pk(lp(bell(vs(c(149092,13.66,.48,1),.72),700,5,1),2200)),.5,.9),(pk(bend(c(251495,4.68,.33),[.5,.7,1.1])),.95,.4)))
# 25 Kỳ Giông Anh Đào
pet(25,lambda:mix((pk(bend(c(251495,9.22,.33),[1.2,1.5,1.3])),0,.9),(pk(bend(c(251495,10.5,.33),[1.3,1.7,1.9])),.25,.9),(bubbles(8.,.6,1.3),.05,.35)),
 lambda:mix((pk(vs(c(379232,.15,.26),.62)),0,.7),(bubbles(8.4,.5,1.5),.1,.4)),
 lambda:mix((pk(vs(c(379232,.15,.26),.75)),0,.8),(pk(vs(c(379232,.15,.26),.9)),.25,.8),(bubbles(7.7,.8,1.5),.1,.45)))
# 26 Gấu Đỏ
pet(26,lambda:mix(*[(pk(vs(c(217767,a,.26),r)),t,g) for a,r,t,g in ((1.89,.62,0,.8),(10.2,.6,.19,1),(3.59,.64,.4,1),(12.21,.7,.62,.8))]),
 lambda:mix((pk(vs(c(190632,1.64,.5,1),.6)),0,.7),(pk(vs(c(233158,.07,.27),1.5)),.42,.4)),
 lambda:mix(*[(pk(vs(c(217767,a,.26),r)),t,g) for a,r,t,g in ((6.38,.72,0,1),(3.59,.78,.13,1),(6.38,.85,.27,1),(10.2,.8,.42,1),(12.21,.9,.6,.8))]))
# 27 Công Hoàng Kim
pet(27,lambda:peacock(12.75,1.05,1.),
 lambda:peacock(5.6,.8,.86),
 lambda:mix((peacock(14.0,1.,1.12),0,.9),(peacock(10.0,.7,1.22),.7,.8)))
# 28 Cú Bạc
pet(28,lambda:mix((owl(5.15,1.69,1.05),0),(bells([91],.1,.12,1.),.05)),
 lambda:owl(.76,1.0,.95),
 lambda:mix((owl(3.13,.9,1.2),0),(owl(8.11,1.,1.3),.6)))
# 29 Cá Đuối Thiên Hà
pet(29,lambda:room(mix((whale(8.0,2.2,3.6),0),(whale(17.4,1.4,2.6),.5,.6),(shimmer(.7,1.4),0,.14),(play('Harp',83,1.4),.1,.1)),1.2,.35,6000),
 lambda:room(mix((whale(17.4,1.4,3.4),0,.8),(shimmer(.9,1.),0,.25)),1.2,.4,6000),
 lambda:room(mix((whale(13.3,1.4,4.0),0),(whale(8.4,1.2,4.4),.3,.8),(shimmer(1.1,1.),0,.12)),1.,.35,7000))
# 30 Kỳ Lân Ngọc Diệp
pet(30,lambda:mix((neigh(1.15),0,1),(pk(vs(c('elk-7',6.8,1.3),1.18)),.25,.55),(bells([79,83,86],.12,.22,1.2),.05)),
 lambda:mix((neigh(1.0)[:int(.7*SR)],0,.8),(bells([86],.1,.2,1.),.1)),
 lambda:mix((pk(vs(c('elk-7',.3,.9),1.4)),0,.9),(neigh(1.35),.4,.8),(bells([83,86,91],.09,.2,1.),.1)))
# 31 Long Ngư
pet(31,lambda:mix((pk(bell(bend(c(185069,11.6,1.5),[1.5,1.9,1.6,1.3]),1000,6,.9)),0,1),(bubbles(7.4,1.2,.9),0,.2)),
 lambda:mix((pk(bell(vs(c(185069,12.4,.9),1.8),1000,5,.9)),0,1),(bubbles(8.6,.6,1.),.1,.2)),
 lambda:mix((pk(bell(bend(c(185069,15.9,1.),[1.6,2.2,2.0]),1100,6,.9)),0,1),(bubbles(7.6,.9,1.4),.05,.3)))
# 32 Linh Miêu Nhật Thực
pet(32,lambda:pk(vs(c(97892,3.24,1.5,1.2,.02,.2),.92)),
 lambda:pk(bell(vs(c(363103,3.6,1.4,1),1.2),800,6,.9)),
 lambda:mix((pk(vs(c(185439,2.28,.78,1.2),.88)),0,1),(pk(vs(c(185439,7.94,.7,1.2),.95)),.62,.8)))
# 33 Thần Long Ngũ Sắc
pet(33,lambda:room(mix((pk(bell(vs(c(185069,7.49,1.8),1.02),800,7,1)),0,1),(pk(vs(c(320345,3.0,1.6),.85)),.05,.5),(bells([74,79,83,86],.11,.17,1.3),.1)),.8,.2),
 lambda:pk(bell(vs(c(185069,.5,1.4),1.18),800,7,1)),
 lambda:mix((pk(bell(vs(c(185069,8.0,1.),1.22),900,7,1)),0,1),(bells([86,91,95,98],.08,.2,1.),.1)))
# 34 Kỳ Lân Thất Bảo
pet(34,lambda:mix((pk(vs(c(233134,.65,1.5,0,.03,.35),.98)),0,1),(gong(1.9,1.6),0,.35),(bells([79,86],.15,.15,1.),.1)),
 lambda:mix((pk(vs(c(233171,.24,.6),.85)),0,.7),(bells([79],.1,.15,1.),.05)),
 lambda:mix((pk(vs(c(233127,.8,1.45,0,.03,.3),1.12)),0,1),(bells([79,83,86,91],.1,.18,1.),.05)))
# 35 Linh Quy Lưu Ly
pet(35,lambda:room(mix((pk(bell(vs(c(261336,.34,1.0),1.35),600,7,1)),0,1),(glass(.7,1.4),.1,.2),(gong(1.6,2.2),0,.12)),.9,.22),
 lambda:room(mix((pk(bell(vs(c(389638,.03,.33),1.1),700,6,1)),0,.8),(glass(.9,.9),.1,.35)),.8,.25),
 lambda:room(mix((pk(bell(vs(c(261336,.34,.5),1.6),700,6,1)),0,1),(pk(bell(vs(c(261336,.9,.45),1.75),700,6,1)),.35,1),(glass(1.1,1.),.1,.2)),.7,.2))
# 36 Phượng Hoàng Ngũ Sắc
pet(36,lambda:mix((crane(10.35,1.2,1.2),0,1),(crane(11.5,.9,1.3),.72,.8),(gliss([67,71,74,79,83,86,91]),.0,.3)),
 lambda:mix((crane(18.31,.7,1.25),0,.8),(gliss([79,86,91],.09),0,.3)),
 lambda:mix((crane(11.3,.9,1.42),0,1),(crane(10.06,.9,1.5),.5,.9),(gliss([91,86,83,79,83,86,91,95]),.05,.3)))
# 37 Hỏa Long Dung Nham
pet(37,lambda:mix((pk(vs(c(320345,3.0,1.4),.72)),0,1),(fire(1.9),.1,.45),(pk(lp(vs(c(253945,2.6,1.5),.8),2500)),0,.4)),
 lambda:mix((pk(bell(vs(c(276577,2.4,1.2,1),.95),600,5,1)),0,1),(fire(.9),0,.25)),
 lambda:mix((pk(vs(c(253945,4.,1.),1.0)),0,1),(fire(1.),.05,.5)))
# 38 Băng Phượng Cực Quang
pet(38,lambda:room(mix((loon(50.6,1.9,1.35),0,1),(glass(1.2,1.3),.1,.3),(bells([91,98],.2,.14,1.2),.1)),1.2,.35,7000),
 lambda:room(mix((loon(51.5,1.,1.2),0,.8),(glass(1.5,.8),0,.25)),1.,.3,7000),
 lambda:room(mix((loon(50.6,1.2,1.7),0,1),(glass(1.7,1.),0,.3),(bells([98,95,98,103],.09,.16,.9),.1)),.9,.3,7000))
# 39 Bạo Chúa Hổ Phách
pet(39,lambda:mix((pk(vs(c(410343,1.5,2.6,0,.02,.6),1.25)),0,.7),(pk(bell(vs(c(177253,12.4,1.5,0,.03,.5),.7),800,6,1)),.05,1),(lion(3.6,1.6,.85),.1,.8)),
 lambda:mix((pk(bell(vs(c(154637,.3,1.),.68),700,6,1)),0,1),(lion(21.67,.6,.8),.2,.6)),
 lambda:mix((stomp(),0,.8),(stomp(),.28,.9),(pk(bell(vs(c(177253,12.5,1.2),.85),900,6,1)),.42,1),(lion(3.6,1.2,1.),.45,.7)))
# 40 Cổ Long Ngọc Bích
pet(40,lambda:room(mix((pk(bell(vs(c(177253,3.3,1.8),.92),700,6,1)),0,1),(whale(7.8,1.6,1.5),.1,.5)),.9,.22),
 lambda:pk(bell(vs(c(177253,.7,1.1),.95),700,5,1)),
 lambda:mix((pk(bell(vs(c(177253,6.1,.9),1.15),700,6,1)),0,1),(pk(bell(vs(c(177253,12.5,.8),1.05),700,5,1)),.65,.8)))
# 41 Tam Giác Long Tử Tinh
pet(41,lambda:mix((snort(.7),0,.7),(pk(vs(c(233127,.8,1.5,0,.03,.4),.74)),.4,1)),
 lambda:snort(.62),
 lambda:mix((snort(.8),0,.8),(stomp(),.3,.6),(pk(vs(c(233134,.8,1.35,0,.02,.35),.8)),.42,1)))
# 42 Kiếm Long Lưu Ly
pet(42,lambda:mix((bison(6.03,1.3,1.15),0,1),(glass(.8,1.2),.15,.3)),
 lambda:mix((bison(9.69,.8,1.2),0,1),(glass(1.,.8),.1,.22)),
 lambda:mix((bison(.55,.45,1.3),0,.9),(bison(6.1,1.,1.4),.35,1),(glass(1.2,1.),.2,.3)))
