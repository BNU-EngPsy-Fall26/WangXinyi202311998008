"""Optional private speech relay. No dependencies outside Python 3.10+."""
import base64, getpass, http.server, json, os, secrets, threading, urllib.request, webbrowser
from pathlib import Path

ROOT = Path(__file__).resolve().parent
HOST = '127.0.0.1:8766'
ORIGIN = 'http://' + HOST
ENDPOINT = 'https://openspeech.bytedance.com/api/v3/tts/unidirectional'
NONCE = secrets.token_urlsafe(32)
LOCK = threading.Lock()

def request_audio(text, peer):
    style = ('像坐在旁边的大学同学，带着好奇自然地提问，轻快，别夸张。' if peer else
             '像温柔的学姐和同学面对面讨论，语气松弛，重点前自然停一下，不要播音腔。')
    content = {'req_params':{
        'text':text,
        'speaker':os.environ.get('XGJ_PEER' if peer else 'XGJ_TEACHER','zh_female_vv_uranus_bigtts'),
        'audio_params':{'format':'mp3','sample_rate':24000,'speech_rate':3 if peer else -3},
        'additions':json.dumps({'context_texts':[style]},ensure_ascii=False)
    }}
    req = urllib.request.Request(ENDPOINT, data=json.dumps(content).encode(),
           headers={'Content-Type':'application/json','X-Api-Key':KEY,'X-Api-Resource-Id':'seed-tts-2.0'})
    out=bytearray()
    with LOCK,urllib.request.urlopen(req,timeout=40) as stream:
        for line in stream:
            line=line.strip()
            if not line:continue
            entry=json.loads(line.removeprefix(b'data:').strip())
            code=entry.get('code')
            if code==20000000:break
            if code!=0:raise ValueError('服务未返回音频')
            if entry.get('data'):out.extend(base64.b64decode(entry['data']))
            if len(out)>15000000:raise ValueError()
    if not out:raise ValueError()
    return bytes(out)

class Relay(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=str(ROOT),**kwargs)
    def log_message(self,*args):pass
    def end_headers(self):
        self.send_header('Cache-Control','no-store')
        self.send_header('Referrer-Policy','no-referrer')
        self.send_header('X-Frame-Options','DENY')
        super().end_headers()
    def send_head(self):
        f=Path(self.translate_path(self.path)).resolve()
        if self.headers.get('Host')!=HOST or not f.is_relative_to(ROOT) or not f.is_file() or f.suffix not in {'.js','.css','.html','.mp3','.woff2'}:
            return self.send_error(404)
        return super().send_head()
    def do_POST(self):
        if self.path!='/speech' or self.headers.get('Host')!=HOST or self.headers.get('Origin')!=ORIGIN or not secrets.compare_digest(self.headers.get('X-Session',''),NONCE) or self.headers.get_content_type()!='application/json':
            self.send_error(403);return
        try:
            size=int(self.headers.get('Content-Length','0'))
            if not 0<size<=5000:raise ValueError()
            data=json.loads(self.rfile.read(size))
            msg=data['text'].strip()
            if not 0<len(msg)<=600:raise ValueError()
            audio=request_audio(msg,data.get('peer') is True)
        except Exception:
            self.send_error(502);return
        self.send_response(200)
        self.send_header('Content-Type','audio/mpeg')
        self.send_header('Content-Length',str(len(audio)))
        self.end_headers()
        try:self.wfile.write(audio)
        except OSError:pass
if __name__=='__main__':
    print('可选服务。点击豆包朗读后，朗读文字会发送到火山引擎，可能产生费用。仅输入豆包语音 API Key，请勿使用课程密钥。')
    KEY=os.getenv('XGJ_VOICE_KEY') or getpass.getpass('语音 API Key（输入不回显） ')
    if not KEY.strip():raise SystemExit('已取消')
    server=http.server.ThreadingHTTPServer(('127.0.0.1',8766),Relay)
    url=ORIGIN+'/index.html?voice=doubao#'+NONCE
    print('请在弹出的页面试听。仅在本机使用，不要分享本机地址。按 Ctrl+C 退出。')
    if not webbrowser.open(url):print(url)
    try:server.serve_forever()
    except KeyboardInterrupt:server.server_close()
