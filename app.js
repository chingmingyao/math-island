// Main App Shell v3.0: Claymorphism Toy UI, Consistent-Topic Adventure & Quiz,
// Frog Pond & Ice Cream Truck Arcade, Pet Evolution House, Sticker Gacha, 7-Day Stamps, Parent Report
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
  let lastGachaPull = null;

  // Custom cohesive vector badges (per UI/UX Pro Max: clean SVG badges for primary cards)
  const SVG_BADGES = {
    frog: `<svg viewBox="0 0 64 64" width="44" height="44"><ellipse cx="32" cy="40" rx="22" ry="16" fill="#4ade80" stroke="#15803d" stroke-width="3"/><circle cx="21" cy="22" r="9" fill="#4ade80" stroke="#15803d" stroke-width="3"/><circle cx="43" cy="22" r="9" fill="#4ade80" stroke="#15803d" stroke-width="3"/><circle cx="21" cy="22" r="4.5" fill="#fff"/><circle cx="43" cy="22" r="4.5" fill="#fff"/><circle cx="22" cy="22" r="2.5" fill="#1e293b"/><circle cx="42" cy="22" r="2.5" fill="#1e293b"/><path d="M24 38 Q32 45 40 38" fill="none" stroke="#15803d" stroke-width="3" stroke-linecap="round"/></svg>`,
    icecream: `<svg viewBox="0 0 64 64" width="44" height="44"><polygon points="21,34 43,34 32,58" fill="#f59e0b" stroke="#b45309" stroke-width="3" stroke-linejoin="round"/><circle cx="24" cy="28" r="11" fill="#fb7185" stroke="#be123c" stroke-width="2.5"/><circle cx="40" cy="28" r="11" fill="#fde047" stroke="#ca8a04" stroke-width="2.5"/><circle cx="32" cy="18" r="11" fill="#7dd3fc" stroke="#0369a1" stroke-width="2.5"/></svg>`,
    ten: `<svg viewBox="0 0 64 64" width="44" height="44"><path d="M32 8 C42 18 44 32 40 44 L24 44 C20 32 22 18 32 8 Z" fill="#60a5fa" stroke="#1d4ed8" stroke-width="3"/><circle cx="32" cy="26" r="6" fill="#fef08a" stroke="#1d4ed8" stroke-width="2.5"/><path d="M24 36 L14 44 L22 46 Z M40 36 L50 44 L42 46 Z" fill="#f43f5e"/><path d="M27 46 L32 58 L37 46 Z" fill="#fb923c"/></svg>`,
    bubbles: `<svg viewBox="0 0 64 64" width="44" height="44"><circle cx="25" cy="36" r="16" fill="#bae6fd" stroke="#0284c7" stroke-width="3"/><circle cx="20" cy="30" r="4" fill="#fff"/><circle cx="45" cy="22" r="11" fill="#e0f2fe" stroke="#0284c7" stroke-width="3"/><circle cx="42" cy="18" r="3" fill="#fff"/><circle cx="47" cy="45" r="7" fill="#7dd3fc" stroke="#0284c7" stroke-width="2.5"/></svg>`,
    place: `<svg viewBox="0 0 64 64" width="44" height="44"><rect x="8" y="14" width="22" height="22" rx="4" fill="#38bdf8" stroke="#0369a1" stroke-width="2.5"/><rect x="35" y="14" width="10" height="36" rx="3" fill="#fb923c" stroke="#c2410c" stroke-width="2.5"/><rect x="49" y="38" width="11" height="11" rx="3" fill="#4ade80" stroke="#15803d" stroke-width="2.5"/></svg>`,
    multiply: `<svg viewBox="0 0 64 64" width="44" height="44"><circle cx="21" cy="21" r="8" fill="#fb7185" stroke="#be123c" stroke-width="2.5"/><circle cx="43" cy="21" r="8" fill="#fb7185" stroke="#be123c" stroke-width="2.5"/><circle cx="21" cy="43" r="8" fill="#fb7185" stroke="#be123c" stroke-width="2.5"/><circle cx="43" cy="43" r="8" fill="#fb7185" stroke="#be123c" stroke-width="2.5"/></svg>`,
    clock: `<svg viewBox="0 0 64 64" width="44" height="44"><circle cx="32" cy="32" r="24" fill="#fff" stroke="#6366f1" stroke-width="4"/><line x1="32" y1="32" x2="32" y2="17" stroke="#2563eb" stroke-width="4" stroke-linecap="round"/><line x1="32" y1="32" x2="43" y2="36" stroke="#f97316" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="32" r="3.5" fill="#1e293b"/></svg>`,
    shop: `<svg viewBox="0 0 64 64" width="44" height="44"><circle cx="24" cy="34" r="14" fill="#fde047" stroke="#b45309" stroke-width="3"/><text x="24" y="40" text-anchor="middle" font-size="16" font-weight="900" fill="#92400e">10</text><rect x="30" y="16" width="26" height="16" rx="4" fill="#fda4af" stroke="#be123c" stroke-width="2.5"/><text x="43" y="28" text-anchor="middle" font-size="10" font-weight="900" fill="#881337">100</text></svg>`
  };

  const ARCADE_GAMES = [
    {
      id: 'frog',
      cardClass: 'card-frog',
      badge: SVG_BADGES.frog,
      title: '青蛙跳荷葉過河',
      desc: '跳數過河、湊十荷葉、乘法荷葉三選一，連跳 5 步登島開寶箱！',
      pills: ['NEW 動作遊戲', '單一模式不跳題', '跳數＆乘法']
    },
    {
      id: 'icecream',
      cardClass: 'card-icecream',
      badge: SVG_BADGES.icecream,
      title: '魔法冰淇淋疊疊樂',
      desc: '用 10 元大球與 1 元小球幫小動物疊出夢幻甜筒，也能玩湊十與乘法訂單！',
      pills: ['NEW 甜點遊戲', '十進位大球小球', '可愛小客人']
    },
    {
      id: 'ten',
      cardClass: 'card-ten',
      badge: SVG_BADGES.ten,
      title: '湊十太空站',
      desc: '找好朋友裝滿十格能量艙，倒數三二一點火發射火箭！',
      pills: ['十格好朋友', '火箭裝填', '進位暖身']
    },
    {
      id: 'bubbles',
      cardClass: 'card-bubbles',
      badge: SVG_BADGES.bubbles,
      title: '數學泡泡島',
      desc: '湊十泡泡配對消消樂、乘法閃電泡泡、海底數數小魚！',
      pills: ['湊十配對', '乘法泡泡', '海底數數']
    }
  ];

  const CLASSROOMS = [
    {
      id: 'place',
      cardClass: 'card-place',
      badge: SVG_BADGES.place,
      title: '積木魔法屋',
      desc: '10 個一打包成 1 個十、10 個十打包成 1 個百，親手蓋出百位數字！',
      pills: ['10進位打包', '100百板', '數字建築師']
    },
    {
      id: 'multiply',
      cardClass: 'card-multiply',
      badge: SVG_BADGES.multiply,
      title: '乘法果園',
      desc: '果籃跳數、點陣交換律魔法、九九口訣互動表、餵食小怪獸！',
      pills: ['果籃跳數', '九九口訣表', '點陣交換律']
    },
    {
      id: 'clock',
      cardClass: 'card-clock',
      badge: SVG_BADGES.clock,
      title: '滴答時鐘鎮',
      desc: '手指直接拖曳指針，搭配外圈 5 分鐘小幫手與小熊作息故事！',
      pills: ['手動撥指針', '整點與半點', '5分鐘計數']
    },
    {
      id: 'shop',
      cardClass: 'card-shop',
      badge: SVG_BADGES.shop,
      title: '小小便利商店',
      desc: '使用台灣 1/5/10/50/100 元錢幣結帳，體驗 10 換 1 魔法換錢機！',
      pills: ['台灣錢幣', '10換1換錢機', '生活應用']
    }
  ];

  const ALL_ZONES = [...ARCADE_GAMES, ...CLASSROOMS];

  function owlSVG(small = false) {
    return `
      <svg class="owl-svg" viewBox="0 0 120 120" aria-hidden="true">
        <defs>
          <linearGradient id="owlBody${small ? 'S' : 'L'}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#ffb85c"/>
            <stop offset="100%" stop-color="#e8872b"/>
          </linearGradient>
        </defs>
        <polygon points="24,36 32,12 48,26" fill="#d97719"/>
        <polygon points="96,36 88,12 72,26" fill="#d97719"/>
        <ellipse cx="60" cy="66" rx="44" ry="44" fill="url(#owlBody${small ? 'S' : 'L'})"/>
        <ellipse cx="60" cy="80" rx="28" ry="24" fill="#fff5dd"/>
        <path d="M46 76 Q52 82 58 76 M62 76 Q68 82 74 76 M53 86 Q60 92 67 86" fill="none" stroke="#e5b86e" stroke-width="3" stroke-linecap="round"/>
        <ellipse cx="18" cy="68" rx="11" ry="20" transform="rotate(14 18 68)" fill="#d97719"/>
        <ellipse cx="102" cy="68" rx="11" ry="20" transform="rotate(-14 102 68)" fill="#d97719"/>
        <circle cx="43" cy="52" r="16" fill="#ffffff"/>
        <circle cx="77" cy="52" r="16" fill="#ffffff"/>
        <g class="owl-blink">
          <circle cx="45" cy="52" r="8" fill="#1e293b"/>
          <circle cx="75" cy="52" r="8" fill="#1e293b"/>
          <circle cx="48" cy="49" r="3" fill="#ffffff"/>
          <circle cx="78" cy="49" r="3" fill="#ffffff"/>
        </g>
        <ellipse cx="29" cy="63" rx="6" ry="3.5" fill="#ff8f8f" opacity="0.65"/>
        <ellipse cx="91" cy="63" rx="6" ry="3.5" fill="#ff8f8f" opacity="0.65"/>
        <polygon points="54,58 66,58 60,69" fill="#ffca28" stroke="#d98a00" stroke-width="1.5" stroke-linejoin="round"/>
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
    toastTimer = setTimeout(() => el.classList.remove('show'), 3300);
  }

  function launchConfetti() {
    const canvas = document.querySelector('#confetti-canvas');
    if (!canvas || !canvas.getContext) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ['#ec4899', '#f59e0b', '#22c55e', '#2563eb', '#f97316', '#8b5cf6'];
    const parts = Array.from({ length: 70 }, () => ({
      x: canvas.width * (0.22 + Math.random() * 0.56),
      y: canvas.height * 0.3,
      vx: (Math.random() - 0.5) * 15,
      vy: -6 - Math.random() * 11,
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
      if (alive && frame < 95) requestAnimationFrame(step);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    requestAnimationFrame(step);
  }

  function updateHUD() {
    const st = IslandState.get();
    const set = (sel, val) => { const el = document.querySelector(sel); if (el) el.textContent = val; };
    set('#hud-stars', st.stars);
    set('#hud-coins', st.coins);
    set('#hud-fruits', st.fruits);
    set('#hud-tickets', st.tickets);

    const gachaBtn = document.querySelector('#btn-gacha');
    if (gachaBtn) gachaBtn.classList.toggle('ready', st.tickets > 0);

    const d = IslandState.getDailyReadyCount();
    set('#hud-daily', d.chestReady ? '領寶箱!' : `${d.done}/${d.total}`);
    const dailyBtn = document.querySelector('#btn-daily');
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

    const extra = res.earnedTicket ? ' 🎟️+1扭蛋券!' : '';
    const rewardNote = `⭐+1 🪙+${res.coinReward} 🍎+${res.fruitReward}${extra}`;
    toast(opts.message ? `${opts.message}（${rewardNote}）` : `太棒了！（${rewardNote}）`);

    if (!opts.silentPraise) {
      if (res.allDailyDone) {
        IslandVoice.say('太棒了！今天的冒險任務全部完成，快來打開大寶箱吧！', { key: 'daily_done' });
      } else {
        IslandVoice.praise(res.streak >= 3);
      }
    }
  }

  function renderZoneCard(z) {
    const stars = IslandState.getZoneStars(z.id);
    return `
      <button type="button" class="island-card clay-card ${z.cardClass}" data-enter="${z.id}">
        <div class="island-card-top">
          <div class="island-badge-icon">${z.badge}</div>
          <div class="island-stars" aria-label="熟練度 ${stars} 顆星">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
        </div>
        <h2>${z.title}</h2>
        <p>${z.desc}</p>
        <div class="island-pills">
          ${z.pills.map(p => `<span>${p}</span>`).join('')}
        </div>
      </button>
    `;
  }

  function renderHome() {
    const stage = document.querySelector('#stage');
    if (!stage) return;
    const st = IslandState.get();
    const activePet = IslandState.PET_CATALOG.find(p => p.id === st.activePet) || IslandState.PET_CATALOG[0];
    const petStage = IslandState.getPetStage(activePet.id);
    const totalStageStars = IslandState.getTotalStageStars();
    const stampCount = st.stamps.dates.length;

    stage.innerHTML = `
      <section class="hero-island clay-panel">
        <button type="button" id="bobo-greet" class="hero-owl-btn" aria-label="點波波貓頭鷹打招呼">
          ${owlSVG(false)}
        </button>
        <div class="hero-copy">
          <h1>歡迎來到<span>數學探險島</span>！</h1>
          <div class="hero-speech">
            <span>🦉 波波：「今天想玩青蛙跳荷葉、疊冰淇淋，還是挑戰勇者闖關呢？」</span>
            <button type="button" id="bobo-say-hi">🔊 聽波波說話</button>
          </div>
          <div class="stamp-mini-bar" aria-label="七天彩虹探險印章">
            <span>🌈 連續探險印章：</span>
            ${Array.from({ length: 7 }, (_, i) => `<span class="stamp-dot ${i < stampCount ? 'stamped' : ''}">${i < stampCount ? '🌟' : (i + 1)}</span>`).join('')}
          </div>
        </div>
        <div class="hero-pets-preview">
          <small>🐾 出戰夥伴（${activePet.stages[petStage]}）</small>
          <div class="pet-hero-badge ${petStage === 2 ? 'evolved-max' : ''}">${petStage === 0 ? '🥚' : activePet.emoji}</div>
          <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
            <button type="button" id="home-open-garden" class="btn btn-sm btn-sun">🍎 餵食進化 (${st.fruits})</button>
            <button type="button" id="home-open-gacha" class="btn btn-sm btn-coral">🎰 扭蛋 (${st.tickets})</button>
          </div>
        </div>
      </section>

      <section class="featured-modes" aria-label="勇者闖關與隨機出題挑戰">
        <button type="button" class="feature-banner clay-banner banner-adventure" data-enter="adventure">
          <div class="feature-banner-icon">🗺️</div>
          <div class="feature-banner-body">
            <span class="feature-pill">由簡單到難 · 每關單一題型不跳題</span>
            <h2>勇者闖關地圖（12 關）</h2>
            <p>目前解鎖 <strong>第 ${st.stages.unlockedStage} 關</strong> · 已收集 ⭐ ${totalStageStars} / 36 顆星</p>
          </div>
          <span class="feature-cta">出發闖關 ➔</span>
        </button>

        <button type="button" class="feature-banner clay-banner banner-quiz" data-enter="quiz">
          <div class="feature-banner-icon">🎲</div>
          <div class="feature-banner-body">
            <span class="feature-pill">8 種單一題型專練 · 4 段難易度</span>
            <h2>隨機出題挑戰機</h2>
            <p>自選單一題型（積木/時鐘/乘法/湊十…）與難度，不再亂跳題型！</p>
          </div>
          <span class="feature-cta">馬上出題 ➔</span>
        </button>
      </section>

      <div class="section-bar">
        <h3 class="section-heading">🎮 趣味數學遊樂場（邊玩遊戲邊變強！）</h3>
        <span class="section-sub">每款遊戲都可鎖定單一數學主題專心玩</span>
      </div>
      <section class="island-grid grid-2x2" aria-label="趣味數學遊樂場">
        ${ARCADE_GAMES.map(renderZoneCard).join('')}
      </section>

      <div class="section-bar" style="margin-top:26px">
        <h3 class="section-heading">📚 動手學概念教室（蒙特梭利具象教具）</h3>
        <span class="section-sub">先親手操作搞懂原理，再進遊戲挑戰最有效！</span>
      </div>
      <section class="island-grid grid-2x2" aria-label="動手學概念教室">
        ${CLASSROOMS.map(renderZoneCard).join('')}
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
    const gachaBtn = document.querySelector('#home-open-gacha');
    if (gachaBtn) gachaBtn.onclick = () => { IslandSFX.tap(); openGacha(); };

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
    else if (tab === 'adventure') { AdventureModule.exitRun(); AdventureModule.render(); }
    else if (tab === 'quiz') QuizModule.render();
    else if (tab === 'frog') ArcadeModule.renderFrog();
    else if (tab === 'icecream') ArcadeModule.renderIceCream();
    else if (tab === 'place') PlaceModule.render();
    else if (tab === 'multiply') MultiplyModule.render();
    else if (tab === 'clock') ClockModule.render();
    else if (tab === 'ten') GamesModule.renderTen();
    else if (tab === 'shop') GamesModule.renderShop();
    else if (tab === 'bubbles') GamesModule.renderBubbles();

    if (announce && tab !== 'home') {
      const introMap = {
        adventure: ['歡迎來到勇者闖關地圖！從第一關開始，一關一關變身數學大勇者吧！', 'intro_adventure'],
        quiz: ['歡迎來到隨機出題挑戰機！選好主題和難易度，馬上開始動動腦吧！', 'intro_quiz'],
        frog: ['歡迎來到青蛙跳荷葉！幫小青蛙挑對荷葉，噗通噗通跳過小河吧！', 'intro_frog'],
        icecream: ['歡迎來到魔法冰淇淋車！幫可愛小客人疊出剛剛好的冰淇淋吧！', 'intro_icecream'],
        place: ['歡迎來到積木魔法屋！滿十個就能打包變身喔！', 'intro_place'],
        multiply: ['歡迎來到乘法果園！一組一組數，九九乘法超簡單！', 'intro_multiply'],
        clock: ['歡迎來到滴答時鐘鎮！動動手指，一起撥時鐘看時間吧！', 'intro_clock'],
        ten: ['歡迎來到湊十太空站！找好朋友湊滿十，火箭就能發射囉！', 'intro_ten'],
        shop: ['歡迎來到小小便利商店！拿拿錢幣，來當小小店長吧！', 'intro_shop'],
        bubbles: ['歡迎來到數學泡泡島！戳破正確的泡泡，收集星星和金幣！', 'intro_bubbles']
      };
      if (introMap[tab]) IslandVoice.say(introMap[tab][0], { key: introMap[tab][1] });
    }
    window.scrollTo?.({ top: 0, behavior: 'smooth' });
  }

  function openDaily() {
    const st = IslandState.get();
    const d = IslandState.getDailyReadyCount();
    const stampCount = st.stamps.dates.length;
    modal(`
      <div class="modal-head">
        <h2>🎁 今日冒險任務 & 🌈 七天印章</h2>
        <p>每天完成 3 個輕鬆任務開大寶箱（送金幣、果實與扭蛋券）！</p>
      </div>
      <div class="stamp-card-box">
        <strong>🌈 七天探險彩虹印章（已集 ${stampCount} / 7 天）</strong>
        <div class="stamp-row">
          ${Array.from({ length: 7 }, (_, i) => `
            <div class="stamp-slot ${i < stampCount ? 'done' : ''}">
              <span>${i < stampCount ? '🌟' : i === 2 ? '🎁' : i === 6 ? '👑' : (i + 1)}</span>
              <small>第${i + 1}天</small>
            </div>
          `).join('')}
        </div>
        <small style="color:#475569">第 3 天送 🪙20 + 🎟️1，第 7 天送 🪙50 + 🍎5 + 🎟️2！</small>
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
            ? '<button type="button" id="claim-chest" class="btn btn-sun btn-lg">🎁 打開今日大寶箱（⭐+5・🪙+30・🍎+3・🎟️+1）</button>'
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
    const active = IslandState.PET_CATALOG.find(p => p.id === st.activePet) || owned[0];
    const stageIdx = IslandState.getPetStage(active.id);
    const xp = st.petXP[active.id] || 0;
    const nextGoal = stageIdx === 0 ? IslandState.EVOLVE_STAGE1_XP : stageIdx === 1 ? IslandState.EVOLVE_STAGE2_XP : xp;
    const pct = stageIdx === 2 ? 100 : Math.min(100, Math.round((xp / nextGoal) * 100));

    modal(`
      <div class="modal-head">
        <h2>🐾 我的寵物養成屋 & 孵化進化</h2>
        <p>做數學題會得到 <strong>🍎 能量果實（目前 ${st.fruits} 顆）</strong>，餵給小寵物就能孵化並進化成閃亮王者！</p>
      </div>

      <div class="pet-spotlight ${stageIdx === 2 ? 'evolved-max' : ''}">
        <div class="pet-spot-avatar">${stageIdx === 0 ? '🥚' : active.emoji}</div>
        <div class="pet-spot-info">
          <div class="pet-stage-tag">${stageIdx === 0 ? '🥚 蛋蛋階段' : stageIdx === 1 ? '🐣 成長階段' : '👑 閃亮王者階段'}</div>
          <h3>${active.stages[stageIdx]}</h3>
          <p>${active.desc}</p>
          <div class="quest-bar"><i style="width:${pct}%"></i></div>
          <small style="color:#475569;font-weight:700">
            ${stageIdx === 0 ? `再餵 ${nextGoal - xp} 顆果實就能破蛋孵化！`
              : stageIdx === 1 ? `再餵 ${nextGoal - xp} 顆果實就能閃亮進化！`
              : `✨ 已進化到最高形態（累計吃掉 ${xp} 顆果實）！`}
          </small>
        </div>
        <button type="button" id="btn-feed-pet" class="btn btn-green" ${st.fruits < 1 ? 'disabled' : ''}>
          🍎 餵食果實<br><small>剩 ${st.fruits} 顆</small>
        </button>
      </div>

      <h3 style="margin:14px 0 8px;color:#1e3a5f">🌿 我的草原夥伴（點選可切換出戰與互動）</h3>
      <div class="garden-meadow">
        ${owned.map(p => {
          const ps = IslandState.getPetStage(p.id);
          const isCur = p.id === active.id;
          return `
            <button type="button" class="garden-pet-btn ${isCur ? 'active-pet' : ''}" data-pettap="${p.id}">
              <span>${ps === 0 ? '🥚' : p.emoji}</span>
              <small>${p.stages[ps]}</small>
            </button>
          `;
        }).join('')}
      </div>

      <h3 style="margin:0 0 10px;color:#1e3a5f">🛍️ 領養新寵物蛋（你目前有 🪙 ${st.coins} 枚金幣）</h3>
      <div class="pet-shop-grid">
        ${IslandState.PET_CATALOG.map(p => {
          const isOwned = st.pets.includes(p.id);
          const canBuy = !isOwned && st.coins >= p.cost;
          return `
            <div class="pet-shop-card ${isOwned ? 'owned' : ''}">
              <div class="pet-shop-emoji">${isOwned ? p.emoji : '🥚'}</div>
              <strong>${p.name}</strong>
              <small style="color:#475569;font-size:12px">${p.desc}</small>
              ${isOwned
                ? '<span style="color:#16a34a;font-weight:900;font-size:14px;margin-top:4px">✓ 已住進小島</span>'
                : `<button type="button" class="btn btn-sm ${canBuy ? 'btn-sun' : ''}" data-buypet="${p.id}" ${canBuy ? '' : 'disabled'}>🪙 ${p.cost} 領養蛋</button>`}
            </div>
          `;
        }).join('')}
      </div>
    `);

    const feedBtn = document.querySelector('#btn-feed-pet');
    if (feedBtn) {
      feedBtn.onclick = () => {
        const res = IslandState.feedPet(active.id);
        if (!res.ok) return;
        updateHUD();
        if (res.evolved) {
          IslandSFX.evolve();
          launchConfetti();
          toast(`✨ 哇塞！${res.pet.stages[res.stage]} 閃亮進化囉！`);
          IslandVoice.say('哇塞！閃亮亮進化了！你的好朋友長大了，變得超帥氣！', { key: 'pet_evolve' });
        } else {
          IslandSFX.pop();
          toast(`🍎 餵食成功！${res.pet.name} 好開心！`);
          IslandVoice.say('嚼嚼嚼，好好吃喔！感覺充滿了數學能量！', { key: 'pet_feed' });
        }
        openGarden();
        if (currentTab === 'home') renderHome();
      };
    }

    document.querySelectorAll('[data-pettap]').forEach(btn => {
      btn.onclick = () => {
        const pid = btn.dataset.pettap;
        IslandState.setActivePet(pid);
        IslandSFX.pop();
        const pick = Math.random() < 0.5 ? ['好開心喔！我們一起繼續玩數學吧！', 'pet_tap_1'] : ['你今天表現得超棒的，我最喜歡你了！', 'pet_tap_2'];
        IslandVoice.say(pick[0], { key: pick[1] });
        openGarden();
        if (currentTab === 'home') renderHome();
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
          toast(`🥚 領養了 ${res.item.name} 的蛋！快餵 🍎 果實幫牠孵化！`);
          openGarden();
          if (currentTab === 'home') renderHome();
        }
      };
    });
  }

  function openGacha() {
    const st = IslandState.get();
    const rarityLabel = { common: '🌿 可愛卡', rare: '💎 閃亮稀有', legend: '👑 傳說金卡' };

    modal(`
      <div class="modal-head">
        <h2>🎰 幸運貼紙扭蛋機 & 閃亮貼紙簿</h2>
        <p>每拿 5 顆星星、破 1 關或完成隨機測驗就能獲得 <strong>🎟️ 扭蛋券（目前 ${st.tickets} 張）</strong>！</p>
      </div>

      <div class="gacha-machine">
        <div class="gacha-globe ${lastGachaPull ? 'pulled' : ''}">
          ${lastGachaPull
            ? `<div class="gacha-result-card rarity-${lastGachaPull.sticker.rarity}">
                 <span class="gacha-rarity">${rarityLabel[lastGachaPull.sticker.rarity]}</span>
                 <div class="gacha-big-emoji">${lastGachaPull.sticker.emoji}</div>
                 <strong>${lastGachaPull.sticker.name}</strong>
                 <small>${lastGachaPull.isNew ? '✨ 全新收藏！' : '已收藏 → 換成 🪙+10 & 🍎+1！'}</small>
               </div>`
            : '<div class="gacha-idle-orb">🎁</div><p style="margin:6px 0 0;font-weight:800;color:#9d174d">猜猜看會轉出哪一張閃亮貼紙？</p>'}
        </div>
        <button type="button" id="btn-spin-gacha" class="btn btn-coral btn-lg" ${st.tickets < 1 ? 'disabled' : ''}>
          🎰 轉一顆扭蛋！（剩 ${st.tickets} 張券）
        </button>
      </div>

      <h3 style="margin:18px 0 10px;color:#1e3a5f">📖 我的閃亮貼紙簿（已收集 ${st.stickers.length} / ${IslandState.STICKER_CATALOG.length} 張）</h3>
      <div class="sticker-album">
        ${IslandState.STICKER_CATALOG.map(s => {
          const has = st.stickers.includes(s.id);
          return `
            <div class="sticker-slot ${has ? `owned rarity-${s.rarity}` : 'locked'}">
              <div class="sticker-emoji">${has ? s.emoji : '❓'}</div>
              <small>${has ? s.name : '尚未獲得'}</small>
            </div>
          `;
        }).join('')}
      </div>
    `);

    const spinBtn = document.querySelector('#btn-spin-gacha');
    if (spinBtn) {
      spinBtn.onclick = () => {
        const res = IslandState.spinGacha();
        if (!res.ok) return;
        lastGachaPull = res;
        updateHUD();
        IslandSFX.gacha();
        launchConfetti();
        if (res.sticker.rarity === 'legend') {
          IslandVoice.say('太幸運啦！是超稀有的傳說閃亮金卡貼紙！', { key: 'gacha_rare' });
        } else if (res.isNew) {
          IslandVoice.say('哇！抽到全新貼紙了！已經貼進你的閃亮貼紙簿囉！', { key: 'gacha_new' });
        } else {
          IslandVoice.say('喀啦喀啦，扭蛋轉起來囉！猜猜看會轉出什麼閃亮貼紙呢？', { key: 'gacha_spin' });
        }
        openGacha();
        if (currentTab === 'home') renderHome();
      };
    }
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
        <p>追蹤孩子的闖關星數、每日習慣與九九乘法各家族掌握度。</p>
      </div>
      <div class="parent-grid">
        <div class="parent-stat"><strong>${IslandState.getTotalStageStars()}/36</strong><small>勇者關卡星數</small></div>
        <div class="parent-stat"><strong>${st.wins}</strong><small>累計答對題數</small></div>
        <div class="parent-stat"><strong>${st.stickers.length}/18</strong><small>閃亮貼紙收集</small></div>
      </div>
      <h3 style="margin:0 0 8px;color:#1e3a5f">各主題探索次數</h3>
      <div class="quest-list" style="margin-bottom:16px">
        ${ALL_ZONES.map(z => {
          const count = st.mastery[z.id] || 0;
          const stars = IslandState.getZoneStars(z.id);
          return `<div class="quest-row"><span class="quest-icon">${z.badge}</span><div class="quest-info"><strong>${z.title}</strong><small style="color:#475569">完成 ${count} 次</small></div><span>${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</span></div>`;
        }).join('')}
      </div>
      <h3 style="margin:0 0 8px;color:#1e3a5f">九九乘法各家族掌握度</h3>
      <div class="mul-mastery-grid">${mulEntries}</div>
      <p class="voice-note">💡 <strong>給家長的陪伴小撇步</strong>：每個關卡與「隨機出題挑戰機」預設皆已鎖定為「單一題型專練」，避免孩子在不同題型間來回切換而混淆！建議先玩「青蛙跳荷葉」與「冰淇淋疊疊樂」暖身，再用「勇者闖關地圖」一關一關升級。</p>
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

    const gachaBtn = document.querySelector('#btn-gacha');
    if (gachaBtn) gachaBtn.onclick = () => { IslandSFX.tap(); lastGachaPull = null; openGacha(); };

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
    launchConfetti,
    toast,
    coachBar,
    updateHUD,
    openDaily,
    openGarden,
    openGacha,
    openParent
  };
})();
