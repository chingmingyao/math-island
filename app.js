// Main App Shell: Island Map, Animated SVG Mascot Bobo, Confetti Engine, Daily Quests, Pet Garden, Parent Report
let sound = true;

function modal(html) {
  const content = document.querySelector('#dialog-content');
  const dlg = document.querySelector('#dialog');
  if (!content || !dlg) return;
  content.innerHTML = html;
  if (typeof dlg.showModal === 'function') {
    if (!dlg.open) dlg.showModal();
  }
}

const MathIsland = (() => {
  let currentTab = 'home';
  let toastTimer = null;

  const ZONES = [
    {
      id: 'place',
      cardClass: 'card-place',
      icon: '🏠',
      title: '積木魔法屋',
      desc: '動手把 10 個一打包成 1 個十、10 個十打包成 1 個百，再蓋數字城堡！',
      pills: ['10進位打包', '100百板', '數字建築師']
    },
    {
      id: 'multiply',
      cardClass: 'card-multiply',
      icon: '🍓',
      title: '乘法果園',
      desc: '一籃一籃收集水果、轉轉點陣方格、聽自然九九口訣，再餵飽小怪獸！',
      pills: ['果籃跳數', '九九口訣表', '餵食小怪獸']
    },
    {
      id: 'clock',
      cardClass: 'card-clock',
      icon: '🕒',
      title: '滴答時鐘鎮',
      desc: '手指直接撥動指針，搭配外圈 5 分鐘小幫手與小熊生活作息故事！',
      pills: ['手動撥指針', '整點與半點', '5分鐘計數']
    },
    {
      id: 'ten',
      cardClass: 'card-ten',
      icon: '🚀',
      title: '湊十太空站',
      desc: '找出加起來等於 10 的好朋友裝滿能量艙，倒數三二一發射火箭！',
      pills: ['十格好朋友', '火箭能量', '進位暖身']
    },
    {
      id: 'shop',
      cardClass: 'card-shop',
      icon: '🛒',
      title: '小小便利商店',
      desc: '使用台灣 1、5、10、50、100 元錢幣結帳，體驗 10 換 1 魔法換錢機！',
      pills: ['台灣錢幣', '10換1換錢機', '生活應用']
    },
    {
      id: 'bubbles',
      cardClass: 'card-bubbles',
      icon: '🫧',
      title: '數學泡泡島',
      desc: '戳破湊十配對泡泡、乘法閃電泡泡、海底數數魚，連擊賺大把金幣！',
      pills: ['湊十配對', '乘法泡泡', '海底數數']
    }
  ];

  // Cute custom SVG Owl Mascot "波波"
  function owlSVG(small = false) {
    return `
      <svg class="owl-svg" viewBox="0 0 120 120" aria-hidden="true">
        <defs>
          <linearGradient id="owlBody${small ? 'S' : 'L'}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#ffb85c"/>
            <stop offset="100%" stop-color="#e8872b"/>
          </linearGradient>
        </defs>
        <!-- Ears -->
        <polygon points="24,36 32,12 48,26" fill="#d97719"/>
        <polygon points="96,36 88,12 72,26" fill="#d97719"/>
        <!-- Body -->
        <ellipse cx="60" cy="66" rx="44" ry="44" fill="url(#owlBody${small ? 'S' : 'L'})"/>
        <!-- Belly -->
        <ellipse cx="60" cy="80" rx="28" ry="24" fill="#fff5dd"/>
        <path d="M46 76 Q52 82 58 76 M62 76 Q68 82 74 76 M53 86 Q60 92 67 86" fill="none" stroke="#e5b86e" stroke-width="3" stroke-linecap="round"/>
        <!-- Wings -->
        <ellipse cx="18" cy="68" rx="11" ry="20" transform="rotate(14 18 68)" fill="#d97719"/>
        <ellipse cx="102" cy="68" rx="11" ry="20" transform="rotate(-14 102 68)" fill="#d97719"/>
        <!-- Eye circles -->
        <circle cx="43" cy="52" r="16" fill="#ffffff"/>
        <circle cx="77" cy="52" r="16" fill="#ffffff"/>
        <g class="owl-blink">
          <circle cx="45" cy="52" r="8" fill="#2c3a47"/>
          <circle cx="75" cy="52" r="8" fill="#2c3a47"/>
          <circle cx="48" cy="49" r="3" fill="#ffffff"/>
          <circle cx="78" cy="49" r="3" fill="#ffffff"/>
        </g>
        <!-- Cheeks -->
        <ellipse cx="29" cy="63" rx="6" ry="3.5" fill="#ff8f8f" opacity="0.65"/>
        <ellipse cx="91" cy="63" rx="6" ry="3.5" fill="#ff8f8f" opacity="0.65"/>
        <!-- Beak -->
        <polygon points="54,58 66,58 60,69" fill="#ffca28" stroke="#d98a00" stroke-width="1.5" stroke-linejoin="round"/>
        <!-- Feet -->
        <ellipse cx="47" cy="108" rx="8" ry="4.5" fill="#f39c12"/>
        <ellipse cx="73" cy="108" rx="8" ry="4.5" fill="#f39c12"/>
      </svg>
    `;
  }

  function coachBar(text, onSpeak) {
    window._boboSpeak = onSpeak;
    return `
      <div class="coach-bar">
        <div class="coach-avatar">${owlSVG(true)}</div>
        <div class="coach-text">${text}</div>
        <button type="button" class="coach-speak-btn" onclick="window._boboSpeak && window._boboSpeak()">🔊 再聽一次</button>
      </div>
    `;
  }

  function toast(msg) {
    const el = document.querySelector('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
  }

  // Lightweight zero-dependency confetti celebration
  function launchConfetti() {
    const canvas = document.querySelector('#confetti-canvas');
    if (!canvas || !canvas.getContext) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ['#ff6b6b', '#ffd32a', '#4cd137', '#45aaf2', '#ff9f43', '#a29bfe'];
    const parts = Array.from({ length: 65 }, () => ({
      x: canvas.width * (0.25 + Math.random() * 0.5),
      y: canvas.height * 0.32,
      vx: (Math.random() - 0.5) * 14,
      vy: -6 - Math.random() * 10,
      size: 7 + Math.random() * 7,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.25,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 1
    }));

    let frame = 0;
    function step() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      parts.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.36;
        p.rot += p.vr;
        p.life -= 0.015;
        if (p.life > 0 && p.y < canvas.height + 30) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
          ctx.restore();
        }
      });
      frame += 1;
      if (alive && frame < 95) {
        requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    requestAnimationFrame(step);
  }

  function updateHUD() {
    const st = IslandState.get();
    const starsEl = document.querySelector('#hud-stars');
    const coinsEl = document.querySelector('#hud-coins');
    const dailyEl = document.querySelector('#hud-daily');
    const dailyBtn = document.querySelector('#btn-daily');
    if (starsEl) starsEl.textContent = st.stars;
    if (coinsEl) coinsEl.textContent = st.coins;
    const d = IslandState.getDailyReadyCount();
    if (dailyEl) dailyEl.textContent = d.chestReady ? '領寶箱!' : `${d.done}/${d.total}`;
    if (dailyBtn) dailyBtn.classList.toggle('ready', d.chestReady);
  }

  function celebrate(topic, opts = {}) {
    const res = IslandState.recordWin(topic, opts);
    updateHUD();
    IslandSFX.win();
    launchConfetti();
    const panel = document.querySelector('.game-panel');
    if (panel) {
      panel.classList.remove('celebrate');
      void panel.offsetWidth;
      panel.classList.add('celebrate');
    }

    const rewardNote = `⭐ +1  🪙 +${res.coinReward}`;
    toast(opts.message ? `${opts.message}（${rewardNote}）` : `太棒了！（${rewardNote}）`);

    if (!opts.silentPraise) {
      if (res.allDailyDone) {
        IslandVoice.say('太棒了！今天的冒險任務全部完成，快來打開大寶箱吧！', { key: 'daily_done' });
      } else {
        IslandVoice.praise(res.streak >= 3);
      }
    }
  }

  function renderHome() {
    const stage = document.querySelector('#stage');
    if (!stage) return;
    const st = IslandState.get();
    const ownedPets = IslandState.PET_CATALOG.filter(p => st.pets.includes(p.id));
    const daily = IslandState.getDailyReadyCount();

    stage.innerHTML = `
      <section class="hero-island">
        <button type="button" id="bobo-greet" class="hero-owl-btn" aria-label="點波波貓頭鷹打招呼">
          ${owlSVG(false)}
        </button>
        <div class="hero-copy">
          <h1>歡迎來到<span>數學探險島</span>！</h1>
          <div class="hero-speech">
            <span>🦉 波波：「今天想先去哪座小島玩呢？」</span>
            <button type="button" id="bobo-say-hi">🔊 聽波波說話</button>
          </div>
          <div style="margin-top:10px;font-size:14px;font-weight:800;color:#4a677d">
            🎁 今日冒險進度：已完成 ${daily.done} / ${daily.total} 個任務
            ${daily.chestReady ? ' · <strong style="color:#d97719">大寶箱可以開囉！</strong>' : ''}
          </div>
        </div>
        <div class="hero-pets-preview">
          <small>🐾 住在你小島的好朋友 (${ownedPets.length}/${IslandState.PET_CATALOG.length})</small>
          <div class="pet-strip">${ownedPets.slice(0, 6).map(p => `<span title="${p.name}">${p.emoji}</span>`).join('')}</div>
          <button type="button" id="home-open-garden" class="btn btn-sm btn-sun">逛逛我的小島樂園</button>
        </div>
      </section>

      <section class="island-grid" aria-label="六大數學冒險小島">
        ${ZONES.map(z => {
          const stars = IslandState.getZoneStars(z.id);
          return `
            <button type="button" class="island-card ${z.cardClass}" data-enter="${z.id}">
              <div class="island-card-top">
                <div class="island-badge-icon">${z.icon}</div>
                <div class="island-stars" aria-label="熟練度 ${stars} 顆星">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
              </div>
              <h2>${z.title}</h2>
              <p>${z.desc}</p>
              <div class="island-pills">
                ${z.pills.map(p => `<span>${p}</span>`).join('')}
              </div>
            </button>
          `;
        }).join('')}
      </section>
    `;

    const greet = () => {
      IslandSFX.pop();
      IslandVoice.say('嗨！小小探險家，歡迎來到數學探險島！今天想先去哪裡玩呢？', { key: 'welcome' });
    };
    const boboBtn = document.querySelector('#bobo-greet');
    if (boboBtn) boboBtn.onclick = greet;
    const hiBtn = document.querySelector('#bobo-say-hi');
    if (hiBtn) hiBtn.onclick = greet;
    const gardenBtn = document.querySelector('#home-open-garden');
    if (gardenBtn) gardenBtn.onclick = () => { IslandSFX.tap(); openGarden(); };

    document.querySelectorAll('[data-enter]').forEach(btn => {
      btn.onclick = () => {
        IslandSFX.tap();
        navigate(btn.dataset.enter, true);
      };
    });
  }

  function navigate(tab, announce = false) {
    currentTab = tab;
    IslandVoice.stop();
    const quickNav = document.querySelector('#quick-nav');
    if (quickNav) {
      quickNav.classList.toggle('hidden', tab === 'home');
      quickNav.querySelectorAll('[data-nav]').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.nav === tab);
      });
    }

    if (tab === 'home') renderHome();
    else if (tab === 'place') PlaceModule.render();
    else if (tab === 'multiply') MultiplyModule.render();
    else if (tab === 'clock') ClockModule.render();
    else if (tab === 'ten') GamesModule.renderTen();
    else if (tab === 'shop') GamesModule.renderShop();
    else if (tab === 'bubbles') GamesModule.renderBubbles();

    if (announce && tab !== 'home') {
      const introMap = {
        place: ['歡迎來到積木魔法屋！滿十個就能打包變身喔！', 'intro_place'],
        multiply: ['歡迎來到乘法果園！一組一組數，九九乘法超簡單！', 'intro_multiply'],
        clock: ['歡迎來到滴答時鐘鎮！動動手指，一起撥時鐘看時間吧！', 'intro_clock'],
        ten: ['歡迎來到湊十太空站！找好朋友湊滿十，火箭就能發射囉！', 'intro_ten'],
        shop: ['歡迎來到小小便利商店！拿拿錢幣，來當小小店長吧！', 'intro_shop'],
        bubbles: ['歡迎來到數學泡泡島！戳破正確的泡泡，收集星星和金幣！', 'intro_bubbles']
      };
      if (introMap[tab]) {
        IslandVoice.say(introMap[tab][0], { key: introMap[tab][1] });
      }
    }
    window.scrollTo?.({ top: 0, behavior: 'smooth' });
  }

  function openDaily() {
    const st = IslandState.get();
    const d = IslandState.getDailyReadyCount();
    modal(`
      <div class="modal-head">
        <h2>🎁 今日冒險任務</h2>
        <p>每天完成三個輕鬆小任務，就能打開閃亮亮的大寶箱！</p>
      </div>
      <div class="quest-list">
        ${st.daily.quests.map(q => {
          const pct = Math.min(100, Math.round((q.progress / q.target) * 100));
          const done = q.progress >= q.target;
          return `
            <div class="quest-row ${done ? 'done' : ''}">
              <span class="quest-icon">${q.icon}</span>
              <div class="quest-info">
                <strong>${q.title}</strong>
                <div class="quest-bar"><i style="width:${pct}%"></i></div>
              </div>
              <strong>${done ? '✅ 完成' : `${q.progress}/${q.target}`}</strong>
              ${!done ? `<button type="button" class="btn btn-sm btn-sky" data-goquest="${q.id}">出發</button>` : ''}
            </div>
          `;
        }).join('')}
      </div>
      <div class="modal-actions">
        ${st.daily.chestClaimed
          ? '<button type="button" class="btn btn-green btn-lg" disabled>🎉 今日大寶箱已領取！明天再來玩！</button>'
          : d.chestReady
            ? '<button type="button" id="claim-chest" class="btn btn-sun btn-lg">🎁 打開今日大寶箱（⭐+5・🪙+30）</button>'
            : '<button type="button" class="btn btn-lg" disabled>🔒 完成 3 個任務即可開啟寶箱</button>'}
      </div>
    `);

    document.querySelectorAll('[data-goquest]').forEach(btn => {
      btn.onclick = () => {
        document.querySelector('#dialog')?.close();
        navigate(btn.dataset.goquest, true);
      };
    });
    const claimBtn = document.querySelector('#claim-chest');
    if (claimBtn) {
      claimBtn.onclick = () => {
        if (IslandState.claimDailyChest()) {
          IslandSFX.chest();
          launchConfetti();
          updateHUD();
          IslandVoice.say('任務完成！獲得滿滿的星星和金幣囉！', { key: 'praise_8' });
          openDaily();
          if (currentTab === 'home') renderHome();
        }
      };
    }
  }

  function openGarden() {
    const st = IslandState.get();
    const owned = IslandState.PET_CATALOG.filter(p => st.pets.includes(p.id));
    modal(`
      <div class="modal-head">
        <h2>🐾 我的小島樂園 & 寵物商店</h2>
        <p>你現在有 <strong>⭐ ${st.stars} 顆星星</strong> 和 <strong>🪙 ${st.coins} 枚金幣</strong>！點點草原上的好朋友跟牠們打招呼！</p>
      </div>
      <div class="garden-meadow">
        ${owned.map(p => `
          <button type="button" class="garden-pet-btn" data-pettap="${p.id}">
            <span>${p.emoji}</span>
            <small>${p.name}</small>
          </button>
        `).join('')}
      </div>
      <h3 style="margin:0 0 12px;color:#214e6b">🛍️ 邀請新朋友來住小島</h3>
      <div class="pet-shop-grid">
        ${IslandState.PET_CATALOG.map(p => {
          const isOwned = st.pets.includes(p.id);
          const canBuy = !isOwned && st.coins >= p.cost;
          return `
            <div class="pet-shop-card ${isOwned ? 'owned' : ''}">
              <div class="pet-shop-emoji">${p.emoji}</div>
              <strong>${p.name}</strong>
              <small style="color:#5f6f7e;font-size:12px">${p.desc}</small>
              ${isOwned
                ? '<span style="color:#2f8a36;font-weight:900;font-size:14px;margin-top:4px">✓ 已住進小島</span>'
                : `<button type="button" class="btn btn-sm ${canBuy ? 'btn-sun' : ''}" data-buypet="${p.id}" ${canBuy ? '' : 'disabled'}>🪙 ${p.cost} 邀請</button>`}
            </div>
          `;
        }).join('')}
      </div>
    `);

    document.querySelectorAll('[data-pettap]').forEach(btn => {
      btn.onclick = () => {
        IslandSFX.pop();
        const pick = Math.random() < 0.5 ? ['好開心喔！我們一起繼續玩數學吧！', 'pet_tap_1'] : ['你今天表現得超棒的，我最喜歡你了！', 'pet_tap_2'];
        IslandVoice.say(pick[0], { key: pick[1] });
        toast(`🐾 ${btn.querySelector('small').textContent} 開心地跳了起來！`);
      };
    });

    document.querySelectorAll('[data-buypet]').forEach(btn => {
      btn.onclick = () => {
        const res = IslandState.buyPet(btn.dataset.buypet);
        if (res.ok) {
          IslandSFX.chest();
          launchConfetti();
          updateHUD();
          IslandVoice.say('耶！新的好朋友住進你的數學小島囉！', { key: 'pet_buy' });
          toast(`🎉 ${res.item.name} 住進你的數學小島囉！`);
          openGarden();
          if (currentTab === 'home') renderHome();
        }
      };
    });
  }

  function openParent() {
    const st = IslandState.get();
    const mulEntries = [2, 3, 4, 5, 6, 7, 8, 9].map(n => {
      const s = st.mulStats[n] || { correct: 0, tries: 0 };
      const pct = s.tries ? Math.round((s.correct / s.tries) * 100) : null;
      return `<div class="mul-stat-chip"><strong>${n} 的乘法</strong><div>${s.tries ? `${s.correct}/${s.tries} (${pct}%)` : '尚未練習'}</div></div>`;
    }).join('');

    modal(`
      <div class="modal-head">
        <h2>📋 家長學習小筆記</h2>
        <p>陪伴 6 歲孩子循序漸進建立「十百進位、九九乘法、時鐘與數感」。</p>
      </div>
      <div class="parent-grid">
        <div class="parent-stat"><strong>${st.wins}</strong><small>累計完成挑戰</small></div>
        <div class="parent-stat"><strong>${st.stars}</strong><small>收集星星數</small></div>
        <div class="parent-stat"><strong>${st.bestStreak}</strong><small>最高連勝紀錄</small></div>
      </div>
      <h3 style="margin:0 0 8px;color:#214e6b">各主題探索次數</h3>
      <div class="quest-list" style="margin-bottom:16px">
        ${ZONES.map(z => {
          const count = st.mastery[z.id] || 0;
          const stars = IslandState.getZoneStars(z.id);
          return `<div class="quest-row"><span class="quest-icon">${z.icon}</span><div class="quest-info"><strong>${z.title}</strong><small style="color:#5f6f7e">完成 ${count} 次</small></div><span>${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</span></div>`;
        }).join('')}
      </div>
      <h3 style="margin:0 0 8px;color:#214e6b">九九乘法各家族掌握度</h3>
      <div class="mul-mastery-grid">${mulEntries}</div>
      <p class="voice-note">💡 <strong>給家長的陪伴小撇步</strong>：6 歲建議先從「積木打包 10→100」、「2・5・10 的乘法」、「整點與半點時鐘」開始，每天玩 10 分鐘完成 3 個今日任務最能維持熱情！所有紀錄皆保存在本機瀏覽器中。</p>
    `);
  }

  function init() {
    const brandBtn = document.querySelector('#brand-home');
    if (brandBtn) brandBtn.onclick = () => { IslandSFX.tap(); navigate('home'); };

    document.querySelectorAll('[data-nav]').forEach(btn => {
      btn.onclick = () => {
        IslandSFX.tap();
        navigate(btn.dataset.nav, btn.dataset.nav !== 'home');
      };
    });

    const soundBtn = document.querySelector('#btn-sound');
    if (soundBtn) {
      soundBtn.onclick = () => {
        sound = !sound;
        soundBtn.textContent = sound ? '🔊' : '🔇';
        soundBtn.setAttribute('aria-pressed', String(sound));
        if (sound) {
          IslandSFX.tap();
          IslandVoice.say('語音開啟', { force: true });
        } else {
          IslandVoice.stop();
        }
      };
    }

    const vsBtn = document.querySelector('#btn-voice-settings');
    if (vsBtn) vsBtn.onclick = () => { IslandSFX.tap(); IslandVoice.open(); };

    const dailyBtn = document.querySelector('#btn-daily');
    if (dailyBtn) dailyBtn.onclick = () => { IslandSFX.tap(); openDaily(); };

    const gardenBtn = document.querySelector('#btn-garden');
    if (gardenBtn) gardenBtn.onclick = () => { IslandSFX.tap(); openGarden(); };

    const parentBtn = document.querySelector('#btn-parent');
    if (parentBtn) parentBtn.onclick = () => { IslandSFX.tap(); openParent(); };

    const closeBtn = document.querySelector('#dialog-close');
    if (closeBtn) closeBtn.onclick = () => document.querySelector('#dialog')?.close();

    const dlg = document.querySelector('#dialog');
    if (dlg) dlg.addEventListener('close', () => IslandVoice.stop());

    updateHUD();
    navigate('home', false);
  }

  if (typeof document !== 'undefined') {
    init();
  }

  return {
    navigate,
    celebrate,
    toast,
    coachBar,
    updateHUD,
    openDaily,
    openGarden,
    openParent
  };
})();
