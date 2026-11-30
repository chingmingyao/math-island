const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

function setup(voiceList = []) {
  const elements = new Map(), spoken = [], timers = new Map(), storage = new Map();
  let nextTimer = 0;
  const element = () => ({ textContent:'', innerHTML:'', value:'', dataset:{}, children:[],
    classList:{ add(){}, remove(){}, toggle(){} }, setAttribute(){}, addEventListener(){},
    append(child){this.children.push(child)}, replaceChildren(){this.children=[]}, showModal(){}, close(){} });
  const document = { querySelector(selector){ if(!elements.has(selector)) elements.set(selector,element()); return elements.get(selector) }, querySelectorAll(){ return [] }, createElement:element };
  const synth = { getVoices:()=>voiceList, cancel(){}, addEventListener(){}, speak(u){spoken.push(u)} };
  const context = {document,window:{speechSynthesis:synth},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},navigator:{},SpeechSynthesisUtterance:function(text){this.text=text},setTimeout(fn){const id=++nextTimer;timers.set(id,fn);return id},clearTimeout(id){timers.delete(id)}};
  vm.createContext(context);
  for(const file of ['voice.js','games.js','app.js','packing.js','lessons.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),context,{filename:file});
  return { run:code=>vm.runInContext(code,context), elements, spoken, flush(){const pending=[...timers.values()];timers.clear();pending.forEach(fn=>fn())} };
}
test('manual and cascading carry preserve the value',()=>{
  const app=setup();
  assert.equal(app.run('digits=[0,9,9,9];change(3,1);digits.join()'),'1,0,0,0');
  assert.equal(app.run('total()'),1000);
  assert.equal(app.run('auto=false;digits=[0,0,0,9];change(3,1);digits[3]'),10);
  assert.equal(app.run('carry(3);total()'),10);
});
test('rocket requires exact fuel and rewards a completed round once',()=>{
  const app=setup();
  app.run('rocketRound={target:5,fuel:4,steps:[2,2],done:false};rocket()');
  app.elements.get('#launch').onclick();
  assert.equal(app.run('data.wins'),0);
  app.run('rocketRound.fuel=5;rocket()');
  app.elements.get('#launch').onclick();app.elements.get('#launch').onclick();
  assert.equal(app.run('data.wins'),1);
  app.elements.get('#rocket-next').onclick();
  assert.equal(app.run('rocketRound.fuel'),0);
  assert.equal(app.run('rocketRound.done'),false);
});
test('bubble rounds offer unique options including their correct number',()=>{
  const app=setup();
  assert.equal(app.run('Array.from({length:100},()=>{newBubble();return bubbleRound.count>=1&&bubbleRound.count<=10&&new Set(bubbleRound.options).size===3&&bubbleRound.options.includes(bubbleRound.count)}).every(Boolean)'),true);
  assert.equal(app.run('newBubble();bubbleRound.done=true;bubbles();bubbleRound.done'),true);
});
test('speech prioritizes natural Chinese voices and debounces rapid taps',()=>{
  const app=setup([{name:'Basic Taiwan',lang:'zh-TW',voiceURI:'basic'},{name:'Microsoft HsiaoChen Online Natural',lang:'zh-TW',voiceURI:'natural'}]);
  app.run('speak("一顆");speak("兩顆");speak("三顆")');app.flush();
  assert.equal(app.spoken.length,1);
  assert.equal(app.spoken[0].voice.voiceURI,'natural');
  assert.equal(app.spoken[0].text,'三顆');
  assert.equal(app.spoken[0].rate,.9);
});
test('muting cancels pending speech and settings survive reopening',()=>{
  const app=setup();app.run('speak("等等");IslandVoice.stop()');app.flush();assert.equal(app.spoken.length,0);
  app.run('IslandVoice.open()');const rate=app.elements.get('#voice-rate');rate.oninput({target:{value:'1.05'}});
  app.run('IslandVoice.open()');assert.match(app.elements.get('#dialog-content').innerHTML,/value="1.05"/);
  app.run('sound=false;speak("不要播放")');app.flush();assert.equal(app.spoken.length,0);
});

test('packing requires ten and unpacking cannot earn duplicate rewards',()=>{
 const app=setup();app.elements.get('#pack').onclick();assert.equal(app.run('pack.bundled'),false);
 for(let i=0;i<10;i++)app.elements.get('#collect').onclick();
 app.elements.get('#pack').onclick();assert.equal(app.run('pack.bundled'),true);assert.equal(app.run('data.wins'),1);
 app.elements.get('#unpack').onclick();app.elements.get('#pack').onclick();assert.equal(app.run('data.wins'),1);
});
test('clock crosses noon and checks target only once',()=>{
 const app=setup();app.run('clockState.minutes=690;clockState.level=1;clockLesson()');app.elements.get('#clock-forward').onclick();assert.equal(app.run('clockState.minutes'),0);
 app.run('clockState.quiz=true;clockState.target=0;clockLesson()');app.elements.get('#clock-check').onclick();app.elements.get('#clock-check').onclick();assert.equal(app.run('data.wins'),1);
});

test('fusion geometry preserves all ten units in a contiguous rod or board',()=>{const app=setup();assert.equal(app.run('packingGeometry(1,320).length'),10);assert.equal(app.run('packingGeometry(1,320)[9].toY-packingGeometry(1,320)[0].toY'),198);assert.equal(app.run('packingGeometry(10,320)[9].toX-packingGeometry(10,320)[0].toX'),162);});

test('guided speech resolves on completion and cancellation',async()=>{const app=setup();const first=app.run('IslandVoice.guide("十個一")');assert.equal(app.spoken.length,1);app.spoken[0].onend();await first;const second=app.run('IslandVoice.guide("一個十")');app.run('IslandVoice.stop()');await second;});
