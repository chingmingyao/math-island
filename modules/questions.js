// Shared Visual Random Question Engine for 12-Stage Adventure & Custom Difficulty Quiz
const QuestionBank = (() => {
  const rand = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = arr => [...arr].sort(() => Math.random() - 0.5);

  function uniqueNumericOptions(answer, candidates, minVal = 0) {
    const opts = new Set([answer]);
    candidates.forEach(c => {
      if (Number.isFinite(c) && c >= minVal && opts.size < 4) opts.add(c);
    });
    let guard = 0;
    while (opts.size < 4 && guard < 40) {
      guard += 1;
      const spread = answer <= 15 ? 4 : answer <= 60 ? 10 : 20;
      const c = Math.max(minVal, answer + rand(-spread, spread));
      opts.add(c);
    }
    return shuffle([...opts]);
  }

  function miniBlocksHTML(h, t, o) {
    const board = '<span class="q-b10-board"></span>';
    const rod = '<span class="q-b10-rod"></span>';
    const cube = '<span class="q-b10-cube"></span>';
    return `
      <div class="q-blocks-stage">
        ${h > 0 ? `<div class="q-b10-col hundreds"><div class="q-b10-items">${board.repeat(h)}</div><small>百位 ${h}</small></div>` : ''}
        <div class="q-b10-col tens"><div class="q-b10-items">${rod.repeat(t) || '<span class="q-empty">0</span>'}</div><small>十位 ${t}</small></div>
        <div class="q-b10-col ones"><div class="q-b10-items">${cube.repeat(o) || '<span class="q-empty">0</span>'}</div><small>個位 ${o}</small></div>
      </div>
    `;
  }

  function miniClockSVG(h, m, showHelpers = true) {
    const norm = ((h % 12) * 60 + m) % 720;
    const hourIdx = Math.floor(norm / 60);
    const point = (deg, len) => {
      const r = (deg * Math.PI) / 180;
      return [110 + Math.sin(r) * len, 110 - Math.cos(r) * len];
    };
    const hp = point(norm / 2, 46);
    const mp = point(m * 6, 70);
    const a1 = hourIdx * 30;
    const a2 = (hourIdx + 1) * 30;
    const p1 = point(a1, 82);
    const p2 = point(a2, 82);
    const wedge = `M 110 110 L ${p1[0].toFixed(1)} ${p1[1].toFixed(1)} A 82 82 0 0 1 ${p2[0].toFixed(1)} ${p2[1].toFixed(1)} Z`;

    return `
      <svg class="q-clock-svg" viewBox="0 0 220 220" role="img" aria-label="時鐘題目">
        <circle cx="110" cy="110" r="102" fill="#fff9e8" stroke="#f3c669" stroke-width="7"/>
        <circle cx="110" cy="110" r="86" fill="#fff" stroke="#e4edf5" stroke-width="3"/>
        ${showHelpers ? `<path d="${wedge}" fill="rgba(255,169,77,0.22)"/>` : ''}
        ${Array.from({ length: 12 }, (_, i) => {
          const num = i + 1;
          const p = point(num * 30, 66);
          return `<text x="${p[0].toFixed(1)}" y="${(p[1] + 5).toFixed(1)}" text-anchor="middle" fill="#2c3e50" font-size="16" font-weight="900">${num}</text>`;
        }).join('')}
        ${showHelpers ? Array.from({ length: 12 }, (_, i) => {
          const p = point(i * 30, 94);
          return `<text x="${p[0].toFixed(1)}" y="${(p[1] + 4).toFixed(1)}" text-anchor="middle" fill="#5e7c94" font-size="10" font-weight="800">${String(i * 5).padStart(2, '0')}</text>`;
        }).join('') : ''}
        <line x1="110" y1="110" x2="${hp[0].toFixed(1)}" y2="${hp[1].toFixed(1)}" stroke="#ff8c42" stroke-width="9" stroke-linecap="round"/>
        <line x1="110" y1="110" x2="${mp[0].toFixed(1)}" y2="${mp[1].toFixed(1)}" stroke="#3498db" stroke-width="5.5" stroke-linecap="round"/>
        <circle cx="110" cy="110" r="7" fill="#2c3e50"/>
      </svg>
    `;
  }

  function miniTenFrameHTML(base) {
    return `
      <div class="q-ten-frame">
        ${Array.from({ length: 10 }, (_, i) => `<span class="q-ten-cell ${i < base ? 'filled' : ''}">${i < base ? '🍓' : ''}</span>`).join('')}
      </div>
    `;
  }

  function miniCoinsHTML(coins) {
    return `
      <div class="q-coins-row">
        ${coins.map(v => `<span class="q-coin q-coin-${v}">${v === 100 ? '💵' : '🪙'} ${v}元</span>`).join('')}
      </div>
    `;
  }

  function generatePlace(level) {
    if (level === 1) {
      const t = rand(1, 3);
      const o = rand(1, 9);
      const ans = t * 10 + o;
      return {
        id: `place-1-${ans}`,
        topic: 'place',
        tag: '🏠 十進位積木',
        prompt: '數一數，這些橘十條和綠小方塊合起來是多少？',
        speakText: '數一數，這些十條和小方塊合起來是多少？',
        visualHTML: miniBlocksHTML(0, t, o),
        hintText: `${t} 根十條是 ${t * 10}，再加上 ${o} 顆小方塊，就是 ${t * 10} ＋ ${o}！`,
        answer: String(ans),
        options: uniqueNumericOptions(ans, [o * 10 + t, ans + 10, ans - 1, ans + 1], 1).map(String)
      };
    }
    if (level === 2) {
      if (Math.random() < 0.65) {
        const t = rand(2, 9);
        const o = rand(0, 9);
        const ans = t * 10 + o;
        return {
          id: `place-2b-${ans}`,
          topic: 'place',
          tag: '🏠 十進位讀數',
          prompt: '看看位值積木，合起來是哪一個數字？',
          speakText: '看看位值積木，合起來是哪一個數字？',
          visualHTML: miniBlocksHTML(0, t, o),
          hintText: `${t} 個十是 ${t * 10}，${o} 個一是 ${o}，合起來是 ${ans}！`,
          answer: String(ans),
          options: uniqueNumericOptions(ans, [o * 10 + t, ans + 10, Math.max(10, ans - 10), t + o], 10).map(String)
        };
      }
      const t = rand(2, 8);
      const o = rand(1, 9);
      const ans = t * 10 + o;
      return {
        id: `place-2e-${ans}`,
        topic: 'place',
        tag: '🏠 十與個的合成',
        prompt: `${t} 個十和 ${o} 個一，合起來是多少？`,
        speakText: `${t}個十和${o}個一，合起來是多少？`,
        visualHTML: `<div class="q-big-formula">${t * 10} ＋ ${o} ＝ ？</div>`,
        hintText: `${t} 個十就是 ${t * 10}，再加上 ${o}！`,
        hintVisualHTML: miniBlocksHTML(0, t, o),
        answer: String(ans),
        options: uniqueNumericOptions(ans, [o * 10 + t, t + o, ans + 10, ans - 10], 10).map(String)
      };
    }
    if (level === 3) {
      if (Math.random() < 0.65) {
        const h = rand(1, 2);
        const t = rand(0, 6);
        const o = rand(0, 8);
        const ans = h * 100 + t * 10 + o;
        return {
          id: `place-3b-${ans}`,
          topic: 'place',
          tag: '🏠 百進位積木',
          prompt: '數數看百板、十條和小方塊，一共是多少？',
          speakText: '數數看百板、十條和小方塊，一共是多少？',
          visualHTML: miniBlocksHTML(h, t, o),
          hintText: `${h} 片百板是 ${h * 100}，加上 ${t * 10}，再加上 ${o}！`,
          answer: String(ans),
          options: uniqueNumericOptions(ans, [h * 10 + o, ans + 10, ans - 10, ans + 100], 10).map(String)
        };
      }
      const a = rand(14, 48);
      const b = rand(10 - (a % 10), 9);
      const ans = a + b;
      return {
        id: `place-3c-${a}-${b}`,
        topic: 'place',
        tag: '🏠 滿十進位加法',
        prompt: '滿十要進位喔！算算看答案是多少？',
        speakText: `${a} 加 ${b} 等於多少？`,
        visualHTML: `<div class="q-big-formula">${a} ＋ ${b} ＝ ？</div>`,
        hintText: `個位 ${a % 10} ＋ ${b} ＝ ${(a % 10) + b}，滿 10 進位到十位喔！`,
        answer: String(ans),
        options: uniqueNumericOptions(ans, [ans - 10, ans + 1, ans - 1, ans + 10], 10).map(String)
      };
    }
    // Level 4: Hundred carry or tricky 3-digit place value
    if (Math.random() < 0.5) {
      const a = rand(85, 98);
      const b = rand(10, 25);
      const ans = a + b;
      return {
        id: `place-4c-${a}-${b}`,
        topic: 'place',
        tag: '👑 滿百進位挑戰',
        prompt: '十位滿十就變一百！算算看這題是多少？',
        speakText: `${a} 加 ${b} 等於多少？`,
        visualHTML: `<div class="q-big-formula">${a} ＋ ${b} ＝ ？</div>`,
        hintText: `先幫 ${a} 湊成 100（需要 ${100 - a}），剩下的加起來！`,
        answer: String(ans),
        options: uniqueNumericOptions(ans, [ans - 10, ans + 10, ans - 1, ans + 2], 80).map(String)
      };
    }
    const h = rand(1, 3);
    const t = pick([0, rand(1, 9)]);
    const o = rand(1, 9);
    const ans = h * 100 + t * 10 + o;
    return {
      id: `place-4p-${ans}`,
      topic: 'place',
      tag: '👑 百位密碼解密',
      prompt: `${h} 個百、${t} 個十、${o} 個一，組成的數字是多少？`,
      speakText: `${h}個百、${t}個十、${o}個一，是多少？`,
      visualHTML: `<div class="q-big-formula">${h * 100} ＋ ${t * 10} ＋ ${o} ＝ ？</div>`,
      hintText: `百位寫 ${h}、十位寫 ${t}、個位寫 ${o}！`,
      hintVisualHTML: miniBlocksHTML(h, t, o),
      answer: String(ans),
      options: uniqueNumericOptions(ans, [h * 10 + o, h * 100 + o * 10 + t, ans + 10, ans - 10], 10).map(String)
    };
  }

  function generateMultiply(level) {
    const fruits = ['🍓', '🍎', '🧁', '🍩', '⭐'];
    const icon = pick(fruits);
    if (level === 1) {
      const size = pick([2, 5]);
      const groups = rand(2, 5);
      const ans = groups * size;
      return {
        id: `mul-1-${groups}x${size}`,
        topic: 'multiply',
        mulFactor: size,
        tag: '🍓 乘法果園入門',
        prompt: `${groups} 盤水果，每盤有 ${size} 顆，一共有幾顆？`,
        speakText: `${groups}盤，每盤${size}顆，一共有幾顆？`,
        visualHTML: `
          <div class="q-groups-row">
            ${Array.from({ length: groups }, () => `<span class="q-group-box">${icon.repeat(size)}</span>`).join('')}
          </div>
          <div class="q-big-formula">${groups} × ${size} ＝ ？</div>
        `,
        hintText: `一盤一盤跳數：${Array.from({ length: groups }, (_, i) => (i + 1) * size).join(' → ')}！`,
        answer: String(ans),
        options: uniqueNumericOptions(ans, [ans - size, ans + size, groups + size], 2).map(String)
      };
    }
    if (level === 2) {
      const size = pick([2, 3, 4, 5, 10]);
      const groups = rand(2, 8);
      const ans = groups * size;
      return {
        id: `mul-2-${groups}x${size}`,
        topic: 'multiply',
        mulFactor: size,
        tag: '🍓 九九乘法挑戰',
        prompt: `算算看，${groups} 組、每組 ${size} 個，一共是多少？`,
        speakText: `${groups} 乘以 ${size} 等於多少？`,
        visualHTML: `<div class="q-big-formula">${groups} × ${size} ＝ ？</div>`,
        hintText: `把 ${size} 加 ${groups} 次：${Array.from({ length: groups }, () => size).join(' ＋ ')}！`,
        hintVisualHTML: `<div class="q-groups-row">${Array.from({ length: groups }, () => `<span class="q-group-box">${icon.repeat(size)}</span>`).join('')}</div>`,
        answer: String(ans),
        options: uniqueNumericOptions(ans, [ans - size, ans + size, groups + size, ans + 2], 2).map(String)
      };
    }
    if (level === 3) {
      const size = pick([3, 4, 6, 7, 8, 9]);
      const groups = rand(3, 9);
      const ans = groups * size;
      return {
        id: `mul-3-${groups}x${size}`,
        topic: 'multiply',
        mulFactor: size,
        tag: '🍓 九九乘法高手',
        prompt: '用九九口訣算算看，這題的答案是多少？',
        speakText: `${groups} 乘以 ${size} 等於多少？`,
        visualHTML: `<div class="q-big-formula">${groups} × ${size} ＝ ？</div>`,
        hintText: `想想看口訣！比 ${groups - 1} × ${size} ＝ ${(groups - 1) * size} 再多一個 ${size}！`,
        hintVisualHTML: `<div class="q-groups-row">${Array.from({ length: groups }, (_, i) => `<span class="q-group-box">${size}顆 <small>(${(i + 1) * size})</small></span>`).join('')}</div>`,
        answer: String(ans),
        options: uniqueNumericOptions(ans, [ans - size, ans + size, ans + 2, ans - 2], 4).map(String)
      };
    }
    // Level 4: High factors or missing factor fill-in!
    const a = pick([6, 7, 8, 9]);
    const b = rand(3, 9);
    const prod = a * b;
    if (Math.random() < 0.5) {
      return {
        id: `mul-4m-${a}-${b}`,
        topic: 'multiply',
        mulFactor: a,
        tag: '👑 乘法反推密碼',
        prompt: `想一想，幾乘以 ${a} 會等於 ${prod} 呢？`,
        speakText: `幾乘以 ${a} 等於 ${prod}？`,
        visualHTML: `<div class="q-big-formula">？ × ${a} ＝ ${prod}</div>`,
        hintText: `背背看 ${a} 的口訣，誰乘 ${a} 會得到 ${prod} 呢？`,
        answer: String(b),
        options: uniqueNumericOptions(b, [b - 1, b + 1, b + 2, Math.max(2, b - 2)], 2).map(String)
      };
    }
    return {
      id: `mul-4h-${a}x${b}`,
      topic: 'multiply',
      mulFactor: a,
      tag: '👑 九九乘法魔王題',
      prompt: '挑戰高難度九九乘法，答案是多少？',
      speakText: `${a} 乘以 ${b} 等於多少？`,
      visualHTML: `<div class="q-big-formula">${a} × ${b} ＝ ？</div>`,
      hintText: `${a} × ${b - 1} ＝ ${a * (b - 1)}，再加上 ${a} 就是答案囉！`,
      answer: String(prod),
      options: uniqueNumericOptions(prod, [prod - a, prod + a, prod + 3, prod - 2], 6).map(String)
    };
  }

  function generateClock(level) {
    const fmt = (h, m) => `${h}:${String(m).padStart(2, '0')}`;
    const h = rand(1, 12);
    if (level === 1) {
      const ans = fmt(h, 0);
      const opts = new Set([ans]);
      opts.add(fmt((h % 12) + 1, 0));
      opts.add(fmt(((h + 10) % 12) + 1, 0));
      while (opts.size < 4) opts.add(fmt(rand(1, 12), 0));
      return {
        id: `clock-1-${h}-0`,
        topic: 'clock',
        tag: '🕒 整點看時鐘',
        prompt: '看看橘色短針指著幾，現在是幾點整？',
        speakText: '看看時鐘，現在是幾點整？',
        visualHTML: miniClockSVG(h, 0, true),
        hintText: `長針指著 12 是整點，橘色短針指著 ${h}，所以是 ${h} 點整！`,
        answer: ans,
        options: shuffle([...opts])
      };
    }
    if (level === 2) {
      const m = pick([0, 30, 30]);
      const ans = fmt(h, m);
      const opts = new Set([ans, fmt(h, m === 0 ? 30 : 0), fmt((h % 12) + 1, m), fmt(((h + 10) % 12) + 1, m)]);
      while (opts.size < 4) opts.add(fmt(rand(1, 12), pick([0, 30])));
      return {
        id: `clock-2-${h}-${m}`,
        topic: 'clock',
        tag: '🕒 整點與半點',
        prompt: '仔細看短針和長針，現在是幾點幾分？',
        speakText: '仔細看時鐘，現在是幾點幾分？',
        visualHTML: miniClockSVG(h, m, true),
        hintText: m === 30 ? `長針指 6 是 30 分（半點），橘色扇形裡是 ${h} 點！` : `長針指 12 是整點，短針指著 ${h}！`,
        answer: ans,
        options: shuffle([...opts])
      };
    }
    if (level === 3) {
      const m = rand(1, 11) * 5;
      const ans = fmt(h, m);
      const opts = new Set([
        ans,
        fmt((h % 12) + 1, m),
        fmt(h, (m + 15) % 60),
        fmt(h, (m + 50) % 60)
      ]);
      while (opts.size < 4) opts.add(fmt(rand(1, 12), rand(0, 11) * 5));
      return {
        id: `clock-3-${h}-${m}`,
        topic: 'clock',
        tag: '🕒 5 分鐘計時',
        prompt: '長針每走一大格是 5 分鐘，現在是幾點幾分？',
        speakText: '看看時鐘，現在是幾點幾分？',
        visualHTML: miniClockSVG(h, m, true),
        hintText: `橘色扇形標示 ${h} 點，長針指著外圈數字 ${String(m).padStart(2, '0')} 分！`,
        answer: ans,
        options: shuffle([...opts])
      };
    }
    // Level 4: Elapsed time or no-helper 5-minute clock
    const startM = pick([0, 30]);
    const addM = pick([30, 60]);
    const total = ((h % 12) * 60 + startM + addM) % 720;
    const endH = Math.floor(total / 60) || 12;
    const endM = total % 60;
    const ans = fmt(endH, endM);
    const opts = new Set([
      ans,
      fmt(h, startM),
      fmt((endH % 12) + 1, endM),
      fmt(((endH + 10) % 12) + 1, endM)
    ]);
    while (opts.size < 4) opts.add(fmt(rand(1, 12), pick([0, 30])));
    return {
      id: `clock-4-${h}-${startM}-${addM}`,
      topic: 'clock',
      tag: '👑 時間魔術師',
      prompt: `時鐘現在是 ${fmt(h, startM)}，再過 ${addM === 60 ? '1 小時' : '30 分鐘'} 會是幾點？`,
      speakText: `現在是 ${h}點${startM === 30 ? '半' : '整'}，再過${addM === 60 ? '一小時' : '三十分鐘'}是幾點？`,
      visualHTML: miniClockSVG(h, startM, false),
      hintText: addM === 60 ? `過 1 小時，短針往前走 1 格！` : `過 30 分鐘，長針會剛好轉半圈！`,
      answer: ans,
      options: shuffle([...opts])
    };
  }

  function generateTenAndAdd(level) {
    if (level === 1) {
      if (Math.random() < 0.45) {
        const count = rand(3, 10);
        const fish = pick(['🐠', '🐢', '🦀', '⭐', '🍓']);
        return {
          id: `ten-1c-${count}-${fish}`,
          topic: 'ten',
          tag: '🐠 快樂數一數',
          prompt: '數一數畫面上一共有幾個呢？',
          speakText: '數一數畫面上一共有幾個呢？',
          visualHTML: `<div class="q-count-grid">${Array.from({ length: count }, () => `<span>${fish}</span>`).join('')}</div>`,
          hintText: '用手指一個一個點著數，就不會漏掉喔！',
          answer: String(count),
          options: uniqueNumericOptions(count, [count - 1, count + 1, count + 2], 1).map(String)
        };
      }
      const base = rand(1, 9);
      const ans = 10 - base;
      return {
        id: `ten-1f-${base}`,
        topic: 'ten',
        tag: '🚀 湊十好朋友',
        prompt: `已經有 ${base} 顆草莓，再加幾顆就能湊滿 10 顆？`,
        speakText: `已經有${base}顆草莓，再加幾顆才有十顆？`,
        visualHTML: `${miniTenFrameHTML(base)}<div class="q-big-formula">${base} ＋ ？ ＝ 10</div>`,
        hintText: `數一數十格裡還剩幾個空格，那就是 ${base} 的好朋友！`,
        answer: String(ans),
        options: uniqueNumericOptions(ans, [ans + 1, Math.max(1, ans - 1), base], 1).map(String)
      };
    }
    if (level === 2) {
      const a = rand(6, 9);
      const b = rand(11 - a, 9);
      const ans = a + b;
      return {
        id: `ten-2a-${a}-${b}`,
        topic: 'ten',
        tag: '🚀 湊十進位加法',
        prompt: '試著用「湊十法」算算看答案是多少？',
        speakText: `${a} 加 ${b} 等於多少？`,
        visualHTML: `<div class="q-big-formula">${a} ＋ ${b} ＝ ？</div>`,
        hintText: `先拿 ${10 - a} 給 ${a} 湊成 10，再加上剩下的 ${b - (10 - a)}，就是 ${ans}！`,
        answer: String(ans),
        options: uniqueNumericOptions(ans, [ans - 1, ans + 1, ans - 2, ans + 2], 10).map(String)
      };
    }
    if (level === 3) {
      const a = rand(11, 18);
      const b = rand((a % 10) + 1, 9);
      const ans = a - b;
      return {
        id: `ten-3s-${a}-${b}`,
        topic: 'ten',
        tag: '🚀 破十減法挑戰',
        prompt: '動動腦算算看，減掉之後剩下多少？',
        speakText: `${a} 減 ${b} 等於多少？`,
        visualHTML: `<div class="q-big-formula">${a} − ${b} ＝ ？</div>`,
        hintText: `先把 ${a} 拆成 10 和 ${a - 10}，用 10 − ${b} ＝ ${10 - b}，再加 ${a - 10}！`,
        answer: String(ans),
        options: uniqueNumericOptions(ans, [ans - 1, ans + 1, ans + 2, ans - 2], 1).map(String)
      };
    }
    // Level 4: 2-digit carry/borrow
    const isAdd = Math.random() < 0.55;
    if (isAdd) {
      const a = rand(25, 68);
      const b = rand(12, 29);
      const ans = a + b;
      return {
        id: `ten-4a-${a}-${b}`,
        topic: 'ten',
        tag: '👑 兩位數進位挑戰',
        prompt: '十位加十位、個位加個位，算算看是多少？',
        speakText: `${a} 加 ${b} 等於多少？`,
        visualHTML: `<div class="q-big-formula">${a} ＋ ${b} ＝ ？</div>`,
        hintText: `${a} ＋ ${Math.floor(b / 10) * 10} ＝ ${a + Math.floor(b / 10) * 10}，再加上 ${b % 10}！`,
        answer: String(ans),
        options: uniqueNumericOptions(ans, [ans - 10, ans + 10, ans - 1, ans + 1], 20).map(String)
      };
    }
    const a = rand(41, 85);
    const b = rand(6, 19);
    const ans = a - b;
    return {
      id: `ten-4s-${a}-${b}`,
      topic: 'ten',
      tag: '👑 兩位數退位挑戰',
      prompt: '小心退位喔！算算看剩下多少？',
      speakText: `${a} 減 ${b} 等於多少？`,
      visualHTML: `<div class="q-big-formula">${a} − ${b} ＝ ？</div>`,
      hintText: `先減掉整十，再慢慢減個位！`,
      answer: String(ans),
      options: uniqueNumericOptions(ans, [ans + 10, ans - 10, ans + 1, ans - 1], 10).map(String)
    };
  }

  function generateShop(level) {
    let coins = [];
    if (level === 1) {
      const tens = rand(0, 2);
      const fives = rand(0, 1);
      const ones = rand(1, 4);
      coins = [...Array(tens).fill(10), ...Array(fives).fill(5), ...Array(ones).fill(1)];
    } else if (level === 2) {
      const tens = rand(2, 5);
      const fives = rand(0, 1);
      const ones = rand(1, 5);
      coins = [...Array(tens).fill(10), ...Array(fives).fill(5), ...Array(ones).fill(1)];
    } else if (level === 3) {
      const h = 1;
      const fifties = rand(0, 1);
      const tens = rand(1, 3);
      const ones = rand(1, 4);
      coins = [...Array(h).fill(100), ...Array(fifties).fill(50), ...Array(tens).fill(10), ...Array(ones).fill(1)];
    } else {
      const price = pick([25, 35, 40, 55, 60, 70, 75, 80]);
      const ans = 100 - price;
      return {
        id: `shop-4chg-${price}`,
        topic: 'shop',
        tag: '👑 便利商店找錢',
        prompt: `帶 1 張 100 元去買 ${price} 元的玩具，老闆應該找回幾元？`,
        speakText: `帶一百元買${price}元的玩具，會找回幾元？`,
        visualHTML: `<div class="q-big-formula">💵 100 元 − 🧸 ${price} 元 ＝ ？</div>`,
        hintText: `想想看 ${price} 元再加上幾元，會剛好湊成 100 元呢？`,
        answer: String(ans),
        options: uniqueNumericOptions(ans, [ans + 10, ans - 10, ans + 5, ans - 5], 5).map(String)
      };
    }
    const ans = coins.reduce((s, v) => s + v, 0);
    return {
      id: `shop-${level}-${coins.join('-')}`,
      topic: 'shop',
      tag: '🛒 小小店長數錢幣',
      prompt: '數一數這些台灣錢幣，一共有多少元？',
      speakText: '數一數這些錢幣，一共有多少元？',
      visualHTML: miniCoinsHTML(coins),
      hintText: '從最大的面額開始往小的加，最不容易數錯喔！',
      answer: String(ans),
      options: uniqueNumericOptions(ans, [ans + 10, Math.max(1, ans - 10), ans + 5, Math.max(1, ans - 5)], 1).map(String)
    };
  }

  function generate(topic, level = 2) {
    const lvl = Math.max(1, Math.min(4, Number(level) || 2));
    if (topic === 'place') return generatePlace(lvl);
    if (topic === 'multiply') return generateMultiply(lvl);
    if (topic === 'clock') return generateClock(lvl);
    if (topic === 'ten') return generateTenAndAdd(lvl);
    if (topic === 'shop') return generateShop(lvl);
    return generatePlace(lvl);
  }

  function generateBatch(topics, level, count) {
    const validTopics = Array.isArray(topics) && topics.length ? topics : ['place', 'multiply', 'clock', 'ten', 'shop'];
    const list = [];
    const seen = new Set();
    let guard = 0;
    while (list.length < count && guard < count * 12) {
      guard += 1;
      const t = validTopics[list.length % validTopics.length];
      const q = generate(t, level);
      if (!seen.has(q.id) || guard > count * 6) {
        seen.add(q.id);
        list.push(q);
      }
    }
    return list;
  }

  return {
    generate,
    generateBatch,
    miniBlocksHTML,
    miniClockSVG,
    miniCoinsHTML
  };
})();
