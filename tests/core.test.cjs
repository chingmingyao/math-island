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

test('neural Taiwanese voice manifest loads all 179 clips and plays neural audio by default', () => {
  const app = setup();
  const count = app.run('Object.keys(window.ISLAND_AUDIO_MANIFEST).length');
  assert.equal(count, 179);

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

  // Replay or unpack+repack should not duplicate reward
  app.run('PlaceModule._setPack({ bundled: false }); PlaceModule._animatePack(false)');
  assert.equal(app.run('IslandState.get().wins'), 1);

  // Builder carry preserves exact total (10 ones -> 1 ten; 10 tens -> 1 hundred)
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

test('make-10 bubble pairs always sum to 40 across 4 pairs and daily quest chest rewards once', () => {
  const app = setup();
  const pairsOk = app.run(`
    Array.from({ length: 30 }, () => {
      GamesModule.newPairs();
      const items = GamesModule.getState().bubbleState.pairs.items;
      return items.length === 8 && items.reduce((s, x) => s + x.val, 0) === 40;
    }).every(Boolean)
  `);
  assert.equal(pairsOk, true);

  // Complete all 3 daily quests
  app.run('IslandState.recordWin("place"); IslandState.recordWin("place");');
  app.run('IslandState.recordWin("multiply"); IslandState.recordWin("multiply"); IslandState.recordWin("multiply");');
  app.run('IslandState.recordWin("clock"); IslandState.recordWin("clock");');
  assert.equal(app.run('IslandState.getDailyReadyCount().chestReady'), true);
  assert.equal(app.run('IslandState.claimDailyChest()'), true);
  assert.equal(app.run('IslandState.claimDailyChest()'), false);

  // Buy a pet with earned coins
  const res = app.run('IslandState.buyPet("rabbit")');
  assert.equal(res.ok, true);
  assert.equal(app.run('IslandState.get().pets.includes("rabbit")'), true);
});
