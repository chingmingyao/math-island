// Module 4: 趣味數學遊戲 — 湊十太空站 / 小小便利商店 / 數學泡泡島
const GamesModule = (() => {
  const rand = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

  // ---------- 1. 湊十太空站 (Make-10 Ten Frame + Rocket Fuel) ----------
  let tenState = {
    subMode: 'friends', // 'friends' | 'rocket'
    base: 7,
    added: 0,
    launched: false,
    rocketLevel: 'ten', // 'ten' (5-10) | 'twenty' (11-20)
    target: 8,
    fuel: 0,
    steps: []
  };

  function newTenFriends() {
    tenState.base = rand(1, 9);
    tenState.added = 0;
    tenState.launched = false;
  }

  function newRocket(level = tenState.rocketLevel) {
    tenState.rocketLevel = level;
    tenState.target = level === 'ten' ? rand(5, 10) : rand(11, 20);
    tenState.fuel = 0;
    tenState.steps = [];
    tenState.launched = false;
  }

  function renderTen() {
    const stage = document.querySelector('#stage');
    if (!stage) return;
    const st = IslandState.get();
    const isFriends = tenState.subMode === 'friends';
    const filled = tenState.base + tenState.added;
    const coachMsg = isFriends
      ? (tenState.launched
        ? `太棒了！${tenState.base} 和 ${tenState.added} 是湊十好朋友，火箭升空囉！`
        : filled === 10
          ? '十格裝滿囉！快按大按鈕發射火箭！'
          : `太空艙裡已經有 ${tenState.base} 顆能量球，再加幾顆就能湊滿 10 顆？`)
      : (tenState.launched
        ? `任務大成功！收集剛好 ${tenState.target} 格能量，火箭飛向宇宙！`
        : tenState.fuel === tenState.target
          ? '能量剛剛好裝滿！按「發射火箭」出發吧！'
          : `火箭需要 ${tenState.target} 格能量，現在有 ${tenState.fuel} 格，還差 ${tenState.target - tenState.fuel} 格！`);

    stage.innerHTML = `
      <div class="game-panel">
        <div class="game-header">
          <div>
            <h2>🚀 湊十太空站 · 好朋友與火箭</h2>
            <p>練熟「湊十好朋友」（1配9、2配8、3配7…），進位加減超輕鬆！</p>
          </div>
          ${st.streak >= 2 ? `<span class="streak-badge">🔥 連對 ${st.streak} 題！</span>` : ''}
        </div>

        <div class="mode-tabs">
          <button type="button" class="mode-tab ${isFriends ? 'active' : ''}" data-tenmode="friends">🌟 十格好朋友</button>
          <button type="button" class="mode-tab ${!isFriends ? 'active' : ''}" data-tenmode="rocket">⚡ 火箭能量裝填</button>
        </div>

        ${MathIsland.coachBar(coachMsg, () => IslandVoice.say(coachMsg))}

        ${isFriends ? `
          <div class="space-bay ${tenState.launched ? 'launched' : ''}">
            <div class="space-rocket" aria-hidden="true">🚀</div>
            <div style="font-size:22px;font-weight:900;color:#ffe484">${tenState.base} ＋ ${tenState.added || '？'} ＝ 10</div>
            <div class="ten-frame" aria-label="十格能量艙">
              ${Array.from({ length: 10 }, (_, i) => {
                const isBase = i < tenState.base;
                const isAdded = i >= tenState.base && i < filled;
                return `<button type="button" class="ten-cell ${isBase ? 'base' : isAdded ? 'added' : ''}" data-tcell="${i}" aria-label="第 ${i + 1} 格">${isBase ? '🟠' : isAdded ? '🟢' : ''}</button>`;
              }).join('')}
            </div>
            <p style="margin:6px 0 0;color:#d8e6ff;font-weight:700">直接點下面數字「一鍵裝滿」，或一格一格點空格！</p>
          </div>

          <div class="btn-row">
            ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `
              <button type="button" class="num-pill ${tenState.added === n && filled === 10 ? 'active' : ''}" data-tquick="${n}" ${tenState.launched ? 'disabled' : ''}>＋${n}</button>
            `).join('')}
          </div>
          <div class="btn-row">
            <button type="button" id="ten-launch" class="btn btn-amber btn-lg" ${filled !== 10 || tenState.launched ? 'disabled' : ''}>🚀 3・2・1 發射火箭！</button>
            <button type="button" id="ten-next" class="btn btn-sky">🎲 換一艘火箭</button>
          </div>
        ` : `
          <div class="btn-row" style="justify-content:flex-start;margin:0 0 12px">
            <button type="button" class="btn btn-sm ${tenState.rocketLevel === 'ten' ? 'btn-sky' : ''}" data-rlevel="ten">🌱 目標 5～10</button>
            <button type="button" class="btn btn-sm ${tenState.rocketLevel === 'twenty' ? 'btn-sky' : ''}" data-rlevel="twenty">🌟 進階 11～20</button>
          </div>
          <div class="space-bay ${tenState.launched ? 'launched' : ''}">
            <div class="space-rocket" aria-hidden="true">🚀</div>
            <div style="font-size:22px;font-weight:900">這次需要 <span style="color:#ffe484;font-size:32px">${tenState.target}</span> 格能量</div>
            <div class="fuel-grid">
              ${Array.from({ length: tenState.target }, (_, i) => `<span class="fuel-cell ${i < tenState.fuel ? 'charged' : ''}">${i + 1}</span>`).join('')}
            </div>
            <div style="font-weight:800;color:#d6e5ff">已裝填 ${tenState.fuel} 格 · 還差 ${tenState.target - tenState.fuel} 格</div>
          </div>
          <div class="btn-row">
            ${(tenState.rocketLevel === 'twenty' ? [1, 2, 5, 10] : [1, 2, 5]).map(n => `
              <button type="button" class="btn btn-sun" data-rfuel="${n}" ${tenState.launched ? 'disabled' : ''}>⚡ ＋${n} 格</button>
            `).join('')}
            <button type="button" id="rocket-launch" class="btn btn-green btn-lg" ${tenState.launched ? 'disabled' : ''}>🚀 發射！</button>
          </div>
          <div class="discovery-box">
            <div class="eq-main">${tenState.steps.length ? tenState.steps.join(' ＋ ') : '0'} ＝ ${tenState.fuel}</div>
          </div>
          <div class="btn-row">
            <button type="button" id="rocket-undo" class="btn" ${tenState.launched || !tenState.steps.length ? 'disabled' : ''}>↩ 拿回上次能量</button>
            <button type="button" id="rocket-next" class="btn btn-sky">🎲 新的太空任務</button>
          </div>
        `}
      </div>
    `;

    document.querySelectorAll('[data-tenmode]').forEach(btn => {
      btn.onclick = () => {
        IslandSFX.tap();
        tenState.subMode = btn.dataset.tenmode;
        if (tenState.subMode === 'friends') newTenFriends();
        else newRocket();
        renderTen();
      };
    });

    if (isFriends) {
      document.querySelectorAll('[data-tcell]').forEach(btn => {
        btn.onclick = () => {
          if (tenState.launched) return;
          const idx = Number(btn.dataset.tcell);
          if (idx >= filled && filled < 10) {
            tenState.added += 1;
            IslandSFX.count(tenState.base + tenState.added);
            renderTen();
            if (tenState.base + tenState.added === 10) {
              IslandVoice.say('能量裝滿了！三、二、一，火箭發射！', { key: 'rocket_ready' });
            } else {
              IslandVoice.say(String(tenState.base + tenState.added), { key: `num_${tenState.base + tenState.added}` });
            }
          }
        };
      });
      document.querySelectorAll('[data-tquick]').forEach(btn => {
        btn.onclick = () => {
          if (tenState.launched) return;
          IslandState.recordTry('ten');
          const n = Number(btn.dataset.tquick);
          if (tenState.base + n === 10) {
            tenState.added = n;
            tenState.launched = true;
            IslandSFX.launch();
            renderTen();
            MathIsland.celebrate('ten', { coins: 6, message: `${tenState.base} ＋ ${n} ＝ 10！火箭發射！`, silentPraise: true });
            IslandVoice.say('能量裝滿了！三、二、一，火箭發射！', { key: 'rocket_ready' });
          } else if (tenState.base + n > 10) {
            IslandSFX.oops();
            IslandState.resetStreak();
            MathIsland.toast(`${tenState.base} 加 ${n} 會超過 10 喔，試試看小一點的數字！`);
            IslandVoice.retry('high');
          } else {
            IslandSFX.oops();
            IslandState.resetStreak();
            MathIsland.toast(`${tenState.base} 加 ${n} 只有 ${tenState.base + n}，還差一點點才有 10！`);
            IslandVoice.retry('low');
          }
        };
      });
      const launchBtn = document.querySelector('#ten-launch');
      if (launchBtn) {
        launchBtn.onclick = () => {
          if (tenState.launched || filled !== 10) return;
          tenState.launched = true;
          IslandSFX.launch();
          renderTen();
          MathIsland.celebrate('ten', { coins: 6, message: `${tenState.base} ＋ ${tenState.added} ＝ 10！火箭升空！` });
        };
      }
      const nextBtn = document.querySelector('#ten-next');
      if (nextBtn) {
        nextBtn.onclick = () => {
          IslandSFX.tap();
          newTenFriends();
          renderTen();
        };
      }
    } else {
      document.querySelectorAll('[data-rlevel]').forEach(btn => {
        btn.onclick = () => {
          IslandSFX.tap();
          newRocket(btn.dataset.rlevel);
          renderTen();
        };
      });
      document.querySelectorAll('[data-rfuel]').forEach(btn => {
        btn.onclick = () => {
          if (tenState.launched) return;
          const n = Number(btn.dataset.rfuel);
          if (tenState.fuel + n > tenState.target) {
            IslandSFX.oops();
            MathIsland.toast(`只差 ${tenState.target - tenState.fuel} 格囉，選小一點的能量！`);
            IslandVoice.retry('high');
            return;
          }
          tenState.fuel += n;
          tenState.steps.push(n);
          IslandSFX.count(Math.min(10, tenState.fuel));
          renderTen();
          if (tenState.fuel === tenState.target) {
            IslandVoice.say('能量裝滿了！三、二、一，火箭發射！', { key: 'rocket_ready' });
          }
        };
      });
      const rLaunch = document.querySelector('#rocket-launch');
      if (rLaunch) {
        rLaunch.onclick = () => {
          if (tenState.launched) return;
          if (tenState.fuel !== tenState.target) {
            IslandSFX.oops();
            MathIsland.toast(`還差 ${tenState.target - tenState.fuel} 格能量才能發射喔！`);
            IslandVoice.retry('low');
            return;
          }
          tenState.launched = true;
          IslandSFX.launch();
          renderTen();
          MathIsland.celebrate('ten', { coins: 7, message: `火箭成功發射！剛好 ${tenState.target} 格！` });
        };
      }
      const undoBtn = document.querySelector('#rocket-undo');
      if (undoBtn) {
        undoBtn.onclick = () => {
          if (tenState.launched || !tenState.steps.length) return;
          tenState.fuel -= tenState.steps.pop();
          IslandSFX.tap();
          renderTen();
        };
      }
      const rNext = document.querySelector('#rocket-next');
      if (rNext) {
        rNext.onclick = () => {
          IslandSFX.tap();
          newRocket();
          renderTen();
        };
      }
    }
  }

  // ---------- 2. 小小便利商店 (Taiwan Coins & Base-10 Exchange) ----------
  const GOODS = [
    { name: '香草霜淇淋', emoji: '🍦', price: 15 },
    { name: '草莓甜甜圈', emoji: '🍩', price: 28 },
    { name: '絨毛泰迪熊', emoji: '🧸', price: 46 },
    { name: '彩色水彩盒', emoji: '🎨', price: 75 },
    { name: '閃電遙控車', emoji: '🚗', price: 124 },
    { name: '彩虹生日蛋糕', emoji: '🎂', price: 235 }
  ];
  const DENOMS = [1, 5, 10, 50, 100];

  let shopState = {
    itemIdx: 0,
    price: 15,
    bag: [], // array of coin values e.g. [10, 5]
    done: false
  };

  function shopPaid() {
    return shopState.bag.reduce((s, v) => s + v, 0);
  }

  function newShopItem() {
    shopState.itemIdx = (shopState.itemIdx + 1) % GOODS.length;
    shopState.price = GOODS[shopState.itemIdx].price;
    shopState.bag = [];
    shopState.done = false;
  }

  function exchangeShopCoins() {
    // Combine 10x1->10, 2x5->10, 10x10->100, 2x50->100
    const counts = { 1: 0, 5: 0, 10: 0, 50: 0, 100: 0 };
    shopState.bag.forEach(v => { counts[v] = (counts[v] || 0) + 1; });
    let changed = false;
    while (counts[1] >= 10) { counts[1] -= 10; counts[10] += 1; changed = true; }
    while (counts[5] >= 2) { counts[5] -= 2; counts[10] += 1; changed = true; }
    while (counts[10] >= 10) { counts[10] -= 10; counts[100] += 1; changed = true; }
    while (counts[50] >= 2) { counts[50] -= 2; counts[100] += 1; changed = true; }
    if (!changed) return false;
    const nextBag = [];
    [100, 50, 10, 5, 1].forEach(d => {
      for (let i = 0; i < counts[d]; i++) nextBag.push(d);
    });
    shopState.bag = nextBag;
    return true;
  }

  function renderShop() {
    const stage = document.querySelector('#stage');
    if (!stage) return;
    const st = IslandState.get();
    const item = GOODS[shopState.itemIdx];
    const paid = shopPaid();
    const coachMsg = shopState.done
      ? `結帳成功！謝謝小小店長，${item.name} 買回家囉！`
      : `買一個「${item.name}」要 ${shopState.price} 元！點點下面的台灣錢幣來付錢吧！`;

    stage.innerHTML = `
      <div class="game-panel">
        <div class="game-header">
          <div>
            <h2>🛒 小小便利商店 · 錢幣與進位</h2>
            <p>把十進位與百進位用在真實生活！10 個 1 元換 1 個 10 元，10 個 10 元換 1 張 100 元！</p>
          </div>
          ${st.streak >= 2 ? `<span class="streak-badge">🔥 連對 ${st.streak} 題！</span>` : ''}
        </div>

        ${MathIsland.coachBar(coachMsg, () => IslandVoice.say(coachMsg))}

        <div class="shop-shelf">
          <div class="shop-item-card">
            <div class="shop-item-emoji">${item.emoji}</div>
            <div style="font-size:20px;font-weight:900">${item.name}</div>
            <div class="shop-price-tag">${shopState.price} 元</div>
          </div>
          <div style="text-align:center">
            <div style="font-size:16px;font-weight:800;color:#5f6f7e">櫃台目前收到</div>
            <div style="font-family:var(--font-num);font-size:52px;font-weight:700;color:${paid === shopState.price ? '#27ae60' : paid > shopState.price ? '#e74c3c' : '#214e6b'}">${paid} 元</div>
            <div style="font-size:14px;font-weight:700;color:#5f6f7e">${paid < shopState.price ? `還差 ${shopState.price - paid} 元` : paid > shopState.price ? `多付了 ${paid - shopState.price} 元（點下面錢幣可收回）` : '✨ 金額剛剛好！快按結帳！'}</div>
          </div>
        </div>

        <div class="paid-coins-display" aria-label="已放上的錢幣，點擊可收回">
          ${shopState.bag.length
            ? shopState.bag.map((v, i) => `<button type="button" class="paid-chip" data-rmcoin="${i}" title="點我收回">${v === 100 ? '💵' : '🪙'} ${v} 元 ✕</button>`).join('')
            : '<span style="color:#8da69e;font-weight:700">點下面的錢幣放到櫃台上喔！</span>'}
        </div>

        <div class="coin-tray">
          ${DENOMS.map(d => {
            const cls = d === 100 ? 'tw-bill-100' : `tw-coin-${d}`;
            return `
              <button type="button" class="tw-money-btn ${cls}" data-addcoin="${d}" ${shopState.done ? 'disabled' : ''}>
                <span class="tw-money-val">＋${d}</span>
                <small>${d === 100 ? '💵 紙鈔' : '🪙 硬幣'}</small>
              </button>
            `;
          }).join('')}
        </div>

        <div class="btn-row">
          <button type="button" id="shop-pay" class="btn btn-green btn-lg" ${shopState.done ? 'disabled' : ''}>✓ 叮咚！結帳</button>
          <button type="button" id="shop-exchange" class="btn btn-sun" ${shopState.done ? 'disabled' : ''}>✨ 10換1 魔法換錢機</button>
          <button type="button" id="shop-clear" class="btn" ${shopState.done ? 'disabled' : ''}>🧹 收回全部</button>
          <button type="button" id="shop-next" class="btn btn-primary">🛍️ 換下一個商品</button>
        </div>
      </div>
    `;

    document.querySelectorAll('[data-addcoin]').forEach(btn => {
      btn.onclick = () => {
        if (shopState.done) return;
        const val = Number(btn.dataset.addcoin);
        shopState.bag.push(val);
        IslandSFX.coin();
        renderShop();
      };
    });
    document.querySelectorAll('[data-rmcoin]').forEach(btn => {
      btn.onclick = () => {
        if (shopState.done) return;
        shopState.bag.splice(Number(btn.dataset.rmcoin), 1);
        IslandSFX.tap();
        renderShop();
      };
    });
    const exBtn = document.querySelector('#shop-exchange');
    if (exBtn) {
      exBtn.onclick = () => {
        if (shopState.done) return;
        const ok = exchangeShopCoins();
        if (ok) {
          IslandSFX.fuse();
          renderShop();
          MathIsland.toast('✨ 換錢成功！錢變少個，但總金額一模一樣！');
          IslandVoice.say('換錢成功！錢幣變少了，可是總金額一模一樣喔！', { key: 'exchange_done' });
        } else {
          IslandSFX.oops();
          MathIsland.toast('先收集滿 10 個 1 元、2 個 5 元、或 10 個 10 元就能換錢喔！');
        }
      };
    }
    const payBtn = document.querySelector('#shop-pay');
    if (payBtn) {
      payBtn.onclick = () => {
        if (shopState.done) return;
        IslandState.recordTry('shop');
        const p = shopPaid();
        if (p === shopState.price) {
          shopState.done = true;
          renderShop();
          MathIsland.celebrate('shop', { coins: 7, message: `結帳成功！買到 ${item.name}！` });
        } else if (p < shopState.price) {
          IslandSFX.oops();
          IslandState.resetStreak();
          MathIsland.toast(`還差 ${shopState.price - p} 元喔！再放一些錢幣。`);
          IslandVoice.retry('low');
        } else {
          IslandSFX.oops();
          IslandState.resetStreak();
          MathIsland.toast(`多付了 ${p - shopState.price} 元，點一下上面的錢幣收回來！`);
          IslandVoice.retry('high');
        }
      };
    }
    const clearBtn = document.querySelector('#shop-clear');
    if (clearBtn) {
      clearBtn.onclick = () => {
        IslandSFX.unpack();
        shopState.bag = [];
        renderShop();
      };
    }
    const nextBtn = document.querySelector('#shop-next');
    if (nextBtn) {
      nextBtn.onclick = () => {
        IslandSFX.tap();
        newShopItem();
        renderShop();
      };
    }
  }

  // ---------- 3. 數學泡泡島 (Fish Count / Make-10 Pair Pop / Multiplication Pop) ----------
  let bubbleState = {
    subMode: 'pairs', // 'fish' | 'pairs' | 'mulpop'
    fish: { count: 7, counted: 0, options: [6, 7, 8], done: false },
    pairs: { items: [], selectedIdx: null, clearedPairs: 0, done: false },
    mulpop: { a: 2, b: 4, answer: 8, options: [6, 8, 10, 12, 14, 16], done: false }
  };

  function newFish() {
    const count = rand(3, 12);
    const opts = new Set([count]);
    while (opts.size < 4) opts.add(Math.max(1, count + rand(-3, 3)));
    bubbleState.fish = { count, counted: 0, options: [...opts].sort((a, b) => a - b), done: false };
  }

  function newPairs() {
    const seed = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    const chosen = [];
    for (let i = 0; i < 4; i++) {
      const a = seed[rand(0, 8)];
      chosen.push(a, 10 - a);
    }
    const shuffled = chosen
      .map(v => ({ val: v, popped: false, sortKey: Math.random() }))
      .sort((x, y) => x.sortKey - y.sortKey);
    bubbleState.pairs = { items: shuffled, selectedIdx: null, clearedPairs: 0, done: false };
  }

  function newMulPop() {
    const a = [2, 3, 4, 5, 6, 7, 8, 9][rand(0, 7)];
    const b = rand(2, 9);
    const ans = a * b;
    const opts = new Set([ans]);
    if (ans - a > 0) opts.add(ans - a);
    opts.add(ans + a);
    opts.add(a + b);
    while (opts.size < 6) opts.add(Math.max(2, ans + rand(-9, 12)));
    bubbleState.mulpop = {
      a, b, answer: ans,
      options: [...opts].slice(0, 6).sort(() => Math.random() - 0.5),
      done: false
    };
  }

  newPairs();
  newFish();
  newMulPop();

  function renderBubbles() {
    const stage = document.querySelector('#stage');
    if (!stage) return;
    const st = IslandState.get();
    const m = bubbleState.subMode;
    const coachMsg = m === 'pairs'
      ? (bubbleState.pairs.done ? '全部配對完成！你是湊十泡泡大師！' : '點兩個加起來等於 10 的數字泡泡，砰砰消掉它們！')
      : m === 'fish'
        ? (bubbleState.fish.done ? `找到了！一共是 ${bubbleState.fish.count} 隻小魚！` : '點點每一隻小魚數一數，再戳破正確的數字泡泡！')
        : (bubbleState.mulpop.done ? `太準了！${bubbleState.mulpop.a} × ${bubbleState.mulpop.b} ＝ ${bubbleState.mulpop.answer}！` : `快找出 ${bubbleState.mulpop.a} × ${bubbleState.mulpop.b} 的正確泡泡戳破它！`);

    stage.innerHTML = `
      <div class="game-panel">
        <div class="game-header">
          <div>
            <h2>🫧 數學泡泡島 · 趣味挑戰賽</h2>
            <p>邊戳泡泡邊練數感、湊十好朋友與九九乘法，連擊拿金幣！</p>
          </div>
          ${st.streak >= 2 ? `<span class="streak-badge">🔥 連對 ${st.streak} 題！</span>` : ''}
        </div>

        <div class="mode-tabs">
          <button type="button" class="mode-tab ${m === 'pairs' ? 'active' : ''}" data-bmode="pairs">⚡ 湊十泡泡配對</button>
          <button type="button" class="mode-tab ${m === 'mulpop' ? 'active' : ''}" data-bmode="mulpop">🌟 乘法泡泡挑戰</button>
          <button type="button" class="mode-tab ${m === 'fish' ? 'active' : ''}" data-bmode="fish">🐠 海底數數魚</button>
        </div>

        ${MathIsland.coachBar(coachMsg, () => IslandVoice.say(coachMsg))}

        <div class="ocean-arena">
          ${m === 'pairs' ? `
            <div style="font-size:20px;font-weight:900;color:#145b75">找出兩顆相加 ＝ 10 的泡泡！（已消除 ${bubbleState.pairs.clearedPairs} / 4 組）</div>
            <div class="bubble-pool">
              ${bubbleState.pairs.items.map((item, idx) => `
                <button type="button" class="bubble-orb ${item.popped ? 'popped' : ''} ${bubbleState.pairs.selectedIdx === idx ? 'selected' : ''}" data-pair="${idx}" ${item.popped ? 'disabled' : ''}>${item.val}</button>
              `).join('')}
            </div>
            <div class="btn-row" style="margin-bottom:0">
              <button type="button" id="pairs-next" class="btn btn-sky btn-lg">🫧 再玩一輪湊十泡泡</button>
            </div>
          ` : m === 'mulpop' ? `
            <div style="font-family:var(--font-num);font-size:48px;font-weight:700;color:#145b75">${bubbleState.mulpop.a} × ${bubbleState.mulpop.b} ＝ ${bubbleState.mulpop.done ? bubbleState.mulpop.answer : '？'}</div>
            <div class="bubble-pool">
              ${bubbleState.mulpop.options.map(n => `
                <button type="button" class="bubble-orb ${bubbleState.mulpop.done && n === bubbleState.mulpop.answer ? 'selected' : ''}" data-mpop="${n}" ${bubbleState.mulpop.done ? 'disabled' : ''}>${n}</button>
              `).join('')}
            </div>
            <div class="btn-row" style="margin-bottom:0">
              <button type="button" id="mpop-next" class="btn btn-sky btn-lg">🎲 下一顆乘法泡泡</button>
            </div>
          ` : `
            <div style="font-size:20px;font-weight:900;color:#145b75">海裡一共有幾隻小魚呢？點牠們數數看！</div>
            <div class="fish-school">
              ${Array.from({ length: bubbleState.fish.count }, (_, i) => `
                <button type="button" class="fish-btn ${i < bubbleState.fish.counted ? 'counted' : ''}" data-fish="${i}">
                  🐠<span>${i < bubbleState.fish.counted ? i + 1 : '點我'}</span>
                </button>
              `).join('')}
            </div>
            <div class="bubble-pool">
              ${bubbleState.fish.options.map(n => `
                <button type="button" class="bubble-orb ${bubbleState.fish.done && n === bubbleState.fish.count ? 'selected' : ''}" data-fans="${n}" ${bubbleState.fish.done ? 'disabled' : ''}>${n}</button>
              `).join('')}
            </div>
            <div class="btn-row" style="margin-bottom:0">
              <button type="button" id="fish-next" class="btn btn-sky btn-lg">🐠 換一群小魚</button>
            </div>
          `}
        </div>
      </div>
    `;

    document.querySelectorAll('[data-bmode]').forEach(btn => {
      btn.onclick = () => {
        IslandSFX.tap();
        bubbleState.subMode = btn.dataset.bmode;
        renderBubbles();
      };
    });

    if (m === 'pairs') {
      document.querySelectorAll('[data-pair]').forEach(btn => {
        btn.onclick = () => {
          const idx = Number(btn.dataset.pair);
          const item = bubbleState.pairs.items[idx];
          if (!item || item.popped) return;
          if (bubbleState.pairs.selectedIdx === null) {
            bubbleState.pairs.selectedIdx = idx;
            IslandSFX.tap();
            renderBubbles();
          } else if (bubbleState.pairs.selectedIdx === idx) {
            bubbleState.pairs.selectedIdx = null;
            renderBubbles();
          } else {
            const firstIdx = bubbleState.pairs.selectedIdx;
            const first = bubbleState.pairs.items[firstIdx];
            IslandState.recordTry('bubbles');
            if (first.val + item.val === 10) {
              first.popped = true;
              item.popped = true;
              bubbleState.pairs.selectedIdx = null;
              bubbleState.pairs.clearedPairs += 1;
              IslandSFX.pop();
              if (bubbleState.pairs.clearedPairs === 4) {
                bubbleState.pairs.done = true;
                renderBubbles();
                MathIsland.celebrate('bubbles', { coins: 8, message: '湊十泡泡全部消光光！' });
              } else {
                renderBubbles();
                MathIsland.toast(`✨ 砰！${first.val} ＋ ${item.val} ＝ 10！`);
              }
            } else {
              IslandSFX.oops();
              IslandState.resetStreak();
              bubbleState.pairs.selectedIdx = null;
              renderBubbles();
              MathIsland.toast(`${first.val} ＋ ${item.val} ＝ ${first.val + item.val}，還不是 10 喔，再找找好朋友！`);
              IslandVoice.retry();
            }
          }
        };
      });
      const nextBtn = document.querySelector('#pairs-next');
      if (nextBtn) nextBtn.onclick = () => { IslandSFX.tap(); newPairs(); renderBubbles(); };
    } else if (m === 'mulpop') {
      document.querySelectorAll('[data-mpop]').forEach(btn => {
        btn.onclick = () => {
          if (bubbleState.mulpop.done) return;
          IslandState.recordTry('bubbles', bubbleState.mulpop.a);
          const n = Number(btn.dataset.mpop);
          if (n === bubbleState.mulpop.answer) {
            bubbleState.mulpop.done = true;
            IslandSFX.pop();
            renderBubbles();
            MathIsland.celebrate('bubbles', { coins: 7, mulFactor: bubbleState.mulpop.a, message: `砰！${bubbleState.mulpop.a} × ${bubbleState.mulpop.b} ＝ ${n}！` });
          } else {
            IslandSFX.oops();
            IslandState.resetStreak();
            btn.classList.add('wrong');
            IslandVoice.retry();
          }
        };
      });
      const nextBtn = document.querySelector('#mpop-next');
      if (nextBtn) nextBtn.onclick = () => { IslandSFX.tap(); newMulPop(); renderBubbles(); };
    } else {
      document.querySelectorAll('[data-fish]').forEach(btn => {
        btn.onclick = () => {
          const i = Number(btn.dataset.fish);
          bubbleState.fish.counted = Math.max(bubbleState.fish.counted, i + 1);
          IslandSFX.count(Math.min(10, i + 1));
          renderBubbles();
          IslandVoice.say(String(i + 1), { key: `num_${i + 1}` });
        };
      });
      document.querySelectorAll('[data-fans]').forEach(btn => {
        btn.onclick = () => {
          if (bubbleState.fish.done) return;
          IslandState.recordTry('bubbles');
          const n = Number(btn.dataset.fans);
          if (n === bubbleState.fish.count) {
            bubbleState.fish.done = true;
            IslandSFX.pop();
            renderBubbles();
            MathIsland.celebrate('bubbles', { coins: 5, message: `數對囉！一共有 ${n} 隻小魚！` });
          } else {
            IslandSFX.oops();
            IslandState.resetStreak();
            btn.classList.add('wrong');
            IslandVoice.retry();
          }
        };
      });
      const nextBtn = document.querySelector('#fish-next');
      if (nextBtn) nextBtn.onclick = () => { IslandSFX.tap(); newFish(); renderBubbles(); };
    }
  }

  return {
    renderTen,
    renderShop,
    renderBubbles,
    newRocket,
    newFish,
    newPairs,
    exchangeShopCoins,
    getState: () => ({ tenState, shopState, bubbleState })
  };
})();
