// Module 2: 乘法果園＆怪獸派對 — 九九乘法 (Equal Groups, Commutative Array, Interactive Table, Monster Quiz)
const MultiplyModule = (() => {
  const CN = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  const THEMES = [
    { id: 'berry', icon: '🍓', name: '草莓' },
    { id: 'cake', icon: '🧁', name: '杯子蛋糕' },
    { id: 'donut', icon: '🍩', name: '甜甜圈' },
    { id: 'star', icon: '⭐', name: '星星' }
  ];
  const FAMILIES = {
    easy: { label: '🌱 新手 2・5・10', factors: [2, 5] },
    mid: { label: '🌿 進階 3・4・6', factors: [3, 4, 6] },
    hard: { label: '🌳 高手 7・8・9', factors: [7, 8, 9] },
    all: { label: '✨ 全部 1~9', factors: [1, 2, 3, 4, 5, 6, 7, 8, 9] }
  };

  let subMode = 'explore'; // 'explore' | 'table' | 'monster'
  let explore = {
    groups: 3,
    size: 4,
    revealed: 0,
    view: 'baskets', // 'baskets' | 'array'
    themeIdx: 0,
    rewarded: false
  };

  let tableState = {
    family: 'easy',
    selR: 2,
    selC: 3
  };

  let monster = {
    family: 'easy',
    groups: 3,
    size: 2,
    options: [4, 6, 8, 10],
    done: false,
    showScaffold: false,
    monsterEmoji: '👾'
  };

  const MONSTERS = ['👾', '🐲', '🦖', '🐙', '🐻‍❄️', '🦁'];
  const rand = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

  function chantText(a, b) {
    if (a < 1 || a > 9 || b < 1 || b > 9) return `${a} 乘以 ${b} 等於 ${a * b}`;
    const p = a * b;
    if (p < 10) return `${CN[a]}${CN[b]}得${CN[p]}`;
    if (p === 10) return `${CN[a]}${CN[b]}一十`;
    if (p < 20) return `${CN[a]}${CN[b]}十${CN[p - 10]}`;
    const t = Math.floor(p / 10);
    const o = p % 10;
    return `${CN[a]}${CN[b]}${CN[t]}十${o ? CN[o] : ''}`;
  }

  function speakChant(a, b) {
    const text = chantText(a, b);
    if (a >= 1 && a <= 9 && b >= 1 && b <= 9) {
      IslandVoice.say(text, { key: `mul_${a}_${b}` });
    } else {
      IslandVoice.say(`${a} 乘以 ${b} 等於 ${a * b}`);
    }
  }

  function newMonster(family = monster.family) {
    monster.family = family;
    const pool = family === 'easy' ? [2, 5, 10] : FAMILIES[family].factors;
    const size = pool[Math.floor(Math.random() * pool.length)];
    const groups = rand(2, 9);
    const ans = groups * size;
    const opts = new Set([ans]);
    if (ans - size > 0) opts.add(ans - size);
    opts.add(ans + size);
    opts.add(groups + size); // classic addition vs multiplication misconception check!
    while (opts.size < 4) {
      const candidate = Math.max(2, ans + rand(-6, 8));
      opts.add(candidate);
    }
    monster = {
      family,
      groups,
      size,
      answer: ans,
      options: [...opts].slice(0, 4).sort((a, b) => a - b),
      done: false,
      showScaffold: false,
      monsterEmoji: MONSTERS[Math.floor(Math.random() * MONSTERS.length)]
    };
  }

  function renderExplore() {
    const theme = THEMES[explore.themeIdx];
    const total = explore.groups * explore.size;
    const coachMsg = explore.view === 'array'
      ? `點「🔄 轉一轉魔法」，看看 ${explore.groups} × ${explore.size} 和 ${explore.size} × ${explore.groups} 是不是一樣多！`
      : explore.revealed >= explore.groups
        ? `採收完成！${explore.groups} 籃 × ${explore.size} 顆 ＝ ${total} 顆！來聽聽九九口訣吧！`
        : `從第 ${explore.revealed + 1} 籃開始點一點，一起往前跳 ${explore.size}！`;

    return `
      ${MathIsland.coachBar(coachMsg, () => speakChant(explore.groups, explore.size))}
      <div class="num-picker">
        <span class="num-picker-label">每組幾個：</span>
        ${[2, 5, 10, 3, 4, 6, 7, 8, 9].map(n => `
          <button type="button" class="num-pill ${[2, 5, 10].includes(n) ? 'easy-tag' : ''} ${explore.size === n ? 'active' : ''}" data-esize="${n}">${n}</button>
        `).join('')}
      </div>
      <div class="num-picker">
        <span class="num-picker-label">共有幾組：</span>
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `
          <button type="button" class="num-pill ${explore.groups === n ? 'active' : ''}" data-egroups="${n}">${n}</button>
        `).join('')}
      </div>
      <div class="btn-row" style="justify-content:flex-start;margin:10px 0 14px">
        <button type="button" class="btn btn-sm ${explore.view === 'baskets' ? 'btn-coral' : ''}" data-eview="baskets">🧺 果籃分組</button>
        <button type="button" class="btn btn-sm ${explore.view === 'array' ? 'btn-coral' : ''}" data-eview="array">🟦 點陣方格</button>
        <button type="button" id="mul-swap" class="btn btn-sm btn-sun">🔄 轉一轉魔法 (${explore.groups}×${explore.size} ↔ ${explore.size}×${explore.groups})</button>
        <button type="button" id="mul-theme" class="btn btn-sm">${theme.icon} 換食物</button>
      </div>

      ${explore.view === 'baskets' ? `
        <div class="basket-grid">
          ${Array.from({ length: explore.groups }, (_, i) => {
            const gathered = i < explore.revealed;
            return `
              <button type="button" class="fruit-basket ${gathered ? 'gathered' : ''}" data-basket="${i}">
                <div class="basket-fruits">${theme.icon.repeat(explore.size)}</div>
                <div class="basket-label">第 ${i + 1} 籃 · ${explore.size} 顆</div>
                <div class="basket-cum">${gathered ? `累計 ${(i + 1) * explore.size} 顆 ✓` : '點我收集！'}</div>
              </button>
            `;
          }).join('')}
        </div>
      ` : `
        <div class="array-stage">
          <div style="font-weight:900;color:#8f2d4c;margin-bottom:10px">${explore.groups} 排，每排 ${explore.size} 個 ${theme.icon}</div>
          <div class="dot-array" style="grid-template-columns:repeat(${explore.size}, 38px)">
            ${Array.from({ length: total }, (_, idx) => {
              const row = Math.floor(idx / explore.size);
              return `<div class="dot-cell ${row < explore.revealed ? 'lit' : ''}">${theme.icon}</div>`;
            }).join('')}
          </div>
          <div class="btn-row" style="margin-bottom:0">
            <button type="button" id="array-step" class="btn btn-coral btn-sm">👇 一排一排數 (${explore.revealed}/${explore.groups} 排)</button>
          </div>
        </div>
      `}

      <div class="skip-track" aria-label="跳數軌道">
        ${Array.from({ length: explore.groups + 1 }, (_, i) => {
          const shown = i === 0 || i <= explore.revealed;
          return `<span class="skip-node ${shown && i > 0 ? 'visited' : ''}">${shown ? i * explore.size : '？'}</span>`;
        }).join(`<span class="skip-plus">＋${explore.size}</span>`)}
      </div>

      <div class="discovery-box">
        <div class="eq-main">${explore.groups} × ${explore.size} ＝ ${total}</div>
        <div class="eq-sub">連加：${Array.from({ length: explore.groups }, () => explore.size).join(' ＋ ')} ＝ ${total} ${explore.size <= 9 ? `｜口訣：「${chantText(explore.groups, explore.size)}」` : ''}</div>
      </div>

      <div class="btn-row">
        <button type="button" id="mul-chant" class="btn btn-coral btn-lg">🔊 聽曉臻念口訣</button>
        <button type="button" id="mul-recount" class="btn">🔄 從第一籃重數</button>
      </div>
    `;
  }

  function renderTable() {
    const fam = FAMILIES[tableState.family];
    const r = tableState.selR;
    const c = tableState.selC;
    const chant = chantText(r, c);
    const coachMsg = `你選了 ${r} × ${c} ＝ ${r * c}！口訣是「${chant}」，看看紅色方塊是不是剛好 ${r} 排 × ${c} 個！`;

    return `
      ${MathIsland.coachBar(coachMsg, () => speakChant(r, c))}
      <div class="btn-row" style="margin-top:0">
        ${Object.entries(FAMILIES).map(([k, v]) => `
          <button type="button" class="mode-tab coral ${tableState.family === k ? 'active' : ''}" data-tfam="${k}">${v.label}</button>
        `).join('')}
      </div>
      <div class="discovery-box" style="margin:0 0 16px;padding:14px">
        <div class="eq-main">${r} × ${c} ＝ ${r * c}　<span style="color:#d64545">「${chant}」</span></div>
        <div class="eq-sub">點下面任何一個格子，聽曉臻姊姊念九九乘法口訣！</div>
      </div>
      <div class="mul-table-wrap">
        <div class="mul-table" role="grid" aria-label="互動九九乘法表">
          <div class="mul-head">×</div>
          ${Array.from({ length: 9 }, (_, i) => `<div class="mul-head">${i + 1}</div>`).join('')}
          ${Array.from({ length: 9 }, (_, ri) => {
            const row = ri + 1;
            const inFam = fam.factors.includes(row);
            return `
              <div class="mul-head">${row}</div>
              ${Array.from({ length: 9 }, (_, ci) => {
                const col = ci + 1;
                const isSel = row === r && col === c;
                const inRect = row <= r && col <= c;
                const cls = isSel ? 'selected-cell' : inRect ? 'in-rect' : inFam ? 'focus-family' : 'dimmed';
                return `<button type="button" class="mul-cell ${cls}" data-tcell="${row}:${col}" aria-label="${row} 乘以 ${col} 等於 ${row * col}">${row * col}</button>`;
              }).join('')}
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderMonster() {
    const theme = THEMES[explore.themeIdx];
    const m = monster;
    const coachMsg = m.done
      ? `小怪獸吃飽了！${m.groups} × ${m.size} ＝ ${m.answer}！`
      : `小怪獸肚子咕嚕叫！請幫牠算算看，${m.groups} 盤、每盤 ${m.size} 顆，一共要幾顆？`;

    return `
      ${MathIsland.coachBar(coachMsg, () => IslandVoice.say(`${m.groups} 盤，每盤 ${m.size} 顆，一共幾顆？`))}
      <div class="btn-row" style="margin-top:0">
        ${Object.entries(FAMILIES).map(([k, v]) => `
          <button type="button" class="mode-tab coral ${m.family === k ? 'active' : ''}" data-mfam="${k}">${v.label}</button>
        `).join('')}
      </div>
      <div class="monster-arena">
        <div class="monster-char ${m.done ? 'happy' : ''}">${m.monsterEmoji}</div>
        <div>
          <div class="monster-bubble">${m.done ? `😋 好好吃！謝謝你給我 ${m.answer} 顆！` : `我要 ${m.groups} 盤，每盤 ${m.size} 顆 ${theme.icon}！`}</div>
        </div>
        <div class="monster-equation">${m.groups} × ${m.size} ＝ ${m.done ? m.answer : '？'}</div>

        ${m.showScaffold || m.done ? `
          <div class="scaffold-baskets" aria-label="果盤提示">
            ${Array.from({ length: m.groups }, (_, i) => `
              <div class="scaffold-group">
                <div>${theme.icon.repeat(m.size)}</div>
                <small style="color:#8f5d14;font-weight:800">累計 ${(i + 1) * m.size}</small>
              </div>
            `).join('')}
          </div>
        ` : `
          <button type="button" id="monster-hint" class="btn btn-sm btn-sun">💡 偷看果盤幫我數</button>
        `}

        <div class="btn-row" style="margin-top:18px">
          ${m.options.map(n => `
            <button type="button" class="choice-btn ${m.done && n === m.answer ? 'correct' : ''}" data-mans="${n}" ${m.done ? 'disabled' : ''}>${n}</button>
          `).join('')}
        </div>
        <div class="btn-row" style="margin-bottom:0">
          <button type="button" id="monster-next" class="btn btn-coral btn-lg">🎲 下一隻小怪獸</button>
        </div>
      </div>
    `;
  }

  function render() {
    const stage = document.querySelector('#stage');
    if (!stage) return;
    const st = IslandState.get();
    stage.innerHTML = `
      <div class="game-panel">
        <div class="game-header">
          <div>
            <h2>🍓 乘法果園 · 九九乘法魔法</h2>
            <p>先用果籃與點陣搞懂「每組一樣多」，再邊玩邊熟記九九口訣！</p>
          </div>
          ${st.streak >= 2 ? `<span class="streak-badge">🔥 連對 ${st.streak} 題！</span>` : ''}
        </div>
        <div class="mode-tabs">
          <button type="button" class="mode-tab coral ${subMode === 'explore' ? 'active' : ''}" data-mmode="explore">🧺 分組＆點陣魔法</button>
          <button type="button" class="mode-tab coral ${subMode === 'table' ? 'active' : ''}" data-mmode="table">🎵 九九口訣互動表</button>
          <button type="button" class="mode-tab coral ${subMode === 'monster' ? 'active' : ''}" data-mmode="monster">👾 餵食小怪獸挑戰</button>
        </div>
        ${subMode === 'explore' ? renderExplore() : subMode === 'table' ? renderTable() : renderMonster()}
      </div>
    `;
    bindEvents();
  }

  function bindEvents() {
    document.querySelectorAll('[data-mmode]').forEach(btn => {
      btn.onclick = () => {
        IslandSFX.tap();
        subMode = btn.dataset.mmode;
        if (subMode === 'monster' && monster.done) newMonster();
        render();
      };
    });

    if (subMode === 'explore') {
      document.querySelectorAll('[data-esize]').forEach(btn => {
        btn.onclick = () => {
          IslandSFX.tap();
          explore.size = Number(btn.dataset.esize);
          explore.revealed = 0;
          explore.rewarded = false;
          render();
          IslandVoice.say(String(explore.size), { key: `num_${explore.size}` });
        };
      });
      document.querySelectorAll('[data-egroups]').forEach(btn => {
        btn.onclick = () => {
          IslandSFX.tap();
          explore.groups = Number(btn.dataset.egroups);
          explore.revealed = 0;
          explore.rewarded = false;
          render();
        };
      });
      document.querySelectorAll('[data-eview]').forEach(btn => {
        btn.onclick = () => {
          IslandSFX.tap();
          explore.view = btn.dataset.eview;
          render();
        };
      });
      const swapBtn = document.querySelector('#mul-swap');
      if (swapBtn) {
        swapBtn.onclick = () => {
          IslandSFX.fuse();
          if (explore.size <= 9) {
            const tmp = explore.groups;
            explore.groups = explore.size;
            explore.size = tmp;
            explore.revealed = explore.groups;
            explore.view = 'array';
            render();
            IslandVoice.say('轉個方向看一看，總數一模一樣喔！這就是乘法的交換魔法！', { key: 'swap_magic' });
          } else {
            MathIsland.toast('換成 1~9 的數字就可以玩轉一轉魔法喔！');
          }
        };
      }
      const themeBtn = document.querySelector('#mul-theme');
      if (themeBtn) {
        themeBtn.onclick = () => {
          IslandSFX.pop();
          explore.themeIdx = (explore.themeIdx + 1) % THEMES.length;
          render();
        };
      }
      document.querySelectorAll('[data-basket]').forEach(btn => {
        btn.onclick = () => {
          const i = Number(btn.dataset.basket);
          if (i > explore.revealed) {
            IslandSFX.oops();
            MathIsland.toast(`從第 ${explore.revealed + 1} 籃順著點，比較不會數漏喔！`);
            return;
          }
          explore.revealed = Math.max(explore.revealed, i + 1);
          IslandSFX.count(explore.revealed);
          const cum = explore.revealed * explore.size;
          if (explore.revealed === explore.groups) {
            if (!explore.rewarded) {
              explore.rewarded = true;
              render();
              MathIsland.celebrate('multiply', { coins: 5, mulFactor: explore.size, message: `${explore.groups} × ${explore.size} ＝ ${cum}！`, silentPraise: true });
              speakChant(explore.groups, explore.size);
            } else {
              render();
              speakChant(explore.groups, explore.size);
            }
          } else {
            render();
            IslandVoice.say(String(cum), { key: `num_${cum}` });
          }
        };
      });
      const arrayStep = document.querySelector('#array-step');
      if (arrayStep) {
        arrayStep.onclick = () => {
          if (explore.revealed >= explore.groups) explore.revealed = 0;
          explore.revealed += 1;
          IslandSFX.count(explore.revealed);
          const cum = explore.revealed * explore.size;
          render();
          if (explore.revealed === explore.groups) speakChant(explore.groups, explore.size);
          else IslandVoice.say(String(cum), { key: `num_${cum}` });
        };
      }
      const chantBtn = document.querySelector('#mul-chant');
      if (chantBtn) chantBtn.onclick = () => speakChant(explore.groups, explore.size);
      const recountBtn = document.querySelector('#mul-recount');
      if (recountBtn) {
        recountBtn.onclick = () => {
          IslandSFX.tap();
          explore.revealed = 0;
          render();
        };
      }
    } else if (subMode === 'table') {
      document.querySelectorAll('[data-tfam]').forEach(btn => {
        btn.onclick = () => {
          IslandSFX.tap();
          tableState.family = btn.dataset.tfam;
          tableState.selR = FAMILIES[tableState.family].factors[0];
          tableState.selC = 2;
          render();
        };
      });
      document.querySelectorAll('[data-tcell]').forEach(btn => {
        btn.onclick = () => {
          const [r, c] = btn.dataset.tcell.split(':').map(Number);
          tableState.selR = r;
          tableState.selC = c;
          IslandSFX.count(c);
          render();
          speakChant(r, c);
        };
      });
    } else {
      document.querySelectorAll('[data-mfam]').forEach(btn => {
        btn.onclick = () => {
          IslandSFX.tap();
          newMonster(btn.dataset.mfam);
          render();
        };
      });
      const hintBtn = document.querySelector('#monster-hint');
      if (hintBtn) {
        hintBtn.onclick = () => {
          IslandSFX.pop();
          monster.showScaffold = true;
          render();
        };
      }
      document.querySelectorAll('[data-mans]').forEach(btn => {
        btn.onclick = () => {
          if (monster.done) return;
          IslandState.recordTry('multiply', monster.size);
          const val = Number(btn.dataset.mans);
          if (val === monster.answer) {
            monster.done = true;
            render();
            MathIsland.celebrate('multiply', {
              coins: 7,
              mulFactor: monster.size,
              message: `答對！${monster.groups} × ${monster.size} ＝ ${monster.answer}！`
            });
          } else {
            IslandSFX.oops();
            IslandState.resetStreak();
            monster.showScaffold = true;
            btn.classList.add('wrong');
            render();
            IslandVoice.retry();
            MathIsland.toast('沒關係！看看下面幫你排好的果盤，一起數數看！');
          }
        };
      });
      const nextBtn = document.querySelector('#monster-next');
      if (nextBtn) {
        nextBtn.onclick = () => {
          IslandSFX.tap();
          newMonster();
          render();
        };
      }
    }
  }

  return {
    render,
    chantText,
    newMonster,
    getState: () => ({ subMode, explore, tableState, monster })
  };
})();
