/* Pure command and countdown logic; shared by the UI and regression checks. */
(function(root){
 'use strict';
 const words={ноль:0,один:1,одна:1,одну:1,одной:1,два:2,две:2,трех:3,три:3,четыре:4,пять:5,шесть:6,семь:7,восемь:8,девять:9,десять:10,одиннадцать:11,двенадцать:12,тринадцать:13,четырнадцать:14,пятнадцать:15,шестнадцать:16,семнадцать:17,восемнадцать:18,девятнадцать:19,двадцать:20,тридцать:30,сорок:40,пятьдесят:50,шестьдесят:60,семьдесят:70,восемьдесят:80,девяносто:90,сто:100};
 function normalize(s){return String(s).toLowerCase().replace(/ё/g,'е').replace(/[^а-яa-z0-9.,\s-]/g,' ').replace(/\s+/g,' ').trim()}
 function duration(s){s=normalize(s);if(/-\s*\d|минус|дня|дней|день|недел|суток|сутки|месяц|год/.test(s))return null;s=s.replace(/полтора часа|полторы часа/g,'90 минут').replace(/полтора минуты|полторы минуты/g,'90 секунд').replace(/полчаса/g,'30 минут').replace(/четверть часа/g,'15 минут');const tokens=s.split(' ');let out=[],sum=null;for(const t of tokens){if(Object.hasOwn?Object.hasOwn(words,t):Object.prototype.hasOwnProperty.call(words,t)){sum=(sum??0)+words[t]}else{if(sum!==null){out.push(String(sum));sum=null}out.push(t)}}if(sum!==null)out.push(String(sum));s=out.join(' ');let seconds=0,matched=false;const units=/(\d+(?:[.,]\d+)?)\s*(час(?:а|ов)?|минут(?:а|у|ы)?|мин|секунд(?:а|у|ы)?|сек)(?=\s|$|[.,])/g;for(const m of s.matchAll(units)){matched=true;seconds+=Number(m[1].replace(',','.'))*(m[2].startsWith('час')?3600:m[2].startsWith('мин')?60:1)}if(!matched){const m=s.match(/(?:на\s+|таймер\s+|отдых\s+)(\d+)\s*(?:пожалуйста)?$/);if(m)seconds=Number(m[1])*60}return seconds>=1&&seconds<=86400?Math.round(seconds):null}
 function parse(text,requireName=false){let s=normalize(text),named=/(^|\s)(тилима|тилли|тили|тиле)(?=[\s,.]|$)/.test(s);if(requireName&&!named)return{type:'ignore'};s=s.replace(/(^|\s)(тилима|тилли|тили|тиле)(?=[\s,.]|$)/g,' ').replace(/([.,])(?![0-9])/g,' ').replace(/\s+/g,' ').trim();
  if(!s)return{type:'greet'};
  if(/^(?:отмена|отмени|отменить|выключи|стоп|останови|остановить)(?:\s+(?:таймер|отдых|сигнал|помодоро|помидор|будильник))?$/.test(s)||/^(?:хватит|я проснулся|я проснулась|проснулся|проснулась)$/.test(s))return{type:'stop'};
  if(/^(?:пауза|приостанови|таймер на паузу)$/.test(s))return{type:'pause'};
  if(/^(?:продолжи|продолжить|продолжи таймер|возобнови|возобнови таймер)$/.test(s))return{type:'resume'};
  if(/сколько.*остал|остаток|что с таймером/.test(s))return{type:'remaining'};
  if(/пом[ао]дор|помидор/.test(s))return{type:'pomodoro'};
  if(/отдых|отдохн|разбуди/.test(s)){const sec=duration(s);return{type:'rest',seconds:sec??(/^(?:(?:включи|запусти|начни|режим|пожалуйста|хочу|пойду|давай|мне)\s+)*(?:отдых|отдохнуть)(?:\s+пожалуйста)?$/.test(s)?2400:null)}};
  if(/таймер/.test(s))return{type:'timer',seconds:duration(s)};
  if(/погод|температур/.test(s)){const city=/северодвин/.test(s)?'sever':/липец/.test(s)?'lipetsk':/москв/.test(s)?'moscow':/петербург|питер|спб/.test(s)?'spb':null;return{type:'weather',city}};
  if(/доллар|курс/.test(s))return{type:'fx'};
  if(/который час|сколько времени|время/.test(s))return{type:'time'};
  if(/камер|смотри на меня|видишь меня/.test(s))return{type:'camera'};
  if(/потанцуй|танцуй|танец/.test(s))return{type:'emotion',mood:'dance'};
  if(/улыбнись|радуйся/.test(s))return{type:'emotion',mood:'happy'};
  if(/спи|спать/.test(s))return{type:'emotion',mood:'sleep'};
  if(/проснись/.test(s))return{type:'emotion',mood:'happy'};
  if(/меню|функции/.test(s))return{type:'menu'};
  if(/закрой|главный экран|глазки/.test(s))return{type:'home'};
  if(/дела|задачи/.test(s))return{type:'tasks'};
  if(/привет|ты тут/.test(s))return{type:'greet'};
  return{type:'unknown'};
 }
 function remaining(timer,now){if(!timer)return 0;return timer.paused?Math.max(0,timer.remaining):Math.max(0,timer.end-now)}
 function nextPomodoro(t){if(!t||t.kind!=='pomodoro')return null;if(t.phase==='work')return{kind:'pomodoro',phase:'break',round:t.round,seconds:(t.round%4===0?t.longBreak:t.breakMinutes)*60,workMinutes:t.workMinutes,breakMinutes:t.breakMinutes,longBreak:t.longBreak};return{kind:'pomodoro',phase:'work',round:t.round+1,seconds:t.workMinutes*60,workMinutes:t.workMinutes,breakMinutes:t.breakMinutes,longBreak:t.longBreak}}
 const api={normalize,duration,parse,remaining,nextPomodoro};root.TiliCommands=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);
