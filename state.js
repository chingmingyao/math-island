// Persistent learning state: 12-stage campaign, pet feeding & 3-stage evolution,
// 18-sticker gacha album, 7-day rainbow stamps, daily quests, and parent analytics.
const IslandState = (() => {
  const STORAGE_KEY = 'math-island-v2';

  const PET_CATALOG = [
    { id: 'owl', name: '波波貓頭鷹', emoji: '🦉', cost: 0, desc: '你的數學小島導遊！', stages: ['🥚 神秘小蛋', '🦉 小波波', '👑 智慧貓頭鷹王'] },
    { id: 'rabbit', name: '麻糬小白兔', emoji: '🐰', cost: 15, desc: '最喜歡數紅蘿蔔和跳數！', stages: ['🥚 紅蘿蔔蛋', '🐰 麻糬兔寶寶', '👑 月亮兔隊長'] },
    { id: 'shiba', name: '豆豆小柴犬', emoji: '🐕', cost: 20, desc: '幫你撿回滾走的積木！', stages: ['🥚 汪汪小蛋', '🐕 豆豆小柴', '👑 黃金柴犬勇者'] },
    { id: 'cat', name: '橘子小花貓', emoji: '🐱', cost: 25, desc: '每天準時看時鐘吃點心！', stages: ['🥚 喵喵小蛋', '🐱 橘子小貓', '👑 時鐘貓博士'] },
    { id: 'fox', name: '星星小狐狸', emoji: '🦊', cost: 30, desc: '九九乘法小天才！', stages: ['🥚 星光小蛋', '🦊 星星小狐', '👑 九尾乘法大師'] },
    { id: 'panda', name: '圓圓大熊貓', emoji: '🐼', cost: 35, desc: '一次要吃 10 根竹子！', stages: ['🥚 竹子小蛋', '🐼 圓圓熊貓', '👑 功夫十進位王'] },
    { id: 'penguin', name: '波浪小企鵝', emoji: '🐧', cost: 40, desc: '最會戳海底數學泡泡！', stages: ['🥚 冰晶小蛋', '🐧 波浪企鵝', '👑 海洋泡泡船長'] },
    { id: 'dino', name: '積木小恐龍', emoji: '🦕', cost: 50, desc: '一口氣搬起一整片百板！', stages: ['🥚 恐龍巨蛋', '🦕 積木小恐龍', '👑 百格暴龍王'] },
    { id: 'unicorn', name: '彩虹獨角獸', emoji: '🦄', cost: 65, desc: '傳說中的數學魔法神獸！', stages: ['🥚 彩虹神蛋', '🦄 獨角獸寶寶', '👑 傳說星河神獸'] },
    { id: 'rainbow', name: '許願彩虹樹', emoji: '🌈', cost: 30, desc: '讓小島每天都是好天氣！', stages: ['🌱 彩虹種子', '🌳 彩虹小樹', '🌈 閃亮許願大樹'] },
    { id: 'ferris', name: '星星摩天輪', emoji: '🎡', cost: 55, desc: '像大時鐘一樣轉呀轉！', stages: ['⚙️ 齒輪零件', '🎡 小摩天輪', '✨ 夢幻星空摩天輪'] },
    { id: 'castle', name: '百格積木堡', emoji: '🏰', cost: 80, desc: '用 100 顆積木蓋的城堡！', stages: ['🧱 積木地基', '🏠 積木小屋', '🏰 閃耀數學王國'] }
  ];

  // Evolution XP thresholds: Stage 0 (0..1), Stage 1 (2..6), Stage 2 (7+)
  const EVOLVE_STAGE1_XP = 2;
  const EVOLVE_STAGE2_XP = 7;

  const STICKER_CATALOG = [
    { id: 's_apple', emoji: '🍎', name: '脆脆紅蘋果', rarity: 'common' },
    { id: 's_berry', emoji: '🍓', name: '甜蜜大草莓', rarity: 'common' },
    { id: 's_bee', emoji: '🐝', name: '勤勞小蜜蜂', rarity: 'common' },
    { id: 's_butterfly', emoji: '🦋', name: '藍閃蝶', rarity: 'common' },
    { id: 's_sunflower', emoji: '🌻', name: '陽光向日葵', rarity: 'common' },
    { id: 's_train', emoji: '🚂', name: '數字小火車', rarity: 'common' },
    { id: 's_balloon', emoji: '🎈', name: '飛高高氣球', rarity: 'common' },
    { id: 's_donut', emoji: '🍩', name: '甜甜圈圈', rarity: 'common' },
    { id: 's_cupcake', emoji: '🧁', name: '奶油杯子蛋糕', rarity: 'common' },
    { id: 's_boat', emoji: '⛵', name: '探險小帆船', rarity: 'common' },
    { id: 's_rocket', emoji: '🚀', name: '光速星際火箭', rarity: 'rare' },
    { id: 's_trex', emoji: '🦖', name: '積木霸王龍', rarity: 'rare' },
    { id: 's_fairy', emoji: '🧚', name: '九九乘法精靈', rarity: 'rare' },
    { id: 's_ferris', emoji: '🎡', name: '彩虹摩天輪', rarity: 'rare' },
    { id: 's_whale', emoji: '🐳', name: '深海泡泡鯨', rarity: 'rare' },
    { id: 's_unicorn', emoji: '🦄', name: '鑽石獨角獸', rarity: 'legend' },
    { id: 's_dragon', emoji: '🐉', name: '黃金數學神龍', rarity: 'legend' },
    { id: 's_crown', emoji: '🏆', name: '傳說數學皇冠', rarity: 'legend' }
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
      coins: legacyWins * 5 + 15,
      fruits: 3,      // 🍎 Energy fruits to feed & evolve pets
      tickets: 1,     // 🎟️ Gacha tickets (start with 1 free pull!)
      streak: 0,
      bestStreak: 0,
      pets: ['owl'],
      petXP: { owl: EVOLVE_STAGE1_XP }, // starter owl starts hatched!
      activePet: 'owl',
      stickers: [],
      stamps: { dates: [], bonus3Claimed: false, bonus7Claimed: false },
      stages: {
        unlockedStage: 1,
        starsByStage: {},
        allUnlockedByParent: false
      },
      daily: makeDaily(todayKey()),
      mastery: {
        adventure: 0,
        quiz: 0,
        frog: 0,
        icecream: 0,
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
        fruits: typeof raw.fruits === 'number' ? raw.fruits : 3,
        tickets: typeof raw.tickets === 'number' ? raw.tickets : 1,
        petXP: { owl: EVOLVE_STAGE1_XP, ...(raw.petXP || {}) },
        activePet: raw.activePet || 'owl',
        stickers: Array.isArray(raw.stickers) ? [...new Set(raw.stickers)] : [],
        stamps: { dates: [], bonus3Claimed: false, bonus7Claimed: false, ...(raw.stamps || {}) },
        stages: {
          unlockedStage: 1,
          starsByStage: {},
          allUnlockedByParent: false,
          ...(raw.stages || {})
        },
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

  function stampTodayIfNeeded() {
    const today = todayKey();
    if (!state.stamps.dates.includes(today)) {
      state.stamps.dates.push(today);
      if (state.stamps.dates.length > 7) {
        state.stamps.dates = state.stamps.dates.slice(-7);
        state.stamps.bonus3Claimed = false;
        state.stamps.bonus7Claimed = false;
      }
      let bonus = null;
      if (state.stamps.dates.length >= 3 && !state.stamps.bonus3Claimed) {
        state.stamps.bonus3Claimed = true;
        state.coins += 20;
        state.tickets += 1;
        bonus = '3天彩虹印章禮包（🪙+20・🎟️+1）';
      } else if (state.stamps.dates.length >= 7 && !state.stamps.bonus7Claimed) {
        state.stamps.bonus7Claimed = true;
        state.coins += 50;
        state.fruits += 5;
        state.tickets += 2;
        bonus = '7天超級彩虹禮包（🪙+50・🍎+5・🎟️+2）';
      }
      save();
      return { stamped: true, count: state.stamps.dates.length, bonus };
    }
    return { stamped: false, count: state.stamps.dates.length, bonus: null };
  }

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
    const fruitReward = opts.fruits !== undefined ? opts.fruits : 1;
    const prevStarBucket = Math.floor(state.stars / 5);

    state.wins += 1;
    state.stars += 1;
    state.coins += coinReward;
    state.fruits += fruitReward;
    state.streak += 1;
    if (state.streak > state.bestStreak) state.bestStreak = state.streak;

    let earnedTicket = false;
    if (Math.floor(state.stars / 5) > prevStarBucket) {
      state.tickets += 1;
      earnedTicket = true;
    }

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
      if (quest.progress === quest.target) questJustCompleted = true;
    }

    const stampRes = stampTodayIfNeeded();
    const allDailyDone = state.daily.quests.every(q => q.progress >= q.target);
    save();
    return {
      stars: state.stars,
      coins: state.coins,
      fruits: state.fruits,
      tickets: state.tickets,
      streak: state.streak,
      coinReward,
      fruitReward,
      earnedTicket,
      stampRes,
      questJustCompleted,
      allDailyDone: allDailyDone && !state.daily.chestClaimed
    };
  }

  function completeStage(stageId, starsEarned, opts = {}) {
    const prev = state.stages.starsByStage[stageId] || 0;
    const clampedStars = Math.max(1, Math.min(3, starsEarned));
    const isFirstClear = prev === 0;
    state.stages.starsByStage[stageId] = Math.max(prev, clampedStars);
    if (stageId >= state.stages.unlockedStage && stageId < 12) {
      state.stages.unlockedStage = stageId + 1;
    }
    const coinBonus = isFirstClear ? (opts.isBoss ? 30 : 15) : 8;
    const fruitBonus = isFirstClear ? (opts.isBoss ? 4 : 2) : 1;
    const ticketBonus = isFirstClear ? 1 : (opts.isBoss ? 1 : 0);
    state.coins += coinBonus;
    state.fruits += fruitBonus;
    state.tickets += ticketBonus;
    state.stars += Math.max(0, clampedStars - prev);
    state.mastery.adventure = (state.mastery.adventure || 0) + 1;
    stampTodayIfNeeded();
    save();
    return {
      isFirstClear,
      starsEarned: clampedStars,
      unlockedNext: isFirstClear && stageId < 12 ? stageId + 1 : null,
      coinBonus,
      fruitBonus,
      ticketBonus
    };
  }

  function toggleParentUnlockAll() {
    state.stages.allUnlockedByParent = !state.stages.allUnlockedByParent;
    save();
    return state.stages.allUnlockedByParent;
  }

  function isStageUnlocked(stageId) {
    return state.stages.allUnlockedByParent || stageId <= state.stages.unlockedStage;
  }

  function getPetStage(petId) {
    const xp = state.petXP[petId] || 0;
    if (xp >= EVOLVE_STAGE2_XP) return 2;
    if (xp >= EVOLVE_STAGE1_XP) return 1;
    return 0;
  }

  function feedPet(petId) {
    if (!state.pets.includes(petId)) return { ok: false, reason: 'not_owned' };
    if (state.fruits < 1) return { ok: false, reason: 'no_fruits' };
    const beforeStage = getPetStage(petId);
    state.fruits -= 1;
    state.petXP[petId] = (state.petXP[petId] || 0) + 1;
    const afterStage = getPetStage(petId);
    state.activePet = petId;
    save();
    const pet = PET_CATALOG.find(p => p.id === petId);
    return {
      ok: true,
      evolved: afterStage > beforeStage,
      stage: afterStage,
      xp: state.petXP[petId],
      pet
    };
  }

  function setActivePet(petId) {
    if (!state.pets.includes(petId)) return false;
    state.activePet = petId;
    save();
    return true;
  }

  function spinGacha() {
    if (state.tickets < 1) return { ok: false, reason: 'no_tickets' };
    state.tickets -= 1;
    // Weighted rarity: 58% common, 30% rare, 12% legend (favoring unowned stickers!)
    const roll = Math.random();
    const targetRarity = roll < 0.12 ? 'legend' : roll < 0.42 ? 'rare' : 'common';
    const pool = STICKER_CATALOG.filter(s => s.rarity === targetRarity);
    const unowned = pool.filter(s => !state.stickers.includes(s.id));
    const pickFrom = unowned.length ? unowned : pool;
    const sticker = pickFrom[Math.floor(Math.random() * pickFrom.length)];
    const isNew = !state.stickers.includes(sticker.id);
    if (isNew) {
      state.stickers.push(sticker.id);
    } else {
      state.coins += 10;
      state.fruits += 1;
    }
    save();
    return { ok: true, sticker, isNew };
  }

  function claimDailyChest() {
    ensureDaily();
    const allDone = state.daily.quests.every(q => q.progress >= q.target);
    if (!allDone || state.daily.chestClaimed) return false;
    state.daily.chestClaimed = true;
    state.stars += 5;
    state.coins += 30;
    state.fruits += 3;
    state.tickets += 1;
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
    state.petXP[id] = 0; // Starts as a cute egg ready to feed & hatch!
    state.activePet = id;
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

  function getTotalStageStars() {
    return Object.values(state.stages.starsByStage || {}).reduce((s, v) => s + v, 0);
  }

  function getDailyReadyCount() {
    ensureDaily();
    const done = state.daily.quests.filter(q => q.progress >= q.target).length;
    return { done, total: state.daily.quests.length, chestReady: done === state.daily.quests.length && !state.daily.chestClaimed };
  }

  return {
    PET_CATALOG,
    STICKER_CATALOG,
    EVOLVE_STAGE1_XP,
    EVOLVE_STAGE2_XP,
    get: () => state,
    save,
    recordTry,
    recordWin,
    resetStreak,
    completeStage,
    isStageUnlocked,
    toggleParentUnlockAll,
    getTotalStageStars,
    getPetStage,
    feedPet,
    setActivePet,
    spinGacha,
    claimDailyChest,
    buyPet,
    getZoneStars,
    getDailyReadyCount
  };
})();
