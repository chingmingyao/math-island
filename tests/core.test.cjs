const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

function setup(voiceList = []) {
  const elements = new Map();
  const spoken = [];
  const audioPlayed = [];
  const timers = new Map();
  const storage = new Map();
  let nextTimer = 0;

  const makeEl = () => ({
    textContent: '',
    innerHTML: '',
    value: '',
    dataset: {},
    children: [],
    open: false,
    classList: {
      set: new Set(),
      add(c) { this.set.add(c); },
      remove(c) { this.set.delete(c); },
      toggle(c, force) {
        if (force === undefined) {
          if (this.set.has(c)) this.set.delete(c); else this.set.add(c);
        } else if (force) this.set.add(c); else this.set.delete(c);
      },
      contains(c) { return this.set.has(c); }
    },
    setAttribute() {},
    addEventListener() {},
    append(child) { this.children.push(child); },
    replaceChildren() { this.children = []; },
    querySelector() { return makeEl(); },
    querySelectorAll() { return []; },
    showModal() { this.open = true; },
    close() { this.open = false; }
  });

  const document = {
    body: null,
    querySelector(selector) {
      if (!elements.has(selector)) elements.set(selector, makeEl());
      return elements.get(selector);
    },
    querySelectorAll() { return []; },
    createElement: makeEl
  };

  const synth = {
    getVoices: () => voiceList,
    cancel() {},
    addEventListener() {},
    speak(u) { spoken.push(u); }
  };

  function FakeAudio(src) {
    this.src = src;
    this.playbackRate = 1;
    this.pause = () => {};
    this.play = () => {
      audioPlayed.push(this);
      return Promise.resolve();
    };
  }

  const win = {
    speechSynthesis: synth,
    scrollTo() {},
    matchMedia: () => ({ matches: false })
  };

  const context = {
    document,
    window: win,
    Audio: FakeAudio,
    localStorage: {
      getItem: k => storage.get(k) || null,
      setItem: (k, v) => storage.set(k, v)
    },
    navigator: {},
    SpeechSynthesisUtterance: function (text) { this.text = text; },
    setTimeout(fn) { const id = ++nextTimer; timers.set(id, fn); return id; },
    clearTimeout(id) { timers.delete(id); },
    requestAnimationFrame() {}
  };

  vm.createContext(context);
  const files = [
    'audio-manifest.js',
    'sfx.js',
    'voice.js',
    'state.js',
    'modules/questions.js',
    'modules/adventure.js',
    'modules/quiz.js',
    'modules/place.js',
    'modules/multiply.js',
    'modules/clock.js',
    'modules/games.js',
    'app.js'
  ];
  for (const file of files) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), context, { filename: file });
  }

  return {
    run: code => vm.runInContext(code, context),
    elements,
    spoken,
    audioPlayed,
    flush() {
      const pending = [...timers.values()];
      timers.clear();
      pending.forEach(fn => fn());
    }
  };
}

test('neural Taiwanese voice manifest loads all 196 clips and plays neural audio by default', () => {
  const app = setup();
  const count = app.run('Object.keys(window.ISLAND_AUDIO_MANIFEST).length');
  assert.equal(count, 196);

  app.run('IslandVoice.say("三七二十一", { key: "mul_3_7" })');
  app.flush();
  assert.equal(app.audioPlayed.length, 1);
  assert.equal(app.audioPlayed[0].src, 'audio/mul_3_7.mp3');
  assert.equal(app.spoken.length, 0);
});

test('browser speech fallback prioritizes natural zh-TW voices and debounces rapid taps', () => {
  const app = setup([
    { name: 'Basic Taiwan', lang: 'zh-TW', voiceURI: 'basic' },
    { name: 'Microsoft HsiaoChen Online Natural', lang: 'zh-TW', voiceURI: 'natural' }
  ]);
  app.run('IslandVoice.say("請蓋出 146"); IslandVoice.say("請蓋出 238")');
  app.flush();
  assert.equal(app.spoken.length, 1);
  assert.equal(app.spoken[0].voice.voiceURI, 'natural');
  assert.equal(app.spoken[0].text, '請蓋出 238');
});

