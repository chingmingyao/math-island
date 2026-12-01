// Module 7: 🎮 趣味數學遊樂場 — 🐸 青蛙跳荷葉過河 & 🍦 魔法冰淇淋疊疊樂
// 設計原則：每種模式 100% 專注單一數學題型，絕不亂跳題型，搭配生動動作回饋吸引 6 歲持續玩！
const ArcadeModule = (() => {
  const rand = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = arr => [...arr].sort(() => Math.random() - 0.5);

  // ==================== Game 1: 🐸 青蛙跳荷葉過河 ====================
  let frog = {
    mode: 'skip', // 'skip' (跳數過河) | 'ten' (湊十跳荷葉) | 'mul' (九九乘法跳荷葉)
    skipStep: 2,  // 2 | 5 | 10
    stepIdx: 0,   // 0..5 (5 hops to reach Crown Island!)
    currentNum: 2,
    prompt: '',
    answer: 4,
    pads: [3, 4, 6],
    jumping: false,
    won: false
  };

  function frogSVG() {
    return `
      <svg class="frog-svg" viewBox="0 0 96 86" aria-hidden="true">
        <ellipse cx="48" cy="54" rx="34" ry="26" fill="#4ade80" stroke="#15803d" stroke-width="3.5"/>
        <ellipse cx="48" cy="60" rx="22" ry="15" fill="#dcfce7"/>
        <circle cx="30" cy="28" r="14" fill="#4ade80" stroke="#15803d" stroke-width="3.5"/>
        <circle cx="66" cy="28" r="14" fill="#4ade80" stroke="#15803d" stroke-width="3.5"/>
        <circle cx="30" cy="28" r="8" fill="#ffffff"/>
        <circle cx="66" cy="28" r="8" fill="#ffffff"/>
        <circle cx="32" cy="28" r="4.5" fill="#1e293b"/>
        <circle cx="64" cy="28" r="4.5" fill="#1e293b"/>
        <circle cx="33.5" cy="26.5" r="1.8" fill="#ffffff"/>
        <circle cx="65.5" cy="26.5" r="1.8" fill="#ffffff"/>
        <ellipse cx="22" cy="48" rx="6" ry="3.5" fill="#fda4af" opacity="0.75"/>
        <ellipse cx="74" cy="48" rx="6" ry="3.5" fill="#fda4af" opacity="0.75"/>
        <path d="M36 50 Q48 61 60 50" fill="none" stroke="#15803d" stroke-width="3.5" stroke-linecap="round"/>
      </svg>
    `;
  }

  function buildFrogStep() {
    if (frog.mode === 'skip') {
      const nextAns = frog.currentNum + frog.skipStep;
      const opts = new Set([nextAns]);
      opts.add(nextAns + frog.skipStep);
      opts.add(Math.max(1, nextAns - (frog.skipStep === 2 ? 1 : 2)));
      while (opts.size < 3) opts.add(nextAns + rand(1, 5));
      frog.prompt = `規則：每次 ＋${frog.skipStep}！現在在 ${frog.currentNum}，下一片荷葉是幾？`;
      frog.answer = nextAns;
      frog.pads = shuffle([...opts]);
    } else if (frog.mode === 'ten') {
      const base = rand(1, 9);
      const ans = 10 - base;
      const opts = new Set([ans]);
      while (opts.size < 3) opts.add(rand(1, 9));
      frog.currentNum = base;
      frog.prompt = `湊十過河！青蛙拿著 ${base}，要跳上哪一片荷葉才能湊成 10？`;
      frog.answer = ans;
      frog.pads = shuffle([...opts]);
    } else {
      const a = pick([2, 3, 4, 5, 6, 7, 8, 9]);
      const b = rand(2, 9);
      const ans = a * b;
      const opts = new Set([ans]);
      if (ans - a > 0) opts.add(ans - a);
      opts.add(ans + a);
      while (opts.size < 3) opts.add(Math.max(2, ans + rand(-5, 6)));
      frog.currentNum = `${a} × ${b}`;
      frog.prompt = `乘法跳荷葉！${a} × ${b} 等於多少？點對荷葉跳過去！`;
      frog.answer = ans;
      frog.pads = shuffle([...opts]);
    }
  }

  function resetFrog(mode = frog.mode, skipStep = frog.skipStep) {
    frog.mode = mode;
    frog.skipStep = skipStep;
    frog.stepIdx = 0;
    frog.won = false;
    frog.jumping = false;
    frog.currentNum = skipStep;
    buildFrogStep();
  }

  resetFrog('skip', 2);

  function renderFrog() {
    const stage = document.querySelector('#stage');
    if (!stage) return;
    const st = IslandState.get();

    const coachMsg = frog.won
      ? '太棒了！小青蛙一路過關斬將，順利跳到皇冠小島打開寶箱囉！'
      : frog.prompt;

    stage.innerHTML = `
      <div class="game-panel clay-panel">
        <div class="game-header">
          <div>
            <h2>🐸 青蛙跳荷葉過河 · 趣味動作數學</h2>
            <p>挑選一種專練模式，連續跳對 5 片荷葉就能幫小青蛙登上皇冠寶箱小島！</p>
          </div>
          ${st.streak >= 2 ? `<span class="streak-badge">🔥 連對 ${st.streak} 題！</span>` : ''}
        </div>

        <div class="mode-tabs">
          <button type="button" class="mode-tab mint ${frog.mode === 'skip' ? 'active' : ''}" data-fmode="skip">🌊 跳數過河（2/5/10）</button>
          <button type="button" class="mode-tab mint ${frog.mode === 'ten' ? 'active' : ''}" data-fmode="ten">🍓 湊十跳荷葉</button>
          <button type="button" class="mode-tab mint ${frog.mode === 'mul' ? 'active' : ''}" data-fmode="mul">✨ 九九乘法跳荷葉</button>
        </div>

        ${frog.mode === 'skip' ? `
          <div class="btn-row" style="justify-content:flex-start;margin:0 0 14px">
            <span style="font-weight:900;color:#15803d">選擇每次跳幾格：</span>
            ${[2, 5, 10].map(s => `<button type="button" class="btn btn-sm ${frog.skipStep === s ? 'btn-green' : ''}" data-fskip="${s}">每次 ＋${s}</button>`).join('')}
          </div>
        ` : ''}

        ${MathIsland.coachBar(coachMsg, () => IslandVoice.say(coachMsg))}

        <div class="pond-stage">
          <div class="pond-ripples" aria-hidden="true">〰️ 🪷 〰️ 🪷 〰️</div>

          <div class="river-track" aria-label="過河進度 ${frog.stepIdx} / 5 步">
            ${Array.from({ length: 6 }, (_, i) => {
              const isGoal = i === 5;
              const isHere = i === frog.stepIdx;
              const passed = i < frog.stepIdx;
              return `
                <div class="track-pad ${isGoal ? 'goal-island' : ''} ${passed ? 'passed' : ''} ${isHere ? 'here' : ''}">
                  ${isHere ? `<div class="frog-actor ${frog.jumping ? 'leaping' : ''}">${frogSVG()}</div>` : ''}
                  <span>${isGoal ? '👑 寶箱島' : `第 ${i + 1} 格`}</span>
                </div>
              `;
            }).join('')}
          </div>

          ${frog.won ? `
            <div class="pond-victory">
              <div style="font-size:64px">👑🎉</div>
              <h3>登島成功！小青蛙拿到大寶箱囉！</h3>
              <button type="button" id="frog-again" class="btn btn-sun btn-lg">🐸 再跳過一條小河！</button>
            </div>
          ` : `
            <div class="frog-question-sign">
              <span class="sign-badge">${frog.mode === 'skip' ? `現在站在 ${frog.currentNum}，＋${frog.skipStep} ＝ ？` : frog.mode === 'ten' ? `${frog.currentNum} ＋ ？ ＝ 10` : `${frog.currentNum} ＝ ？`}</span>
            </div>
            <div class="lily-choices">
              ${frog.pads.map(n => `
                <button type="button" class="lily-pad-btn" data-fpad="${n}" ${frog.jumping ? 'disabled' : ''}>
                  <span class="lily-leaf">🪷</span>
                  <strong>${n}</strong>
                </button>
              `).join('')}
            </div>
          `}
        </div>
      </div>
    `;

    document.querySelectorAll('[data-fmode]').forEach(btn => {
      btn.onclick = () => {
        IslandSFX.tap();
        resetFrog(btn.dataset.fmode, frog.skipStep);
        renderFrog();
      };
    });
    document.querySelectorAll('[data-fskip]').forEach(btn => {
      btn.onclick = () => {
        IslandSFX.tap();
        resetFrog('skip', Number(btn.dataset.fskip));
        renderFrog();
      };
    });
    const againBtn = document.querySelector('#frog-again');
    if (againBtn) {
      againBtn.onclick = () => {
        IslandSFX.tap();
        resetFrog(frog.mode, frog.skipStep);
        renderFrog();
      };
    }

    document.querySelectorAll('[data-fpad]').forEach(btn => {
      btn.onclick = () => {
        if (frog.jumping || frog.won) return;
        const val = Number(btn.dataset.fpad);
        const topic = frog.mode === 'mul' ? 'multiply' : 'ten';
        IslandState.recordTry(topic);
        if (val === frog.answer) {
          frog.jumping = true;
          btn.classList.add('correct-pad');
          IslandSFX.pop();
          IslandSFX.count(frog.stepIdx + 1);
          renderFrog();

          setTimeout(() => {
            frog.jumping = false;
            frog.stepIdx += 1;
            if (frog.mode === 'skip') frog.currentNum = val;

            if (frog.stepIdx >= 5) {
              frog.won = true;
              renderFrog();
              MathIsland.celebrate(topic, { coins: 12, fruits: 2, message: '小青蛙成功跳到皇冠小島！', silentPraise: true });
              IslandVoice.say('耶！小青蛙順利跳到皇冠小島了，你真厲害！', { key: 'frog_win' });
            } else {
              buildFrogStep();
              renderFrog();
              IslandVoice.say('噗通！跳對荷葉囉！小青蛙好開心！', { key: 'frog_jump' });
            }
          }, 420);
        } else {
          IslandSFX.oops();
          IslandState.resetStreak();
          btn.classList.add('wrong');
          IslandVoice.retry();
          MathIsland.toast('差一點就掉進水裡啦！再算算看哪一片荷葉才對！');
        }
      };
    });
  }

  // ==================== Game 2: 🍦 魔法冰淇淋疊疊樂 ====================
  const CUSTOMERS = [
    { emoji: '🐰', name: '麻糬小兔' },
    { emoji: '🐻', name: '蜂蜜小熊' },
    { emoji: '🐼', name: '圓圓熊貓' },
    { emoji: '🦊', name: '星星狐狸' },
    { emoji: '🐱', name: '橘子小貓' }
  ];
  const SCOOP_COLORS = ['#ff8fab', '#74c69d', '#ffd166', '#90dbf4', '#cdb4db', '#ffadad'];

  let cream = {
    mode: 'place10', // 'place10' (十進位大球小球疊數字) | 'ten' (湊十疊滿10球) | 'mul' (乘法甜筒訂單)
    customerIdx: 0,
    servedCount: 0,
    // place10 state
    targetPrice: 24,
    bigTens: 0,
    smallOnes: 0,
    // ten state
    baseScoops: 6,
    addedScoops: 0,
    // mul state
    cones: 3,
    perCone: 4,
    mulOptions: [8, 12, 16, 7],
    done: false
  };

  function newCreamOrder() {
    cream.done = false;
    cream.customerIdx = (cream.customerIdx + 1) % CUSTOMERS.length;
    if (cream.mode === 'place10') {
      cream.targetPrice = rand(12, 68);
      cream.bigTens = 0;
      cream.smallOnes = 0;
    } else if (cream.mode === 'ten') {
      cream.baseScoops = rand(2, 8);
      cream.addedScoops = 0;
    } else {
      cream.cones = rand(2, 5);
      cream.perCone = pick([2, 3, 4, 5]);
      const ans = cream.cones * cream.perCone;
      const opts = new Set([ans, ans + cream.perCone, Math.max(2, ans - cream.perCone), cream.cones + cream.perCone]);
      while (opts.size < 4) opts.add(Math.max(2, ans + rand(-4, 6)));
      cream.mulOptions = shuffle([...opts]);
    }
  }

  newCreamOrder();

  function renderIceCream() {
    const stage = document.querySelector('#stage');
    if (!stage) return;
    const cust = CUSTOMERS[cream.customerIdx];
    const isPlace = cream.mode === 'place10';
    const isTen = cream.mode === 'ten';
    const curTotal = cream.bigTens * 10 + cream.smallOnes;

    const orderText = isPlace
      ? `${cust.name}說：「老闆！我要剛好 ${cream.targetPrice} 元的魔法冰淇淋！（大球 10 元、小球 1 元）」`
      : isTen
        ? `${cust.name}說：「甜筒上已經有 ${cream.baseScoops} 球，再幫我疊幾球就剛好滿 10 球？」`
        : `${cust.name}說：「我要買 ${cream.cones} 支甜筒，每支 ${cream.perCone} 球，一共要準備幾球？」`;

    stage.innerHTML = `
      <div class="game-panel clay-panel">
        <div class="game-header">
          <div>
            <h2>🍦 魔法冰淇淋疊疊樂 · 小小甜點師</h2>
            <p>選一種喜歡的主題，幫排隊的動物小客人疊出剛剛好的夢幻冰淇淋！</p>
          </div>
          <span class="streak-badge">🍨 已完成 ${cream.servedCount} 份訂單</span>
        </div>

        <div class="mode-tabs">
          <button type="button" class="mode-tab coral ${isPlace ? 'active' : ''}" data-icmode="place10">🧱 十進位疊冰淇淋（10元大球＋1元小球）</button>
          <button type="button" class="mode-tab coral ${isTen ? 'active' : ''}" data-icmode="ten">🍓 湊十疊高高</button>
          <button type="button" class="mode-tab coral ${!isPlace && !isTen ? 'active' : ''}" data-icmode="mul">✨ 乘法甜筒訂單</button>
        </div>

        ${MathIsland.coachBar(orderText, () => IslandVoice.say(orderText))}

        <div class="icecream-truck">
          <div class="customer-box">
            <div class="customer-avatar">${cust.emoji}</div>
            <div class="customer-bubble">
              ${cream.done
                ? `😋 太好吃了！謝謝小小甜點師！`
                : isPlace
                  ? `我要 <strong>${cream.targetPrice} 元</strong> 的冰淇淋！`
                  : isTen
                    ? `已有 ${cream.baseScoops} 球，再加幾球＝<strong>10 球</strong>？`
                    : `${cream.cones} 支 × 每支 ${cream.perCone} 球 ＝ <strong>？ 球</strong>`}
            </div>
          </div>

          ${isPlace ? `
            <div class="cone-builder-stage">
              <div class="scoop-tower" aria-label="目前疊了 ${cream.bigTens} 顆十元大球和 ${cream.smallOnes} 顆一元小球，共 ${curTotal} 元">
                ${Array.from({ length: cream.smallOnes }, (_, i) => `<span class="ic-scoop ic-one" style="background:${SCOOP_COLORS[i % SCOOP_COLORS.length]}">1</span>`).join('')}
                ${Array.from({ length: cream.bigTens }, (_, i) => `<span class="ic-scoop ic-ten" style="background:${SCOOP_COLORS[(i + 2) % SCOOP_COLORS.length]}">10</span>`).join('')}
              </div>
              <div class="waffle-cone">🍦</div>
              <div class="cone-readout">
                <strong>${cream.bigTens} 顆大球 (${cream.bigTens * 10}) ＋ ${cream.smallOnes} 顆小球 (${cream.smallOnes}) ＝ <span style="color:#db2777">${curTotal} 元</span></strong>
              </div>
            </div>
            <div class="btn-row">
              <button type="button" id="ic-add-10" class="btn btn-amber btn-lg" ${cream.done ? 'disabled' : ''}>🍨 ＋10 元大球</button>
              <button type="button" id="ic-add-1" class="btn btn-sky btn-lg" ${cream.done ? 'disabled' : ''}>🍦 ＋1 元小球</button>
              <button type="button" id="ic-clear" class="btn" ${cream.done ? 'disabled' : ''}>🧹 重新疊</button>
            </div>
            <div class="btn-row" style="margin-bottom:0">
              <button type="button" id="ic-serve" class="btn btn-green btn-lg" ${cream.done ? 'disabled' : ''}>🛎️ 叮咚！上菜給 ${cust.name}</button>
              <button type="button" id="ic-next" class="btn btn-coral">🎲 下一位小客人</button>
            </div>
          ` : isTen ? `
            <div class="cone-builder-stage">
              <div class="ten-scoop-row">
                ${Array.from({ length: 10 }, (_, i) => {
                  const filled = i < cream.baseScoops + cream.addedScoops;
                  const isAdded = i >= cream.baseScoops && filled;
                  return `<span class="ic-slot ${filled ? 'filled' : ''} ${isAdded ? 'newly-added' : ''}" style="${filled ? `background:${SCOOP_COLORS[i % SCOOP_COLORS.length]}` : ''}">${filled ? '🍨' : (i + 1)}</span>`;
                }).join('')}
              </div>
              <div class="q-big-formula" style="margin-top:12px">${cream.baseScoops} ＋ ${cream.addedScoops || '？'} ＝ 10</div>
            </div>
            <div class="btn-row">
              ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `
                <button type="button" class="num-pill ${cream.done && cream.addedScoops === n ? 'active' : ''}" data-icten="${n}" ${cream.done ? 'disabled' : ''}>＋${n}球</button>
              `).join('')}
            </div>
            <div class="btn-row" style="margin-bottom:0">
              <button type="button" id="ic-next" class="btn btn-coral btn-lg">🎲 下一位小客人</button>
            </div>
          ` : `
            <div class="mul-cones-row">
              ${Array.from({ length: cream.cones }, (_, ci) => `
                <div class="mini-cone-card">
                  <div class="mini-scoops">
                    ${Array.from({ length: cream.perCone }, (_, si) => `<span class="mini-scoop-dot" style="background:${SCOOP_COLORS[(ci + si) % SCOOP_COLORS.length]}"></span>`).join('')}
                  </div>
                  <div style="font-size:32px;line-height:1">🍦</div>
                  <small>${cream.perCone} 球</small>
                </div>
              `).join('')}
            </div>
            <div class="btn-row">
              ${cream.mulOptions.map(n => `
                <button type="button" class="choice-btn ${cream.done && n === cream.cones * cream.perCone ? 'correct' : ''}" data-icmul="${n}" ${cream.done ? 'disabled' : ''}>${n} 球</button>
              `).join('')}
            </div>
            <div class="btn-row" style="margin-bottom:0">
              <button type="button" id="ic-next" class="btn btn-coral btn-lg">🎲 下一位小客人</button>
            </div>
          `}
        </div>
      </div>
    `;

    document.querySelectorAll('[data-icmode]').forEach(btn => {
      btn.onclick = () => {
        IslandSFX.tap();
        cream.mode = btn.dataset.icmode;
        newCreamOrder();
        renderIceCream();
      };
    });

    const nextBtn = document.querySelector('#ic-next');
    if (nextBtn) {
      nextBtn.onclick = () => {
        IslandSFX.tap();
        newCreamOrder();
        renderIceCream();
      };
    }

    if (isPlace) {
      const a10 = document.querySelector('#ic-add-10');
      if (a10) a10.onclick = () => { if (cream.bigTens < 9) { cream.bigTens += 1; IslandSFX.pop(); renderIceCream(); } };
      const a1 = document.querySelector('#ic-add-1');
      if (a1) a1.onclick = () => { if (cream.smallOnes < 12) { cream.smallOnes += 1; IslandSFX.count(Math.min(10, cream.smallOnes)); renderIceCream(); } };
      const clr = document.querySelector('#ic-clear');
      if (clr) clr.onclick = () => { cream.bigTens = 0; cream.smallOnes = 0; IslandSFX.unpack(); renderIceCream(); };
      const srv = document.querySelector('#ic-serve');
      if (srv) {
        srv.onclick = () => {
          if (cream.done) return;
          IslandState.recordTry('place');
          const tot = cream.bigTens * 10 + cream.smallOnes;
          if (tot === cream.targetPrice) {
            cream.done = true;
            cream.servedCount += 1;
            renderIceCream();
            MathIsland.celebrate('place', { coins: 8, fruits: 1, message: `${cust.name}超喜歡你的 ${cream.targetPrice} 元冰淇淋！`, silentPraise: true });
            IslandVoice.say('太棒了！超級彩虹聖代完成，小客人超滿意！', { key: 'sundae_win' });
          } else if (tot < cream.targetPrice) {
            IslandSFX.oops();
            IslandState.resetStreak();
            MathIsland.toast(`現在是 ${tot} 元，還差 ${cream.targetPrice - tot} 元喔！再疊幾球吧！`);
            IslandVoice.retry('low');
          } else {
            IslandSFX.oops();
            IslandState.resetStreak();
            MathIsland.toast(`哇！疊到 ${tot} 元太高囉，按「重新疊」再試一次！`);
            IslandVoice.retry('high');
          }
        };
      }
    } else if (isTen) {
      document.querySelectorAll('[data-icten]').forEach(btn => {
        btn.onclick = () => {
          if (cream.done) return;
          IslandState.recordTry('ten');
          const n = Number(btn.dataset.icten);
          if (cream.baseScoops + n === 10) {
            cream.addedScoops = n;
            cream.done = true;
            cream.servedCount += 1;
            renderIceCream();
            MathIsland.celebrate('ten', { coins: 7, fruits: 1, message: `剛好疊滿 10 球！${cream.baseScoops} ＋ ${n} ＝ 10！`, silentPraise: true });
            IslandVoice.say('太棒了！超級彩虹聖代完成，小客人超滿意！', { key: 'sundae_win' });
          } else {
            IslandSFX.oops();
            IslandState.resetStreak();
            IslandVoice.retry(cream.baseScoops + n > 10 ? 'high' : 'low');
            MathIsland.toast(`${cream.baseScoops} ＋ ${n} ＝ ${cream.baseScoops + n}，還不是剛好 10 球喔！`);
          }
        };
      });
    } else {
      document.querySelectorAll('[data-icmul]').forEach(btn => {
        btn.onclick = () => {
          if (cream.done) return;
          IslandState.recordTry('multiply', cream.perCone);
          const n = Number(btn.dataset.icmul);
          if (n === cream.cones * cream.perCone) {
            cream.done = true;
            cream.servedCount += 1;
            renderIceCream();
            MathIsland.celebrate('multiply', { coins: 8, fruits: 1, mulFactor: cream.perCone, message: `上菜成功！一共 ${n} 球冰淇淋！`, silentPraise: true });
            IslandVoice.say('太棒了！超級彩虹聖代完成，小客人超滿意！', { key: 'sundae_win' });
          } else {
            IslandSFX.oops();
            IslandState.resetStreak();
            btn.classList.add('wrong');
            IslandVoice.retry();
            MathIsland.toast('數一數上面每支甜筒有幾球，再加起來看看！');
          }
        };
      });
    }
  }

  return {
    renderFrog,
    renderIceCream,
    resetFrog,
    newCreamOrder,
    getState: () => ({ frog, cream })
  };
})();
