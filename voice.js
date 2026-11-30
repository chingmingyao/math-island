// Hybrid Natural Taiwanese Voice Engine:
// 1. Pre-generated Azure Neural zh-TW (HsiaoChenNeural) MP3 clips for warm, natural speech on every device
// 2. Upgraded Web Speech API fallback with natural Taiwanese voice ranking & child-friendly pacing
const IslandVoice = (() => {
  const hasWindow = typeof window !== 'undefined';
  const supported = hasWindow && 'speechSynthesis' in window && Boolean(window.speechSynthesis);
  const synth = supported ? window.speechSynthesis : null;
  const hasAudio = typeof Audio !== 'undefined';

  let settings = { mode: 'neural', voice: '', rate: 0.95, sfx: true };
  try {
    const saved = JSON.parse(localStorage.getItem('math-island-voice-v2') || localStorage.getItem('math-island-voice') || 'null');
    if (saved && typeof saved === 'object') settings = { ...settings, ...saved };
  } catch {}
  settings.rate = Math.min(1.15, Math.max(0.75, Number(settings.rate) || 0.95));
  if (typeof IslandSFX !== 'undefined') IslandSFX.setEnabled(settings.sfx !== false);

  let voices = [];
  let timer = null;
  let activeUtterance = null;
  let activeAudio = null;
  let guideDone = null;
  let guideTimer = null;
  let lastPraiseIdx = -1;
  let lastRetryIdx = -1;

  function persist() {
    try { localStorage.setItem('math-island-voice-v2', JSON.stringify(settings)); } catch {}
  }

  function rank(v) {
    const lang = v.lang || '';
    const name = v.name || '';
    return (
      (/^zh[-_]TW$/i.test(lang) ? 100 : /^zh[-_]CN$/i.test(lang) ? 45 : /^zh/i.test(lang) && !/HK|yue/i.test(lang) ? 25 : -200) +
      (/natural|neural|online|enhanced|premium|自然/i.test(name) ? 120 : 0) +
      (/HsiaoChen|HsiaoYu|Meijia|Hanhan|Yating|Xiaoxiao|Tingting/i.test(name) ? 20 : 0)
    );
  }

  function refresh() {
    voices = synth
      ? synth.getVoices().filter(v => /^zh/i.test(v.lang) && !/HK|yue/i.test(v.lang)).sort((a, b) => rank(b) - rank(a))
      : [];
    if (typeof document !== 'undefined' && document.querySelector('#voice-select')) {
      fillOptions();
    }
  }

  function selected() {
    return voices.find(v => v.voiceURI === settings.voice) || voices[0] || null;
  }

  function isMuted() {
    return typeof sound !== 'undefined' && !sound;
  }

  function normalizeText(text) {
    return String(text || '')
      .replace(/→/g, '，變成')
      .replace(/＝/g, '等於')
      .replace(/＋/g, '加')
      .replace(/[−-]/g, '減')
      .replace(/×/g, '乘以')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function lookupClipKey(text, explicitKey) {
    const manifest = (hasWindow && window.ISLAND_AUDIO_MANIFEST) || {};
    if (explicitKey && manifest[explicitKey]) return explicitKey;

    const clean = String(text || '').trim();
    const textMap = (hasWindow && window.ISLAND_AUDIO_TEXT_MAP) || {};
    if (textMap[clean] && manifest[textMap[clean]]) return textMap[clean];

    // Pure number match: "12" or "12顆" -> num_12 if exact number
    const numMatch = clean.match(/^(\d+)$/);
    if (numMatch && manifest[`num_${numMatch[1]}`]) return `num_${numMatch[1]}`;

    // Clock exact match: "現在是3點整" or "現在是 3 點半"
    const clockWhole = clean.match(/^現在是\s*(\d{1,2})\s*點\s*整$/);
    if (clockWhole && manifest[`clock_${clockWhole[1]}_0`]) return `clock_${clockWhole[1]}_0`;

    const clockHalf = clean.match(/^現在是\s*(\d{1,2})\s*點\s*(半|30\s*分)$/);
    if (clockHalf && manifest[`clock_${clockHalf[1]}_30`]) return `clock_${clockHalf[1]}_30`;

    return null;
  }

  function stop() {
    if (guideDone) {
      const fn = guideDone;
      guideDone = null;
      fn();
    }
    clearTimeout(guideTimer);
    clearTimeout(timer);
    if (activeAudio) {
      try {
        activeAudio.pause();
        activeAudio.currentTime = 0;
        activeAudio.onended = null;
        activeAudio.onerror = null;
      } catch {}
      activeAudio = null;
    }
    if (synth) {
      try { synth.cancel(); } catch {}
    }
    activeUtterance = null;
  }

  function playBrowserSpeech(text, onDone) {
    if (!supported) {
      onDone?.();
      return;
    }
    refresh();
    const spoken = normalizeText(text);
    const u = new SpeechSynthesisUtterance(spoken);
    const voice = selected();
    if (voice) u.voice = voice;
    u.lang = voice?.lang || 'zh-TW';
    u.rate = settings.rate;
    u.pitch = 1.04;
    u.onend = () => {
      activeUtterance = null;
      onDone?.();
    };
    u.onerror = event => {
      activeUtterance = null;
      if (event && !['canceled', 'interrupted'].includes(event.error)) {
        const status = typeof document !== 'undefined' && document.querySelector('#voice-status');
        if (status) status.textContent = '這個系統聲音暫時無法播放，建議切換成「曉臻姊姊自然語音」。';
      }
      onDone?.();
    };
    activeUtterance = u;
    synth.speak(u);
  }

  function playNeuralClip(key, fallbackText, onDone) {
    const manifest = (hasWindow && window.ISLAND_AUDIO_MANIFEST) || {};
    const src = manifest[key];
    if (!src || !hasAudio) {
      playBrowserSpeech(fallbackText, onDone);
      return;
    }
    try {
      const audio = new Audio(src);
      audio.playbackRate = Math.min(1.22, Math.max(0.8, settings.rate));
      audio.onended = () => {
        if (activeAudio === audio) activeAudio = null;
        onDone?.();
      };
      audio.onerror = () => {
        if (activeAudio === audio) activeAudio = null;
        playBrowserSpeech(fallbackText, onDone);
      };
      activeAudio = audio;
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          if (activeAudio === audio) activeAudio = null;
          playBrowserSpeech(fallbackText, onDone);
        });
      }
    } catch {
      playBrowserSpeech(fallbackText, onDone);
    }
  }

  function say(text, opts = false) {
    const options = typeof opts === 'boolean' ? { force: opts } : (opts || {});
    if (!options.force && isMuted()) return;
    stop();
    const clipKey = settings.mode === 'neural' ? lookupClipKey(text, options.key) : null;
    // Short debounce prevents chopped syllables on rapid child taps.
    timer = setTimeout(() => {
      if (clipKey) {
        playNeuralClip(clipKey, text, options.onEnd);
      } else {
        playBrowserSpeech(text, options.onEnd);
      }
    }, 90);
  }

  function guide(text, key) {
    stop();
    if (isMuted()) return Promise.resolve();
    const clipKey = settings.mode === 'neural' ? lookupClipKey(text, key) : null;
    return new Promise(resolve => {
      const done = () => {
        clearTimeout(guideTimer);
        if (guideDone === done) guideDone = null;
        resolve();
      };
      guideDone = done;
      guideTimer = setTimeout(done, Math.min(14000, Math.max(4500, String(text || '').length * 360)));
      if (clipKey) {
        playNeuralClip(clipKey, text, done);
      } else {
        playBrowserSpeech(text, done);
      }
    });
  }

  const PRAISE_TEXTS = [
    '哇！太棒了！你完全答對囉！',
    '好厲害喔！小小數學家，給你拍拍手！',
    '耶！答對了！你的腦袋轉得好快喔！',
    '超讚的！你發現數字的秘密囉！',
    '太優秀了！再來挑戰下一關吧！',
    '叮咚叮咚！完全正確，好棒喔！',
    '哇！連對這麼多題，你是數學小超人！',
    '任務完成！獲得滿滿的星星和金幣囉！'
  ];

  const RETRY_TEXTS = [
    '沒關係喔，我們一起慢慢再數一次！',
    '差一點點就答對囉，再試試看吧！',
    '好接近喔！仔細看看畫面上的小提示，再選一次！',
    '加油加油！慢慢想，你一定可以的！',
    '喔喔，多了一些些，拿掉一點再試試看！',
    '還差一點點喔，再加一些就剛剛好囉！'
  ];

  function praise(isStreak = false) {
    let idx = isStreak ? 6 : Math.floor(Math.random() * 6);
    if (idx === lastPraiseIdx) idx = (idx + 1) % 6;
    lastPraiseIdx = idx;
    const text = PRAISE_TEXTS[idx];
    say(text, { key: `praise_${idx + 1}` });
    return text;
  }

  function retry(kind = 'general') {
    let idx;
    if (kind === 'high') idx = 4;
    else if (kind === 'low') idx = 5;
    else {
      idx = Math.floor(Math.random() * 4);
      if (idx === lastRetryIdx) idx = (idx + 1) % 4;
      lastRetryIdx = idx;
    }
    const text = RETRY_TEXTS[idx];
    say(text, { key: `retry_${idx + 1}` });
    return text;
  }

  function fillOptions() {
    const select = document.querySelector('#voice-select');
    if (!select) return;
    select.replaceChildren();
    const auto = document.createElement('option');
    auto.value = '';
    auto.textContent = '自動選擇最自然的中文聲音';
    select.append(auto);
    voices.forEach(v => {
      const option = document.createElement('option');
      option.value = v.voiceURI;
      option.textContent = `${v.name}（${v.lang}）`;
      select.append(option);
    });
    select.value = settings.voice;
    const status = document.querySelector('#voice-status');
    if (!status) return;
    const hasPack = hasWindow && window.ISLAND_AUDIO_MANIFEST && Object.keys(window.ISLAND_AUDIO_MANIFEST).length > 0;
    if (settings.mode === 'neural' && hasPack) {
      status.textContent = '✨ 目前使用內建「曉臻姊姊台灣自然語音」，全裝置皆為溫柔真人感配音（動態題目自動銜接中文朗讀）。';
    } else if (!supported) {
      status.textContent = '此瀏覽器不支援系統朗讀，但仍可使用內建曉臻自然語音與音效。';
    } else {
      const voice = selected();
      status.textContent = voice
        ? `目前使用裝置聲音：${voice.name}。`
        : '正在讀取裝置中文聲音，建議切換回「曉臻姊姊自然語音」效果最自然！';
    }
  }

  function open() {
    modal(`
      <div class="modal-head">
        <h2>🔊 聲音與音效設定</h2>
        <p>挑選最舒服的聲音，陪小小探險家一起數數！</p>
      </div>
      <div class="voice-mode-group">
        <button type="button" class="mode-card ${settings.mode === 'neural' ? 'active' : ''}" data-vmode="neural">
          <span class="mode-emoji">🌟</span>
          <strong>曉臻姊姊自然語音</strong>
          <small>內建台灣溫柔真人感配音（推薦）</small>
        </button>
        <button type="button" class="mode-card ${settings.mode === 'browser' ? 'active' : ''}" data-vmode="browser">
          <span class="mode-emoji">📱</span>
          <strong>裝置系統語音</strong>
          <small>使用瀏覽器內建朗讀</small>
        </button>
      </div>
      <div class="setting-row">
        <label class="setting-label" for="voice-rate">說話速度：<strong id="rate-value">${settings.rate.toFixed(2)}x</strong></label>
        <input id="voice-rate" type="range" min="0.80" max="1.15" step="0.05" value="${settings.rate}">
        <div class="range-hints"><span>🐢 慢慢說</span><span>🐰 剛剛好</span><span>🚀 活潑快</span></div>
      </div>
      <div class="setting-row toggle-row">
        <span>🎵 互動積木與獎勵音效</span>
        <button type="button" id="sfx-toggle" class="pill-toggle ${settings.sfx ? 'on' : ''}">${settings.sfx ? '已開啟' : '已關閉'}</button>
      </div>
      <div class="setting-row">
        <label class="setting-label" for="voice-select">備用 / 系統中文聲音</label>
        <select id="voice-select"></select>
      </div>
      <p id="voice-status" class="voice-note" role="status"></p>
      <div class="modal-actions">
        <button type="button" id="voice-test" class="btn btn-primary btn-lg">▶ 試聽曉臻姊姊的聲音</button>
      </div>
    `);
    refresh();

    document.querySelectorAll('[data-vmode]').forEach(btn => {
      btn.onclick = () => {
        settings.mode = btn.dataset.vmode;
        persist();
        document.querySelectorAll('[data-vmode]').forEach(x => x.classList.toggle('active', x === btn));
        fillOptions();
        say('嗨，小小探險家！我是曉臻姊姊，我們一起開開心心玩數學吧！三顆草莓，再加七顆，就有十顆囉！', { key: 'voice_test', force: true });
      };
    });

    const selectEl = document.querySelector('#voice-select');
    if (selectEl) {
      selectEl.onchange = event => {
        settings.voice = event.target.value;
        persist();
        fillOptions();
        playBrowserSpeech('嗨，小小探險家！我們一起數一數，一、二、三！');
      };
    }

    const rateEl = document.querySelector('#voice-rate');
    if (rateEl) {
      rateEl.oninput = event => {
        settings.rate = Number(event.target.value);
        const rv = document.querySelector('#rate-value');
        if (rv) rv.textContent = settings.rate.toFixed(2) + 'x';
        persist();
      };
    }

    const sfxBtn = document.querySelector('#sfx-toggle');
    if (sfxBtn) {
      sfxBtn.onclick = () => {
        settings.sfx = !settings.sfx;
        if (typeof IslandSFX !== 'undefined') {
          IslandSFX.setEnabled(settings.sfx);
          if (settings.sfx) IslandSFX.win();
        }
        sfxBtn.classList.toggle('on', settings.sfx);
        sfxBtn.textContent = settings.sfx ? '已開啟' : '已關閉';
        persist();
      };
    }

    const testBtn = document.querySelector('#voice-test');
    if (testBtn) {
      testBtn.onclick = () => {
        say('嗨，小小探險家！我是曉臻姊姊，我們一起開開心心玩數學吧！三顆草莓，再加七顆，就有十顆囉！', { key: 'voice_test', force: true });
      };
    }
  }

  if (synth) {
    refresh();
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', refresh);
    }
  }

  return {
    say,
    stop,
    open,
    guide,
    praise,
    retry,
    getSettings: () => ({ ...settings }),
    lookupClipKey
  };
})();
