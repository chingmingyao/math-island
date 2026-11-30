// Module 3: 滴答時鐘鎮 — 可拖曳互動指針、5分鐘外圈輔助、時針領地色塊、生活作息與雙向挑戰
const ClockModule = (() => {
  const STORIES = [
    { h: 7, m: 0, icon: '🌅', title: '早安起床刷牙', desc: '太陽公公起床了，小熊刷牙洗臉吃早餐！', theme: 'routine-morning' },
    { h: 9, m: 0, icon: '🎒', title: '開心上學玩耍', desc: '來到學校和好朋友一起畫畫唱唱歌！', theme: 'routine-morning' },
    { h: 12, m: 0, icon: '🍱', title: '中午吃營養午餐', desc: '兩根指針都在 12 的上面，準備吃午餐囉！', theme: 'routine-noon' },
    { h: 3, m: 30, icon: '🧁', title: '下午茶點心時間', desc: '三點半吃香噴噴的小點心！', theme: 'routine-afternoon' },
    { h: 6, m: 0, icon: '🍽️', title: '全家吃晚餐', desc: '夕陽西下，和爸爸媽媽一起吃晚餐！', theme: 'routine-afternoon' },
    { h: 8, m: 30, icon: '🛁', title: '洗澡聽故事時間', desc: '月亮出來了，洗香香準備聽睡前故事！', theme: 'routine-night' },
    { h: 9, m: 0, icon: '🌙', title: '乖乖睡覺晚安', desc: '晚安囉！明天再來數學探險島玩！', theme: 'routine-night' }
  ];

  let state = {
    subMode: 'explore', // 'explore' | 'set' | 'read'
    level: 0, // 0: 整點 (60m), 1: 半點 (30m), 2: 5分鐘 (5m)
    minutes: 180, // 3:00 (0..719)
    target: 210,  // 3:30
    targetStory: STORIES[3],
    readOptions: [],
    done: false,
    showHelpers: true,
    dragging: false
  };

  const rand = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

  function formatHM(totalMins) {
    const norm = ((totalMins % 720) + 720) % 720;
    const h = Math.floor(norm / 60) || 12;
    const m = norm % 60;
    return { h, m, text: `${h} 點 ${m === 0 ? '整' : m === 30 ? '半（30 分）' : m + ' 分'}` };
  }

  function speakTime(totalMins, prefix = '現在是') {
    const { h, m } = formatHM(totalMins);
    if (prefix === '現在是' && m === 0) {
      IslandVoice.say(`現在是${h}點整`, { key: `clock_${h}_0` });
    } else if (prefix === '現在是' && m === 30) {
      IslandVoice.say(`現在是${h}點半`, { key: `clock_${h}_30` });
    } else {
      IslandVoice.say(`${prefix}${h}點${m === 0 ? '整' : m === 30 ? '半' : m + '分'}`);
    }
  }

  function routineFor(totalMins) {
    const { h } = formatHM(totalMins);
    if (h >= 6 && h <= 8) return { icon: '🌅', title: '早安早晨時間', desc: '起床刷牙、吃美味早餐！', theme: 'routine-morning' };
    if (h >= 9 && h <= 11) return { icon: '☀️', title: '元氣上午時間', desc: '開心學習、動手玩積木！', theme: 'routine-morning' };
    if (h === 12 || h === 1) return { icon: '🍱', title: '中午午餐時間', desc: '吃飽飽，休息一下充充電！', theme: 'routine-noon' };
    if (h >= 2 && h <= 5) return { icon: '🧁', title: '快樂下午時間', desc: '吃小點心、去公園散步玩耍！', theme: 'routine-afternoon' };
    return { icon: '🌙', title: '溫馨夜晚時間', desc: '洗澡、聽繪本故事，準備晚安！', theme: 'routine-night' };
  }

  function stepSize() {
    return state.level === 0 ? 60 : state.level === 1 ? 30 : 5;
  }

  function randomTargetForLevel(lvl = state.level) {
    const h = rand(0, 11);
    const m = lvl === 0 ? 0 : lvl === 1 ? rand(0, 1) * 30 : rand(0, 11) * 5;
    return h * 60 + m;
  }

  function startQuiz(mode = state.subMode) {
    state.subMode = mode;
    state.done = false;
    state.target = randomTargetForLevel(state.level);
    if (mode === 'set') {
      // Avoid starting already on the answer
      if (state.minutes === state.target) {
        state.minutes = (state.target + 120) % 720;
      }
      const { h, m } = formatHM(state.target);
      state.targetStory = STORIES.find(s => s.h === h && s.m === m) || {
        h, m, icon: '🐻', title: '小熊的時間任務', desc: `幫小熊把時鐘撥到 ${h} 點 ${m === 0 ? '整' : m === 30 ? '半' : m + ' 分'}！`, theme: 'routine-morning'
      };
    } else if (mode === 'read') {
      state.minutes = state.target;
      const opts = new Set([state.target]);
      // Add smart distractors (off by 1 hour or 30/5 mins)
      opts.add((state.target + 60) % 720);
      opts.add((state.target + 660) % 720);
      if (state.level === 1) opts.add((state.target + 30) % 720);
      else if (state.level === 2) opts.add((state.target + 15) % 720);
      while (opts.size < 4) opts.add(randomTargetForLevel(state.level));
      state.readOptions = [...opts].slice(0, 4).sort(() => Math.random() - 0.5);
    }
  }

  function point(angleDeg, len) {
    const rad = (angleDeg * Math.PI) / 180;
    return [180 + Math.sin(rad) * len, 180 - Math.cos(rad) * len];
  }

  function hourWedgePath(hourIdx) {
    // Highlights the 30-degree sector belonging to the current hour (e.g., 3:00 to 3:59 -> between 3 and 4)
    const a1 = hourIdx * 30;
    const a2 = (hourIdx + 1) * 30;
    const p1 = point(a1, 134);
    const p2 = point(a2, 134);
    return `M 180 180 L ${p1[0].toFixed(1)} ${p1[1].toFixed(1)} A 134 134 0 0 1 ${p2[0].toFixed(1)} ${p2[1].toFixed(1)} Z`;
  }

  function buildClockSVG() {
    const norm = ((state.minutes % 720) + 720) % 720;
    const hourIdx = Math.floor(norm / 60);
    const h = hourIdx || 12;
    const m = norm % 60;
    const hourAngle = norm / 2; // smooth hour hand movement!
    const minAngle = m * 6;
    const hp = point(hourAngle, 76);
    const mp = point(minAngle, 114);
    const mKnob = point(minAngle, 116);

    return `
      <svg id="clock-svg" class="clock-svg ${state.dragging ? 'dragging' : ''}" viewBox="0 0 360 360" role="img" aria-label="互動時鐘，現在 ${h} 點 ${m} 分">
        <circle cx="180" cy="180" r="168" fill="#fff9e8" stroke="#f3c669" stroke-width="10"/>
        <circle cx="180" cy="180" r="142" fill="#ffffff" stroke="#e4edf5" stroke-width="4"/>

        ${state.showHelpers ? `<path d="${hourWedgePath(hourIdx)}" fill="rgba(255, 169, 77, 0.22)"/>` : ''}

        ${Array.from({ length: 60 }, (_, i) => {
          const major = i % 5 === 0;
          const a = point(i * 6, major ? 126 : 133);
          const b = point(i * 6, 139);
          return `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${major ? '#34495e' : '#c0cedb'}" stroke-width="${major ? 3.5 : 1.5}" stroke-linecap="round"/>`;
        }).join('')}

        ${Array.from({ length: 12 }, (_, i) => {
          const num = i + 1;
          const p = point(num * 30, 106);
          const activeHour = num === h;
          return `<text x="${p[0].toFixed(1)}" y="${(p[1] + 8).toFixed(1)}" text-anchor="middle" fill="${activeHour ? '#d96b27' : '#2c3e50'}" font-size="${activeHour ? 27 : 23}" font-weight="900">${num}</text>`;
        }).join('')}

        ${state.showHelpers ? Array.from({ length: 12 }, (_, i) => {
          const mins = i * 5;
          const p = point(i * 30, 155);
          const activeMin = mins === m;
          return `<text x="${p[0].toFixed(1)}" y="${(p[1] + 5).toFixed(1)}" text-anchor="middle" fill="${activeMin ? '#1e7cc0' : '#6c8499'}" font-size="${activeMin ? 15 : 13}" font-weight="800">${String(mins).padStart(2, '0')}</text>`;
        }).join('') : ''}

        <!-- Short Hour Hand (Orange) -->
        <line x1="180" y1="180" x2="${hp[0].toFixed(1)}" y2="${hp[1].toFixed(1)}" stroke="#ff8c42" stroke-width="14" stroke-linecap="round"/>
        <!-- Long Minute Hand (Sky Blue) -->
        <line x1="180" y1="180" x2="${mp[0].toFixed(1)}" y2="${mp[1].toFixed(1)}" stroke="#3498db" stroke-width="8" stroke-linecap="round"/>
        <!-- Draggable Minute Tip Knob -->
        ${state.subMode !== 'read' ? `<circle cx="${mKnob[0].toFixed(1)}" cy="${mKnob[1].toFixed(1)}" r="13" fill="#3498db" stroke="#ffffff" stroke-width="4"/>` : ''}
        <!-- Center Pin -->
        <circle cx="180" cy="180" r="11" fill="#2c3e50" stroke="#fff" stroke-width="3"/>
      </svg>
    `;
  }

  function render() {
    const stage = document.querySelector('#stage');
    if (!stage) return;
    const st = IslandState.get();
    const cur = formatHM(state.minutes);
    const tgt = formatHM(state.target);
    const step = stepSize();
    const routine = state.subMode === 'set' ? state.targetStory : routineFor(state.minutes);

    const coachMsg = state.subMode === 'explore'
      ? `用手指轉轉藍色的長針，看看短針怎麼跟著走！現在是 ${cur.text}。`
      : state.subMode === 'set'
        ? (state.done ? `太棒了！時間剛剛好是 ${tgt.text}！` : `🐻 小熊任務：請幫我把時鐘撥到 ${tgt.text}！`)
        : (state.done ? `答對囉！時鐘上就是 ${tgt.text}！` : '👀 仔細看看短針和長針指在哪裡，現在是幾點幾分呢？');

    stage.innerHTML = `
      <div class="game-panel">
        <div class="game-header">
          <div>
            <h2>🕒 滴答時鐘鎮 · 認識時間</h2>
            <p>橘色短短的時針看「點」，藍色長長的分針看「分」，手指直接拖曳指針超好玩！</p>
          </div>
          ${st.streak >= 2 ? `<span class="streak-badge">🔥 連對 ${st.streak} 題！</span>` : ''}
        </div>

        <div class="mode-tabs">
          <button type="button" class="mode-tab lavender ${state.subMode === 'explore' ? 'active' : ''}" data-cmode="explore">🎡 自由撥時鐘</button>
          <button type="button" class="mode-tab lavender ${state.subMode === 'set' ? 'active' : ''}" data-cmode="set">🐻 聽故事撥時間</button>
          <button type="button" class="mode-tab lavender ${state.subMode === 'read' ? 'active' : ''}" data-cmode="read">👀 看時鐘猜幾點</button>
        </div>

        <div class="btn-row" style="justify-content:flex-start;margin:0 0 14px">
          ${['① 整點', '② 半點', '③ 5 分鐘'].map((label, i) => `
            <button type="button" class="btn btn-sm ${state.level === i ? 'btn-lavender' : ''}" data-clevel="${i}">${label}</button>
          `).join('')}
          <button type="button" id="clock-helper" class="btn btn-sm ${state.showHelpers ? 'btn-sun' : ''}">
            ${state.showHelpers ? '✨ 外圈分鐘提示：開' : '外圈分鐘提示：關'}
          </button>
        </div>

        ${MathIsland.coachBar(coachMsg, () => {
          if (state.subMode === 'set') speakTime(state.target, '請撥到');
          else if (state.subMode === 'explore') speakTime(state.minutes, '現在是');
          else IslandVoice.say(state.level === 0 ? '長長的分針指著十二，就是整點喔！' : state.level === 1 ? '長長的分針指著六，走了半圈，是三十分，也叫半點喔！' : '分針每走一個大數字，就是五分鐘！五、十、十五、二十，剛好跟五的乘法一樣喔！', { key: state.level === 0 ? 'clock_tip_hour' : state.level === 1 ? 'clock_tip_half' : 'clock_tip_5' });
        })}

        <div class="clock-grid">
          <div class="clock-stage">
            ${buildClockSVG()}
            ${state.subMode !== 'read' ? '<div class="clock-drag-hint">👆 手指或滑鼠直接拉動藍色長針轉轉看！</div>' : ''}
          </div>

          <div class="clock-side">
            <div class="routine-card ${routine.theme}">
              <span class="routine-icon">${routine.icon}</span>
              <div>
                <strong>${routine.title}</strong>
                <small>${routine.desc}</small>
              </div>
            </div>

            ${state.subMode !== 'read' ? `
              <div class="digital-clock" aria-label="電子鐘顯示 ${cur.h} 點 ${cur.m} 分">
                <span class="d-hour">${cur.h}</span>
                <span class="d-colon">:</span>
                <span class="d-min">${String(cur.m).padStart(2, '0')}</span>
              </div>
              <div class="hand-legend">
                <span class="legend-hour">● 橘短針：${cur.h} 點</span>
                <span class="legend-min">● 藍長針：${cur.m} 分</span>
              </div>
              <div class="btn-row" style="margin:6px 0">
                <button type="button" id="clock-back" class="btn">⏪ − ${step === 60 ? '1 小時' : step + ' 分'}</button>
                <button type="button" id="clock-forward" class="btn btn-lavender">⏩ ＋ ${step === 60 ? '1 小時' : step + ' 分'}</button>
              </div>
              <div class="btn-row" style="margin:4px 0">
                <button type="button" id="clock-speak" class="btn btn-sky">🔊 報時給大家聽</button>
                ${state.subMode === 'set' ? `
                  <button type="button" id="clock-check" class="btn btn-green btn-lg" ${state.done ? 'disabled' : ''}>✓ 我撥好了！</button>
                  <button type="button" id="clock-next" class="btn">🎲 下一題</button>
                ` : ''}
              </div>
            ` : `
              <div style="font-size:20px;font-weight:900;color:#214e6b">這個時鐘現在是幾點幾分？</div>
              <div class="btn-row">
                ${state.readOptions.map(mins => {
                  const fm = formatHM(mins);
                  return `<button type="button" class="choice-btn ${state.done && mins === state.target ? 'correct' : ''}" data-cread="${mins}" ${state.done ? 'disabled' : ''}>${fm.h}:${String(fm.m).padStart(2, '0')}</button>`;
                }).join('')}
              </div>
              <button type="button" id="clock-next" class="btn btn-lavender btn-lg">🎲 下一題看鐘挑戰</button>
            `}
          </div>
        </div>

        <div class="discovery-box">
          <div class="eq-sub">
            ${state.level === 0
              ? '⭐ 小秘密：長針指著 12，短針指到誰，就是幾點整！'
              : state.level === 1
                ? '⭐ 小秘密：長針走到 6（半圈）是 30 分（半點），這時短針會剛好在兩個數字中間！'
                : '⭐ 小秘密：長針每走一個大數字就加 5 分鐘（5、10、15、20…），橘色扇形幫你看短針屬於哪個小時！'}
          </div>
        </div>
      </div>
    `;
    bindEvents();
  }

  function moveMinutes(delta) {
    state.minutes = ((state.minutes + delta) % 720 + 720) % 720;
    state.done = false;
    IslandSFX.tick();
    render();
  }

  function attachDrag(svg) {
    if (!svg || state.subMode === 'read') return;

    const handlePointer = e => {
      const rect = svg.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      let deg = (Math.atan2(dx, -dy) * 180) / Math.PI;
      if (deg < 0) deg += 360;

      const curNorm = ((state.minutes % 720) + 720) % 720;
      const curH = Math.floor(curNorm / 60);
      const curM = curNorm % 60;

      if (state.level === 0) {
        // Whole hour drag: angle directly sets hour!
        const newH = Math.round(deg / 30) % 12;
        const nextTotal = newH * 60;
        if (nextTotal !== curNorm) {
          state.minutes = nextTotal;
          state.done = false;
          IslandSFX.tick();
          render();
        }
        return;
      }

      const snap = state.level === 1 ? 30 : 5;
      const rawM = Math.round((deg / 6) / snap) * snap;
      const newM = ((rawM % 60) + 60) % 60;
      if (newM === curM) return;

      // Detect crossing 12 o'clock clockwise or counter-clockwise so hours advance naturally!
      let newH = curH;
      if (curM >= 40 && newM <= 20) newH = (curH + 1) % 12;
      else if (curM <= 20 && newM >= 40) newH = (curH + 11) % 12;

      state.minutes = newH * 60 + newM;
      state.done = false;
      IslandSFX.tick();
      render();
    };

    svg.addEventListener('pointerdown', e => {
      state.dragging = true;
      try { svg.setPointerCapture(e.pointerId); } catch {}
      handlePointer(e);
    });
    svg.addEventListener('pointermove', e => {
      if (!state.dragging) return;
      handlePointer(e);
    });
    const endDrag = () => { state.dragging = false; };
    svg.addEventListener('pointerup', endDrag);
    svg.addEventListener('pointercancel', endDrag);
  }

  function bindEvents() {
    document.querySelectorAll('[data-cmode]').forEach(btn => {
      btn.onclick = () => {
        IslandSFX.tap();
        const m = btn.dataset.cmode;
        if (m === 'explore') {
          state.subMode = 'explore';
          state.done = false;
        } else {
          startQuiz(m);
        }
        render();
        if (m === 'set') speakTime(state.target, '請撥到');
      };
    });

    document.querySelectorAll('[data-clevel]').forEach(btn => {
      btn.onclick = () => {
        IslandSFX.tap();
        state.level = Number(btn.dataset.clevel);
        if (state.level === 0) state.minutes = Math.floor(state.minutes / 60) * 60;
        if (state.level === 1) state.minutes = Math.round(state.minutes / 30) * 30 % 720;
        if (state.subMode !== 'explore') startQuiz(state.subMode);
        render();
      };
    });

    const helperBtn = document.querySelector('#clock-helper');
    if (helperBtn) {
      helperBtn.onclick = () => {
        IslandSFX.tap();
        state.showHelpers = !state.showHelpers;
        render();
      };
    }

    const backBtn = document.querySelector('#clock-back');
    if (backBtn) backBtn.onclick = () => moveMinutes(-stepSize());
    const fwdBtn = document.querySelector('#clock-forward');
    if (fwdBtn) fwdBtn.onclick = () => moveMinutes(stepSize());

    const speakBtn = document.querySelector('#clock-speak');
    if (speakBtn) speakBtn.onclick = () => speakTime(state.minutes, '現在是');

    const checkBtn = document.querySelector('#clock-check');
    if (checkBtn) {
      checkBtn.onclick = () => {
        if (state.done) return;
        IslandState.recordTry('clock');
        if (state.minutes === state.target) {
          state.done = true;
          render();
          MathIsland.celebrate('clock', { coins: 7, message: `時間剛剛好！${formatHM(state.target).text}！` });
        } else {
          IslandSFX.oops();
          IslandState.resetStreak();
          IslandVoice.retry();
          MathIsland.toast('再看看橘短針（點）和藍長針（分）的位置喔！');
        }
      };
    }

    const nextBtn = document.querySelector('#clock-next');
    if (nextBtn) {
      nextBtn.onclick = () => {
        IslandSFX.tap();
        startQuiz(state.subMode);
        render();
        if (state.subMode === 'set') speakTime(state.target, '請撥到');
      };
    }

    document.querySelectorAll('[data-cread]').forEach(btn => {
      btn.onclick = () => {
        if (state.done) return;
        IslandState.recordTry('clock');
        const val = Number(btn.dataset.cread);
        if (val === state.target) {
          state.done = true;
          render();
          MathIsland.celebrate('clock', { coins: 7, message: `答對囉！現在是 ${formatHM(state.target).text}！` });
        } else {
          IslandSFX.oops();
          IslandState.resetStreak();
          btn.classList.add('wrong');
          IslandVoice.retry();
          MathIsland.toast('提示：橘色扇形裡的就是短針所在的點喔！');
        }
      };
    });

    attachDrag(document.querySelector('#clock-svg'));
  }

  return {
    render,
    moveMinutes,
    startQuiz,
    getState: () => state
  };
})();
