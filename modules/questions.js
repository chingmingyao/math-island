// Pure Single-Type Visual Random Question Engine
// Guarantee: Every QTYPE always produces the exact same visual question format — never randomly jumping between blocks and pure arithmetic!
const QuestionBank = (() => {
  const rand = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = arr => [...arr].sort(() => Math.random() - 0.5);

  const QTYPES = [
    { id: 'blocks_read', icon: '🧱', label: '看積木讀數字', topic: 'place', desc: '全篇都是十條、百板與小方塊積木圖' },
    { id: 'ten_frame', icon: '🚀', label: '十格湊十好朋友', topic: 'ten', desc: '全篇都是十格陣找湊十配對' },
    { id: 'add_carry', icon: '➕', label: '進位與加減專練', topic: 'ten', desc: '全篇都是清晰算式＋湊十法小提示' },
    { id: 'mul_visual', icon: '🍓', label: '果盤圖示乘法', topic: 'multiply', desc: '全篇都有等量果盤圖陪孩子數' },
    { id: 'mul_pure', icon: '🎵', label: '九九乘法口訣', topic: 'multiply', desc: '全篇都是九九乘法算式與口訣練習' },
    { id: 'clock_read', icon: '🕒', label: '看時鐘辨時間', topic: 'clock', desc: '全篇都是大鐘面 SVG（整點/半點/5分）' },
    { id: 'coins_count', icon: '🛒', label: '數台灣錢幣', topic: 'shop', desc: '全篇都是 1/5/10/50/100 元台灣錢幣' },
    { id: 'count_visual', icon: '🐠', label: '海洋數數圖案', topic: 'ten', desc: '全篇都是點數可愛海洋動物與水果' }
  ];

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
        ${h > 0 ? `<div class="q-b10-col hundreds"><div class="q-b10-items">${board.repeat(h)}</div><small>百位 ${h} 片</small></div>` : ''}
        <div class="q-b10-col tens"><div class="q-b10-items">${rod.repeat(t) || '<span class="q-empty">0</span>'}</div><small>十位 ${t} 條</small></div>
        <div class="q-b10-col ones"><div class="q-b10-items">${cube.repeat(o) || '<span class="q-empty">0</span>'}</div><small>個位 ${o} 顆</small></div>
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
          return `<text x="${p[0].toFixed(1)}" y="${(p[1] + 5).toFixed(1)}" text-anchor="middle" fill="#1e293b" font-size="16" font-weight="900">${num}</text>`;
        }).join('')}
        ${showHelpers ? Array.from({ length: 12 }, (_, i) => {
          const p = point(i * 30, 94);
          return `<text x="${p[0].toFixed(1)}" y="${(p[1] + 4).toFixed(1)}" text-anchor="middle" fill="#475569" font-size="10" font-weight="800">${String(i * 5).padStart(2, '0')}</text>`;
        }).join('') : ''}
        <line x1="110" y1="110" x2="${hp[0].toFixed(1)}" y2="${hp[1].toFixed(1)}" stroke="#f97316" stroke-width="9" stroke-linecap="round"/>
        <line x1="110" y1="110" x2="${mp[0].toFixed(1)}" y2="${mp[1].toFixed(1)}" stroke="#2563eb" stroke-width="5.5" stroke-linecap="round"/>
        <circle cx="110" cy="110" r="7" fill="#1e293b"/>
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

  function genCountVisual(level) {
    const maxN = level === 1 ? 10 : level === 2 ? 15 : 20;
    const minN = level === 1 ? 3 : level === 2 ? 6 : 10;
    const count = rand(minN, maxN);
    const icon = pick(['🐠', '🐢', '🦀', '⭐', '🍓', '🐳']);
    return {
      id: `cnt-${level}-${count}-${icon}`,
      qType: 'count_visual',
      topic: 'ten',
      tag: '🐠 海洋數數圖案',
      prompt: '仔細數一數，畫面上一共有幾個呢？',
      speakText: '仔細數一數，畫面上一共有幾個呢？',
      visualHTML: `<div class="q-count-grid">${Array.from({ length: count }, () => `<span>${icon}</span>`).join('')}</div>`,
      hintText: '從左上角開始，五個五個排隊數最快喔！',
      answer: String(count),
      options: uniqueNumericOptions(count, [count - 1, count + 1, count + 2, Math.max(1, count - 2)], 1).map(String)
    };
  }

  function genTenFrame(level) {
    const base = level === 1 ? rand(4, 9) : rand(1, 9);
    const ans = 10 - base;
    return {
      id: `tf-${base}`,
      qType: 'ten_frame',
      topic: 'ten',
      tag: '🚀 十格湊十好朋友',
      prompt: `十格盒子裡有 ${base} 顆草莓，再放幾顆就剛好滿 10 顆？`,
      speakText: `有${base}顆草莓，再放幾顆就有十顆？`,
      visualHTML: `${miniTenFrameHTML(base)}<div class="q-big-formula">${base} ＋ ？ ＝ 10</div>`,
      hintText: `數數看還有幾個空格，${base} 和 ${ans} 是湊十好朋友！`,
      answer: String(ans),
      options: uniqueNumericOptions(ans, [ans + 1, Math.max(1, ans - 1), base, ans + 2], 1).map(String)
    };
  }

  function genBlocksRead(level) {
    let h = 0, t = 1, o = 1;
    if (level === 1) {
      t = rand(1, 4);
      o = rand(1, 9);
    } else if (level === 2) {
      t = rand(4, 9);
      o = rand(0, 9);
    } else if (level === 3) {
      h = rand(1, 2);
      t = rand(0, 6);
      o = rand(0, 9);
    } else {
      h = rand(1, 3);
      t = pick([0, rand(1, 9)]);
      o = rand(1, 9);
    }
    const ans = h * 100 + t * 10 + o;
    const cands = [
      h === 0 ? o * 10 + t : h * 10 + o,
      ans + 10,
      Math.max(1, ans - 10),
      h > 0 ? h * 100 + o * 10 + t : ans + 1
    ];
    return {
      id: `blk-${level}-${ans}`,
      qType: 'blocks_read',
      topic: 'place',
      tag: h > 0 ? '🏰 百進位積木讀數' : '🧱 十進位積木讀數',
      prompt: h > 0 ? '數一數百板、十條和小方塊，合起來是多少？' : '數一數橘十條和綠小方塊，合起來是多少？',
      speakText: h > 0 ? '數一數百板、十條和小方塊，合起來是多少？' : '數一數十條和小方塊，合起來是多少？',
      visualHTML: miniBlocksHTML(h, t, o),
      hintText: `${h > 0 ? `${h} 片百板是 ${h * 100}，` : ''}${t} 根十條是 ${t * 10}，加上 ${o} 顆小方塊！`,
      answer: String(ans),
      options: uniqueNumericOptions(ans, cands, 1).map(String)
    };
  }

  function genAddCarry(level) {
    if (level === 1) {
      // Gentle addition within 10 or making 10
      const a = rand(3, 7);
      const b = rand(2, 10 - a);
      const ans = a + b;
      return {
        id: `add-1-${a}-${b}`,
        qType: 'add_carry',
        topic: 'ten',
        tag: '➕ 10 以內加法',
        prompt: '算算看，兩個數字加起來是多少？',
        speakText: `${a} 加 ${b} 等於多少？`,
        visualHTML: `<div class="q-big-formula">${a} ＋ ${b} ＝ ？</div>`,
        hintText: `從 ${a} 開始，再往上數 ${b} 格！`,
        answer: String(ans),
        options: uniqueNumericOptions(ans, [ans - 1, ans + 1, ans + 2], 1).map(String)
      };
    }
    if (level === 2) {
      // Carry across 10 (e.g. 8 + 5)
      const a = rand(6, 9);
      const b = rand(11 - a, 9);
      const ans = a + b;
      return {
        id: `add-2-${a}-${b}`,
        qType: 'add_carry',
        topic: 'ten',
        tag: '➕ 20 內進位加法',
        prompt: '用「湊十法」算算看，答案是多少？',
        speakText: `${a} 加 ${b} 等於多少？`,
        visualHTML: `<div class="q-big-formula">${a} ＋ ${b} ＝ ？</div>`,
        hintText: `先拿 ${10 - a} 給 ${a} 湊成 10，再加上剩下的 ${b - (10 - a)}！`,
        answer: String(ans),
        options: uniqueNumericOptions(ans, [ans - 1, ans + 1, ans - 2, ans + 2], 10).map(String)
      };
    }
    if (level === 3) {
      // 2-digit + 1-digit carry (e.g. 27 + 6)
      const a = rand(14, 68);
      const ones = a % 10;
      const b = rand(Math.max(2, 10 - ones), 9);
      const ans = a + b;
      return {
        id: `add-3-${a}-${b}`,
        qType: 'add_carry',
        topic: 'ten',
        tag: '➕ 滿十進位加法',
        prompt: '個位滿十要進位到十位喔！算算看是多少？',
        speakText: `${a} 加 ${b} 等於多少？`,
        visualHTML: `<div class="q-big-formula">${a} ＋ ${b} ＝ ？</div>`,
        hintText: `個位 ${ones} ＋ ${b} ＝ ${ones + b}，滿十進一變 ${ans}！`,
        answer: String(ans),
        options: uniqueNumericOptions(ans, [ans - 10, ans + 10, ans - 1, ans + 1], 10).map(String)
      };
    }
    // Level 4: Carry across 100 or 2-digit + 2-digit carry
    const a = rand(76, 97);
    const b = rand(100 - a + 1, 24);
    const ans = a + b;
    return {
      id: `add-4-${a}-${b}`,
      qType: 'add_carry',
      topic: 'ten',
      tag: '👑 滿百進位加法',
      prompt: '十位滿十變一百！挑戰這題進位加法！',
      speakText: `${a} 加 ${b} 等於多少？`,
      visualHTML: `<div class="q-big-formula">${a} ＋ ${b} ＝ ？</div>`,
      hintText: `先拿 ${100 - a} 給 ${a} 湊成 100，再加上剩下的 ${b - (100 - a)}！`,
      answer: String(ans),
      options: uniqueNumericOptions(ans, [ans - 10, ans + 10, ans - 1, ans + 1], 80).map(String)
    };
  }

  function genMulVisual(level) {
    const icon = pick(['🍓', '🍎', '🧁', '🍩', '⭐']);
    const factors = level === 1 ? [2, 5] : level === 2 ? [2, 3, 4, 5] : level === 3 ? [3, 4, 5, 6] : [6, 7, 8, 9];
    const size = pick(factors);
    const groups = level === 1 ? rand(2, 5) : rand(2, 7);
    const ans = groups * size;
    return {
      id: `mulv-${level}-${groups}x${size}`,
      qType: 'mul_visual',
      topic: 'multiply',
      mulFactor: size,
      tag: '🍓 果盤圖示乘法',
      prompt: `${groups} 盤水果，每盤都有 ${size} 顆，一共有幾顆？`,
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

  function genMulPure(level) {
    const factors = level === 1 ? [2, 5] : level === 2 ? [2, 3, 4, 5, 10] : level === 3 ? [3, 4, 6, 7, 8, 9] : [6, 7, 8, 9];
    const size = pick(factors);
    const groups = level === 1 ? rand(2, 6) : rand(2, 9);
    const ans = groups * size;
    return {
      id: `mulp-${level}-${groups}x${size}`,
      qType: 'mul_pure',
      topic: 'multiply',
      mulFactor: size <= 9 ? size : null,
      tag: '🎵 九九乘法口訣',
      prompt: '想想九九乘法口訣，這題的答案是多少？',
      speakText: `${groups} 乘以 ${size} 等於多少？`,
      visualHTML: `<div class="q-big-formula">${groups} × ${size} ＝ ？</div>`,
      hintText: `把 ${size} 連加 ${groups} 次：${Array.from({ length: groups }, (_, i) => (i + 1) * size).join(' → ')}！`,
      hintVisualHTML: `<div class="q-groups-row">${Array.from({ length: groups }, (_, i) => `<span class="q-group-box">${size} <small>(${(i + 1) * size})</small></span>`).join('')}</div>`,
      answer: String(ans),
      options: uniqueNumericOptions(ans, [ans - size, ans + size, groups + size, ans + 2], 2).map(String)
    };
  }

  function genClockRead(level) {
    const fmt = (h, m) => `${h}:${String(m).padStart(2, '0')}`;
    const h = rand(1, 12);
    if (level === 1) {
      const ans = fmt(h, 0);
      const opts = new Set([ans, fmt((h % 12) + 1, 0), fmt(((h + 10) % 12) + 1, 0)]);
      while (opts.size < 4) opts.add(fmt(rand(1, 12), 0));
      return {
        id: `clk-1-${h}-0`,
        qType: 'clock_read',
        topic: 'clock',
        tag: '🕒 整點看時鐘',
        prompt: '看看橘色短針指著幾，現在是幾點整？',
        speakText: '看看時鐘，現在是幾點整？',
        visualHTML: miniClockSVG(h, 0, true),
        hintText: `藍色長針指 12 是整點，橘色短針指著 ${h}！`,
        answer: ans,
        options: shuffle([...opts])
      };
    }
    if (level === 2) {
      const m = 30;
      const ans = fmt(h, m);
      const opts = new Set([ans, fmt(h, 0), fmt((h % 12) + 1, 30), fmt(((h + 10) % 12) + 1, 30)]);
      while (opts.size < 4) opts.add(fmt(rand(1, 12), pick([0, 30])));
      return {
        id: `clk-2-${h}-30`,
        qType: 'clock_read',
        topic: 'clock',
        tag: '🕒 半點看時鐘',
        prompt: '長針走到 6 是 30 分（半點），現在是幾點半？',
        speakText: '看看時鐘，現在是幾點半？',
        visualHTML: miniClockSVG(h, m, true),
        hintText: `橘色扇形裡是 ${h} 點，長針指著 6 就是 ${h}:30！`,
        answer: ans,
        options: shuffle([...opts])
      };
    }
    if (level === 3) {
      const m = rand(1, 11) * 5;
      const ans = fmt(h, m);
      const opts = new Set([ans, fmt((h % 12) + 1, m), fmt(h, (m + 15) % 60), fmt(h, (m + 50) % 60)]);
      while (opts.size < 4) opts.add(fmt(rand(1, 12), rand(0, 11) * 5));
      return {
        id: `clk-3-${h}-${m}`,
        qType: 'clock_read',
        topic: 'clock',
        tag: '🕒 5 分鐘看時鐘',
        prompt: '長針每走一大格是 5 分鐘，現在是幾點幾分？',
        speakText: '看看時鐘，現在是幾點幾分？',
        visualHTML: miniClockSVG(h, m, true),
        hintText: `橘色扇形是 ${h} 點，藍色長針指向外圈 ${String(m).padStart(2, '0')} 分！`,
        answer: ans,
        options: shuffle([...opts])
      };
    }
    // Level 4: 5-minute clock without outer helper numbers
    const m = rand(1, 11) * 5;
    const ans = fmt(h, m);
    const opts = new Set([ans, fmt((h % 12) + 1, m), fmt(h, (m + 10) % 60), fmt(h, (m + 55) % 60)]);
    while (opts.size < 4) opts.add(fmt(rand(1, 12), rand(0, 11) * 5));
    return {
      id: `clk-4-${h}-${m}`,
      qType: 'clock_read',
      topic: 'clock',
      tag: '👑 高手看時鐘',
      prompt: '挑戰沒有外圈提示！用 5 的乘法讀出現在幾點幾分？',
      speakText: '挑戰看看，現在時鐘是幾點幾分？',
      visualHTML: miniClockSVG(h, m, false),
      hintText: `短針在 ${h} 的領地，長針指的大數字 × 5 ＝ ${m} 分！`,
      answer: ans,
      options: shuffle([...opts])
    };
  }

  function genCoinsCount(level) {
    let coins = [];
    if (level === 1) {
      coins = [...Array(rand(0, 2)).fill(10), ...Array(rand(0, 1)).fill(5), ...Array(rand(1, 4)).fill(1)];
    } else if (level === 2) {
      coins = [...Array(rand(2, 5)).fill(10), ...Array(rand(0, 1)).fill(5), ...Array(rand(1, 4)).fill(1)];
    } else if (level === 3) {
      coins = [100, ...Array(rand(0, 1)).fill(50), ...Array(rand(1, 3)).fill(10), ...Array(rand(1, 4)).fill(1)];
    } else {
      coins = [100, 100, ...Array(rand(0, 1)).fill(50), ...Array(rand(1, 4)).fill(10), ...Array(rand(0, 1)).fill(5), ...Array(rand(1, 3)).fill(1)];
    }
    const ans = coins.reduce((s, v) => s + v, 0);
    return {
      id: `coin-${level}-${coins.join('-')}`,
      qType: 'coins_count',
      topic: 'shop',
      tag: '🛒 數台灣錢幣',
      prompt: '數一數櫃台上的台灣錢幣，一共有多少元？',
      speakText: '數一數這些台灣錢幣，一共有多少元？',
      visualHTML: miniCoinsHTML(coins),
      hintText: '從最大的鈔票和硬幣開始加，最不容易算錯喔！',
      answer: String(ans),
      options: uniqueNumericOptions(ans, [ans + 10, Math.max(1, ans - 10), ans + 5, Math.max(1, ans - 5)], 1).map(String)
    };
  }

  function generate(typeOrTopic, level = 2) {
    const lvl = Math.max(1, Math.min(4, Number(level) || 2));
    // Backward-compatible aliases if old topic IDs are passed
    const map = {
      place: 'blocks_read',
      multiply: lvl === 1 ? 'mul_visual' : 'mul_pure',
      clock: 'clock_read',
      ten: lvl === 1 ? 'ten_frame' : 'add_carry',
      shop: 'coins_count'
    };
    const qt = map[typeOrTopic] || typeOrTopic;

    if (qt === 'count_visual') return genCountVisual(lvl);
    if (qt === 'ten_frame') return genTenFrame(lvl);
    if (qt === 'blocks_read') return genBlocksRead(lvl);
    if (qt === 'add_carry') return genAddCarry(lvl);
    if (qt === 'mul_visual') return genMulVisual(lvl);
    if (qt === 'mul_pure') return genMulPure(lvl);
    if (qt === 'clock_read') return genClockRead(lvl);
    if (qt === 'coins_count') return genCoinsCount(lvl);
    return genBlocksRead(lvl);
  }

  // Contiguous block batch generation: never interleaves different question types back and forth!
  function generateBatch(qTypes, level, count) {
    const types = Array.isArray(qTypes) && qTypes.length ? qTypes : ['blocks_read'];
    const list = [];
    const perType = Math.floor(count / types.length);
    const rem = count % types.length;

    types.forEach((qt, tIdx) => {
      const targetForThisType = perType + (tIdx < rem ? 1 : 0);
      const seen = new Set();
      let generated = 0;
      let guard = 0;
      while (generated < targetForThisType && guard < targetForThisType * 14) {
        guard += 1;
        const q = generate(qt, level);
        if (!seen.has(q.id) || guard > targetForThisType * 8) {
          seen.add(q.id);
          list.push(q);
          generated += 1;
        }
      }
    });
    return list;
  }

  return {
    QTYPES,
    generate,
    generateBatch,
    miniBlocksHTML,
    miniClockSVG,
    miniCoinsHTML
  };
})();
