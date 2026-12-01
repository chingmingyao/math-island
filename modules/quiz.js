// Module 6: 🎲 隨機出題挑戰機 — 自選主題（可複選）、4段難易度、題數設定、圖像提示與錯題重練
const QuizModule = (() => {
  const TOPICS = [
    { id: 'place', icon: '🏠', label: '十與百進位' },
    { id: 'multiply', icon: '🍓', label: '九九乘法' },
    { id: 'clock', icon: '🕒', label: '滴答時鐘' },
    { id: 'ten', icon: '🚀', label: '湊十與加減' },
    { id: 'shop', icon: '🛒', label: '台灣錢幣' }
  ];

  const DIFFICULTIES = [
    { id: 1, stars: '⭐', name: '幼幼啟蒙', desc: '10以內湊十、2/5乘法、整點時鐘、小額錢幣' },
    { id: 2, stars: '⭐⭐', name: '小小探險家', desc: '20進位加法、100位值、2~5/10乘法、整點與半點' },
    { id: 3, stars: '⭐⭐⭐', name: '數學小高手', desc: '百進位讀數、完整九九乘法、5分鐘時鐘、百元錢幣' },
    { id: 4, stars: '👑', name: '超級大挑戰', desc: '滿百進位、乘法反推填空、經過時間、找錢應用' }
  ];

  let config = {
    topics: ['place', 'multiply', 'clock'],
    level: 2,
    count: 10, // 5 | 10 | 15 | 0 (infinite)
    timed: false
  };

  let session = null;

  function startQuiz(customQuestions = null) {
    const isInfinite = !customQuestions && config.count === 0;
    const questions = customQuestions
      ? customQuestions
      : QuestionBank.generateBatch(config.topics, config.level, isInfinite ? 1 : config.count);

    session = {
      questions,
      isInfinite,
      idx: 0,
      correctCount: 0,
      answeredCount: 0,
      wrongItems: [],
      showHint: false,
      locked: false,
      finished: false,
      startedAt: Date.now(),
      elapsedSec: 0,
      hadMistakeOnCurrent: false
    };
    IslandSFX.tap();
    render();
    IslandVoice.say(
      customQuestions ? '我們把剛剛差一點的題目再玩一次，這次一定全對！' : '隨機大挑戰開始！加油加油，慢慢看題目喔！',
      { key: customQuestions ? 'quiz_retry_wrong' : 'quiz_go' }
    );
  }

  function renderSetup() {
    const stage = document.querySelector('#stage');
    if (!stage) return;

    stage.innerHTML = `
      <div class="game-panel">
        <div class="game-header">
          <div>
            <h2>🎲 隨機出題挑戰機 · 自訂難易度</h2>
            <p>爸爸媽媽或小朋友可以自由勾選想練的主題與星級難度，系統每次都會出全新隨機題目！</p>
          </div>
        </div>

        ${MathIsland.coachBar(
          '選好想玩的主題和難易度，按「開始隨機挑戰」就能馬上動動腦賺果實與扭蛋券！',
          () => IslandVoice.say('歡迎來到隨機出題挑戰機！選好主題和難易度，馬上開始動動腦吧！', { key: 'intro_quiz' })
        )}

        <div class="quiz-setup-section">
          <h3>① 選擇練習主題（可複選，至少選 1 個）</h3>
          <div class="topic-toggle-grid">
            ${TOPICS.map(t => {
              const active = config.topics.includes(t.id);
              return `
                <button type="button" class="topic-chip ${active ? 'active' : ''}" data-qtopic="${t.id}">
                  <span class="topic-chip-icon">${t.icon}</span>
                  <strong>${t.label}</strong>
                  <small>${active ? '✓ 已選擇' : '點我加入'}</small>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <div class="quiz-setup-section">
          <h3>② 設定難易度</h3>
          <div class="diff-grid">
            ${DIFFICULTIES.map(d => `
              <button type="button" class="diff-card ${config.level === d.id ? 'active' : ''}" data-qdiff="${d.id}">
                <div class="diff-stars">${d.stars}</div>
                <strong>${d.name}</strong>
                <small>${d.desc}</small>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="quiz-setup-section">
          <h3>③ 題目數量與節奏</h3>
          <div class="btn-row" style="justify-content:flex-start;margin:8px 0">
            ${[
              { n: 5, label: '🌱 5 題（輕鬆暖身）' },
              { n: 10, label: '⭐ 10 題（標準挑戰）' },
              { n: 15, label: '🔥 15 題（高手馬拉松）' },
              { n: 0, label: '♾️ 無限隨機練習' }
            ].map(c => `
              <button type="button" class="btn btn-sm ${config.count === c.n ? 'btn-sky' : ''}" data-qcount="${c.n}">${c.label}</button>
            `).join('')}
          </div>
          <div class="btn-row" style="justify-content:flex-start;margin:10px 0 0">
            <button type="button" class="btn btn-sm ${!config.timed ? 'btn-green' : ''}" data-qtimed="0">🐢 輕鬆無計時（推薦 6 歲）</button>
            <button type="button" class="btn btn-sm ${config.timed ? 'btn-amber' : ''}" data-qtimed="1">⏱️ 記錄作答時間</button>
          </div>
        </div>

        <div class="btn-row" style="margin-top:24px">
          <button type="button" id="quiz-start-btn" class="btn btn-green btn-lg">🚀 產生隨機題目，開始作答！</button>
        </div>
      </div>
    `;

    document.querySelectorAll('[data-qtopic]').forEach(btn => {
      btn.onclick = () => {
        IslandSFX.tap();
        const id = btn.dataset.qtopic;
        if (config.topics.includes(id)) {
          if (config.topics.length === 1) {
            MathIsland.toast('至少要保留 1 個主題喔！');
            return;
          }
          config.topics = config.topics.filter(x => x !== id);
        } else {
          config.topics = [...config.topics, id];
        }
        render();
      };
    });

    document.querySelectorAll('[data-qdiff]').forEach(btn => {
      btn.onclick = () => {
        IslandSFX.tap();
        config.level = Number(btn.dataset.qdiff);
        render();
      };
    });

    document.querySelectorAll('[data-qcount]').forEach(btn => {
      btn.onclick = () => {
        IslandSFX.tap();
        config.count = Number(btn.dataset.qcount);
        render();
      };
    });

    document.querySelectorAll('[data-qtimed]').forEach(btn => {
      btn.onclick = () => {
        IslandSFX.tap();
        config.timed = btn.dataset.qtimed === '1';
        render();
      };
    });

    const startBtn = document.querySelector('#quiz-start-btn');
    if (startBtn) startBtn.onclick = () => startQuiz();
  }

  function renderReport() {
    const stage = document.querySelector('#stage');
    if (!stage || !session) return;
    const total = Math.max(1, session.answeredCount);
    const pct = Math.round((session.correctCount / total) * 100);
    const stars = pct >= 95 ? 3 : pct >= 70 ? 2 : 1;
    const diffInfo = DIFFICULTIES.find(d => d.id === config.level);

    stage.innerHTML = `
      <div class="game-panel celebrate">
        <div class="stage-clear-card">
          <div class="clear-trophy">${pct === 100 ? '🏆' : '🌟'}</div>
          <h2>${pct === 100 ? '滿分一百分！數學小天才！' : '隨機挑戰完成！'}</h2>
          <p class="clear-stage-name">難度：${diffInfo.stars} ${diffInfo.name} · 一次答對 ${session.correctCount} / ${total} 題（${pct}%）${config.timed ? ` · 用時 ${session.elapsedSec} 秒` : ''}</p>
          <div class="clear-stars">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>

          ${session.wrongItems.length ? `
            <div class="wrong-review-box">
              <h4>🦉 溫柔複習小筆記（剛剛差一點的 ${session.wrongItems.length} 題）：</h4>
              <ul>
                ${session.wrongItems.map(w => `<li><strong>${w.tag}</strong>：${w.prompt} → 正解 <strong>${w.answer}</strong></li>`).join('')}
              </ul>
            </div>
          ` : '<p style="font-weight:800;color:#27ae60">✨ 全部題目都一次就答對，零失誤超厲害！</p>'}

          <div class="btn-row" style="margin-top:20px">
            ${session.wrongItems.length ? '<button type="button" id="quiz-retry-wrong" class="btn btn-amber btn-lg">🔁 只重練錯題（變熟練！）</button>' : ''}
            <button type="button" id="quiz-again" class="btn btn-green btn-lg">🎲 再產生一組全新隨機題！</button>
            <button type="button" id="quiz-back-setup" class="btn btn-sky">⚙️ 重新調整主題與難度</button>
          </div>
        </div>
      </div>
    `;

    const retryBtn = document.querySelector('#quiz-retry-wrong');
    if (retryBtn) retryBtn.onclick = () => startQuiz([...session.wrongItems]);
    const againBtn = document.querySelector('#quiz-again');
    if (againBtn) againBtn.onclick = () => startQuiz();
    const backBtn = document.querySelector('#quiz-back-setup');
    if (backBtn) backBtn.onclick = () => { session = null; render(); };
  }

  function renderActive() {
    const stage = document.querySelector('#stage');
    if (!stage || !session) return;
    if (session.finished) {
      renderReport();
      return;
    }

    const q = session.questions[session.idx];
    const diffInfo = DIFFICULTIES.find(d => d.id === config.level);
    const totalLabel = session.isInfinite ? `第 ${session.answeredCount + 1} 題（無限模式）` : `第 ${session.idx + 1} / ${session.questions.length} 題`;

    stage.innerHTML = `
      <div class="game-panel">
        <div class="game-header">
          <div>
            <h2>🎲 隨機出題挑戰 · ${diffInfo.stars} ${diffInfo.name}</h2>
            <p>${totalLabel} · 一次答對 ${session.correctCount} 題</p>
          </div>
          <div style="display:flex;gap:8px">
            ${session.isInfinite && session.answeredCount > 0 ? '<button type="button" id="quiz-finish-inf" class="btn btn-sm btn-green">✓ 結束看成績</button>' : ''}
            <button type="button" id="quiz-exit" class="btn btn-sm">⚙️ 換難度</button>
          </div>
        </div>

        ${!session.isInfinite ? `
          <div class="quest-bar" style="height:14px;margin-bottom:16px">
            <i style="width:${Math.round((session.idx / session.questions.length) * 100)}%"></i>
          </div>
        ` : ''}

        <div class="q-card">
          <div class="q-card-top">
            <span class="q-tag">${q.tag}</span>
            <div style="display:flex;gap:8px">
              <button type="button" id="quiz-speak" class="btn btn-sm btn-sky">🔊 念題目</button>
              <button type="button" id="quiz-hint" class="btn btn-sm btn-sun">💡 看提示</button>
            </div>
          </div>
          <h3 class="q-prompt">${q.prompt}</h3>
          <div class="q-visual">${q.visualHTML}</div>
          ${session.showHint ? `
            <div class="q-hint-box">
              <strong>🦉 波波小提示：</strong>${q.hintText}
              ${q.hintVisualHTML ? `<div style="margin-top:8px">${q.hintVisualHTML}</div>` : ''}
            </div>
          ` : ''}
          <div class="btn-row" style="margin-top:18px">
            ${q.options.map(opt => `
              <button type="button" class="choice-btn" data-qans="${opt}" ${session.locked ? 'disabled' : ''}>${opt}</button>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    const exitBtn = document.querySelector('#quiz-exit');
    if (exitBtn) exitBtn.onclick = () => { IslandSFX.tap(); session = null; render(); };
    const finBtn = document.querySelector('#quiz-finish-inf');
    if (finBtn) {
      finBtn.onclick = () => {
        session.elapsedSec = Math.max(1, Math.round((Date.now() - session.startedAt) / 1000));
        session.finished = true;
        render();
      };
    }
    const speakBtn = document.querySelector('#quiz-speak');
    if (speakBtn) speakBtn.onclick = () => IslandVoice.say(q.speakText);
    const hintBtn = document.querySelector('#quiz-hint');
    if (hintBtn) {
      hintBtn.onclick = () => {
        IslandSFX.pop();
        session.showHint = true;
        render();
        IslandVoice.say('小提示來囉！看看畫面上的圖案，一起數一數就能找到答案！', { key: 'hint_open' });
      };
    }

    document.querySelectorAll('[data-qans]').forEach(btn => {
      btn.onclick = () => {
        if (session.locked) return;
        IslandState.recordTry(q.topic, q.mulFactor);
        const val = btn.dataset.qans;
        if (val === q.answer) {
          session.locked = true;
          btn.classList.add('correct');
          session.answeredCount += 1;
          if (!session.hadMistakeOnCurrent) session.correctCount += 1;
          IslandState.recordWin(q.topic, { coins: 4 + config.level, fruits: 1, mulFactor: q.mulFactor });
          MathIsland.updateHUD();
          IslandSFX.win();

          setTimeout(() => {
            if (!session) return;
            session.showHint = false;
            session.locked = false;
            session.hadMistakeOnCurrent = false;

            if (session.isInfinite) {
              const nextTopic = config.topics[session.answeredCount % config.topics.length];
              session.questions = [QuestionBank.generate(nextTopic, config.level)];
              session.idx = 0;
              render();
              IslandVoice.praise(false);
            } else {
              session.idx += 1;
              if (session.idx >= session.questions.length) {
                session.elapsedSec = Math.max(1, Math.round((Date.now() - session.startedAt) / 1000));
                session.finished = true;
                // Completion bonus: +1 gacha ticket + bonus coins!
                const st = IslandState.get();
                st.tickets += 1;
                st.coins += 10;
                st.mastery.quiz = (st.mastery.quiz || 0) + 1;
                IslandState.save();
                MathIsland.updateHUD();
                IslandSFX.chest();
                MathIsland.launchConfetti();
                render();
                const isPerfect = session.correctCount === session.answeredCount;
                IslandVoice.say(
                  isPerfect ? '滿分一百分！你簡直是超級數學小天才！' : '挑戰完成！你做得非常棒，我們來看看今天的成績單吧！',
                  { key: isPerfect ? 'quiz_perfect' : 'quiz_done' }
                );
              } else {
                render();
                IslandVoice.praise(false);
              }
            }
          }, 480);
        } else {
          if (!session.hadMistakeOnCurrent) {
            session.hadMistakeOnCurrent = true;
            session.wrongItems.push(q);
          }
          session.showHint = true;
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
    if (session) renderActive();
    else renderSetup();
  }

  return {
    TOPICS,
    DIFFICULTIES,
    render,
    startQuiz,
    setConfig: partial => { config = { ...config, ...partial }; },
    getConfig: () => ({ ...config }),
    getSession: () => session
  };
})();
