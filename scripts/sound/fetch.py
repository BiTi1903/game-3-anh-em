# Download the recordings in sources.json into src/ of the current folder.
# Needs: python 3.12+, ffmpeg with rubberband, pip install numpy scipy librosa soundfile
import json,os,urllib.request
from concurrent.futures import ThreadPoolExecutor
rows=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'sources.json')))
def get(row):
    key,url=row[0],row[4];path=f"src/{key}{'' if key.endswith('.ogg') else os.path.splitext(url)[1]}"
    if os.path.exists(path):return
    with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'GameAudioTool/1.0'}),timeout=60) as r:data=r.read()
    open(path,'wb').write(data)
if __name__=='__main__':
    os.makedirs('src',exist_ok=True)
    with ThreadPoolExecutor(6) as pool:list(pool.map(get,rows))
    print(len(os.listdir('src')),'recordings')
