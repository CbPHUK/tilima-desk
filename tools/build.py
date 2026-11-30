from pathlib import Path
import json
repo=Path(__file__).resolve().parent.parent
root=repo/'src'
(repo/'build').mkdir(exist_ok=True)
v=repo/'vendor/package'
h=(root/'index.html').read_text()
h=h.replace('/* INLINE_CSS */',(root/'style.css').read_text()).replace('/* INLINE_VENDOR */',(v/'build/tracking-min.js').read_text()+'\n'+(v/'build/data/face-min.js').read_text()).replace('/* INLINE_CORE */',(root/'commands.js').read_text()).replace('/* INLINE_APP */','const TRACKING_LICENSE='+json.dumps((v/'LICENSE.md').read_text(),ensure_ascii=False)+';\n'+(root/'app.js').read_text()).replace('/* INLINE_ASSISTANT */',(root/'assistant.js').read_text())
(repo/'build/TILIMA-Night.html').write_text(h)

from pathlib import Path
import json,shutil,zipfile,subprocess,struct,itertools,tarfile
repo=Path(__file__).resolve().parent.parent
root=repo/'src'
(repo/'build').mkdir(exist_ok=True)
out=repo/'docs'
out.mkdir(exist_ok=True)
html=(repo/'build/TILIMA-Night.html').read_text()
html=html.replace('</body>','<script src="local-voice.js"></script><script src="personality.js"></script><script src="chat.js"></script></body>')
html=html.replace('Тили · Night','Тили · Local').replace('HTML Reader','Minip')
(out/'index.html').write_text(html)
shutil.copy(root/'local-voice.js',out/'local-voice.js')
shutil.copy(root/'personality.js',out/'personality.js')
shutil.copy(root/'chat.js',out/'chat.js')
shutil.copy(repo/'vendor/vosk/package/dist/vosk.js',out/'vosk.js')
if not (out/'ru-small.tar.gz').exists():raise SystemExit('Не найдена docs/ru-small.tar.gz: скачайте модель из репозитория.')
shutil.copy(repo/'vendor/VOSK-COPYING.txt',out/'VOSK-LICENSE.txt')
shutil.copy(repo/'vendor/package/LICENSE.md',out/'TRACKING-LICENSE.txt')
(out/'NOTICE.txt').write_text('Vosk Browser 0.0.8 by Ciaran O’Reilly — Apache-2.0\nhttps://www.npmjs.com/package/vosk-browser\nVosk and small-ru-0.22 model by Alpha Cephei — Apache-2.0\nhttps://alphacephei.com/vosk/models\ntracking.js by Eduardo A. Lundgren Melo — BSD-3-Clause\nhttps://github.com/eduardolundgren/tracking.js\n')
# Dynamic grammar constrains decoding to desk-assistant commands. [unk] permits rejection.
ones=['','одну','две','три','четыре','пять','шесть','семь','восемь','девять']
teens=['десять','одиннадцать','двенадцать','тринадцать','четырнадцать','пятнадцать','шестнадцать','семнадцать','восемнадцать','девятнадцать']
tens=['','','двадцать','тридцать','сорок','пятьдесят','шестьдесят','семьдесят','восемьдесят','девяносто']
def num(n):
 if n>=100:return 'сто'+(' '+num(n-100) if n>100 else '')
 if n<10:return ones[n]
 if n<20:return teens[n-10]
 return tens[n//10]+(' '+ones[n%10] if n%10 else '')
def unit(n):return 'минут' if 10<=n%100<=20 else 'минуту' if n%10==1 else 'минуты' if n%10 in [2,3,4] else 'минут'
durations=[f'{num(n)} {unit(n)}' for n in range(1,121)]+['полчаса','один час','два часа','три часа','пять секунд','десять секунд','тридцать секунд','сорок секунд']
commands=['отдых','включи отдых','запусти отдых','помидор','включи помидор','включи режим помидор','таймер','пауза','продолжи','продолжи таймер','стоп','останови таймер','выключи сигнал','я проснулся','сколько осталось','сколько времени','который час','погода','какая погода','курс доллара','курс','доллар','улыбнись','потанцуй','танцуй','спи','проснись','меню','главный экран','глазки','задачи','камера','смотри на меня','ты видишь меня','привет']
conversation=json.loads(subprocess.check_output(['node','-e','process.stdout.write(JSON.stringify(require(process.argv[1]).intents))',str((root/'personality.js').resolve())]))
with tarfile.open(out/'ru-small.tar.gz') as model_archive:vocab=model_archive.extractfile('model/graph/Gr.fst').read()
known={}
def has_word(word):
 if word in known:return known[word]
 data=word.encode();pos=0
 while (pos:=vocab.find(data,pos))>=0:
  if pos>=4 and struct.unpack('<I',vocab[pos-4:pos])[0]==len(data):known[word]=True;return True
  pos+=1
 known[word]=False;return False
chat_phrases=[p for intent in conversation for p in intent['phrases']]
def voice_word(word):
 if has_word(word):return word
 positions=[i for i,c in enumerate(word) if c=='е']
 for choices in itertools.product(['е','ё'],repeat=len(positions)):
  chars=list(word)
  for i,c in zip(positions,choices):chars[i]=c
  candidate=''.join(chars)
  if has_word(candidate):return candidate
 return None
supported=[]
unavailable=set()
for phrase in chat_phrases:
 converted=[voice_word(word) for word in phrase.split()]
 if all(converted):supported.append(' '.join(converted))
 else:unavailable.update(w for w,result in zip(phrase.split(),converted) if result is None)
commands.extend(supported)
commands.extend(['поболтаем','открой разговоры','что с таймером','включи камеру','выключи камеру'])
print(f'Беседа: {len(conversation)} тем, {len(chat_phrases)} фраз, {len(supported)} фраз в голосовом словаре. Неизвестные слова: '+', '.join(sorted(unavailable)))
for city in ['москве','липецке','северодвинске','петербурге']:
 commands.extend(['погода в '+city,'какая погода в '+city])
for d in durations:
 commands.extend(['таймер на '+d,'включи таймер на '+d,'поставь таймер на '+d,'отдых на '+d,'разбуди меня через '+d])
grammar={'[unk]','тили'}
for command in commands:
 grammar.add(command)
 for wake in ['тили']:grammar.add(wake+' '+command)
(out/'grammar.json').write_text(json.dumps(sorted(grammar),ensure_ascii=False))
shutil.copy(repo/'README.md',out/'INSTALL-RU.md')
names=['INSTALL-RU.md','index.html','local-voice.js','personality.js','chat.js','vosk.js','ru-small.tar.gz','grammar.json','VOSK-LICENSE.txt','TRACKING-LICENSE.txt','NOTICE.txt']
manifest={'name':'tilima-local','displayName':'Тили','appId':'732b2c6c-5ad2-4485-a19b-aec02386d5f3','homepage':'index.html','version':'3.2.1','navigationBarStatus':'hidden','orientation':'all','colorScheme':'dark','backgroundColor':'#090705','tintColor':'#ff9b45','webServerEnabled':True,'alwaysInSafeArea':False,'iOS_disableTextInteraction':False,'iOS_disableSwipeBackGesture':True,'iOS_scrollbar':{'hide':True},'files':[{'name':n,'path':n} for n in names]}
(out/'app.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
with zipfile.ZipFile(repo/'build/TILIMA.zip','w',zipfile.ZIP_DEFLATED,compresslevel=5) as z:
 for n in names+['app.json']:z.write(out/n,n)
print(f'Пакет: {repo / "build/TILIMA.zip"} · {(repo/"build/TILIMA.zip").stat().st_size/1024/1024:.1f} МБ · {len(grammar)} фраз')

exec((repo/"tools/web.py").read_text())
