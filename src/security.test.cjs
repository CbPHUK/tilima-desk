const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
test('Camera functionality and browser cloud recognition are absent',()=>{
 const files=fs.readdirSync(__dirname).filter(f=>/\.(js|html)$/.test(f));
 const code=files.map(f=>fs.readFileSync(path.join(__dirname,f),'utf8')).join('\n');
 assert.doesNotMatch(code,/showCamera|startCamera|stopCamera|camera-indicator|camera-video|tracking\.ObjectTracker|new Recognition\(/);
 const voice=fs.readFileSync(path.join(__dirname,'local-voice.js'),'utf8');
 assert.match(voice,/getUserMedia\(\{audio:[^\n]+video:false\}/);
 assert.equal((code.match(/getUserMedia\(/g)||[]).length,1);
});
test('Bundled UUID refuses partial writes in v3/v5 buffer path',()=>{
 const vm=require('node:vm');
 const bundle=fs.readFileSync(path.join(__dirname,'../vendor/vosk/package/dist/vosk.js'),'utf8');
 const start=bundle.indexOf('function v35('),end=bundle.indexOf('\n    /*',start);
 const context={DNS:'dns',URL$1:'url',stringToBytes:s=>new Uint8Array(s.length),parse:()=>new Uint8Array(16),unsafeStringify:()=>''};vm.createContext(context);vm.runInContext(bundle.slice(start,end),context);
 const generate=context.v35('test',0x30,()=>new Uint8Array(16));
 for(const offset of [-1,1,0.5,Infinity])assert.throws(()=>generate('',new Uint8Array(16),new Uint8Array(16),offset),/buffer|offset/);
 assert.throws(()=>generate('',new Uint8Array(16),new Uint8Array(8),0),/buffer/);
 const buf=new Uint8Array(20);assert.equal(generate('',new Uint8Array(16),buf,4),buf);
});
