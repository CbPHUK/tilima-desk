const assert=require('node:assert/strict');
const p=require('./personality.js');
const phrases=new Map();
for(const intent of p.intents){
 assert.ok(intent.phrases.length&&intent.mood,intent.id);
 for(const phrase of intent.phrases){const normalized=p.norm(phrase);assert.ok(!phrases.has(normalized),'Дублирующая фраза: '+phrase);phrases.set(normalized,intent.id);assert.equal(p.match('Тили, '+phrase).id,intent.id,phrase)}
 if(intent.replies){for(let previous=0;previous<intent.replies.length;previous++)for(const n of [0,.2,.5,.9,.9999]){const next=p.choose(intent,previous,()=>n);assert.notEqual(next.index,previous);assert.ok(next.text)}}
}
assert.equal(p.match('ТИЛИ, расскажи ещё').id,'again');
assert.equal(p.match('Тили, как дела, пожалуйста?').id,'how');
assert.equal(p.match('Тили, таймер на пять минут'),null);
assert.equal(p.match('Тили, сколько осталось'),null);
assert.equal(p.match('Тили, неизвестный вопрос о будущем'),null);
assert.equal(p.match('Тили, ты меня видишь').id,'vision');
console.log(`${p.intents.length} тем, ${phrases.size} уникальных фраз: разбор и отсутствие повторных ответов OK`);
