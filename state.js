// Persistent learning state, daily quests, island pet collection, and parent analytics.
const IslandState = (() => {
  const STORAGE_KEY = 'math-island-v2';

  const PET_CATALOG = [
    { id: 'owl', name: '波波貓頭鷹', emoji: '🦉', cost: 0, desc: '你的數學小島導遊！', home: true },
    { id: 'rabbit', name: '麻糬小白兔', emoji: '🐰', cost: 15, desc: '最喜歡數紅蘿蔔和跳數！' },
    { id: 'shiba', name: '豆豆小柴犬', emoji: '🐕', cost: 20, desc: '幫你撿回滾走的積木！' },
    { id: 'cat', name: '橘子小花貓', emoji: '🐱', cost: 25, desc: '每天準時看時鐘吃點心！' },
    { id: 'fox', name: '星星小狐狸', emoji: '🦊', cost: 30, desc: '九九乘法小天才！' },
    { id: 'panda', name: '圓圓大熊貓', emoji: '🐼', cost: 35, desc: '一次要吃 10 根竹子！' },
    { id: 'penguin', name: '波浪小企鵝', emoji: '🐧', cost: 40, desc: '最會戳海底數學泡泡！' },
    { id: 'dino', name: '積木小恐龍', emoji: '🦕', cost: 50, desc: '一口氣搬起一整片百板！' },
    { id: 'unicorn', name: '彩虹獨角獸', emoji: '🦄', cost: 65, desc: '傳說中的數學魔法神獸！' },
    { id: 'rainbow', name: '許願彩虹樹', emoji: '🌈', cost: 30, desc: '讓小島每天都是好天氣！' },
    { id: 'ferris', name: '星星摩天輪', emoji: '🎡', cost: 55, desc: '像大時鐘一樣轉呀轉！' },
    { id: 'castle', name: '百格積木堡', emoji: '🏰', cost: 80, desc: '用 100 顆積木蓋的城堡！' }
  ];

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function makeDaily(dateStr) {
    return {
      date: dateStr,
      chestClaimed: false,
      quests: [
        { id: 'place', title: '積木魔法屋：完成 2 次打包或拼數字', target: 2, progress: 0, icon: '🏠' },
        { id: 'multiply', title: '乘法果園：完成 3 題乘法挑戰', target: 3, progress: 0, icon: '🍓' },
        { id: 'clock', title: '滴答時鐘鎮：完成 2 次時鐘任務', target: 2, progress: 0, icon: '🕒' }
      ]
    };
  }

  function createDefault() {
    let legacyWins = 0;
    try {
      const legacy = JSON.parse(localStorage.getItem('math-island') || 'null');
      if (legacy && typeof legacy.wins === 'number') legacyWins = legacy.wins;
    } catch {}
    return {
      wins: legacyWins,
      stars: Math.floor(legacyWins / 2),
      coins: legacyWins * 5 + 10,
      streak: 0,
      bestStreak: 0,
      pets: ['owl'],
      daily: makeDaily(todayKey()),
      mastery: {
        place: 0,
        multiply: 0,
        clock: 0,
        ten: 0,
        shop: 0,
        bubbles: 0
      },
      mulStats: {},
      topicStats: {}
    };
  }

  let state = createDefault();
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (raw && typeof raw === 'object') {
      state = {
        ...state,
        ...raw,
        mastery: { ...state.mastery, ...(raw.mastery || {}) },
        mulStats: { ...(raw.mulStats || {}) },
        topicStats: { ...(raw.topicStats || {}) },
        pets: Array.isArray(raw.pets) && raw.pets.length ? [...new Set(['owl', ...raw.pets])] : ['owl']
      };
    }
  } catch {}

  function ensureDaily() {
    const today = todayKey();
    if (!state.daily || state.daily.date !== today) {
      state.daily = makeDaily(today);
      save();
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }

  ensureDaily();

  function recordTry(topic, mulFactor = null) {
    state.topicStats[topic] = state.topicStats[topic] || { correct: 0, tries: 0 };
    state.topicStats[topic].tries += 1;
    if (mulFactor) {
      state.mulStats[mulFactor] = state.mulStats[mulFactor] || { correct: 0, tries: 0 };
      state.mulStats[mulFactor].tries += 1;
    }
    save();
  }

  function resetStreak() {
    state.streak = 0;
    save();
  }

  function recordWin(topic, opts = {}) {
    ensureDaily();
    const coinReward = opts.coins || 5;
    state.wins += 1;
    state.stars += 1;
    state.coins += coinReward;
    state.streak += 1;
    if (state.streak > state.bestStreak) state.bestStreak = state.streak;

    if (typeof state.mastery[topic] === 'number') {
      state.mastery[topic] += 1;
    }
    state.topicStats[topic] = state.topicStats[topic] || { correct: 0, tries: 0 };
    state.topicStats[topic].correct += 1;
    if (state.topicStats[topic].tries < state.topicStats[topic].correct) {
      state.topicStats[topic].tries = state.topicStats[topic].correct;
    }
    if (opts.mulFactor) {
      state.mulStats[opts.mulFactor] = state.mulStats[opts.mulFactor] || { correct: 0, tries: 0 };
      state.mulStats[opts.mulFactor].correct += 1;
      if (state.mulStats[opts.mulFactor].tries < state.mulStats[opts.mulFactor].correct) {
        state.mulStats[opts.mulFactor].tries = state.mulStats[opts.mulFactor].correct;
      }
    }

    let questJustCompleted = false;
    const quest = state.daily.quests.find(q => q.id === topic);
    if (quest && quest.progress < quest.target) {
      quest.progress += 1;
      if (quest.progress === quest.target) {
        questJustCompleted = true;
      }
    }

    const allDailyDone = state.daily.quests.every(q => q.progress >= q.target);
    save();
    return {
      stars: state.stars,
      coins: state.coins,
      streak: state.streak,
      coinReward,
      questJustCompleted,
      allDailyDone: allDailyDone && !state.daily.chestClaimed
    };
  }

  function claimDailyChest() {
    ensureDaily();
    const allDone = state.daily.quests.every(q => q.progress >= q.target);
    if (!allDone || state.daily.chestClaimed) return false;
    state.daily.chestClaimed = true;
    state.stars += 5;
    state.coins += 30;
    save();
    return true;
  }

  function buyPet(id) {
    const item = PET_CATALOG.find(p => p.id === id);
    if (!item) return { ok: false, reason: 'not_found' };
    if (state.pets.includes(id)) return { ok: false, reason: 'owned' };
    if (state.coins < item.cost) return { ok: false, reason: 'coins' };
    state.coins -= item.cost;
    state.pets.push(id);
    save();
    return { ok: true, item };
  }

  function getZoneStars(zoneId) {
    const count = state.mastery[zoneId] || 0;
    if (count >= 12) return 3;
    if (count >= 5) return 2;
    if (count >= 1) return 1;
    return 0;
  }

  function getDailyReadyCount() {
    ensureDaily();
    const done = state.daily.quests.filter(q => q.progress >= q.target).length;
    return { done, total: state.daily.quests.length, chestReady: done === state.daily.quests.length && !state.daily.chestClaimed };
  }

  return {
    PET_CATALOG,
    get: () => state,
    save,
    recordTry,
    recordWin,
    resetStreak,
    claimDailyChest,
    buyPet,
    getZoneStars,
    getDailyReadyCount
  };
})();
