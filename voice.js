// Prefer the best Mandarin voice the device exposes; no keys or backend required.
const IslandVoice = (() => {
  const supported = 'speechSynthesis' in window;
  const synth = supported ? window.speechSynthesis : null;
  let settings = { voice: '', rate: 0.9 };
  try { settings = { ...settings, ...JSON.parse(localStorage.getItem('math-island-voice')) }; } catch {}
  settings.rate = Math.min(1.1, Math.max(0.75, Number(settings.rate) || 0.9));
  let voices = [], timer, active, guideDone, guideTimer;
  function rank(v) {
    return (/^zh[-_]TW$/i.test(v.lang) ? 80 : /^zh[-_]CN$/i.test(v.lang) ? 40 : /^zh/i.test(v.lang) && !/HK|yue/i.test(v.lang) ? 20 : -200)
      + (/natural|neural|online|enhanced|premium|自然/i.test(v.name) ? 100 : 0)
      + (/HsiaoChen|HsiaoYu|Hanhan|Yating|Meijia|Xiaoxiao|Tingting/i.test(v.name) ? 10 : 0);
  }
  function refresh() {
    voices = synth ? synth.getVoices().filter(v => /^zh/i.test(v.lang) && !/HK|yue/i.test(v.lang)).sort((a,b) => rank(b)-rank(a)) : [];
    if (document.querySelector('#voice-select')) fillOptions();
  }
  function selected() { return voices.find(v => v.voiceURI === settings.voice) || voices[0]; }
  function stop() { if(guideDone){guideDone();guideDone=null}clearTimeout(guideTimer);clearTimeout(timer); if (synth) synth.cancel(); active = null; }
  function say(text, force = false) {
    if (!supported || (!force && typeof sound !== 'undefined' && !sound)) return;
    stop();
    // A short debounce avoids chopped syllables when a child taps quickly.
    timer = setTimeout(() => {
      refresh();
      active = new SpeechSynthesisUtterance(String(text).replace(/→/g, '，再到').replace(/＝/g, '等於').replace(/＋/g, '加上').replace(/×/g, '乘以'));
      const voice = selected();
      if (voice) active.voice = voice;
      active.lang = voice?.lang || 'zh-TW';
      active.rate = settings.rate;
      active.pitch = 1;
      active.onerror = event => { if (!['canceled','interrupted'].includes(event.error)) { const status = document.querySelector('#voice-status'); if (status) status.textContent = '這個聲音暫時無法播放，請換一個聲音再試試。'; } };
      synth.speak(active);
    }, 110);
  }
  function guide(text) {
    stop();
    if(!supported || (typeof sound !== 'undefined' && !sound)) return Promise.resolve();
    refresh();
    return new Promise(resolve=>{
      const done=()=>{clearTimeout(guideTimer);guideDone=null;resolve()};guideDone=done;
      const u=new SpeechSynthesisUtterance(text),v=selected();if(v)u.voice=v;
      u.lang=v?.lang||'zh-TW';u.rate=settings.rate;u.onend=done;u.onerror=done;active=u;
      guideTimer=setTimeout(done,Math.min(16000,Math.max(5000,text.length*400)));synth.speak(u);
    });
  }
  function persist() { try { localStorage.setItem('math-island-voice', JSON.stringify(settings)); } catch {} }
  function fillOptions() {
    const select = document.querySelector('#voice-select');
    select.replaceChildren();
    const auto = document.createElement('option'); auto.value = ''; auto.textContent = '自動選擇較自然的中文聲音'; select.append(auto);
    voices.forEach(v => { const option = document.createElement('option'); option.value = v.voiceURI; option.textContent = `${v.name}（${v.lang}）`; select.append(option); });
    select.value = settings.voice;
    const voice = selected();
    document.querySelector('#voice-status').textContent = !supported ? '此瀏覽器不支援朗讀，仍可玩所有遊戲。' : voice ? `目前使用：${voice.name}。可以試聽後選擇最喜歡的聲音。` : '裝置尚未提供中文聲音，暫用系統中文朗讀；聲音載入後會自動更新。';
  }
  function open() {
    modal(`<h2>🔊 聲音小幫手</h2><p>選一個喜歡的聲音，陪你慢慢數。</p><label class="setting-label" for="voice-select">中文聲音</label><select id="voice-select"></select><label class="setting-label" for="voice-rate">說話速度 <output id="rate-value">${settings.rate.toFixed(2)}</output></label><input id="voice-rate" type="range" min="0.75" max="1.1" step="0.05" value="${settings.rate}"><p id="voice-status" role="status"></p><button id="voice-test" class="primary">▶ 試聽聲音</button><p class="voice-note">聲音由瀏覽器與裝置提供。有自然語音時會優先選用；這裡的調整不會把系統聲音變成真人錄音。</p>`);
    refresh();
    document.querySelector('#voice-select').onchange = event => { settings.voice = event.target.value; persist(); fillOptions(); say('嗨，小小探險家！我們一起數一數，一、二、三。', true); };
    document.querySelector('#voice-rate').oninput = event => { settings.rate = Number(event.target.value); document.querySelector('#rate-value').textContent = settings.rate.toFixed(2); persist(); };
    document.querySelector('#voice-test').onclick = () => say('嗨，小小探險家！三顆草莓，再加七顆，就有十顆囉。一起試試看吧！', true);
    document.querySelector('#voice-test').disabled = !supported;
  }
  if (synth) { refresh(); synth.addEventListener('voiceschanged', refresh); }
  return { say, stop, open, guide };
})();
