# Render every clip, encode it and write the packs the game loads. Run it in the
# folder that holds src/ (see fetch.py):
#   python <repo>/scripts/sound/pack.py <repo>/public/art/sound <repo>/public/sound-list.js [pack …]
# With names of packs behind it, only those are made again.
import json,os,struct,subprocess,sys
from multiprocessing import Pool
import numpy as np,soundfile as sf
import sfx,pets,fx,guard,air,tune,more,song,wild,cars,horns
UI='tap tick error switch paper swish pop send message invite join leave start ready count coin cloth wear zip shoe hair jewel shutter stamp'.split()
PRIZE='buy sold gem reward claim unlock upgrade win win2 lose level'.split()
SKY='o.thunder o.dragon o.whale'.split()
FARM='sow sowall harvest gather water raincall dig sprout breed mill cook build floor journey eat gulp crack hatch evolve trip home bubble splash'.split()
KITCHEN='take place bin sprinkle whisk lid cut sizzle serve pour ding deliver'.split()
SHARP=set('card carddrop punch hurt mod reload shutter sow sowall dig harvest eat crack sprout gather zip bump cue rail bubble spray hatch cloth hair coin gun g.bite g.bolt g.slime g.plant g.eaten g.mole g.root g.card o.basket o.boing o.tom o.sleigh'.split())
BOSS=set('g.wave g.big g.omen g.portal g.tide g.ebb g.gale g.erupt g.bolt g.win g.lose g.honey g.root g.freeze g.eclipse g.ink g.vault g.bigdown g.stomp'.split())
def where(k): return 'boss' if k in BOSS or k[:6]=='g.boss' else 'guard' if k[:2]=='g.' else 'tune' if k[:2]=='t.' else 'sky' if k in SKY else 'call' if k in horns.CALLS else 'horn' if k[:2]=='h.' else 'yard' if k[:2]=='o.' else 'prize' if k in PRIZE else 'ui' if k in UI else 'farm' if k in FARM else 'kitchen' if k in KITCHEN else 'games'
def mp3(x,rate):   # one channel, or two rows for stereo
    x=np.atleast_2d(np.asarray(x,np.float32));r=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar','44100','-ac',str(len(x)),'-i','-','-c:a','libmp3lame','-b:a',f'{rate}k','-write_xing','0','-id3v2_version','0','-f','mp3','-'],input=x.T.tobytes(),capture_output=True,check=True);return r.stdout
def one(job):
    kind,k,i=job;sfx.USED.clear();sfx.reseed(f'{kind} {k} {i}')
    if kind=='pet':
        x=sfx.level(pets.R[k][i](),(-19,-23,-19)[i]);rate=64
    elif kind=='air':
        L,db,f=air.A[k];x=air.loop(f(),L);y=sfx.phone(x);x=x*10**((db-10*np.log10((y**2).mean()))/20);rate=48
    elif kind=='song':
        x=song.part(k);rate=80
    elif kind=='wild':
        db,ts=wild.L[k[0]][k[1]];x=sfx.level(ts[i](),db);rate=56
    else:
        db,ts={**fx.F,**guard.F,**tune.F,**cars.F,**horns.F}[k];x=ts[i]();x=sfx.level(sfx.head(x) if k in SHARP else x,db);rate={'ui':80,'prize':80,'sky':56}.get(where(k),64)
    return job,mp3(x,rate),np.shape(x)[-1]/sfx.SR,sorted(sfx.USED)
def write(path,rows):    # length of the index, the index, then the clips
    at=0;ix={}
    for name,data in rows:ix[name]=[at,len(data)];at+=len(data)
    head=json.dumps(ix,separators=(',',':')).encode();head+=b' '*(-(len(head)+4)%4)
    open(path,'wb').write(struct.pack('<I',len(head))+head+b''.join(d for _,d in rows));return os.path.getsize(path)
if __name__=='__main__':
    out,listing=sys.argv[1:3];os.makedirs(out,exist_ok=True);F={**fx.F,**guard.F,**tune.F,**cars.F,**horns.F}
    jobs=[('pet',i,j) for i in sorted(pets.R) for j in range(3)]+[('fx',k,i) for k,(_,ts) in F.items() for i in range(len(ts))]+[('air',k,0) for k in air.A]+[('song',k,0) for k in song.PARTS]+[('wild',(p,k),i) for p,row in wild.L.items() for k,(_,ts) in row.items() for i in range(len(ts))]
    only=sys.argv[3:];jobs=[j for j in jobs if j[0]=='fx' and where(j[1]) in only] if only else jobs
    with Pool(4) as p:done=p.map(one,jobs,chunksize=2)
    packs={};used=set();total=0
    for (kind,k,i),data,d,u in done:
        used|=set(u)
        if kind=='pet':packs.setdefault(f'pet-{k}',[]).append((('call','soft','play')[i],data))
        elif kind=='air':packs.setdefault('air-'+k,[]).append((k,data))
        elif kind=='wild':packs.setdefault('air-'+k[0],[]).append((f'{k[1]}{i or ""}',data))
        elif kind=='song':packs['song-'+k]=[('song',data)]
        else:packs.setdefault(where(k),[]).append((f'{k}{i or ""}',data))
    for n,rows in packs.items():
        s=write(f'{out}/{n}.bin',rows);total+=s
        if 'pet-' not in n:print(n,len(rows),s//1024,'KB')
    print('packs',len(packs),'total',total//1024,'KB')
    table={}
    for k,(_,ts) in F.items():table.setdefault(where(k),[]).append(k+(':'+str(len(ts)) if len(ts)>1 else ''))
    open(listing,'w').write('// Written by scripts/sound/pack.py. Clips in each pack; ":3" means three takes.\nexport const packs={\n'+',\n'.join(f" {n}:'{' '.join(v)}'" for n,v in table.items())+'\n};\n// The air of a place: seconds of its loop, then what lives there and in how many takes.\nexport const airs={'+','.join(f"\n {k}:[{air.A[k][0] if k in air.A else 0},'{' '.join(n+':'+str(len(ts)) for n,(_,ts) in wild.L.get(k,{}).items())}']" for k in {**air.A,**wild.L})+'\n};\n'+f"// The lobby song: seconds from one part to the next, the parts, and which of them are quiet.\nexport const song={{length:{song.LENGTH:.4f},parts:'{"".join(song.PARTS)}',calm:'{song.CALM}'}};\n")
    if only:sys.exit()
    spare={r[0] for r in pets.SOURCES}-used;print(len(used),'sources, not used:',*spare)