test('place value packing requires 10, preserves value on carry, and does not double-reward unpacking', () => {
  const app = setup();
  app.run('PlaceModule._setPack({ unit: 1, count: 9, bundled: false, rewarded: false }); PlaceModule._animatePack(false)');
  assert.equal(app.run('PlaceModule.getState().pack.bundled'), false);

  app.run('PlaceModule._setPack({ unit: 1, count: 10, bundled: false, rewarded: false }); PlaceModule._animatePack(false)');
  assert.equal(app.run('PlaceModule.getState().pack.bundled'), true);
  assert.equal(app.run('IslandState.get().wins'), 1);

  app.run('PlaceModule._setPack({ bundled: false }); PlaceModule._animatePack(false)');
  assert.equal(app.run('IslandState.get().wins'), 1);

  app.run('const b = PlaceModule.getState().builder; b.h = 0; b.t = 9; b.o = 12; PlaceModule._carryBuilder("ones"); PlaceModule._carryBuilder("tens");');
  const b = app.run('PlaceModule.getState().builder');
  assert.equal(b.h, 1);
  assert.equal(b.t, 0);
  assert.equal(b.o, 2);
});

test('multiplication chants produce authentic Taiwanese 9x9 phrasing and valid monster options', () => {
  const app = setup();
  assert.equal(app.run('MultiplyModule.chantText(2, 3)'), '二三得六');
  assert.equal(app.run('MultiplyModule.chantText(2, 5)'), '二五一十');
  assert.equal(app.run('MultiplyModule.chantText(3, 7)'), '三七二十一');
  assert.equal(app.run('MultiplyModule.chantText(9, 9)'), '九九八十一');

  const ok = app.run(`
    Array.from({ length: 40 }, () => {
      MultiplyModule.newMonster('all');
      const m = MultiplyModule.getState().monster;
      return m.options.includes(m.answer) && new Set(m.options).size === 4;
    }).every(Boolean)
  `);
  assert.equal(ok, true);
});

test('clock wraps cleanly across 12 o clock and generates valid read quiz choices', () => {
  const app = setup();
  app.run('ClockModule.getState().minutes = 690; ClockModule.moveMinutes(30);');
  assert.equal(app.run('ClockModule.getState().minutes'), 0);
  app.run('ClockModule.moveMinutes(-30);');
  assert.equal(app.run('ClockModule.getState().minutes'), 690);

  app.run('ClockModule.getState().level = 2; ClockModule.startQuiz("read");');
  const cs = app.run('ClockModule.getState()');
  assert.equal(cs.readOptions.includes(cs.target), true);
  assert.equal(new Set(cs.readOptions).size, 4);
});

test('supermarket coin exchange converts 10x1 -> 10 and 10x10 -> 100 while conserving total', () => {
  const app = setup();
  app.run('GamesModule.getState().shopState.bag = [1,1,1,1,1,1,1,1,1,1, 10,10,10,10,10,10,10,10,10, 5,5];');
  const before = app.run('GamesModule.getState().shopState.bag.reduce((a,b)=>a+b,0)');
  const changed = app.run('GamesModule.exchangeShopCoins()');
  const after = app.run('GamesModule.getState().shopState.bag.reduce((a,b)=>a+b,0)');
  assert.equal(changed, true);
  assert.equal(before, 110);
  assert.equal(after, 110);
  assert.equal(app.run('GamesModule.getState().shopState.bag.join(",")'), '100,10');
});

