"""Optional local classroom and speech server, Python 3.10+."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import hashlib, io, json, os, re, shutil, tarfile, threading, wave, webbrowser
from pathlib import Path
from urllib.request import urlopen
import numpy as np
import sherpa_onnx as so

ROOT = Path(__file__).resolve().parent
NAME = 'kokoro-multi-lang-v1_1'
CACHE = Path(os.getenv('XGJ_CACHE', Path.home()/'.xgj-ai'))
MODEL = CACHE/NAME
URL = 'https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/'+NAME+'.tar.bz2'
HOST = '127.0.0.1'
PORT = 8765
ORIGIN = f'http://{HOST}:{PORT}'
LOCK = threading.Lock()

def prepare():
    CACHE.mkdir(exist_ok=True, parents=True)
    if not all((MODEL/f).exists() for f in ['model.onnx','voices.bin','tokens.txt','lexicon-zh.txt','lexicon-us-en.txt','espeak-ng-data']):
        print('首次运行要从 GitHub 下载约 348 MiB 语音模型，请稍候。',flush=True)
        arc = CACHE/'kokoro.tar.bz2'
        with urlopen(URL,timeout=100) as inp, arc.open('wb') as out:
            shutil.copyfileobj(inp,out)
        digest = hashlib.sha256()
        with arc.open('rb') as stream:
            for part in iter(lambda:stream.read(1024**2),b''):
                digest.update(part)
        if digest.hexdigest()!='b78e1ac42b852e839cceaafbe88f66806bf5860992d1d7b9a3f2ad1198427aed':
            raise ValueError('语音模型未通过完整性校验。')
        with tarfile.open(arc,'r:bz2') as pack:
            for member in pack:
                if not member.isfile(): continue
                filename=(CACHE/member.name).resolve()
                if not filename.is_relative_to(MODEL.resolve()): raise ValueError('无效路径')
                filename.parent.mkdir(exist_ok=True,parents=True)
                with pack.extractfile(member) as src,filename.open('wb') as dst:
                    shutil.copyfileobj(src,dst)
        arc.unlink()
    d=str(MODEL)+os.sep
    m=so.OfflineTtsKokoroModelConfig(model=d+'model.onnx',voices=d+'voices.bin',tokens=d+'tokens.txt',lexicon=d+'lexicon-zh.txt,'+d+'lexicon-us-en.txt',data_dir=d+'espeak-ng-data',lang='zh')
    return so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(kokoro=m,num_threads=3),max_num_sentences=1))

def synth(text,peer):
    text=text.replace('7±2','七加减二').replace('4±1','四加减一').replace('SEEV','四因素注意分配模型')
    with LOCK:
        w = engine.generate(text, sid=9 if peer else 6,speed=1.06 if peer else 1.04)
    y=np.asarray(w.samples,dtype='float32')
    if not y.size or not np.isfinite(y).all(): raise ValueError()
    y*=min(.89/(np.max(abs(y))+1e-6),.072/(np.std(y)+1e-6))
    stream=io.BytesIO()
    with wave.open(stream,'wb') as wav:
        wav.setnchannels(1)
        wav.setsampwidth(2)
        wav.setframerate(w.sample_rate)
        wav.writeframes((y*32767).astype('<i2').tobytes())
    return stream.getvalue()

class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=str(ROOT),**kwargs)
    def log_message(self,*args): pass
    def send_head(self):
        path=Path(self.translate_path(self.path)).resolve()
        if self.headers.get('Host')!=f'{HOST}:{PORT}' or not path.is_relative_to(ROOT) or path.suffix not in {'.html','.mp3','.js','.css','.woff2'} or not path.is_file():
            self.send_error(404)
            return None
        return super().send_head()
    def do_POST(self):
        if (self.path!='/speech' or self.headers.get('Origin')!=ORIGIN or
            self.headers.get('Host')!=f'{HOST}:{PORT}' or self.headers.get_content_type()!='application/json'):
            self.send_error(403)
            return
        try:
            size=int(self.headers.get('Content-Length','0'))
            if not 0<size<=2048: raise ValueError()
            data=json.loads(self.rfile.read(size))
            txt=data['text'].strip()
            if not 1<=len(txt)<=120 or not re.search(r'\w',txt): raise ValueError()
            audio=synth(txt,data.get('peer') is True)
        except Exception:
            self.send_error(400)
            return
        self.send_response(200)
        self.send_header('Content-Type','audio/wav')
        self.send_header('Content-Length',str(len(audio)))
        self.send_header('Cache-Control','no-store')
        self.end_headers()
        try: self.wfile.write(audio)
        except (ConnectionError,BrokenPipeError): pass

if __name__=='__main__':
    engine=prepare()
    server=ThreadingHTTPServer((HOST,PORT),Handler)
    url=ORIGIN+'/index.html?voice=local'
    print('心工匠 AI 已开启本地语音。请访问 '+url+' 。按 Ctrl+C 关闭。',flush=True)
    if not os.getenv('XGJ_NO_BROWSER'): webbrowser.open(url)
    try: server.serve_forever()
    except KeyboardInterrupt: server.server_close()
