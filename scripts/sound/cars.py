# Tổ Ấm: the engines of the dearest cars, built from the firing order of their
# cylinders. No recording is used here, so this file runs without src/.
import numpy as np
from scipy.signal import butter,sosfiltfilt,lfilter
SR=44100
F={}
def fx(name,db,*takes): F[name]=(db,takes)
def path(points,n):    # a smooth curve through (second, value)
    from scipy.interpolate import PchipInterpolator
    t,v=zip(*points);return PchipInterpolator(t,v)(np.clip(np.arange(n)/SR,t[0],t[-1]))
def low(x,f): return sosfiltfilt(butter(2,f,'lp',fs=SR,output='sos'),x)
def high(x,f): return sosfiltfilt(butter(2,f,'hp',fs=SR,output='sos'),x)
def pipe(x,f,q):       # one resonance of the exhaust
    w=2*np.pi*f/SR;r=np.exp(-w/(2*q));return lfilter([1-r],[1,-2*r*np.cos(w),r*r],x)
def engine(dur,revs,load,cylinders,pipes,seed,rough=.12,drive=2.2):
    n=int(dur*SR);g=np.random.default_rng(seed);rpm=path(revs,n);gas=path(load,n)
    # No two turns of a crank are alike.
    wobble=low(g.standard_normal(n),14);wobble/=np.abs(wobble).max()
    turn=np.cumsum(rpm*(1+.006*wobble)/60)/SR;fire=turn*cylinders/2
    each=1+rough*g.standard_normal(cylinders);k=np.floor(fire).astype(int)%cylinders;u=fire%1
    # A sharp push from each cylinder, sharper with more gas, and hot air behind it.
    push=each[k]*(np.exp(-u*(5+9*gas))-.12)*(1-np.exp(-u*90));air=high(g.standard_normal(n),900)*np.exp(-u*4)*(.05+.22*gas)
    x=push+air+.35*np.sin(2*np.pi*turn*cylinders/4)+.18*np.sin(2*np.pi*turn);x=x-low(x,40)
    y=.45*x+sum(a*pipe(x,f,q)*6 for f,q,a in pipes)
    y=np.tanh(drive*(.35+.65*gas)*y/np.sqrt(np.mean(y*y))*.55);return y*(.3+.7*gas)
def pops(n,times,seed):  # unburnt fuel after the gas is let go
    g=np.random.default_rng(seed);x=np.zeros(n)
    for t in times:
        m=int(.07*SR);a=int(t*SR);x[a:a+m]+=(np.exp(-np.arange(m)/(.011*SR))*g.standard_normal(m)*g.uniform(.6,1))[:max(0,n-a)]
    return low(high(x,140),2600)
def ends(x,a=.01,b=.35):
    n,m=int(a*SR),int(b*SR);x=x.copy();x[:n]*=np.linspace(0,1,n);x[-m:]*=np.cos(np.linspace(0,np.pi/2,m))**2;return x/np.abs(x).max()
def hyper():
    x=engine(2.7,[(0,900),(.16,2600),(.42,1500),(.62,2300),(1.35,8300),(1.5,8500),(1.66,6100),(2.05,3300),(2.7,1500)],[(0,.25),(.12,.8),(.36,.2),(.6,.9),(1.48,1),(1.58,.25),(2.7,.12)],12,[(210,2.2,.8),(620,2.4,.75),(1480,3,.5)],5)
    return ends(low(x+.9*pops(len(x),[1.63,1.72,1.79,1.93,2.02],3),6500))
def wyrm():
    x=engine(2.9,[(0,600),(.3,1500),(.6,1100),(1.5,5200),(1.7,5300),(2.1,2700),(2.9,1000)],[(0,.4),(.25,.8),(.55,.35),(.8,1),(1.7,1),(1.85,.3),(2.9,.1)],8,[(120,2.4,1.1),(340,2.2,.8),(880,2.6,.4)],11,.22,3)
    n=len(x);t=np.arange(n)/SR;g=np.random.default_rng(2);breath=low(high(g.standard_normal(n),180),1500);breath*=path([(0,0),(.7,.1),(1.5,1),(1.9,.7),(2.9,0)],n)*(1+.35*np.sin(2*np.pi*27*t))
    return ends(low(x+.5*breath,5200),.02,.6)
def limo():
    x=engine(2.3,[(0,500),(.25,1300),(.8,800),(1.5,1700),(2.3,900)],[(0,.2),(.2,.42),(.7,.16),(1.4,.4),(2.3,.1)],12,[(95,2,1),(230,2,.6)],7,.05,1.1);x=low(x,1500)/np.abs(x).max();n=len(x);t=np.arange(n)/SR
    bells=sum(a*np.exp(-np.maximum(0,t-s)*3.4)*(t>=s)*(np.sin(2*np.pi*f*(t-s))+.3*np.sin(2*np.pi*2.76*f*(t-s))*np.exp(-np.maximum(0,t-s)*7)) for f,s,a in [(784,.02,.2),(988,.17,.18),(1175,.32,.2)])
    return ends(x*.75+bells,.01,.5)
def nova():
    n=int(2.6*SR);t=np.arange(n)/SR;g=np.random.default_rng(4);f=path([(0,70),(.5,120),(1.4,420),(1.9,520),(2.6,300)],n);ph=np.cumsum(f)/SR
    hum=sum(np.sin(2*np.pi*ph*k*(1+d))/k**1.15 for k in (1,2,3,4,6) for d in (-.004,.0037));wind=high(low(g.standard_normal(n),3800),500)*path([(0,.1),(1.3,1),(1.8,.8),(2.6,0)],n)
    shine=sum(np.sin(2*np.pi*np.cumsum(f*k)/SR+2*np.sin(2*np.pi*5.5*t))*path([(0,0),(1.1,.5),(1.6,1),(2.6,0)],n) for k in (5,7.5,10))
    return ends(low(np.tanh(.55*hum)*path([(0,.3),(.4,.8),(1.7,1),(2.6,.3)],n)+.42*wind+.09*shine,6500),.03,.7)
fx('o.hyper',-21,hyper)
fx('o.wyrm',-21,wyrm)
fx('o.limo',-24,limo)
fx('o.nova',-23,nova)