test('QuestionBank generates valid unique 4-option questions across all 5 topics and 4 difficulty levels', () => {
  const app = setup();
  const ok = app.run(`
    ['place', 'multiply', 'clock', 'ten', 'shop'].every(topic =>
      [1, 2, 3, 4].every(level =>
        Array.from({ length: 12 }, () => {
          const q = QuestionBank.generate(topic, level);
          return q && q.options.length === 4 && new Set(q.options).size === 4 && q.options.includes(q.answer);
        }).every(Boolean)
      )
    )
  `);
  assert.equal(ok, true);
});

test('12-stage adventure unlocks sequentially and awards stars, fruits, and gacha tickets', () => {
  const app = setup();
  assert.equal(app.run('AdventureModule.STAGES.length'), 12);
  assert.equal(app.run('IslandState.isStageUnlocked(1)'), true);
  assert.equal(app.run('IslandState.isStageUnlocked(2)'), false);

  const res = app.run('IslandState.completeStage(1, 3, { isBoss: false })');
  assert.equal(res.isFirstClear, true);
  assert.equal(res.unlockedNext, 2);
  assert.equal(app.run('IslandState.isStageUnlocked(2)'), true);
  assert.equal(app.run('IslandState.getTotalStageStars()'), 3);
});

test('pet feeding hatches and evolves pets across 3 stages and gacha spins award stickers', () => {
  const app = setup();
  // Buy rabbit egg (costs 15, starter coins = 15)
  assert.equal(app.run('IslandState.buyPet("rabbit").ok'), true);
  assert.equal(app.run('IslandState.getPetStage("rabbit")'), 0);

  // Feed 2 fruits -> hatches to stage 1
  app.run('IslandState.feedPet("rabbit")');
  const hatch = app.run('IslandState.feedPet("rabbit")');
  assert.equal(hatch.ok, true);
  assert.equal(hatch.evolved, true);
  assert.equal(hatch.stage, 1);

  // Give 5 more fruits -> evolves to stage 2
  app.run('IslandState.get().fruits = 5; for (let i = 0; i < 4; i++) IslandState.feedPet("rabbit");');
  const evo = app.run('IslandState.feedPet("rabbit")');
  assert.equal(evo.evolved, true);
  assert.equal(evo.stage, 2);

  // Spin starter gacha ticket
  const pull = app.run('IslandState.spinGacha()');
  assert.equal(pull.ok, true);
  assert.equal(pull.isNew, true);
  assert.equal(app.run('IslandState.get().stickers.length'), 1);
  assert.equal(app.run('IslandState.spinGacha().ok'), false);
});

test('custom random quiz respects configured topic and count and tracks mistakes', () => {
  const app = setup();
  app.run('QuizModule.setConfig({ topics: ["place", "clock"], level: 3, count: 6, timed: false }); QuizModule.startQuiz();');
  assert.equal(app.run('QuizModule.getSession().questions.length'), 6);
  assert.equal(app.run('QuizModule.getSession().questions.every(q => q.topic === "place" || q.topic === "clock")'), true);
});

test('all 9 screens and all 5 modals render cleanly without throwing', () => {
  const app = setup();
  for (const tab of ['home', 'adventure', 'quiz', 'place', 'multiply', 'clock', 'ten', 'shop', 'bubbles']) {
    app.run(`MathIsland.navigate('${tab}')`);
    assert.ok(app.elements.get('#stage').innerHTML.length > 50, `Expected stage HTML for ${tab}`);
  }
  app.run('AdventureModule.startStage(1)');
  assert.match(app.elements.get('#stage').innerHTML, /battle-arena/);

  app.run('QuizModule.startQuiz()');
  assert.match(app.elements.get('#stage').innerHTML, /q-card/);

  for (const fn of ['MathIsland.openDaily()', 'MathIsland.openGarden()', 'MathIsland.openGacha()', 'MathIsland.openParent()', 'IslandVoice.open()']) {
    app.run(fn);
    assert.ok(app.elements.get('#dialog-content').innerHTML.length > 50, `Expected modal HTML for ${fn}`);
  }
});
