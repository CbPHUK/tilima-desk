# Executed by build.py after the Minip archive is produced.
import hashlib,zlib,struct
web=(repo/'docs');h=(web/'index.html').read_text()
meta='<meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-192.png">'
h=h.replace('</head>',meta+'</head>')
h=h.replace('</body>','''<script>if((location.protocol==='https:'||['127.0.0.1','localhost'].includes(location.hostname))&&'serviceWorker'in navigator&&!window.__minipRuntime){navigator.serviceWorker.register('./sw.js').then(async r=>{await navigator.serviceWorker.ready;toast('Файлы сохранены для работы без сети')}).catch(()=>toast('Не удалось сохранить офлайн-копию. Для повторного открытия понадобится интернет.'))}</script></body>''')
h=secure_html(h)
(web/'index.html').write_text(h)
for size in [192,512]:
 rows=[]
 for y in range(size):
  row=bytearray()
  for x in range(size):
   orange=any(abs(x-size*cx)<size*.09 and abs(y-size*.43)<size*.15 for cx in [.33,.67])
   row.extend((255,166,82) if orange else (9,7,5))
  rows.append(b'\0'+row)
 def chunk(t,data):return struct.pack('!I',len(data))+t+data+struct.pack('!I',zlib.crc32(t+data)&0xffffffff)
 (web/f'icon-{size}.png').write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('!IIBBBBB',size,size,8,2,0,0,0))+chunk(b'IDAT',zlib.compress(b''.join(rows)))+chunk(b'IEND',b''))
(web/'manifest.webmanifest').write_text(json.dumps({'name':'Тили — настольный питомец','short_name':'Тили','start_url':'./','scope':'./','display':'standalone','background_color':'#090705','theme_color':'#090705','icons':[{'src':f'icon-{n}.png','sizes':f'{n}x{n}','type':'image/png'} for n in [192,512]]},ensure_ascii=False))
assets=['./','index.html','local-voice.js','personality.js','chat.js','vosk.js','ru-small.tar.gz','grammar.json','icon-192.png','icon-512.png','manifest.webmanifest']
version=hashlib.sha256((h+(web/'local-voice.js').read_text()+(web/'chat.js').read_text()).encode()).hexdigest()[:12]
(web/'sw.js').write_text('const CACHE="tili-'+version+'",ASSETS='+json.dumps(assets)+';'+'''self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('tili-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>caches.match('index.html')));return}e.respondWith(caches.match(e.request).then(cached=>cached||fetch(e.request)))});''')

import zipfile
with zipfile.ZipFile(repo/'build/TILIMA-Android.zip','w',zipfile.ZIP_DEFLATED,compresslevel=5) as android:
 for f in web.rglob('*'):
  if f.is_file():android.write(f,'TILIMA-Android/'+str(f.relative_to(web)))
