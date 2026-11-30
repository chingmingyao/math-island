// Module 1: 積木魔法屋 — 十進位與百進位 (Concrete -> Pictorial -> Abstract)
const PlaceModule = (() => {
  let subMode = 'lab'; // 'lab' | 'builder' | 'guess'
  let pack = { unit: 1, count: 0, bundled: false, rewarded: false };
  let packingBusy = false;

  let builder = {
    level: 'two', // 'two' (11-99) | 'three' (100-299) | 'carry' (regrouping challenge)
    target: 24,
    h: 0,
    t: 0,
    o: 0,
    done: false
  };

  let guess = {
    h: 0,
    t: 3,
    o: 5,
    options: [35, 53, 25, 30],
    done: false
  };

  const rand = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

  function brickHTML(unit, mini = false) {
    const cls = mini ? ' mini' : '';
    if (unit === 1) return `<i class="b10-cube${cls}" aria-hidden="true"></i>`;
    if (unit === 10) return `<span class="b10-rod${cls}" aria-hidden="true">${'<i></i>'.repeat(10)}</span>`;
    return `<span class="b10-board${cls}" aria-hidden="true">${'<i></i>'.repeat(100)}</span>`;
  }

  function packingGeometry(unit, width) {
    const w = Math.max(280, width || 340);
    return Array.from({ length: 10 }, (_, i) => ({
      fromX: w / 2 - 112 + (i % 5) * 50,
      fromY: unit === 1 ? 82 + Math.floor(i / 5) * 56 : 20 + Math.floor(i / 5) * 112,
      toX: unit === 1 ? w / 2 - 12 : w / 2 - 90 + i * 18,
      toY: unit === 1 ? 20 + i * 23 : 42,
      scale: unit === 1 ? 1 : 0.55
    }));
  }

  function finishPack(replay = false) {
    pack.bundled = true;
    render();
    if (!pack.rewarded && !replay) {
      pack.rewarded = true;
      MathIsland.celebrate('place', { coins: 8, message: pack.unit === 1 ? '10 個一打包成 1 個十！' : '10 個十打包成 1 個百！' });
    }
  }

  async function animatePack(replay = false) {
    if (packingBusy || pack.count !== 10 || (!replay && pack.bundled)) return;
    if (typeof document === 'undefined' || !document.body) {
      finishPack(replay);
      return;
    }
    packingBusy = true;
    const panel = document.createElement('dialog');
    panel.className = 'fusion-dialog';
    panel.setAttribute('aria-label', '積木打包變身工廠');
    panel.innerHTML = `
      <div class="fusion-top">
        <span>🦉 魔法打包工廠</span>
        <button type="button" class="dialog-close fusion-close" aria-label="關閉動畫">✕</button>
      </div>
      <div class="fusion-steps">
        <span>① 數一數</span>
        <span>② 磁吸合體</span>
        <span>③ 搬進新家</span>
      </div>
      <h2 class="fusion-caption" aria-live="polite"></h2>
      <div class="fusion-stage"></div>
      <p class="fusion-eq">${pack.unit === 1 ? '10 顆小方塊 ＝ 10' : '10 根十條 ＝ 100'}</p>
      <div class="btn-row">
        <button type="button" class="btn btn-amber btn-lg fusion-next">✨ 準備好了，開始變身！</button>
      </div>
    `;
    document.body.append(panel);
    panel.showModal();

    const stage = panel.querySelector('.fusion-stage');
    const caption = panel.querySelector('.fusion-caption');
    const next = panel.querySelector('.fusion-next');
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let stopped = false;
    let animations = [];
    let releasePause = null;

    const pause = ms => new Promise(resolve => {
      releasePause = resolve;
      setTimeout(resolve, ms);
    });

    const clean = () => {
      if (stopped) return;
      stopped = true;
      animations.forEach(a => { try { a.cancel(); } catch {} });
      IslandVoice.stop();
      releasePause?.();
      try { panel.close(); } catch {}
      panel.remove();
      packingBusy = false;
    };

    panel.querySelector('.fusion-close').onclick = clean;
    panel.addEventListener('cancel', e => { e.preventDefault(); clean(); });

    const shapes = packingGeometry(pack.unit, stage.clientWidth || 380);
    const pieces = shapes.map((g, i) => {
      const el = document.createElement('div');
      el.className = 'fusion-piece ' + (pack.unit === 1 ? 'single-piece' : 'rod-piece');
      el.innerHTML = pack.unit === 1 ? '<i></i>' : '<i></i>'.repeat(10);
      el.style.transform = `translate(${g.fromX}px, ${g.fromY}px) scale(${g.scale})`;
      stage.append(el);
      return el;
    });

    caption.textContent = pack.unit === 1 ? '十顆綠方塊排隊準備合體！' : '十根橘十條排隊準備拼百板！';

    let running = false;
    next.onclick = async () => {
      if (running || stopped) return;
      running = true;
      next.disabled = true;
      try {
        panel.querySelectorAll('.fusion-steps span')[0].classList.add('current');
        await IslandVoice.guide(
          pack.unit === 1 ? '數一數，十顆小方塊都排好隊囉！' : '數一數，十根十條都到齊了，每根都有十顆喔！',
          pack.unit === 1 ? 'pack_1_step1' : 'pack_10_step1'
        );
        if (stopped) return;

        for (let i = 0; i < 10; i++) {
          pieces[i].classList.add('counted-piece');
          IslandSFX.count(i + 1);
          caption.textContent = `${i + 1} ${pack.unit === 1 ? '顆小方塊' : '根十條'}，共 ${(i + 1) * pack.unit}`;
          await pause(reduced ? 50 : 170);
          if (stopped) return;
        }

        panel.querySelectorAll('.fusion-steps span')[1].classList.add('current');
        caption.textContent = pack.unit === 1 ? '喀嚓！磁吸合體成一根十條！' : '喀嚓！拼成一整片百板！';
        IslandSFX.fuse();
        const moving = pieces.map((el, i) => {
          const g = shapes[i];
          const anim = el.animate(
            [
              { transform: `translate(${g.fromX}px, ${g.fromY}px) scale(${g.scale})` },
              { transform: `translate(${g.toX}px, ${g.toY}px) scale(1)` }
            ],
            { duration: reduced ? 10 : 1350, delay: reduced ? 0 : i * 45, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }
          );
          animations.push(anim);
          return anim.finished;
        });
        await Promise.all(moving);
        if (stopped) return;

        stage.classList.add('assembled');
        panel.querySelector('.fusion-eq').textContent = pack.unit === 1 ? '10 個一 ＝ 1 個十 ＝ 10' : '10 個十 ＝ 1 個百 ＝ 100';
        await IslandVoice.guide(
          pack.unit === 1 ? '看！十顆小方塊合體成一根十條！十個一，就是一個十！' : '看！十根十條拼成一整片百板！十個十，就是一百！',
          pack.unit === 1 ? 'pack_1_step2' : 'pack_10_step2'
        );
        if (stopped) return;

        caption.textContent = '合體成功！點一下送進新房間！';
        next.textContent = pack.unit === 1 ? '🏠 送進十位屋！' : '🏠 送進百位屋！';
        next.disabled = false;
        next.onclick = async () => {
          if (next.disabled || stopped) return;
          next.disabled = true;
          panel.querySelectorAll('.fusion-steps span')[2].classList.add('current');
          caption.textContent = '出發！數量沒有變，只是換了新房間！';
          IslandSFX.tap();
          await IslandVoice.guide(
            pack.unit === 1 ? '送進十位屋！總共還是十顆，沒有變多，也沒有變少喔！' : '送進百位屋！總共還是一百顆，東西一樣多，只是換了大房子！',
            pack.unit === 1 ? 'pack_1_step3' : 'pack_10_step3'
          );
          if (stopped) return;
          const fly = stage.animate(
            [{ transform: 'translateY(0) scale(1)', opacity: 1 }, { transform: 'translateY(-40px) scale(.7)', opacity: 0 }],
            { duration: reduced ? 10 : 650, fill: 'forwards' }
          );
          animations.push(fly);
          await fly.finished;
          if (stopped) return;
          clean();
          finishPack(replay);
        };
      } catch {
        if (!stopped) clean();
      }
    };
  }

  function newBuilder(level = builder.level) {
    builder.level = level;
    builder.done = false;
    if (level === 'two') {
      builder.target = rand(12, 95);
      builder.h = 0; builder.t = 0; builder.o = 0;
    } else if (level === 'three') {
      builder.target = rand(105, 295);
      builder.h = 0; builder.t = 0; builder.o = 0;
    } else {
      // Carry challenge: start with overflow in ones or tens so kids physically experience carry!
      const makeHundredCarry = Math.random() < 0.45;
      if (makeHundredCarry) {
        builder.h = 0;
        builder.t = rand(10, 12);
        builder.o = rand(1, 6);
        builder.target = builder.t * 10 + builder.o;
      } else {
        builder.h = 0;
        builder.t = rand(1, 4);
        builder.o = rand(10, 14);
        builder.target = builder.t * 10 + builder.o;
      }
    }
  }

  function builderTotal() {
    return builder.h * 100 + builder.t * 10 + builder.o;
  }

  function carryBuilder(place) {
    if (place === 'ones' && builder.o >= 10) {
      builder.o -= 10;
      builder.t += 1;
      IslandSFX.fuse();
      IslandVoice.say('滿十個一囉！打包進位，變成一個十！', { key: 'carry_10' });
      MathIsland.toast('✨ 10 個一打包進位 → 1 個十！');
      return true;
    }
    if (place === 'tens' && builder.t >= 10) {
      builder.t -= 10;
      builder.h += 1;
      IslandSFX.fuse();
      IslandVoice.say('滿十個十囉！打包進位，變成一個百！', { key: 'carry_100' });
      MathIsland.toast('✨ 10 個十打包進位 → 1 個百！');
      return true;
    }
    return false;
  }

  function newGuess() {
    const useHundreds = Math.random() < 0.5;
    const h = useHundreds ? rand(1, 2) : 0;
    const t = rand(1, 8);
    const o = rand(0, 9);
    const ans = h * 100 + t * 10 + o;
    const opts = new Set([ans]);
    // Smart pedagogical distractors
    if (h === 0 && o !== t && o > 0) opts.add(o * 10 + t);
    if (h > 0 && t === 0) opts.add(h * 10 + o);
    if (ans + 10 <= 299) opts.add(ans + 10);
    if (ans - 10 > 0) opts.add(ans - 10);
    while (opts.size < 4) {
      const candidate = Math.max(1, ans + rand(-15, 15));
      opts.add(candidate);
    }
    guess = {
      h, t, o,
      answer: ans,
      options: [...opts].slice(0, 4).sort(() => Math.random() - 0.5),
      done: false
    };
  }

  function renderLab() {
    const uName = pack.unit === 1 ? '小方塊' : '十條';
    const coachMsg = pack.bundled
      ? '打包完成！你可以「拆開看一看」，驗證總數完全沒變喔！'
      : pack.count === 10
        ? '收集滿 10 個了！快按金色的「十個一起打包」看魔法變身！'
        : `點「放入」把 ${uName} 放進來，還差 ${10 - pack.count} 個就能打包囉！`;

    return `
      ${MathIsland.coachBar(coachMsg, () => IslandVoice.say(coachMsg, { key: pack.count === 10 ? 'pack_ready' : (pack.unit === 1 ? 'pack_1_intro' : 'pack_10_intro') }))}
      <div class="btn-row" style="margin-top:0">
        <button type="button" class="mode-tab amber ${pack.unit === 1 ? 'active' : ''}" data-pack-unit="1">① 10 個一 → 1 個十</button>
        <button type="button" class="mode-tab amber ${pack.unit === 10 ? 'active' : ''}" data-pack-unit="10">② 10 個十 → 1 個百</button>
      </div>
      <div class="packing-stage">
        <div class="packing-room">
          <h3>${pack.unit === 1 ? '🟩 個位小房間（1）' : '🟧 十位小房間（10）'}</h3>
          <div class="packing-slots">
            ${Array.from({ length: 10 }, (_, i) => {
              const filled = i < pack.count && !pack.bundled;
              return `<div class="packing-slot ${filled ? 'filled' : ''}">${filled ? brickHTML(pack.unit, pack.unit === 10) : (i + 1)}</div>`;
            }).join('')}
          </div>
          <strong>${pack.bundled ? 0 : pack.count} 個${uName}</strong>
        </div>
        <div class="pack-arrow" aria-hidden="true">➔</div>
        <div class="packing-room dest">
          <h3>${pack.unit === 1 ? '🟧 十位大房間（10）' : '🟦 百位大房間（100）'}</h3>
          <div class="bundle-stage-box">
            ${pack.bundled ? brickHTML(pack.unit * 10) : '<span class="ghost-q">？</span>'}
          </div>
          <strong>${pack.bundled ? 1 : 0} ${pack.unit === 1 ? '根十條' : '片百板'}</strong>
        </div>
      </div>
      <div class="btn-row">
        <button type="button" id="pack-add" class="btn btn-green btn-lg" ${pack.count === 10 ? 'disabled' : ''}>＋ 放入 1 ${pack.unit === 1 ? '顆小方塊' : '根十條'}</button>
        <button type="button" id="pack-go" class="btn btn-sun btn-lg" ${pack.count !== 10 || pack.bundled ? 'disabled' : ''}>✨ 十個一起打包！</button>
        <button type="button" id="pack-unpack" class="btn" ${!pack.bundled ? 'disabled' : ''}>🔓 拆開看一看</button>
        ${pack.bundled ? '<button type="button" id="pack-replay" class="btn btn-sky">🎬 再看變身</button>' : ''}
        <button type="button" id="pack-reset" class="btn">🔄 重新收集</button>
      </div>
      <div class="discovery-box">
        <div class="eq-main">${pack.bundled ? (pack.unit === 1 ? '10 個一 ＝ 1 個十 ＝ 10' : '10 個十 ＝ 1 個百 ＝ 100') : `${pack.count} × ${pack.unit} ＝ ${pack.count * pack.unit}`}</div>
        <div class="eq-sub">${pack.bundled ? `總數一樣是 ${pack.unit * 10}，沒有變多，也沒有變少！` : `滿 10 個就能打包進位到新房間！`}</div>
      </div>
      <p class="parent-tip">💡 家長小提醒：百位也是「滿十進一」（10 個十＝100），和十位（10 個一＝10）規則完全一樣！</p>
    `;
  }

  function renderBuilder() {
    const cur = builderTotal();
    const needsCarry = builder.o >= 10 || builder.t >= 10;
    const coachMsg = builder.done
      ? `太棒了！你成功蓋出 ${builder.target}！`
      : needsCarry
        ? '哇！有房間裝滿 10 個積木了，快點金色的「打包進位」按鈕！'
        : `小建築師出任務：請用百板、十條和小方塊，蓋出 ${builder.target}！`;

    return `
      ${MathIsland.coachBar(coachMsg, () => IslandVoice.say(coachMsg, { key: needsCarry ? 'build_hint' : undefined }))}
      <div class="btn-row" style="margin-top:0">
        <button type="button" class="mode-tab amber ${builder.level === 'two' ? 'active' : ''}" data-blevel="two">🌱 兩位數 (11~99)</button>
        <button type="button" class="mode-tab amber ${builder.level === 'three' ? 'active' : ''}" data-blevel="three">🌿 三位數 (100~299)</button>
        <button type="button" class="mode-tab amber ${builder.level === 'carry' ? 'active' : ''}" data-blevel="carry">🔥 進位打包任務</button>
      </div>
      <div class="pv-target-banner">
        <span>🎯 請蓋出這個數字：</span>
        <span class="pv-target-num">${builder.target}</span>
        <button type="button" id="builder-new" class="btn btn-sm">🎲 換一題</button>
      </div>
      <div class="pv-houses">
        <div class="pv-house hundreds">
          <div class="pv-house-roof">🟦 百位屋 <small>每片 100</small></div>
          <div class="pv-blocks-tray">${Array.from({ length: builder.h }, () => brickHTML(100, true)).join('') || '<span style="color:#9ebcd4">空空的</span>'}</div>
          <div class="pv-digit">${builder.h}</div>
          <div class="pv-ctrl-row">
            <button type="button" class="pv-ctrl-btn" data-bchg="h:-1" aria-label="減少一片百板">−</button>
            <button type="button" class="pv-ctrl-btn" data-bchg="h:1" aria-label="增加一片百板">＋</button>
          </div>
        </div>
        <div class="pv-house tens ${builder.t >= 10 ? 'overflow-ready' : ''}">
          <div class="pv-house-roof">🟧 十位屋 <small>每條 10</small></div>
          <div class="pv-blocks-tray">${Array.from({ length: builder.t }, () => brickHTML(10, true)).join('') || '<span style="color:#d6b788">空空的</span>'}</div>
          <div class="pv-digit">${builder.t}</div>
          <div class="pv-ctrl-row">
            <button type="button" class="pv-ctrl-btn" data-bchg="t:-1" aria-label="減少一根十條">−</button>
            <button type="button" class="pv-ctrl-btn" data-bchg="t:1" aria-label="增加一根十條">＋</button>
          </div>
          ${builder.t >= 10 ? '<button type="button" class="pv-carry-btn" data-bcarry="tens">✨ 10條打包 → 1片百板！</button>' : ''}
        </div>
        <div class="pv-house ones ${builder.o >= 10 ? 'overflow-ready' : ''}">
          <div class="pv-house-roof">🟩 個位屋 <small>每顆 1</small></div>
          <div class="pv-blocks-tray">${Array.from({ length: builder.o }, () => brickHTML(1, true)).join('') || '<span style="color:#92c790">空空的</span>'}</div>
          <div class="pv-digit">${builder.o}</div>
          <div class="pv-ctrl-row">
            <button type="button" class="pv-ctrl-btn" data-bchg="o:-1" aria-label="減少一顆小方塊">−</button>
            <button type="button" class="pv-ctrl-btn" data-bchg="o:1" aria-label="增加一顆小方塊">＋</button>
          </div>
          ${builder.o >= 10 ? '<button type="button" class="pv-carry-btn" data-bcarry="ones">✨ 10顆打包 → 1根十條！</button>' : ''}
        </div>
      </div>
      <div class="discovery-box">
        <div class="eq-main">${builder.h * 100} ＋ ${builder.t * 10} ＋ ${builder.o} ＝ ${cur}</div>
        <div class="eq-sub">${builder.h} 個百、${builder.t} 個十、${builder.o} 個一</div>
      </div>
      <div class="btn-row">
        <button type="button" id="builder-check" class="btn btn-primary btn-lg" ${builder.done ? 'disabled' : ''}>✓ 我蓋好了，檢查看看！</button>
        <button type="button" id="builder-clear" class="btn">🧹 清空積木</button>
      </div>
    `;
  }

  function renderGuess() {
    const coachMsg = guess.done
      ? `答對囉！${guess.h ? `${guess.h} 個百、` : ''}${guess.t} 個十、${guess.o} 個一，就是 ${guess.answer}！`
      : '數一數房子裡的百板、十條和小方塊，猜猜它們合起來是多少？';

    return `
      ${MathIsland.coachBar(coachMsg, () => IslandVoice.say(coachMsg))}
      <div class="pv-houses">
        <div class="pv-house hundreds">
          <div class="pv-house-roof">🟦 百位（100）</div>
          <div class="pv-blocks-tray">${Array.from({ length: guess.h }, () => brickHTML(100, true)).join('') || '<span style="color:#9ebcd4">0 片</span>'}</div>
          <strong>${guess.h} 片百板</strong>
        </div>
        <div class="pv-house tens">
          <div class="pv-house-roof">🟧 十位（10）</div>
          <div class="pv-blocks-tray">${Array.from({ length: guess.t }, () => brickHTML(10, true)).join('') || '<span style="color:#d6b788">0 條</span>'}</div>
          <strong>${guess.t} 根十條</strong>
        </div>
        <div class="pv-house ones">
          <div class="pv-house-roof">🟩 個位（1）</div>
          <div class="pv-blocks-tray">${Array.from({ length: guess.o }, () => brickHTML(1, true)).join('') || '<span style="color:#92c790">0 顆</span>'}</div>
          <strong>${guess.o} 顆小方塊</strong>
        </div>
      </div>
      <div class="btn-row" style="margin-top:22px">
        ${guess.options.map(n => `<button type="button" class="choice-btn ${guess.done && n === guess.answer ? 'correct' : ''}" data-gopt="${n}" ${guess.done ? 'disabled' : ''}>${n}</button>`).join('')}
      </div>
      <div class="btn-row">
        <button type="button" id="guess-next" class="btn btn-amber btn-lg">🎲 下一題積木猜謎</button>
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
            <h2>🏠 積木魔法屋 · 十進位與百進位</h2>
            <p>動手擺積木，親眼看見「滿十個就打包進位」的魔法！</p>
          </div>
          ${st.streak >= 2 ? `<span class="streak-badge">🔥 連對 ${st.streak} 題！</span>` : ''}
        </div>
        <div class="mode-tabs">
          <button type="button" class="mode-tab amber ${subMode === 'lab' ? 'active' : ''}" data-pmode="lab">✨ 打包變身工廠</button>
          <button type="button" class="mode-tab amber ${subMode === 'builder' ? 'active' : ''}" data-pmode="builder">🏗️ 數字建築師</button>
          <button type="button" class="mode-tab amber ${subMode === 'guess' ? 'active' : ''}" data-pmode="guess">🔍 看積木猜數字</button>
        </div>
        ${subMode === 'lab' ? renderLab() : subMode === 'builder' ? renderBuilder() : renderGuess()}
      </div>
    `;
    bindEvents();
  }

  function bindEvents() {
    document.querySelectorAll('[data-pmode]').forEach(btn => {
      btn.onclick = () => {
        IslandSFX.tap();
        subMode = btn.dataset.pmode;
        if (subMode === 'builder' && builder.done) newBuilder();
        render();
      };
    });

    if (subMode === 'lab') {
      document.querySelectorAll('[data-pack-unit]').forEach(btn => {
        btn.onclick = () => {
          IslandSFX.tap();
          pack = { unit: Number(btn.dataset.packUnit), count: 0, bundled: false, rewarded: false };
          render();
          IslandVoice.say(
            pack.unit === 1 ? '十個一，可以打包成一個十。我們一起收集十顆小方塊吧！' : '一根十條有十顆。十根十條打包起來，就是一百顆喔！',
            { key: pack.unit === 1 ? 'pack_1_intro' : 'pack_10_intro' }
          );
        };
      });
      const addBtn = document.querySelector('#pack-add');
      if (addBtn) {
        addBtn.onclick = () => {
          if (pack.count >= 10) return;
          pack.count += 1;
          IslandSFX.count(pack.count);
          render();
          if (pack.count === 10) {
            IslandVoice.say('哇！收集滿十個了！快點按打包變身吧！', { key: 'pack_ready' });
          } else {
            IslandVoice.say(String(pack.count * pack.unit), { key: `num_${pack.count * pack.unit}` });
          }
        };
      }
      const goBtn = document.querySelector('#pack-go');
      if (goBtn) goBtn.onclick = () => animatePack(false);
      const unpackBtn = document.querySelector('#pack-unpack');
      if (unpackBtn) {
        unpackBtn.onclick = () => {
          pack.bundled = false;
          IslandSFX.unpack();
          render();
          IslandVoice.say('砰！拆開來看一看，數量完全沒有變，還是一樣多喔！', { key: 'pack_unpack' });
        };
      }
      const replayBtn = document.querySelector('#pack-replay');
      if (replayBtn) replayBtn.onclick = () => animatePack(true);
      const resetBtn = document.querySelector('#pack-reset');
      if (resetBtn) {
        resetBtn.onclick = () => {
          IslandSFX.tap();
          pack = { unit: pack.unit, count: 0, bundled: false, rewarded: false };
          render();
        };
      }
    } else if (subMode === 'builder') {
      document.querySelectorAll('[data-blevel]').forEach(btn => {
        btn.onclick = () => {
          IslandSFX.tap();
          newBuilder(btn.dataset.blevel);
          render();
          IslandVoice.say(`請蓋出 ${builder.target}`);
        };
      });
      document.querySelectorAll('[data-bchg]').forEach(btn => {
        btn.onclick = () => {
          if (builder.done) return;
          const [key, deltaStr] = btn.dataset.bchg.split(':');
          const delta = Number(deltaStr);
          const nextVal = builder[key] + delta;
          if (nextVal < 0 || nextVal > 15) return;
          if (key === 'h' && nextVal > 5) return;
          builder[key] = nextVal;
          IslandSFX.count(Math.min(10, Math.max(1, nextVal)));
          render();
        };
      });
      document.querySelectorAll('[data-bcarry]').forEach(btn => {
        btn.onclick = () => {
          carryBuilder(btn.dataset.bcarry);
          render();
        };
      });
      const checkBtn = document.querySelector('#builder-check');
      if (checkBtn) {
        checkBtn.onclick = () => {
          if (builder.done) return;
          IslandState.recordTry('place');
          const cur = builderTotal();
          if (cur === builder.target) {
            if (builder.o >= 10 || builder.t >= 10) {
              IslandSFX.oops();
              MathIsland.toast('總數對了！先把滿 10 個的房間按「打包進位」整理好喔！');
              IslandVoice.say('看看百位、十位、個位各有幾個，滿十個就可以點打包進位喔！', { key: 'build_hint' });
              return;
            }
            builder.done = true;
            render();
            MathIsland.celebrate('place', { coins: 8, message: `蓋出 ${builder.target} 成功！` });
          } else if (cur < builder.target) {
            IslandSFX.oops();
            IslandState.resetStreak();
            MathIsland.toast(`現在是 ${cur}，還差 ${builder.target - cur} 喔！再放一些積木吧。`);
            IslandVoice.retry('low');
          } else {
            IslandSFX.oops();
            IslandState.resetStreak();
            MathIsland.toast(`現在是 ${cur}，多了 ${cur - builder.target} 喔！拿掉一點試試看。`);
            IslandVoice.retry('high');
          }
        };
      }
      const newBtn = document.querySelector('#builder-new');
      if (newBtn) {
        newBtn.onclick = () => {
          IslandSFX.tap();
          newBuilder();
          render();
          IslandVoice.say(`新的任務！請蓋出 ${builder.target}`);
        };
      }
      const clearBtn = document.querySelector('#builder-clear');
      if (clearBtn) {
        clearBtn.onclick = () => {
          IslandSFX.unpack();
          builder.h = 0; builder.t = 0; builder.o = 0; builder.done = false;
          render();
        };
      }
    } else {
      document.querySelectorAll('[data-gopt]').forEach(btn => {
        btn.onclick = () => {
          if (guess.done) return;
          IslandState.recordTry('place');
          const val = Number(btn.dataset.gopt);
          if (val === guess.answer) {
            guess.done = true;
            render();
            MathIsland.celebrate('place', { coins: 6, message: `答對了！積木合起來就是 ${guess.answer}！` });
          } else {
            IslandSFX.oops();
            IslandState.resetStreak();
            btn.classList.add('wrong');
            IslandVoice.retry();
            MathIsland.toast('再數數看百板、十條和小方塊各有幾個喔！');
          }
        };
      });
      const nextBtn = document.querySelector('#guess-next');
      if (nextBtn) {
        nextBtn.onclick = () => {
          IslandSFX.tap();
          newGuess();
          render();
        };
      }
    }
  }

  return {
    render,
    packingGeometry,
    getState: () => ({ subMode, pack, builder, guess }),
    _setPack: p => { pack = { ...pack, ...p }; },
    _animatePack: animatePack,
    _carryBuilder: carryBuilder,
    _newBuilder: newBuilder
  };
})();
