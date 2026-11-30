const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync(__dirname+'/app.js','utf8');
const functions=['weatherView','bindCitySearch','citySearchQuery'].map(name=>source.split('\n').find(line=>line.startsWith('function '+name+'('))).join('\n');
test('City search survives a weather refresh and corrects reported spelling',async()=>{
 const nodes={},state={page:'weather',citySearchGeneration:0,prefs:{city:'spb'},CITIES:{spb:{name:'Петербург'}},weatherCache:{},weatherBusy:new Set(),weatherError:{},validWeather:()=>false,esc:s=>s,toast:()=>{},savePrefs:()=>{},glance:()=>{},loadWeather:()=>{},$ : id=>nodes[id]};
 const body={querySelectorAll:()=>[],set innerHTML(value){for(const id of ['weather-city-form','weather-city-input','weather-city-results','weather-details','weather-city-search','weather-refresh'])nodes['#'+id]={value:'',textContent:'',innerHTML:''}}};state.body=body;
 let resolve,requested;state.json=url=>{requested=url;return new Promise(r=>resolve=r)};
 vm.createContext(state);vm.runInContext(functions,state);state.weatherView();
 const form=nodes['#weather-city-form'],input=nodes['#weather-city-input'];input.value='калиненград';
 const pending=form.onsubmit({preventDefault(){}});assert.match(decodeURIComponent(requested),/name=Калининград/);
 state.weatherView();assert.equal(nodes['#weather-city-form'],form);assert.equal(input.value,'калиненград');
 resolve({results:[{name:'Калининград',latitude:54.70639,longitude:20.51102,admin1:'Калининградская область',country:'Россия'}]});await pending;
 assert.match(nodes['#weather-city-results'].innerHTML,/Калининградская область/);
 nodes['#weather-city-results'].onclick({target:{closest:()=>({dataset:{foundCity:'0'}})}});
 assert.equal(state.prefs.customCity.name,'Калининград');assert.equal(state.prefs.customCity.lat,54.70639);
 assert.equal(state.citySearchQuery(' г. Казань '),'Казань');
});
