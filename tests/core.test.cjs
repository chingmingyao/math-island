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
    'modules/arcade.js',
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

test('neural Taiwanese voice manifest loads all 202 clips and plays neural audio by default', () => {
  const app = setup();
  assert.equal(app.run('Object.keys(window.ISLAND_AUDIO_MANIFEST).length'), 202);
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

test('QuestionBank generates consistent single-type 4-option questions across all 8 QTYPES and 4 levels', () => {
  const app = setup();
  const ok = app.run(`
    QuestionBank.QTYPES.every(qt =>
      [1, 2, 3, 4].every(level =>
        Array.from({ length: 12 }, () => {
          const q = QuestionBank.generate(qt.id, level);
          return q && q.qType === qt.id && q.options.length === 4 && new Set(q.options).size === 4 && q.options.includes(q.answer);
        }).every(Boolean)
      )
    )
  `);
  assert.equal(ok, true);
});

test('every Adventure stage locks strictly to ONE question type (never jumps between blocks and arithmetic)', () => {
  const app = setup();
  app.run('IslandState.toggleParentUnlockAll();');
  const ok = app.run(`
    AdventureModule.STAGES.every(s => {
      AdventureModule.startStage(s.id);
      const qs = AdventureModule.getRun().questions;
      return qs.length === s.count && qs.every(q => q.qType === s.qType);
    })
  `);
  assert.equal(ok, true);
});

test('QuizModule defaults to single-type focused rounds and grouped mode produces contiguous non-interleaved blocks', () => {
  const app = setup();
  // Default single mode -> 100% blocks_read
  app.run('QuizModule.setConfig({ mode: "single", qType: "blocks_read", level: 2, count: 8 }); QuizModule.startQuiz();');
  assert.equal(app.run('QuizModule.getSession().questions.length'), 8);
  assert.equal(app.run('QuizModule.getSession().questions.every(q => q.qType === "blocks_read")'), true);

  // Grouped mode -> contiguous blocks [blocks_read x3, clock_read x3] (never interleaved!)
  app.run('QuizModule.setConfig({ mode: "grouped", multiTypes: ["blocks_read", "clock_read"], level: 2, count: 6 }); QuizModule.startQuiz();');
  assert.equal(
    app.run('QuizModule.getSession().questions.map(q => q.qType).join(",")'),
    'blocks_read,blocks_read,blocks_read,clock_read,clock_read,clock_read'
  );
});

test('Frog Lily-Pad Leap and Magic Ice Cream games generate valid answers across all 3 focused modes each', () => {
  const app = setup();
  const frogOk = app.run(`
    ['skip', 'ten', 'mul'].every(m => {
      ArcadeModule.resetFrog(m, 5);
      ArcadeModule.renderFrog();
      const f = ArcadeModule.getState().frog;
      return f.pads.length === 3 && new Set(f.pads).size === 3 && f.pads.includes(f.answer);
    })
  `);
  assert.equal(frogOk, true);

  const creamOk = app.run(`
    ['place10', 'ten', 'mul'].every(m => {
      ArcadeModule.getState().cream.mode = m;
      ArcadeModule.newCreamOrder();
      ArcadeModule.renderIceCream();
      return document.querySelector('#stage').innerHTML.includes('icecream-truck');
    })
  `);
  assert.equal(creamOk, true);
});

test('place value packing, multiplication chants, clock wrap, coin exchange, pet evolution, and gacha all work', () => {
  const app = setup();
  // Packing & carry
  app.run('PlaceModule._setPack({ unit: 1, count: 10, bundled: false, rewarded: false }); PlaceModule._animatePack(false)');
  assert.equal(app.run('PlaceModule.getState().pack.bundled'), true);

  // Chants
  assert.equal(app.run('MultiplyModule.chantText(3, 7)'), '三七二十一');
  assert.equal(app.run('MultiplyModule.chantText(9, 9)'), '九九八十一');

  // Clock wrap
  app.run('ClockModule.getState().minutes = 690; ClockModule.moveMinutes(30);');
  assert.equal(app.run('ClockModule.getState().minutes'), 0);

  // Coin exchange
  app.run('GamesModule.getState().shopState.bag = [1,1,1,1,1,1,1,1,1,1, 10,10,10,10,10,10,10,10,10, 5,5]; GamesModule.exchangeShopCoins();');
  assert.equal(app.run('GamesModule.getState().shopState.bag.join(",")'), '100,10');

  // Pet evolution + gacha
  assert.equal(app.run('IslandState.buyPet("rabbit").ok'), true);
  app.run('IslandState.feedPet("rabbit");');
  assert.equal(app.run('IslandState.feedPet("rabbit").evolved'), true);
  assert.equal(app.run('IslandState.spinGacha().ok'), true);
});

test('all 11 screens and all 5 modals render cleanly without throwing', () => {
  const app = setup();
  for (const tab of ['home', 'adventure', 'quiz', 'frog', 'icecream', 'place', 'multiply', 'clock', 'ten', 'shop', 'bubbles']) {
    app.run(`MathIsland.navigate('${tab}')`);
    assert.ok(app.elements.get('#stage').innerHTML.length > 50, `Expected stage HTML for ${tab}`);
  }
  for (const fn of ['MathIsland.openDaily()', 'MathIsland.openGarden()', 'MathIsland.openGacha()', 'MathIsland.openParent()', 'IslandVoice.open()']) {
    app.run(fn);
    assert.ok(app.elements.get('#dialog-content').innerHTML.length > 50, `Expected modal HTML for ${fn}`);
  }
});
