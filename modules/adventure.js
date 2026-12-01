// Module 5: 🗺️ 勇者闖關地圖 — 4 大世界 × 3 關 = 12 關（由簡單到難＋魔王對決）
const AdventureModule = (() => {
  const WORLDS = [
    { id: 'w1', name: '🌱 第一世界：數感與湊十森林', color: '#4cd137', bg: 'linear-gradient(135deg,#eefce9,#dff6ef)' },
    { id: 'w2', name: '🏠 第二世界：十與百的積木王國', color: '#ff9f43', bg: 'linear-gradient(135deg,#fff6e6,#ffebd2)' },
    { id: 'w3', name: '🕒 第三世界：滴答時鐘小鎮', color: '#7c6cf0', bg: 'linear-gradient(135deg,#f3f0ff,#e9efff)' },
    { id: 'w4', name: '🍓 第四世界：九九乘法魔法城', color: '#ff6b6b', bg: 'linear-gradient(135deg,#fff0f2,#ffece0)' }
  ];

  const STAGES = [
    { id: 1, world: 'w1', title: '第 1 關：森林數一數', subtitle: '數數與湊十入門', icon: '🐠', topics: ['ten'], level: 1, count: 3, isBoss: false, monster: '🐌' },
    { id: 2, world: 'w1', title: '第 2 關：湊十好朋友', subtitle: '裝滿 10 格能量', icon: '🍓', topics: ['ten'], level: 1, count: 4, isBoss: false, monster: '🐸' },
    { id: 3, world: 'w1', title: '第 3 關：森林史萊姆王', subtitle: '第一世界魔王戰！', icon: '👑', topics: ['ten', 'shop'], level: 2, count: 5, isBoss: true, monster: '🟢' },

    { id: 4, world: 'w2', title: '第 4 關：十個一變十條', subtitle: '認識 11～39 位值', icon: '🧱', topics: ['place'], level: 1, count: 4, isBoss: false, monster: '🦔' },
    { id: 5, world: 'w2', title: '第 5 關：兩位數與錢幣', subtitle: '十進位與台灣錢幣', icon: '🪙', topics: ['place', 'shop'], level: 2, count: 5, isBoss: false, monster: '🦝' },
    { id: 6, world: 'w2', title: '第 6 關：百格巨龍守衛', subtitle: '百進位大魔王戰！', icon: '👑', topics: ['place', 'shop'], level: 3, count: 5, isBoss: true, monster: '🐲' },

    { id: 7, world: 'w3', title: '第 7 關：整點小鬧鐘', subtitle: '認識 1～12 點整', icon: '⏰', topics: ['clock'], level: 1, count: 4, isBoss: false, monster: '🐥' },
    { id: 8, world: 'w3', title: '第 8 關：半點下午茶', subtitle: '整點與半點綜合', icon: '🧁', topics: ['clock'], level: 2, count: 5, isBoss: false, monster: '🐻' },
    { id: 9, world: 'w3', title: '第 9 關：時間魔術師', subtitle: '5 分鐘時鐘魔王戰！', icon: '👑', topics: ['clock'], level: 3, count: 5, isBoss: true, monster: '🧙‍♂️' },

    { id: 10, world: 'w4', title: '第 10 關：2・5 快樂果園', subtitle: '最簡單的乘法開始', icon: '🍎', topics: ['multiply'], level: 1, count: 4, isBoss: false, monster: '🐒' },
    { id: 11, world: 'w4', title: '第 11 關：3・4・6 乘法坡', subtitle: '跳數與口訣進階', icon: '🍩', topics: ['multiply'], level: 2, count: 5, isBoss: false, monster: '🦁' },
    { id: 12, world: 'w4', title: '第 12 關：數學島大魔王', subtitle: '全島終極勇者試煉！', icon: '🏆', topics: ['multiply', 'place', 'clock', 'ten'], level: 3, count: 6, isBoss: true, monster: '👾' }
  ];

  let run = null; // Active battle run state

  function startStage(stageId) {
    const stage = STAGES.find(s => s.id === stageId);
    if (!stage) return;
    if (!IslandState.isStageUnlocked(stageId)) {
      IslandSFX.oops();
      MathIsland.toast('先完成前一關，這道魔法門就會打開喔！');
      return;
    }
    const questions = QuestionBank.generateBatch(stage.topics, stage.level, stage.count);
    run = {
      stage,
      questions,
      idx: 0,
      mistakes: 0,
      showHint: false,
      locked: false,
      finished: false,
      result: null,
      attackAnim: false
    };
    IslandSFX.tap();
    render();
    if (stage.isBoss) {
      IslandVoice.say('哇！小魔王出現了！用你的數學魔法打敗牠，打開神秘寶箱吧！', { key: 'boss_intro' });
    } else {
      IslandVoice.say('冒險開始！準備好回答問題，收集三顆閃亮星星吧！', { key: 'stage_start' });
    }
  }

  function renderMap() {
    const stageEl = document.querySelector('#stage');
    if (!stageEl) return;
    const st = IslandState.get();
    const totalStars = IslandState.getTotalStageStars();
    const activePet = IslandState.PET_CATALOG.find(p => p.id === st.activePet) || IslandState.PET_CATALOG[0];

    stageEl.innerHTML = `
      <div class="game-panel">
        <div class="game-header">
          <div>
            <h2>🗺️ 勇者闖關地圖 · 12 關大冒險</h2>
            <p>從最簡單的數數開始，一關一關挑戰魔王，收集 36 顆星星成為數學大勇者！</p>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            <span class="streak-badge">⭐ 已收集 ${totalStars} / 36 顆關卡星</span>
            <button type="button" id="adv-parent-unlock" class="btn btn-sm">
              ${st.stages.allUnlockedByParent ? '🔓 家長全開模式：開' : '🔒 依序闖關模式'}
            </button>
          </div>
        </div>

        ${MathIsland.coachBar(
          `你現在的冒險夥伴是 ${activePet.emoji} ${activePet.name}！點亮的關卡就能馬上出發挑戰！`,
          () => IslandVoice.say('歡迎來到勇者闖關地圖！從第一關開始，一關一關變身數學大勇者吧！', { key: 'intro_adventure' })
        )}

        <div class="worlds-stack">
          ${WORLDS.map(w => {
            const worldStages = STAGES.filter(s => s.world === w.id);
            return `
              <div class="world-band" style="background:${w.bg};border-color:${w.color}55">
                <div class="world-band-title" style="color:${w.color}">${w.name}</div>
                <div class="stage-path">
                  ${worldStages.map((s, i) => {
                    const unlocked = IslandState.isStageUnlocked(s.id);
                    const earned = st.stages.starsByStage[s.id] || 0;
                    const isNext = s.id === st.stages.unlockedStage && earned === 0;
                    return `
                      <button type="button" class="stage-node ${unlocked ? 'unlocked' : 'locked'} ${s.isBoss ? 'boss' : ''} ${isNext ? 'next-up' : ''}" data-start-stage="${s.id}">
                        <div class="stage-num">${s.isBoss ? '👑 BOSS' : `第 ${s.id} 關`}</div>
                        <div class="stage-icon">${unlocked ? s.icon : '🔒'}</div>
                        <strong>${s.title.replace(/^第 \d+ 關：/, '')}</strong>
                        <small>${s.subtitle}</small>
                        <div class="stage-stars">${unlocked ? ('⭐'.repeat(earned) + '☆'.repeat(3 - earned)) : '尚未解鎖'}</div>
                      </button>
                      ${i < worldStages.length - 1 ? '<span class="path-arrow" aria-hidden="true">➔</span>' : ''}
                    `;
                  }).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    document.querySelectorAll('[data-start-stage]').forEach(btn => {
      btn.onclick = () => startStage(Number(btn.dataset.startStage));
    });
    const unlockBtn = document.querySelector('#adv-parent-unlock');
    if (unlockBtn) {
      unlockBtn.onclick = () => {
        IslandSFX.tap();
        const isAll = IslandState.toggleParentUnlockAll();
        MathIsland.toast(isAll ? '🔓 家長模式：全部 12 關已開放自由體驗！' : '🔒 已切回依序闖關模式！');
        render();
      };
    }
  }

  function renderBattle() {
    const stageEl = document.querySelector('#stage');
    if (!stageEl || !run) return;
    const { stage, questions, idx, finished, result, showHint, locked, attackAnim } = run;
    const st = IslandState.get();
    const activePet = IslandState.PET_CATALOG.find(p => p.id === st.activePet) || IslandState.PET_CATALOG[0];

    if (finished && result) {
      stageEl.innerHTML = `
        <div class="game-panel celebrate">
          <div class="stage-clear-card">
            <div class="clear-trophy">${stage.isBoss ? '🏆' : '🎉'}</div>
            <h2>${stage.isBoss ? '太神啦！打敗魔王過關！' : '恭喜闖關成功！'}</h2>
            <p class="clear-stage-name">${stage.title}</p>
            <div class="clear-stars">${'⭐'.repeat(result.starsEarned)}${'☆'.repeat(3 - result.starsEarned)}</div>
            <div class="clear-rewards">
              <span>🪙 金幣 ＋${result.coinBonus}</span>
              <span>🍎 寵物果實 ＋${result.fruitBonus}</span>
              ${result.ticketBonus ? `<span>🎟️ 扭蛋券 ＋${result.ticketBonus}</span>` : ''}
            </div>
            <div class="btn-row" style="margin-top:22px">
              ${stage.id < 12 ? `<button type="button" id="adv-next-stage" class="btn btn-green btn-lg">🚀 挑戰第 ${stage.id + 1} 關！</button>` : ''}
              <button type="button" id="adv-replay-stage" class="btn btn-amber">🔄 再玩一次拿滿 3 星</button>
              <button type="button" id="adv-back-map" class="btn btn-sky">🗺️ 回到闖關地圖</button>
              ${st.tickets > 0 ? '<button type="button" id="adv-go-gacha" class="btn btn-sun">🎰 去轉貼紙扭蛋！</button>' : ''}
            </div>
          </div>
        </div>
      `;
      const nextBtn = document.querySelector('#adv-next-stage');
      if (nextBtn) nextBtn.onclick = () => startStage(stage.id + 1);
      const replayBtn = document.querySelector('#adv-replay-stage');
      if (replayBtn) replayBtn.onclick = () => startStage(stage.id);
      const backBtn = document.querySelector('#adv-back-map');
      if (backBtn) backBtn.onclick = () => { run = null; render(); };
      const gachaBtn = document.querySelector('#adv-go-gacha');
      if (gachaBtn) gachaBtn.onclick = () => MathIsland.openGacha();
      return;
    }

    const q = questions[idx];
    const hpLeft = questions.length - idx;
    const hpPct = Math.round((hpLeft / questions.length) * 100);

    stageEl.innerHTML = `
      <div class="game-panel">
        <div class="game-header">
          <div>
            <h2>${stage.icon} ${stage.title}</h2>
            <p>第 ${idx + 1} / ${questions.length} 題 · 答對就能發射星星魔法！</p>
          </div>
          <button type="button" id="adv-quit" class="btn btn-sm">⬅ 返回地圖</button>
        </div>

        <div class="battle-arena ${stage.isBoss ? 'boss-arena' : ''}">
          <div class="battle-side">
            <div class="battle-fighter ${attackAnim ? 'hero-attack' : ''}">${activePet.emoji}</div>
            <small>${activePet.name}</small>
          </div>
          <div class="battle-center">
            <div class="battle-progress-label">${stage.isBoss ? '👑 魔王體力' : '🎯 過關進度'}：還剩 ${hpLeft} 題</div>
            <div class="hp-bar"><i style="width:${hpPct}%"></i></div>
          </div>
          <div class="battle-side">
            <div class="battle-fighter ${attackAnim ? 'monster-hit' : ''}">${stage.monster}</div>
            <small>${stage.isBoss ? '關卡大魔王' : '守關小怪獸'}</small>
          </div>
        </div>

        <div class="q-card">
          <div class="q-card-top">
            <span class="q-tag">${q.tag}</span>
            <div style="display:flex;gap:8px">
              <button type="button" id="adv-speak" class="btn btn-sm btn-sky">🔊 念題目</button>
              <button type="button" id="adv-hint" class="btn btn-sm btn-sun">💡 小提示</button>
            </div>
          </div>
          <h3 class="q-prompt">${q.prompt}</h3>
          <div class="q-visual">${q.visualHTML}</div>
          ${showHint ? `
            <div class="q-hint-box">
              <strong>🦉 波波小提示：</strong>${q.hintText}
              ${q.hintVisualHTML ? `<div style="margin-top:8px">${q.hintVisualHTML}</div>` : ''}
            </div>
          ` : ''}
          <div class="btn-row" style="margin-top:18px">
            ${q.options.map(opt => `
              <button type="button" class="choice-btn" data-adv-ans="${opt}" ${locked ? 'disabled' : ''}>${opt}</button>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    const quitBtn = document.querySelector('#adv-quit');
    if (quitBtn) quitBtn.onclick = () => { IslandSFX.tap(); run = null; render(); };
    const speakBtn = document.querySelector('#adv-speak');
    if (speakBtn) speakBtn.onclick = () => IslandVoice.say(q.speakText);
    const hintBtn = document.querySelector('#adv-hint');
    if (hintBtn) {
      hintBtn.onclick = () => {
        IslandSFX.pop();
        run.showHint = true;
        render();
        IslandVoice.say('小提示來囉！看看畫面上的圖案，一起數一數就能找到答案！', { key: 'hint_open' });
      };
    }

    document.querySelectorAll('[data-adv-ans]').forEach(btn => {
      btn.onclick = () => {
        if (run.locked) return;
        IslandState.recordTry(q.topic, q.mulFactor);
        const val = btn.dataset.advAns;
        if (val === q.answer) {
          run.locked = true;
          run.attackAnim = true;
          btn.classList.add('correct');
          IslandState.recordWin(q.topic, { coins: 4, fruits: 1, mulFactor: q.mulFactor });
          MathIsland.updateHUD();
          IslandSFX.win();

          setTimeout(() => {
            if (!run) return;
            run.attackAnim = false;
            run.idx += 1;
            run.showHint = false;
            run.locked = false;
            if (run.idx >= run.questions.length) {
              const stars = run.mistakes === 0 ? 3 : run.mistakes <= 2 ? 2 : 1;
              run.finished = true;
              run.result = IslandState.completeStage(run.stage.id, stars, { isBoss: run.stage.isBoss });
              MathIsland.updateHUD();
              IslandSFX.chest();
              MathIsland.launchConfetti();
              render();
              IslandVoice.say(
                run.stage.isBoss ? '太神啦！你成功打敗魔王，獲得神秘獎勵囉！' : '耶！恭喜你闖關成功！下一關已經打開囉，好厲害喔！',
                { key: run.stage.isBoss ? 'boss_clear' : 'stage_clear' }
              );
            } else {
              render();
              IslandVoice.praise(false);
            }
          }, 520);
        } else {
          run.mistakes += 1;
          run.showHint = true;
          IslandSFX.oops();
          IslandState.resetStreak();
          btn.classList.add('wrong');
          render();
          IslandVoice.retry();
        }
      };
    });
  }

  function render() {
    if (run) renderBattle();
    else renderMap();
  }

  return {
    STAGES,
    WORLDS,
    render,
    startStage,
    exitRun: () => { run = null; },
    getRun: () => run
  };
})();
