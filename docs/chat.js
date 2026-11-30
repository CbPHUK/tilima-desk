'use strict';
const personality=TiliPersonality,replyHistory={},chatState={lastStory:null};
function chatReply(intent){let text,mood=intent.mood;
 if(intent.dynamic==='again'){const last=chatState.lastStory;if(last)return chatReply(personality.intents.find(i=>i.id===last));text='Могу рассказать шутку или маленькую историю. Что выбираешь?'}
 else if(intent.dynamic==='coin')text=Math.random()<.5?'Выпал орёл!':'Выпала решка!';
 else if(intent.dynamic==='dice')text='Кубик показал '+(1+Math.floor(Math.random()*6))+'.';
 else if(intent.dynamic==='date')text='Сегодня '+new Date().toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'})+'.';
 else if(intent.dynamic==='vision'){text=camera.active?(camera.seeing?'Вижу лицо перед камерой и смотрю в его сторону. Личность по лицу я не узнаю.':'Камера включена, но лицо пока не нашёл. Попробуй подойти ближе или добавить света.'):'Сейчас камера выключена. Включи её в меню, и попробуем посмотреть друг на друга.';mood=camera.active&&camera.seeing?'happy':'curious'}
 else if(intent.dynamic==='hearing')text=voice.active?'Слышу! Разобрал твоё обращение. Говори одну фразу, а потом делай короткую паузу.':'Сейчас микрофон выключен. Я прочитал твою фразу из поля команд.';
 else if(intent.dynamic==='quiet'){prefs.voiceReplies=false;savePrefs();if('speechSynthesis'in window)speechSynthesis.cancel();localVoice.speaking=false;text='Хорошо. Буду отвечать текстом и глазками. Чтобы вернуть голос, скажи: Тили, говори.'}
 else if(intent.dynamic==='speak'){prefs.voiceReplies=true;savePrefs();text='Вот и мой голос. Я снова на связи!'}
 else{const selected=personality.choose(intent,replyHistory[intent.id]);replyHistory[intent.id]=selected.index;text=selected.text}
 if(['joke','story'].includes(intent.id))chatState.lastStory=intent.id;
 manualSleep=false;feel(mood,text,intent.id==='night'?86400000:Math.min(22000,Math.max(8000,text.length*70)),true);announce(text);if(page==='voice'){voiceButtons();const toggle=$('#local-voice-replies');if(toggle){toggle.setAttribute('aria-pressed',prefs.voiceReplies);toggle.textContent=prefs.voiceReplies?'Вкл':'Выкл'}}return text;
}
const utilityCommand=executeCommand;
executeCommand=async function(text,requireName=true){const command=Command.parse(text,requireName&&Date.now()>voice.armedUntil);if(command.type==='ignore')return;if(/^(?:тили )?(?:поболтаем|открой разговоры)$/.test(personality.norm(text))){showChat();return}const intent=personality.match(text);if(intent){lastTouch=Date.now();voice.last=text;voice.armedUntil=0;return chatReply(intent)}if(command.type==='unknown'){manualSleep=false;feel('confused','Этой фразы я пока не знаю.',7000,true);announce('Этой фразы я пока не знаю. Спроси, как дела, попроси шутку или скажи: Тили, что ты умеешь.');if(page==='voice')voiceButtons();return}return utilityCommand(text,requireName)};
const voicePageBeforeChat=showVoice;
showVoice=function(){voicePageBeforeChat();body.insertAdjacentHTML('beforeend',`<button class="secondary wide" id="chat-phrases">О чём можно поболтать?</button>`);$('#chat-phrases').onclick=showChat};pages.voice=showVoice;$('#voice-indicator').onclick=showVoice;
function showChat(){const groups=[['hello','Поздороваться'],['how','Как дела?'],['joke','Шутка'],['story','История'],['encourage','Поддержка'],['dream','О чём мечтаешь?'],['coin','Монетка'],['dice','Кубик'],['identity','Кто ты?'],['abilities','Что умеешь?']];openPage('chat','Поболтаем?',`<p class="sub">Позови «Тили» и скажи знакомую фразу.</p><div class="grid">${groups.map(([id,label])=>`<button class="tile" data-chat="${id}"><span>${label}</span></button>`).join('')}</div><p class="note">Ещё можно сказать: «Тили, я устал», «Тили, мне грустно», «Тили, ты молодец», «Тили, спасибо», «Тили, спокойной ночи». После шутки или истории — «Тили, ещё».</p><p class="note">Ответы написаны заранее и выбираются без повторения предыдущего. Неизвестные вопросы Тили не придумывает. Беседа не записывается и не отправляется в сеть.</p>`);body.querySelectorAll('[data-chat]').forEach(b=>b.onclick=()=>{const intent=personality.intents.find(i=>i.id===b.dataset.chat);panel.close();chatReply(intent)})}
pages.chat=showChat;
const menuBeforeChat=showMenu;
showMenu=function(){menuBeforeChat();const grid=body.querySelector('.grid');grid.insertAdjacentHTML('afterbegin','<button class="tile" id="chat-menu"><b>☺</b><span>Поболтаем?</span></button>');$('#chat-menu').onclick=showChat};$('#menu').onclick=showMenu;actions.more=showMenu;
