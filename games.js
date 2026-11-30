let bubbleRound = null;
let rocketRound = null;
const randomInt = (min,max) => min + Math.floor(Math.random()*(max-min+1));
function newBubble() {
  const count = randomInt(1,10);
  const options = new Set([count]);
  while (options.size < 3) options.add(randomInt(1,10));
  bubbleRound = { count, options: [...options].sort(() => Math.random()-.5), done: false, counted: 0 };
}
function bubbles() {
  if (!bubbleRound) newBubble();
  const r = bubbleRound;
  $('#game').innerHTML = head('海底數數泡泡','幫小魚找對數字泡泡。沒有時間限制，慢慢數！','數量配對 · 1～10') + `<div class="ocean"><div class="ocean-label">小魚有幾隻？</div><div class="fish-school">${Array.from({length:r.count},(_,i)=>`<button class="fish ${i<r.counted?'counted':''}" data-fish="${i}" aria-label="數第 ${i+1} 隻小魚">🐠<span>${i<r.counted?i+1:'點我數'}</span></button>`).join('')}</div><div class="bubble-choices">${r.options.map(n=>`<button class="bubble ${r.done&&n===r.count?'correct':''}" data-bubble="${n}" aria-label="選擇 ${n} 隻">${n}</button>`).join('')}</div><div class="sea-floor" aria-hidden="true">🌿 🪸 🐚 🌿</div></div><div class="choices"><button id="bubble-listen">🔊 聽題目</button><button id="bubble-next" class="primary">${r.done?'再找一群小魚':'換一群小魚'}</button></div><div class="hint">${r.done?'✨ 找到囉！小魚謝謝你的幫忙。':'💡 點點每隻小魚，數字會留下來，幫你記住數到哪裡。'}</div>`;
  document.querySelectorAll('[data-fish]').forEach(b => b.onclick = () => { r.counted = Math.max(r.counted,Number(b.dataset.fish)+1); bubbles(); speak(`${Number(b.dataset.fish)+1} 隻`); });
  document.querySelectorAll('[data-bubble]').forEach(b => b.onclick = () => {
    if(r.done) return;
    if(Number(b.dataset.bubble)===r.count) { r.done=true; bubbles(); win(); }
    else { tip('我們再數一次吧！點點小魚，牠會陪你數。'); b.classList.add('wiggle'); }
  });
  $('#bubble-listen').onclick=()=>speak('這裡有幾隻小魚呢？點小魚數一數，再選數字泡泡。');
  $('#bubble-next').onclick=()=>{newBubble();bubbles();speak('新的小魚來囉！一共有幾隻呢？')};
}
function newRocket() { rocketRound={target:randomInt(5,10),fuel:0,steps:[],done:false}; }
function rocket() {
  if(!rocketRound) newRocket();
  const r=rocketRound;
  $('#game').innerHTML=head('火箭集十任務','幫小火箭收集剛剛好的能量，一起去看星星。','加法與分解 · 5～10')+`<div class="space ${r.done?'launched':''}"><div class="space-stars" aria-hidden="true">✦ · ✧ · ✦</div><div class="rocket-ship" aria-label="${r.done?'火箭已發射':'等待能量的火箭'}">🚀</div><div class="mission">這次需要 <strong>${r.target}</strong> 格能量</div><div class="fuel-cells" aria-label="已有 ${r.fuel} 格，共需 ${r.target} 格">${Array.from({length:r.target},(_,i)=>`<span class="fuel-cell ${i<r.fuel?'charged':''}">${i+1}</span>`).join('')}</div><p class="fuel-readout">已收集 ${r.fuel} 格 · 還差 ${r.target-r.fuel} 格</p></div><div class="choices">${[1,2,5].map(n=>`<button class="secondary" data-fuel="${n}" ${r.done?'disabled':''}>⚡ 加 ${n} 格</button>`).join('')}<button id="launch" class="primary" ${r.done?'disabled':''}>🚀 發射</button></div><div class="equation">${r.steps.length?r.steps.join(' ＋ '):'0'} ＝ ${r.fuel}</div><div class="choices"><button id="fuel-undo" ${r.done?'disabled':''}>拿回上次能量</button><button id="rocket-next">新的任務</button><button id="rocket-listen">🔊 聽任務</button></div><div class="hint">${r.done?'🌟 任務成功！你把能量湊得剛剛好。':'💡 選擇 1、2 或 5 格能量，裝到剛剛好，再按發射。'}</div>`;
  document.querySelectorAll('[data-fuel]').forEach(b=>b.onclick=()=>{
    if(r.done)return;
    const n=Number(b.dataset.fuel);
    if(r.fuel+n>r.target){tip(`只差 ${r.target-r.fuel} 格囉，試試小一點的能量。`);return}
    r.fuel+=n;r.steps.push(n);rocket();speak(r.fuel===r.target?'能量滿了！按發射，一起出發吧。':`現在有 ${r.fuel} 格，還差 ${r.target-r.fuel} 格。`);
  });
  $('#launch').onclick=()=>{if(r.done)return;if(r.fuel!==r.target){tip(`再收集 ${r.target-r.fuel} 格，就能出發囉。`);return}r.done=true;rocket();win()};
  $('#fuel-undo').onclick=()=>{if(r.done)return;r.fuel-=r.steps.pop()||0;rocket()};
  $('#rocket-next').onclick=()=>{newRocket();rocket();speak(`新的任務！一起收集 ${rocketRound.target} 格能量。`)};
  $('#rocket-listen').onclick=()=>speak(`小火箭需要 ${r.target} 格能量。現在有 ${r.fuel} 格，還差 ${r.target-r.fuel} 格。`);
}
