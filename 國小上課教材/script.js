// ── 故事動物揭曉互動 ──
function revealMysteryAnimal(container, animalName) {
  if (!container) return;
  const slide = container.closest('.slide');
  container.innerHTML = '<span class="revealed-animal-tag animate-pop" style="font-weight:bold; color:var(--gold); padding:2px 8px; border:2px solid var(--gold); border-radius:12px; background:rgba(255,204,0,0.15);">' + animalName + '</span>';
  if (slide) {
    if (slide.classList.contains('crow-mystery-reveal-slide')) {
      slide.classList.add('crow-names-revealed');
    }
    slide.querySelectorAll('.same-animal-text').forEach(el => {
      el.textContent = animalName.replace(/[^\u4e00-\u9fa5]/g, '');
      el.style.color = 'var(--gold)';
      el.style.fontWeight = 'bold';
    });
  }
  formatZhuyin();
  if (typeof sfx !== 'undefined' && sfx.playScore) sfx.playScore();
}

function revealCrowMystery() {
  const slide = document.querySelectorAll('.slide')[12];
  const container = slide?.querySelector('.interactive-tag-container');
  if (!container || slide.classList.contains('crow-names-revealed')) return;
  revealMysteryAnimal(container, '🐦‍⬛ 烏鴉');
}

function resetSlide9InkReveal() {
  const slide = document.querySelectorAll('.slide')[8];
  if (!slide) return;

  slide.dataset.inkStage = '0';
  slide.classList.remove('is-content-revealed');
  document.getElementById('slide9-ink-overlay')?.remove();

  const container = slide.querySelector('.interactive-tag-container');
  if (container && !container.querySelector('.btn-reveal-tag')) {
    container.innerHTML = '<button type="button" class="btn-reveal-tag" aria-label="觸發墨水揭曉互動">動物</button>';
    formatZhuyin();
  }
}

function resetCrowMysteryReveal() {
  const slide = document.querySelectorAll('.slide')[12];
  if (!slide) return;

  slide.classList.remove('crow-names-revealed');

  const container = slide.querySelector('.interactive-tag-container');
  if (container && !container.querySelector('.btn-reveal-tag')) {
    container.innerHTML = '<button type="button" class="btn-reveal-tag crow-name-mask crow-name-control" aria-label="點擊揭曉烏鴉">🐦‍⬛ 烏鴉</button>';
    formatZhuyin();
  }
}

function advanceSlide9InkReveal() {
  const slide = document.querySelectorAll('.slide')[state.current];
  if (!slide?.classList.contains('slide9-ink-reveal-slide')) return;

  const stage = Number(slide.dataset.inkStage || 0);
  if (stage === 0) {
    const overlay = document.createElement('div');
    overlay.id = 'slide9-ink-overlay';
    overlay.className = 'is-splattering';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.innerHTML = '<span class="slide9-ink-droplets"></span><span class="slide9-ink-wipe-edge"></span>';
    document.body.appendChild(overlay);
    slide.dataset.inkStage = '1';

    const markCovered = event => {
      if (event && event.animationName !== 'slide9-ink-splatter') return;
      if (overlay.isConnected && slide.dataset.inkStage === '1') {
        slide.classList.add('is-content-revealed');
        slide.dataset.inkStage = '2';
        overlay.removeEventListener('animationend', markCovered);
      }
    };
    overlay.addEventListener('animationend', markCovered);
    setTimeout(() => markCovered(), 1350);
    sfx.playOptionCard();
    return;
  }

  if (stage === 2) {
    const overlay = document.getElementById('slide9-ink-overlay');
    if (!overlay) {
      slide.dataset.inkStage = '0';
      return;
    }

    slide.dataset.inkStage = '3';
    overlay.classList.add('is-wiping');
    let wipeFinished = false;
    const finishWipe = event => {
      if (event && event.animationName !== 'slide9-ink-wipe') return;
      if (wipeFinished || !overlay.isConnected) return;
      wipeFinished = true;
      overlay.remove();
      slide.dataset.inkStage = '4';
      overlay.removeEventListener('animationend', finishWipe);
    };
    overlay.addEventListener('animationend', finishWipe);
    setTimeout(() => finishWipe(), 2700);
    sfx.playOptionCard();
    return;
  }

  if (stage === 4) {
    const container = slide.querySelector('.interactive-tag-container');
    if (!container) {
      console.error('Slide 9 ink reveal target was not found.');
      return;
    }
    slide.dataset.inkStage = '5';
    revealMysteryAnimal(container, '🐿️ 松鼠');
  }
}

function revealIntroAnimal(index, syncRemote = true) {
  const activeSlide = document.querySelectorAll('.slide')[state.current];
  const animals = activeSlide?.querySelectorAll('.intro-animal');
  const target = animals?.[index];
  if (!target || target.classList.contains('is-revealed')) return;

  target.classList.add('is-revealed');
  target.setAttribute('aria-pressed', 'true');
  const revealedNames = Array.from(activeSlide.querySelectorAll('.intro-animal.is-revealed'))
    .map(animal => animal.dataset.animal)
    .filter(Boolean);
  const names = activeSlide.querySelector('.intro-animal-names');
  if (names) {
    names.textContent = revealedNames.join('、');
    formatZhuyin();
  }
  sfx.playOptionCard();
  if (syncRemote) syncStateToRemote();
}

function revealSlide32Emoji(index, syncRemote = true) {
  const activeSlide = document.querySelectorAll('.slide')[state.current];
  const emoji = activeSlide?.querySelectorAll('.slide32-animal-emoji')[index];
  if (!emoji || emoji.classList.contains('is-revealed')) return;

  emoji.classList.add('is-revealed');
  emoji.closest('.slide32-animal')?.classList.add('is-revealed');
  emoji.setAttribute('aria-pressed', 'true');
  sfx.playOptionCard();
  if (syncRemote) syncStateToRemote();
}

function advanceFrogUnspoken(syncRemote = true) {
  const activeSlide = document.querySelectorAll('.slide')[state.current];
  const lines = activeSlide?.querySelectorAll('.frog-unsaid-line');
  if (!lines || lines.length !== 3) return;

  const nextLine = Array.from(lines).find(line => line.hidden);
  if (!nextLine) return;

  nextLine.hidden = false;
  nextLine.classList.add('is-revealed');

  formatZhuyin();
  sfx.playOptionCard();
  if (syncRemote) syncStateToRemote();
}

// ============================================================
// 動物們的煩惱 — 教學簡報網站  |  Main Script
// ============================================================

// ── Global State ──
const state = {
  current: 0,
  scores: { squirrel: 0, frog: 0, crow: 0, horse: 0 },
  totalSlides: 0,
  drawRevealed: [false, false, false, false],
  drawRemainingAnimals: [],
  act1Revealed: {},
  act1Q1Revealed: { squirrel: false, frog: false, crow: false, horse: false },
  act1Q2Revealed: { squirrel: false, frog: false, crow: false, horse: false },
  act2Revealed: {},
  act2AnimalAnswers: { q1: {}, q2: {}, q3: {}, q4: {} },
};

const ACT2_ANIMAL_EMOJIS = {
  squirrel: '🐿️',
  frog: '🐸',
  crow: '🐦‍⬛',
  horse: '🐴',
};

const isSharedViewer = window.location.protocol.startsWith('http')
  && !['localhost', '127.0.0.1', '::1'].includes(window.location.hostname);

// ── Animal data ──
const ANIMALS = [
  { id: 'squirrel', name: '松鼠', nameZy: '<ruby>松<rt>ㄙㄨㄥ</rt></ruby><ruby>鼠<rt>ㄕㄨˇ</rt></ruby>', color: '#c87533', img: 'assets/squirrel.jpg', treasure: '珍貴的堅果', symbol: '努力與焦慮' },
  { id: 'frog', name: '青蛙', nameZy: '<ruby>青<rt>ㄑㄧㄥ</rt></ruby><ruby>蛙<rt>ㄨㄚ</rt></ruby>', color: '#4caf50', img: 'assets/frog.jpg', treasure: '心愛的蓮花', symbol: '未知的潛能' },
  { id: 'crow', name: '烏鴉', nameZy: '<ruby>烏<rt>ㄨ</rt></ruby><ruby>鴉<rt>ㄧㄚ</rt></ruby>', color: '#7e57c2', img: 'assets/crow.jpg', treasure: '黑色的羽毛', symbol: '接受自己的不完美' },
  { id: 'horse', name: '白馬', nameZy: '<ruby>白<rt>ㄅㄞˊ</rt></ruby><ruby>馬<rt>ㄇㄚˇ</rt></ruby>', color: '#42a5f5', img: 'assets/horse.jpg', treasure: '翅膀圖騰', symbol: '理想的自我' },
];

// ── Step tables ──
const ACT1_STEPS = {
  q1: { squirrel: 2, frog: 1, crow: 3, horse: 1 },
  q2: { squirrel: 3, frog: 2, crow: 1, horse: 6 },
  q3: { squirrel: 0, frog: 0, crow: 0, horse: -7 },
};

const ACT2_STEPS = {
  q1: { squirrel: 3, frog: 3, crow: 3, horse: 3 },
  q2: { squirrel: 4, frog: 4, crow: 4, horse: 4 },
  q3: { squirrel: 5, frog: 5, crow: 5, horse: 5 },
  q4: { squirrel: 7, frog: 7, crow: 7, horse: 7 },
};

// ── Web Audio API Sound Effects (零外部依賴、無延遲、即時合成) ──
class SoundEffects {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // 1. 輕快按鈕點擊音效
  playClick() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(650, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.05);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  // 2. 翻頁微風旋律音效
  playSlide() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.06);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.14);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  // 3. 步數增加 / 結算獎勵金幣音效 (清脆上升和弦音)
  playScore() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const notes = [
      { f: 523.25, d: 0.00 }, // C5
      { f: 659.25, d: 0.07 }, // E5
      { f: 783.99, d: 0.14 }, // G5
      { f: 1046.50, d: 0.22 } // C6
    ];
    notes.forEach(n => {
      const t = now + n.d;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n.f, t);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.28);
    });
  }

  // 4. 抽卡翻開神聖光芒音效 (依第 1~4 隊音階遞增)
  playCardFlip(cardIndex = 0) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const baseFreqs = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    const base = baseFreqs[cardIndex % baseFreqs.length];
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.5, now + 0.18);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.42);

    const osc2 = this.ctx.createOscillator();
    const gain2 = this.ctx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(base * 2, now + 0.04);
    gain2.gain.setValueAtTime(0.1, now + 0.04);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc2.connect(gain2);
    gain2.connect(this.ctx.destination);
    osc2.start(now + 0.04);
    osc2.stop(now + 0.35);
  }

  // 5. 抽卡快速洗牌音效 (輕盈連打聲)
  playShuffle() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 7; i++) {
      const t = now + i * 0.14;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(320 + Math.random() * 220, t);
      gain.gain.setValueAtTime(0.07, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.07);
    }
  }

  // 6. 白馬後退 7 步 (詼諧滑稽卡通下降滑音)
  playSlipperDeduct() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const notes = [440, 392, 349.23, 293.66, 246.94]; // A4 -> G4 -> F4 -> D4 -> B3
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.12;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.82, t + 0.12);
      gain.gain.setValueAtTime(0.1, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.13);
    });
  }

  // 7. 選項卡片展開音效
  playOptionCard() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.12);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  toggle() {
    this.enabled = !this.enabled;
    const btn = document.getElementById('btn-sound-toggle');
    if (btn) {
      btn.textContent = this.enabled ? '🔊' : '🔇';
      btn.classList.toggle('muted', !this.enabled);
      btn.title = this.enabled ? '音效已開啟（點擊靜音）' : '音效已靜音（點擊開啟）';
    }
    if (this.enabled) {
      this.playClick();
    }
    return this.enabled;
  }
}

const sfx = new SoundEffects();
function toggleSound() {
  sfx.toggle();
}

// ── Zhuyin Formatting (Taiwan Standard Bopomofo) ──
const FALLBACK_ZHUYIN_READINGS = {
  '乖': 'ㄍㄨㄞ', '係': 'ㄒㄧˋ', '倒': 'ㄉㄠˇ', '元': 'ㄩㄢˊ', '准': 'ㄓㄨㄣˇ',
  '匙': 'ㄔˊ', '叫': 'ㄐㄧㄠˋ', '吧': 'ㄅㄚ˙', '吸': 'ㄒㄧ', '呼': 'ㄏㄨ',
  '員': 'ㄩㄢˊ', '啟': 'ㄑㄧˇ', '型': 'ㄒㄧㄥˊ', '堂': 'ㄊㄤˊ', '報': 'ㄅㄠˋ',
  '太': 'ㄊㄞˋ', '度': 'ㄉㄨˋ', '律': 'ㄌㄩˋ', '悟': 'ㄨˋ', '慢': 'ㄇㄢˋ',
  '懂': 'ㄉㄨㄥˇ', '懊': 'ㄠˋ', '投': 'ㄊㄡˊ', '折': 'ㄓㄜˊ', '抵': 'ㄉㄧˇ',
  '招': 'ㄓㄠ', '挫': 'ㄘㄨㄛˋ', '掌': 'ㄓㄤˇ', '控': 'ㄎㄨㄥˋ', '換': 'ㄏㄨㄢˋ',
  '撕': 'ㄙ', '播': 'ㄅㄛ', '救': 'ㄐㄧㄡˋ', '教': 'ㄐㄧㄠˋ', '星': 'ㄒㄧㄥ',
  '核': 'ㄏㄜˊ', '棒': 'ㄅㄤˋ', '演': 'ㄧㄢˇ', '猜': 'ㄘㄞ', '聽': 'ㄊㄧㄥ',
  '船': 'ㄔㄨㄢˊ', '萬': 'ㄨㄢˋ', '覺': 'ㄐㄩㄝˊ', '討': 'ㄊㄠˇ', '語': 'ㄩˇ',
  '誠': 'ㄔㄥˊ', '謎': 'ㄇㄧˊ', '賽': 'ㄙㄞˋ', '超': 'ㄔㄠ', '跌': 'ㄉㄧㄝ',
  '跟': 'ㄍㄣ', '踩': 'ㄘㄞˇ', '蹟': 'ㄐㄧ', '逞': 'ㄔㄥˇ', '遙': 'ㄧㄠˊ',
  '配': 'ㄆㄟˋ', '鑰': 'ㄧㄠˋ', '閉': 'ㄅㄧˋ', '闖': 'ㄔㄨㄤˇ', '阻': 'ㄗㄨˇ',
  '項': 'ㄒㄧㄤˋ', '魔': 'ㄇㄛˊ', '蹤': 'ㄗㄨㄥ', '踵': 'ㄓㄨㄥˇ', '聳': 'ㄙㄨㄥˇ', '片': 'ㄆㄧㄢˋ'
};

const COMMON_ZHUYIN_READINGS = {
  '的': 'ㄉㄜ˙', '一': 'ㄧ', '長': 'ㄔㄤˊ', '不': 'ㄅㄨˋ', '好': 'ㄏㄠˇ',
  '要': 'ㄧㄠˋ', '分': 'ㄈㄣ', '著': 'ㄓㄜ˙', '得': 'ㄉㄜ˙', '為': 'ㄨㄟˋ',
  '了': 'ㄌㄜ˙', '地': 'ㄉㄧˋ', '挑': 'ㄊㄧㄠˇ', '期': 'ㄑㄧ', '應': 'ㄧㄥ'
};

let zhuyinReadingMap;

function getZhuyinReadingMap() {
  if (zhuyinReadingMap) return zhuyinReadingMap;

  const counts = new Map();
  const collect = value => {
    if (typeof value === 'string') {
      const rubyPattern = /<ruby(?:\s[^>]*)?>([\s\S]*?)<rt(?:\s[^>]*)?>([\s\S]*?)<\/rt><\/ruby>/g;
      let match;
      while ((match = rubyPattern.exec(value))) {
        const characters = Array.from(match[1].replace(/<[^>]*>/g, ''));
        const syllables = match[2].replace(/<[^>]*>/g, '').trim().split(/\s+/).filter(Boolean);
        if (characters.length !== syllables.length) continue;

        characters.forEach((character, index) => {
          if (!/[\u3400-\u9fff]/.test(character)) return;
          if (!counts.has(character)) counts.set(character, new Map());
          const readings = counts.get(character);
          readings.set(syllables[index], (readings.get(syllables[index]) || 0) + 1);
        });
      }
      return;
    }

    if (Array.isArray(value)) {
      value.forEach(collect);
    } else if (value && typeof value === 'object') {
      Object.values(value).forEach(collect);
    }
  };

  collect(window.APP_CONTENT);
  zhuyinReadingMap = new Map();
  counts.forEach((readings, character) => {
    const mostCommon = [...readings.entries()].sort((a, b) => b[1] - a[1])[0];
    if (mostCommon) zhuyinReadingMap.set(character, mostCommon[0]);
  });
  Object.entries(FALLBACK_ZHUYIN_READINGS).forEach(([character, reading]) => {
    if (!zhuyinReadingMap.has(character)) zhuyinReadingMap.set(character, reading);
  });
  Object.entries(COMMON_ZHUYIN_READINGS).forEach(([character, reading]) => {
    zhuyinReadingMap.set(character, reading);
  });
  return zhuyinReadingMap;
}

function getContextualZhuyin(character, characters, index, readings) {
  const previous = characters[index - 1] || '';
  const next = characters[index + 1] || '';

  if (character === '一') {
    if (previous === '第' || !/[\u3400-\u9fff]/.test(next)) return 'ㄧ';
    const nextReading = readings.get(next);
    return nextReading && nextReading.endsWith('ˋ') ? 'ㄧˊ' : 'ㄧˋ';
  }
  if (character === '不') {
    const nextReading = readings.get(next);
    return nextReading && nextReading.endsWith('ˋ') ? 'ㄅㄨˊ' : 'ㄅㄨˋ';
  }
  if (character === '長') {
    return next === '大' || previous === '成' ? 'ㄓㄤˇ' : 'ㄔㄤˊ';
  }
  if (character === '要' && next === '求') return 'ㄧㄠ';
  if (character === '著') return next === '急' ? 'ㄓㄠˊ' : 'ㄓㄜ˙';
  if (character === '得' && next === '到') return 'ㄉㄜˊ';
  if (character === '為') {
    if (next === '什' || next === '了' || previous === '因') return 'ㄨㄟˋ';
    if (previous === '認' || previous === '成' || previous === '作') return 'ㄨㄟˊ';
  }
  if (character === '了' && next === '解') return 'ㄌㄧㄠˇ';
  if (character === '挑' && next === '戰') return 'ㄊㄧㄠˇ';
  if (character === '應') {
    if (next === '該') return 'ㄧㄥ';
    if (previous === '反') return 'ㄧㄥˋ';
  }
  return readings.get(character);
}

function annotatePresentationZhuyin() {
  const presentation = document.getElementById('presentation');
  if (!presentation) return;

  const readings = getZhuyinReadingMap();
  const walker = document.createTreeWalker(presentation, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (/[\u3400-\u9fff]/.test(node.nodeValue) && !node.parentElement.closest('ruby')) {
      textNodes.push(node);
    }
  }

  textNodes.forEach(node => {
    const characters = Array.from(node.nodeValue);
    const fragment = document.createDocumentFragment();
    characters.forEach((character, index) => {
      if (!/[\u3400-\u9fff]/.test(character)) {
        fragment.append(document.createTextNode(character));
        return;
      }

      const reading = getContextualZhuyin(character, characters, index, readings);
      if (!reading) {
        fragment.append(document.createTextNode(character));
        return;
      }
      const ruby = document.createElement('ruby');
      ruby.append(document.createTextNode(character));
      const rt = document.createElement('rt');
      rt.textContent = reading;
      ruby.append(rt);
      fragment.append(ruby);
    });
    node.replaceWith(fragment);
  });
}

function alignNumericText(root) {
  if (!root) return;

  const textNodes = [];
  if (root.nodeType === Node.TEXT_NODE) {
    textNodes.push(root);
  } else {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) textNodes.push(walker.currentNode);
  }

  textNodes.forEach(node => {
    const parent = node.parentElement;
    if (!parent || parent.closest('ruby, .zhuyin-aligned-number, script, style, textarea, input')) return;

    const text = node.nodeValue;
    const numberPattern = /[+-]?\d+(?:[.,]\d+)*|[+()（）]/g;
    let match = numberPattern.exec(text);
    if (!match) return;

    const fragment = document.createDocumentFragment();
    let cursor = 0;
    do {
      if (match.index > cursor) {
        fragment.append(document.createTextNode(text.slice(cursor, match.index)));
      }

      const number = document.createElement('span');
      number.className = 'zhuyin-aligned-number';
      number.textContent = match[0];
      fragment.append(number);
      cursor = match.index + match[0].length;
      match = numberPattern.exec(text);
    } while (match);

    if (cursor < text.length) {
      fragment.append(document.createTextNode(text.slice(cursor)));
    }
    node.replaceWith(fragment);
  });
}

let numericAlignmentObserver;

function observeNumericText() {
  if (numericAlignmentObserver || !document.body) return;

  numericAlignmentObserver = new MutationObserver(mutations => {
    const roots = new Set();
    mutations.forEach(mutation => {
      if (mutation.type === 'characterData') roots.add(mutation.target);
      mutation.addedNodes.forEach(node => {
        if (node.nodeType === Node.TEXT_NODE || node.nodeType === Node.ELEMENT_NODE) {
          roots.add(node);
        }
      });
    });
    roots.forEach(alignNumericText);
  });
  numericAlignmentObserver.observe(document.body, {
    childList: true,
    characterData: true,
    subtree: true
  });
}

function formatZhuyin() {
  annotatePresentationZhuyin();
  const topToneSet = new Set(['˙', '·', '•', '\u02D9', '\u00B7', '\u2022']);
  const rightToneMap = {
    'ˊ': '2', '\u02CA': '2', '´': '2',
    'ˇ': '3', '\u02C7': '3',
    'ˋ': '4', '\u02CB': '4', '`': '4'
  };

  document.querySelectorAll('ruby').forEach(ruby => {
    const rt = ruby.querySelector('rt');
    if (!rt || rt.dataset.formatted === 'true') return;

    const baseText = Array.from(ruby.childNodes)
      .filter(node => node !== rt)
      .map(node => node.textContent)
      .join('');
    const characters = Array.from(baseText);
    const syllables = rt.textContent.trim().split(/\s+/).filter(Boolean);
    if (characters.length < 2 || characters.length !== syllables.length ||
        !characters.every(character => /[\u3400-\u9fff]/.test(character))) return;

    const fragment = document.createDocumentFragment();
    characters.forEach((character, index) => {
      const characterRuby = document.createElement('ruby');
      characterRuby.append(document.createTextNode(character));
      const characterRt = document.createElement('rt');
      characterRt.textContent = syllables[index];
      characterRuby.append(characterRt);
      fragment.append(characterRuby);
    });
    ruby.replaceWith(fragment);
  });

  document.querySelectorAll('ruby rt').forEach(rt => {
    if (rt.dataset.formatted === 'true') return;
    const raw = rt.textContent.trim();
    if (!raw) return;

    let hasTop = false;
    let rightToneChar = null;
    let rightToneClass = null;
    const phonetics = [];

    for (const ch of raw) {
      if (topToneSet.has(ch)) {
        hasTop = true;
      } else if (rightToneMap[ch]) {
        rightToneChar = ch;
        rightToneClass = 'tone-' + rightToneMap[ch];
      } else {
        phonetics.push(ch);
      }
    }

    if (phonetics.length === 0 && !hasTop && !rightToneChar) return;

    const bodyHtml = `<span class="zy-body">${phonetics.map(c => `<span>${c}</span>`).join('')}</span>`;
    let inner = '';

    if (hasTop) {
      inner = `<span class="zy-wrap zy-has-top">${bodyHtml}<span class="zy-tone-top">˙</span></span>`;
    } else if (rightToneChar) {
      inner = `<span class="zy-wrap zy-has-right">${bodyHtml}<span class="zy-tone-right ${rightToneClass}">${rightToneChar}</span></span>`;
    } else {
      inner = `<span class="zy-wrap">${bodyHtml}</span>`;
    }

    rt.innerHTML = inner;
    rt.dataset.formatted = 'true';
  });

  alignNumericText(document.body);
  observeNumericText();
}

function getPlainText(element) {
  const clone = element.cloneNode(true);
  clone.querySelectorAll('rt').forEach(rt => rt.remove());
  return clone.textContent;
}

// ── Navigation ──
function goTo(index) {
  const slides = document.querySelectorAll('.slide');
  if (index < 0 || index >= slides.length) return;

  const oldIndex = state.current;
  if (oldIndex === 8 && index !== 8) resetSlide9InkReveal();
  if (index === 8 && oldIndex !== 8) resetSlide9InkReveal();
  if (oldIndex === 12 && index !== 12) resetCrowMysteryReveal();
  if (index === 12 && oldIndex !== 12) resetCrowMysteryReveal();
  const isMovingForward = index > oldIndex;

  if (index !== oldIndex) {
    sfx.playSlide();
  }

  // 需求：如果跳下一頁的話才直接加步數（向後翻頁或僅進入頁面時不加）
  if (isMovingForward) {
    settleSlideOnNext(slides[oldIndex]);
  }

  slides[oldIndex].classList.remove('active');
  slides[oldIndex].classList.add('exit-left');
  setTimeout(() => slides[oldIndex].classList.remove('exit-left'), 600);

  state.current = index;
  slides[index].classList.add('active');

  // 若跳到步數結算頁（Slide 11），確保步數已全部結算完畢
  const slideText = getPlainText(slides[index]);
  if (index === 26 || slideText.includes('目前步數結算') || slideText.includes('活動一結束')) {
    applyAct1Scores();
  }

  if (index === 40) {
      state.act1Revealed.q1 = true;
      state.act1Revealed.q2 = true;
      state.act1Revealed.q3 = true;
      state.act2Revealed.q1 = true;
      state.act2Revealed.q2 = true;
      state.act2Revealed.q3 = true;
      state.act2Revealed.q4 = true;
      state.scores.squirrel = 24;
      state.scores.crow = 23;
      state.scores.frog = 22;
      state.scores.horse = 19;
      updateScoreBoard();
  }

  updateCounter();
  syncStateToRemote();
}


function next() { goTo(state.current + 1); }
function prev() { goTo(state.current - 1); }

function updateCounter() {
  const el = document.getElementById('slide-counter');
  if (el) el.textContent = `${state.current + 1} / ${state.totalSlides}`;
}

// ── Random Draw ──
function startDraw() {
  const slots = document.querySelectorAll('#draw-container .draw-slot');
  const nextIndex = Array.from(slots).findIndex((slot, index) =>
    !state.drawRevealed[index] && !slot.classList.contains('shuffling') && !slot.classList.contains('flipped')
  );
  if (nextIndex >= 0) drawAnimalForGroup(nextIndex);
}

function drawAnimalForGroup(index) {
  const slots = document.querySelectorAll('#draw-container .draw-slot');
  const slot = slots[index];
  if (!slot || state.drawRevealed[index] || slot.classList.contains('shuffling') || slot.classList.contains('flipped')) return;

  if (!state.drawRevealed.some(Boolean)) {
    state.drawRemainingAnimals = [...ANIMALS];
  }

  if (state.drawRemainingAnimals.length === 0) {
    console.error('No animals remain for group draw:', index + 1);
    return;
  }

  const animalIndex = Math.floor(Math.random() * state.drawRemainingAnimals.length);
  const [animal] = state.drawRemainingAnimals.splice(animalIndex, 1);
  const back = slot.querySelector('.draw-card-back');
  if (!animal || !back) {
    console.error('Unable to prepare animal draw for group:', index + 1);
    return;
  }

  back.innerHTML = `
    <img src="${animal.img}" alt="${animal.name}">
    <div class="draw-name" style="color:${animal.color}">${animal.nameZy}</div>
  `;
  formatZhuyin();
  state.drawRevealed[index] = true;
  slot.setAttribute('aria-label', `第 ${index + 1} 隊抽到${animal.name}`);
  slot.classList.add('shuffling');
  sfx.playShuffle();

  setTimeout(() => {
    slot.classList.remove('shuffling');
    slot.classList.add('flipped');
    createCardSparkles(slot);
    sfx.playCardFlip(index);
    const resetButton = document.getElementById('btn-reset-draw');
    if (state.drawRevealed.every(Boolean) && resetButton) {
      resetButton.style.display = 'inline-block';
    }
  }, 900);
}

function resetDraw() {
  const slots = document.querySelectorAll('#draw-container .draw-slot');
  slots.forEach((slot, index) => {
    slot.classList.remove('flipped', 'shuffling');
    const back = slot.querySelector('.draw-card-back');
    if (back) back.innerHTML = '';
    slot.setAttribute('aria-label', `第 ${index + 1} 隊抽代表動物`);
  });
  state.drawRevealed = Array.from(slots, () => false);
  state.drawRemainingAnimals = [];
  const resetButton = document.getElementById('btn-reset-draw');
  if (resetButton) resetButton.style.display = 'none';
}

function createCardSparkles(slot) {
  const colors = ['#f0c040', '#ffe082', '#ffd54f', '#9b6dff', '#5ce0d8'];
  for (let j = 0; j < 16; j++) {
    const sparkle = document.createElement('div');
    sparkle.className = 'card-sparkle';
    sparkle.style.left = (20 + Math.random() * 60) + '%';
    sparkle.style.top = (20 + Math.random() * 60) + '%';
    sparkle.style.animationDelay = (Math.random() * 0.4) + 's';
    sparkle.style.animationDuration = (0.8 + Math.random() * 0.6) + 's';
    sparkle.style.background = colors[Math.floor(Math.random() * colors.length)];
    sparkle.style.width = (4 + Math.random() * 6) + 'px';
    sparkle.style.height = sparkle.style.width;
    slot.appendChild(sparkle);
    setTimeout(() => sparkle.remove(), 1800);
  }
}

// ── Reveal helpers ──
function revealAll(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  sfx.playOptionCard();
  container.querySelectorAll('.qa-answer, .option-card').forEach(el => {
    el.classList.add('show', 'revealed');
    const detail = el.querySelector('.qa-detail, .option-result');
    if (detail) detail.style.display = 'block';
  });
}

function revealOption(card) {
  card.classList.add('show', 'revealed');
  sfx.playOptionCard();
}

// ── Score Settlements (顯示結果時馬上加至左側) ──
function applyAct1Step(qId) {
  if (qId === 'q1') {
    let changed = false;
    Object.entries(ACT1_STEPS.q1).forEach(([animalId, steps]) => {
      if (state.act1Q1Revealed[animalId]) return;
      state.act1Q1Revealed[animalId] = true;
      state.scores[animalId] += steps;
      changed = true;
    });
    state.act1Revealed.q1 = true;
    if (changed) {
      updateScoreBoard();
      sfx.playScore();
    }
    return;
  }

  if (qId === 'q2') {
    let changed = false;
    Object.entries(ACT1_STEPS.q2).forEach(([animalId, steps]) => {
      if (state.act1Q2Revealed[animalId]) return;
      state.act1Q2Revealed[animalId] = true;
      state.scores[animalId] += steps;
      changed = true;
    });
    state.act1Revealed.q2 = Object.keys(ACT1_STEPS.q2)
      .every(id => state.act1Q2Revealed[id]);
    if (changed) {
      updateScoreBoard();
      sfx.playScore();
    }
    return;
  }

  if (state.act1Revealed[qId]) return;
  state.act1Revealed[qId] = true;
  const steps = ACT1_STEPS[qId];
  if (steps) {
    state.scores.squirrel += steps.squirrel;
    state.scores.frog += steps.frog;
    state.scores.crow += steps.crow;
    state.scores.horse += steps.horse;
    updateScoreBoard();
    if (qId === 'q3') {
      sfx.playSlipperDeduct();
    } else {
      sfx.playScore();
    }
  }
}

function handleAct1Q1CardReveal(card) {
  if (!card || card.classList.contains('show')) return;

  const animalId = card.dataset.animal;
  const steps = ACT1_STEPS.q1[animalId];
  if (typeof steps !== 'number') {
    console.error('Unknown animal for Activity 1 question 1:', animalId);
    return;
  }

  card.classList.add('show', 'revealed');
  if (state.act1Q1Revealed[animalId]) return;

  state.act1Q1Revealed[animalId] = true;
  state.scores[animalId] += steps;
  state.act1Revealed.q1 = Object.keys(ACT1_STEPS.q1)
    .every(id => state.act1Q1Revealed[id]);
  updateScoreBoard();
  sfx.playScore();
}

function handleAct1Q1Reveal() {
  const nextCard = document.querySelector('#act1-q1 .qa-answer:not(.show)');
  if (nextCard) handleAct1Q1CardReveal(nextCard);
}

function handleAct1Q2Reveal() {
  const nextCard = document.querySelector('#act1-q2 .qa-answer:not(.show)');
  if (nextCard) handleAct1Q2CardReveal(nextCard);
}

function handleAct1Q2CardReveal(card) {
  if (!card || card.classList.contains('show')) return;

  const animalId = card.dataset.animal;
  const steps = ACT1_STEPS.q2[animalId];
  if (typeof steps !== 'number') {
    console.error('Unknown animal for Activity 1 question 2:', animalId);
    return;
  }

  card.classList.add('show', 'revealed');
  if (state.act1Q2Revealed[animalId]) return;

  state.act1Q2Revealed[animalId] = true;
  state.scores[animalId] += steps;
  state.act1Revealed.q2 = Object.keys(ACT1_STEPS.q2)
    .every(id => state.act1Q2Revealed[id]);
  updateScoreBoard();
  sfx.playScore();
}

function revealGlassSlipper() {
  const result = document.getElementById('slipper-result');
  const btn = document.getElementById('btn-reveal-slipper');
  if (result) {
    result.style.display = 'block';
  }
  if (btn) {
    btn.style.display = 'none';
  }
  applyAct1Step('q3');
}

function applyAct1Scores() {
  if (!state.act1Revealed.q1) applyAct1Step('q1');
  if (!state.act1Revealed.q2) applyAct1Step('q2');
  if (!state.act1Revealed.q3) applyAct1Step('q3');
  state.scores.squirrel = 5;
  state.scores.frog = 3;
  state.scores.crow = 4;
  state.scores.horse = 0;
  updateScoreBoard();
  sfx.playScore();
}

let partnerMagicActivated = false;

function activatePartnerMagic() {
  if (partnerMagicActivated) return;
  partnerMagicActivated = true;

  const starts = { squirrel: 24, crow: 23, frog: 22, horse: 19 };
  const gains = { squirrel: 1, crow: 2, frog: 3, horse: 6 };
  const names = { squirrel: '松鼠', crow: '烏鴉', frog: '青蛙', horse: '白馬' };

  const button = document.getElementById('partner-magic-btn');
  if (button) {
    button.disabled = true;
    button.textContent = '🤝 夥伴互助完成！';
    formatZhuyin();
  }

  let elapsed = 0;
  const duration = 900;
  const timer = setInterval(() => {
    elapsed += 50;
    const ratio = Math.min(elapsed / duration, 1);
    ANIMALS.forEach(animal => {
      const start = starts[animal.id];
      const gain = gains[animal.id];
      state.scores[animal.id] = Math.round(start + gain * ratio);
      const score = document.querySelector(`.final-score-${animal.id}`);
      const card = score?.closest('.trait-card');
      if (score && card) {
        score.textContent = state.scores[animal.id];
        const remaining = Math.max(25 - state.scores[animal.id], 0);
        const gap = card.querySelector('.final-score-gap');
        if (gap) {
          gap.textContent = remaining === 0
            ? '（已達標）'
            : `（${remaining === 1 ? '就差' : '還差'} ${remaining} 步）`;
        }
      }
    });
    formatZhuyin();
    updateScoreBoard();
    if (ratio >= 1) {
      clearInterval(timer);
      ANIMALS.forEach(animal => { state.scores[animal.id] = 25; });
      updateScoreBoard();
      const celebration = document.getElementById('partner-celebration');
      if (celebration) celebration.style.display = 'block';
      sfx.playScore();
    }
  }, 50);
}

function applyAct2Score(questionId) {
  if (state.act2Revealed[questionId]) return;
  state.act2Revealed[questionId] = true;
  const steps = ACT2_STEPS[questionId];
  if (steps) {
    state.scores.squirrel += steps.squirrel;
    state.scores.frog += steps.frog;
    state.scores.crow += steps.crow;
    state.scores.horse += steps.horse;
    updateScoreBoard();
    sfx.playScore();
  }
}

function handleAct2Reveal(qId) {
  revealAll(`act2-${qId}`);
  publishAct2AnimalAnswers(qId);
  applyAct2Score(qId);
}

function revealAct2OptionCard(qId, optionIndex, syncRemote = true) {
  if (!['q2', 'q3', 'q4'].includes(qId) || !Number.isInteger(optionIndex) || optionIndex < 0 || optionIndex > 3) {
    return false;
  }

  const activeSlide = document.querySelectorAll('.slide')[state.current];
  const container = activeSlide?.querySelector(`#act2-${qId}`);
  const cards = container?.querySelectorAll('.option-card');
  const target = cards?.[optionIndex];
  if (!target || target.classList.contains('revealed')) return false;

  revealOption(target);
  const allRevealed = Array.from(cards).every(card => card.classList.contains('revealed'));
  if (allRevealed) {
    publishAct2AnimalAnswers(qId);
    applyAct2Score(qId);
  }
  if (syncRemote) syncStateToRemote();
  return true;
}

function updateAct2AnimalAnswerMarkers(qId) {
  const activeSlide = document.querySelectorAll('.slide')[state.current];
  const optionGrid = activeSlide?.querySelector(`#act2-${qId}.act2-animal-answers`);
  if (!optionGrid) return 0;

  const assignments = state.act2AnimalAnswers[qId];
  let selectedCount = 0;
  const cards = optionGrid.querySelectorAll('.option-card');
  cards.forEach((card, index) => {
    const marker = card.querySelector('.animal-answer-markers');
    const assignedAnimals = Object.entries(assignments)
      .filter(([, assignedIndex]) => assignedIndex === index);
    if (assignedAnimals.length) selectedCount += 1;
    card.classList.toggle('has-animal-answer', assignedAnimals.length > 0);
    if (!marker) return;

    marker.replaceChildren();
    assignedAnimals.forEach(([animalId]) => {
      const animal = ANIMALS.find(item => item.id === animalId);
      const tag = document.createElement('span');
      tag.className = 'animal-answer-marker';
      tag.textContent = ACT2_ANIMAL_EMOJIS[animalId];
      tag.title = animal?.name || animalId;
      tag.setAttribute('aria-label', animal?.name || animalId);
      marker.append(tag);
    });
  });

  optionGrid.classList.toggle('has-picked-answers', selectedCount > 0);
  optionGrid.classList.toggle('has-one-picked-answer', selectedCount === 1);
  return selectedCount;
}

function publishAct2AnimalAnswers(qId) {
  const activeSlide = document.querySelectorAll('.slide')[state.current];
  const optionGrid = activeSlide?.querySelector(`#act2-${qId}.act2-animal-answers`);
  if (!optionGrid) return;
  optionGrid.classList.toggle('is-published', updateAct2AnimalAnswerMarkers(qId) > 0);
}

function assignAct2AnimalAnswer(qId, animalId, optionIndex, syncRemote = true) {
  if (!state.act2AnimalAnswers[qId] || !ACT2_ANIMAL_EMOJIS[animalId] || !Number.isInteger(optionIndex) || optionIndex < 0 || optionIndex > 3) {
    return false;
  }

  const activeSlide = document.querySelectorAll('.slide')[state.current];
  const optionGrid = activeSlide?.querySelector(`#act2-${qId}.act2-animal-answers`);
  if (!optionGrid) return false;

  state.act2AnimalAnswers[qId][animalId] = optionIndex;
  optionGrid.classList.remove('is-published');
  updateAct2AnimalAnswerMarkers(qId);

  if (syncRemote) syncStateToRemote();
  return true;
}

function revealAct2Option(optionIndex, syncRemote = true) {
  const activeSlide = document.querySelectorAll('.slide')[state.current];
  const container = activeSlide?.querySelector('#act2-q1');
  const cards = container?.querySelectorAll('.option-card');
  const target = cards?.[optionIndex];
  if (!target || target.classList.contains('revealed')) return false;

  revealOption(target);
  const allRevealed = Array.from(cards).every(card => card.classList.contains('revealed'));
  if (allRevealed) {
    publishAct2AnimalAnswers('q1');
    applyAct2Score('q1');
  }
  if (syncRemote) syncStateToRemote();
  return true;
}

// ── Auto Settle on Next Slide ──
// 需求：如果跳下一頁的話才直接加步數
function settleSlideOnNext(slideEl) {
  if (!slideEl) return;

  // Act 1 Q1 (Tree)
  if (slideEl.querySelector('#act1-q1') && !state.act1Revealed.q1) {
    applyAct1Step('q1');
  }

  // Act 1 Q2 (Jump)
  if (slideEl.querySelector('#act1-q2') && !state.act1Revealed.q2) {
    applyAct1Step('q2');
  }

  // Act 1 Q3 (Horseshoe: horse -7)
  if ((slideEl.querySelector('#slipper-result') || getPlainText(slideEl).includes('白馬 後退 7 步')) && !state.act1Revealed.q3) {
    applyAct1Step('q3');
  }

  // Act 2 Q1..Q4
  ['q1', 'q2', 'q3', 'q4'].forEach(qid => {
    if (slideEl.querySelector(`#act2-${qid}`) && !state.act2Revealed[qid]) {
      applyAct2Score(qid);
    }
  });
}

// ── Score Board & Progress Sidebar Update ──
function updateScoreBoard() {
  ANIMALS.forEach(a => {
    const els = document.querySelectorAll(`.score-value-${a.id}`);
    els.forEach(el => {
      el.textContent = state.scores[a.id];
    });
  });
  updateProgressSidebar();
  syncStateToRemote();
}


function updateProgressSidebar() {
  ANIMALS.forEach(a => {
    const bar = document.getElementById(`progress-bar-${a.id}`);
    if (bar) {
      const pct = Math.min((Math.max(state.scores[a.id], 0) / 25) * 100, 100);
      bar.style.height = pct + '%';
    }
  });
}

// ── Floating Particles ──
function createParticles() {
  const container = document.querySelector('.particles');
  if (!container) return;
  for (let i = 0; i < 30; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.left = Math.random() * 100 + '%';
    p.style.animationDuration = (8 + Math.random() * 12) + 's';
    p.style.animationDelay = Math.random() * 10 + 's';
    p.style.width = (2 + Math.random() * 3) + 'px';
    p.style.height = p.style.width;
    container.appendChild(p);
  }
}

// ── 動態載入文字包內容 (Apply Content Pack) ──
function applyAppContent() {
  if (!window.APP_CONTENT) return;
  const c = window.APP_CONTENT;
  if (c.info && c.info.mainTitle) {
    document.querySelectorAll('.title-main').forEach(el => el.innerHTML = c.info.mainTitle);
  }
  if (Array.isArray(c.animals)) {
    c.animals.forEach(na => {
      const existing = ANIMALS.find(a => a.id === na.id);
      if (existing) Object.assign(existing, na);
    });
  }
}

// ── Init ──
document.addEventListener('DOMContentLoaded', () => {
  if (isSharedViewer) document.body.classList.add('shared-viewer');

  const slides = document.querySelectorAll('.slide');
  state.totalSlides = slides.length;
  if (slides.length > 0) slides[0].classList.add('active');

  applyAppContent();
  highlightClassroomRulePhrase();
  formatZhuyin();
  setupSecondSlideRock();
  setupClassroomRulesReveal();
  document.querySelectorAll('#presentation rt').forEach((annotation) => {
    const originalSize = parseFloat(getComputedStyle(annotation).fontSize);
    annotation.style.fontSize = `${originalSize * 1.5}px`;
  });
  document.body.classList.add('uniform-text-size');
  updateCounter();
  createParticles();
  updateProgressSidebar();

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (isSharedViewer) return;
    const activeSlide = document.querySelectorAll('.slide')[state.current];
    if (e.key === 'Enter' && activeSlide?.querySelector('.frog-unsaid-text')) {
      e.preventDefault();
      if (!e.repeat) advanceFrogUnspoken();
      return;
    }
    if (e.key === 'Enter' && activeSlide?.classList.contains('slide9-ink-reveal-slide')) {
      e.preventDefault();
      if (!e.repeat) advanceSlide9InkReveal();
      return;
    }
    if (e.key === 'Enter' && activeSlide?.classList.contains('crow-mystery-reveal-slide')) {
      e.preventDefault();
      if (!e.repeat) triggerCurrentSlideInteractive();
      return;
    }
    if (activeSlide?.classList.contains('intro-animal-reveal-slide') && /^[1-4]$/.test(e.key)) {
      e.preventDefault();
      if (!e.repeat) revealIntroAnimal(Number(e.key) - 1);
      return;
    }
    if (activeSlide?.classList.contains('slide32-emoji-reveal-slide') && /^[1-4]$/.test(e.key)) {
      e.preventDefault();
      if (!e.repeat) revealSlide32Emoji(Number(e.key) - 1);
      return;
    }
    const act2OptionGrid = activeSlide?.querySelector('#act2-q1, #act2-q2, #act2-q3, #act2-q4');
    if (act2OptionGrid && /^[1-4]$/.test(e.key)) {
      e.preventDefault();
      if (!e.repeat) {
        const optionIndex = Number(e.key) - 1;
        if (act2OptionGrid.id === 'act2-q1') revealAct2Option(optionIndex);
        else revealAct2OptionCard(act2OptionGrid.id.slice('act2-'.length), optionIndex);
      }
      return;
    }
    if (e.key === 'Enter' && (state.current === 1 || activeSlide?.querySelector('.classroom-reveal-row, .slide30-animal'))) {
      e.preventDefault();
      if (!e.repeat) {
        if (state.current === 1) advanceSecondSlideRock();
        else advanceClassroomRulesReveal();
      }
      return;
    }
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); next(); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); prev(); }
  });

  // QA answer click sound
  document.querySelectorAll('.qa-answer').forEach(el => {
    el.addEventListener('click', () => {
      sfx.playOptionCard();
    });
  });

  // Resume AudioContext on first user interaction
  const unlockAudio = () => {
    sfx.init();
    document.removeEventListener('click', unlockAudio);
    document.removeEventListener('keydown', unlockAudio);
  };
  document.addEventListener('click', unlockAudio);
  document.addEventListener('keydown', unlockAudio);

  // 初始化手機遙控系統
  initRemoteBridge();
});

// ============================================================
// 手機遙控投影系統 (Remote Control Bridge & SSE Client)
// ============================================================

let remoteBridgeState = {
  remoteUrl: '',
  qrRendered: false,
  evtSource: null,
  clientCount: 0
};
let remoteSyncQueue = Promise.resolve();

function getApiBase() {
  if (window.location.protocol.startsWith('http')) {
    return window.location.origin;
  }
  return 'http://localhost:8000';
}

function syncStateToRemote() {
  const base = getApiBase();
  const activeSlide = document.querySelectorAll('.slide')[state.current];
  const payload = {
    type: 'syncState',
    data: {
      current: state.current,
      totalSlides: state.totalSlides,
      scores: state.scores,
      questionContext: getRemoteQuestionContext(activeSlide)
    }
  };
  remoteSyncQueue = remoteSyncQueue.then(() => fetch(`${base}/api/command`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })).catch(err => {
      console.warn('Remote state sync failed:', err);
    });
}

function getRemoteQuestionContext(slide) {
  if (!slide) return null;

  const readableText = (element) => {
    if (!element) return '';
    const clone = element.cloneNode(true);
    clone.querySelectorAll('rt').forEach(rt => rt.remove());
    return (clone.textContent || '').replace(/\s+/g, ' ').trim();
  };
  const isRevealed = (element) => element.classList.contains('show') || element.classList.contains('revealed');
  const prompt = readableText(slide.querySelector('.title-question'));
  const introAnimals = Array.from(slide.querySelectorAll('.intro-animal'));
  if (introAnimals.length) {
    const isTreasureAnimalSlide = slide.classList.contains('treasure-animal-reveal-slide');
    return {
      type: isTreasureAnimalSlide ? 'treasureAnimals' : 'introAnimals',
      title: readableText(slide.querySelector('.title-section')),
      prompt: readableText(slide.querySelector('.intro-prompt')) || '森林裡住著四位大明星',
      options: introAnimals.map((animal, index) => {
        const revealed = animal.classList.contains('is-revealed');
        return {
          label: String(index + 1),
          clue: isTreasureAnimalSlide ? animal.dataset.clue || '' : undefined,
          animal: isTreasureAnimalSlide && !revealed ? '' : animal.dataset.animal || '',
          revealed
        };
      })
    };
  }
  const slide32Emojis = Array.from(slide.querySelectorAll('.slide32-animal-emoji'));
  if (slide32Emojis.length) {
    const animalCopy = Array.from(slide.querySelectorAll('.slide32-animal-copy'));
    return {
      type: 'slide32Emojis',
      title: readableText(slide.querySelector('.title-section')),
      prompt: readableText(slide.querySelector('.slide32-intro')),
      options: slide32Emojis.map((emoji, index) => {
        const revealed = emoji.classList.contains('is-revealed');
        const animalText = readableText(animalCopy[index]);
        return {
          label: String(index + 1),
          animal: revealed ? animalText.split('：')[0] : '',
          revealed
        };
      })
    };
  }
  const animalAnswers = Array.from(slide.querySelectorAll('.qa-answer'));
  if (animalAnswers.length) {
    return {
      type: 'animalAnswers',
      title: readableText(slide.querySelector('.title-section')),
      prompt,
      options: animalAnswers.map((card, index) => {
        const revealed = isRevealed(card);
        const detail = card.querySelector('.qa-detail');
        const answerContent = detail ? detail.cloneNode(true) : null;
        if (answerContent) answerContent.querySelectorAll('.qa-steps').forEach(el => el.remove());

        return {
          label: String.fromCharCode(65 + index),
          animal: readableText(card.querySelector('.qa-animal-name')),
          answer: revealed ? readableText(answerContent) : '',
          steps: revealed ? readableText(card.querySelector('.qa-steps')) : '',
          revealed
        };
      })
    };
  }

  const options = Array.from(slide.querySelectorAll('.option-card'));
  const questionMatch = slide.querySelector('[id^="act2-q"]');
  if (!options.length || !questionMatch) return null;

  const questionId = questionMatch.id.slice('act2-'.length);
  if (state.act2AnimalAnswers[questionId]) {
    const assignments = state.act2AnimalAnswers[questionId];
    return {
      type: 'act2AnimalAnswers',
      questionId,
      title: readableText(slide.querySelector('.title-section')),
      prompt,
      animals: ANIMALS.map(animal => ({
        id: animal.id,
        name: animal.name,
        emoji: ACT2_ANIMAL_EMOJIS[animal.id],
        image: animal.img
      })),
      assignments: { ...assignments },
      options: options.map((card, index) => {
        const revealed = isRevealed(card);
        return {
          label: String(index + 1),
          answer: readableText(card.querySelector('.option-text')),
          result: revealed ? readableText(card.querySelector('.option-result')) : '',
          revealed,
          animals: Object.entries(assignments)
            .filter(([, assignedIndex]) => assignedIndex === index)
            .map(([animalId]) => animalId)
        };
      })
    };
  }

  return {
    type: 'sharedAnswers',
    title: readableText(slide.querySelector('.title-section')),
    prompt,
    options: options.map(card => {
      const revealed = isRevealed(card);
      return {
        label: readableText(card.querySelector('.option-label')),
        answer: revealed ? readableText(card.querySelector('.option-text')) : '',
        revealed
      };
    })
  };
}

function initRemoteBridge() {
  const base = getApiBase();

  // 1. 取得本機 IP 與手機遙控網址
  fetch(`${base}/api/info`)
    .then(r => r.json())
    .then(info => {
      remoteBridgeState.remoteUrl = info.remoteUrl;
      renderQRCode(info.remoteUrl);
    })
    .catch(err => {
      console.log('Remote info unavailable, server might not be running yet:', err);
    });

  // 2. 建立 SSE 即時連線接收手機端指令
  connectRemoteSSE();
}

function renderQRCode(url) {
  const container = document.getElementById('remote-qrcode');
  if (!container || !url) return;
  container.innerHTML = '';

  let success = false;
  if (typeof QRCode !== 'undefined') {
    try {
      new QRCode(container, {
        text: url,
        width: 190,
        height: 190,
        colorDark: '#0d141b',
        colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.M
      });
      success = true;
    } catch (e) {
      console.warn('QRCode JS error:', e);
    }
  }

  // 雙重保證：若離線庫未成功建立節點，以 QR API 圖片備援
  if (!success || !container.hasChildNodes()) {
    container.innerHTML = `<img src="https://api.qrserver.com/v1/create-qr-code/?size=190x190&data=${encodeURIComponent(url)}" alt="QR Code" style="width:190px;height:190px;display:block;border-radius:4px;">`;
  }
}

function connectRemoteSSE() {
  const base = getApiBase();
  if (remoteBridgeState.evtSource) {
    remoteBridgeState.evtSource.close();
  }

  try {
    const es = new EventSource(`${base}/api/events`);
    remoteBridgeState.evtSource = es;

    es.onmessage = (e) => {
      try {
        const payload = JSON.parse(e.data);
        handleRemoteCommand(payload.type, payload.data);
      } catch (err) {}
    };

    es.onerror = () => {
      updateRemoteStatusBadge(0);
    };
  } catch (e) {
    console.log('SSE connection error:', e);
  }
}


function handleRemoteCommand(type, data) {
  const laserDot = document.getElementById('laser-pointer');

  switch (type) {
    case 'init':
    case 'syncState':
      applyRemoteSyncState(data);
      break;

    case 'client_count':
      updateRemoteStatusBadge(data.count || 0);
      break;

    case 'next':
      next();
      break;

    case 'prev':
      prev();
      break;

    case 'goto':
      if (typeof data.index === 'number') goTo(data.index);
      break;

    case 'first':
      goTo(0);
      break;

    case 'toggleSound':
      toggleSound();
      break;

    case 'draw':
      startDraw();
      break;

    case 'resetDraw':
      resetDraw();
      break;

    case 'interact':
    case 'reveal':
      triggerCurrentSlideInteractive();
      syncStateToRemote();
      break;

    case 'revealOption':
      if (typeof data.index === 'number') {
        triggerSingleOptionReveal(data.index);
        syncStateToRemote();
      }
      break;

    case 'assignAct2AnimalAnswer':
      if (typeof data.animalId === 'string' && typeof data.optionIndex === 'number') {
        const questionId = typeof data.questionId === 'string' ? data.questionId : 'q1';
        if (assignAct2AnimalAnswer(questionId, data.animalId, data.optionIndex, false)) syncStateToRemote();
      }
      break;

    case 'revealSlipper':
      revealGlassSlipper();
      break;

    case 'adjustScore':
      if (data.animal && data.delta) {
        state.scores[data.animal] = Math.max(0, (state.scores[data.animal] || 0) + data.delta);
        updateScoreBoard();
        sfx.playScore();
      }
      break;

    case 'laser':
      if (laserDot) {
        if (data.active) {
          laserDot.classList.add('active');
          laserDot.style.left = (data.x * 100) + 'vw';
          laserDot.style.top = (data.y * 100) + 'vh';
        } else {
          laserDot.classList.remove('active');
        }
      }
      break;
  }
}

function applyRemoteSyncState(data) {
  if (typeof data.current === 'number') {
    const slides = document.querySelectorAll('.slide');
    if (data.current >= 0 && data.current < slides.length) {
      slides.forEach((slide, index) => {
        slide.classList.toggle('active', index === data.current);
        slide.classList.remove('exit-left');
      });
      state.current = data.current;
      updateCounter();
    }
  }

  if (data.scores) {
    state.scores = { ...state.scores, ...data.scores };
    ANIMALS.forEach(animal => {
      document.querySelectorAll(`.score-value-${animal.id}`).forEach(element => {
        element.textContent = state.scores[animal.id];
      });
    });
    updateProgressSidebar();
  }
}

function setupSecondSlideRock() {
  const secondSlide = document.querySelectorAll('.slide')[1];
  const box = secondSlide && secondSlide.querySelector('.rpg-box');
  if (!box) return;

  const overlay = document.createElement('div');
  overlay.id = 'second-slide-rock';
  overlay.className = 'rock-reveal-overlay';

  const hint = document.createElement('span');
  hint.id = 'second-slide-rock-hint';
  hint.className = 'rock-reveal-status';
  hint.setAttribute('role', 'status');
  hint.setAttribute('aria-live', 'polite');
  hint.textContent = '按 Enter 或手機互動鍵 推開石頭 0 / 3';

  overlay.append(hint);
  for (let index = 1; index <= 6; index += 1) {
    const shard = document.createElement('span');
    shard.className = `rock-shard rock-shard-${index}`;
    shard.setAttribute('aria-hidden', 'true');
    overlay.append(shard);
  }
  box.classList.add('rock-covered');
  box.append(overlay);
}

function setupClassroomRulesReveal() {
  const thirdSlide = document.querySelectorAll('.slide')[2];
  if (!thirdSlide) return;

  thirdSlide
    .querySelectorAll('.classroom-rule-list > div, .classroom-score-rules > div')
    .forEach(row => row.classList.add('classroom-reveal-row'));
}

function highlightClassroomRulePhrase() {
  const thirdSlide = document.querySelectorAll('.slide')[2];
  const row = thirdSlide && thirdSlide.querySelector('.classroom-score-rules > div:last-child');
  if (!row) return;

  const walker = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const textNode = walker.currentNode;
    const text = textNode.textContent;
    const phraseIndex = text.indexOf('亂回答');
    if (phraseIndex < 0) continue;

    const highlight = document.createElement('span');
    highlight.className = 'classroom-rule-highlight';
    highlight.textContent = '亂回答';

    const parent = textNode.parentNode;
    if (phraseIndex > 0) parent.insertBefore(document.createTextNode(text.slice(0, phraseIndex)), textNode);
    parent.insertBefore(highlight, textNode);
    if (phraseIndex + 3 < text.length) {
      parent.insertBefore(document.createTextNode(text.slice(phraseIndex + 3)), textNode);
    }
    parent.removeChild(textNode);
    return;
  }
}

let secondSlideRockSteps = 0;
function advanceClassroomRulesReveal() {
  const activeSlide = document.querySelectorAll('.slide')[state.current];
  const animals = activeSlide?.querySelectorAll('.slide30-animal');
  if (animals?.length) {
    const nextAnimal = Array.from(animals).find(animal => animal.hidden);
    if (nextAnimal) {
      nextAnimal.hidden = false;
      nextAnimal.classList.add('is-revealed');
    }
    return true;
  }

  const rows = activeSlide?.querySelectorAll('.classroom-reveal-row');
  if (!rows || rows.length === 0) return false;

  const nextRow = Array.from(rows).find(row => !row.classList.contains('is-revealed'));
  if (!nextRow) return true;

  nextRow.hidden = false;
  nextRow.classList.add('is-revealed');
  return true;
}

function advanceSecondSlideRock() {
  if (state.current !== 1) return false;

  const overlay = document.getElementById('second-slide-rock');
  const box = overlay && overlay.closest('.rpg-box');
  const hint = document.getElementById('second-slide-rock-hint');
  if (!overlay || !box || !hint) return false;
  if (secondSlideRockSteps >= 3) return true;

  secondSlideRockSteps += 1;
  overlay.classList.remove('rock-step-1', 'rock-step-2');

  if (secondSlideRockSteps === 1) {
    overlay.classList.add('rock-step-1');
    hint.textContent = '石頭往右滑！1 / 3';
  } else if (secondSlideRockSteps === 2) {
    overlay.classList.add('rock-step-2');
    hint.textContent = '石頭往左滑！2 / 3';
  } else {
    overlay.classList.add('rock-open');
    box.classList.add('rock-open');
    hint.textContent = '石頭爆開了！';
  }

  return true;
}

// ── 智慧單一互動鍵 ──
function triggerCurrentSlideInteractive() {
  const slides = document.querySelectorAll('.slide');
  const activeSlide = slides[state.current];
  if (!activeSlide) return;

  if (activeSlide.classList.contains('slide9-ink-reveal-slide')) {
    advanceSlide9InkReveal();
    return;
  }

  if (activeSlide.querySelector('.frog-unsaid-text')) {
    advanceFrogUnspoken(false);
    return;
  }

  const introAnimals = activeSlide.querySelectorAll('.intro-animal');
  if (introAnimals.length) {
    introAnimals.forEach((_, index) => revealIntroAnimal(index, false));
    return;
  }

  const slide32Emojis = activeSlide.querySelectorAll('.slide32-animal-emoji');
  if (slide32Emojis.length) {
    slide32Emojis.forEach((_, index) => revealSlide32Emoji(index, false));
    return;
  }

  const act2Q1Cards = activeSlide.querySelectorAll('#act2-q1 .option-card');
  if (act2Q1Cards.length) {
    handleAct2Reveal('q1');
    return;
  }

  if (advanceSecondSlideRock()) return;
  if (advanceClassroomRulesReveal()) return;

  // 1. 若在抽卡頁 (Slide 5)
  if (activeSlide.querySelector('#draw-container')) {
    startDraw();
    return;
  }

  // 2. 若在馬蹄鐵關卡
  const btnSlipper = activeSlide.querySelector('#btn-reveal-slipper');
  if (btnSlipper && btnSlipper.style.display !== 'none') {
    revealGlassSlipper();
    return;
  }

  // 3. 活動一 Q1 / Q2
  if (activeSlide.querySelector('#act1-q1')) {
    handleAct1Q1Reveal();
    return;
  }
  if (activeSlide.querySelector('#act1-q2')) {
    handleAct1Q2Reveal();
    return;
  }

  // 4. 活動二 Q1~Q6
  for (let i = 1; i <= 4; i++) {
    if (activeSlide.querySelector(`#act2-q${i}`)) {
      handleAct2Reveal(`q${i}`);
      return;
    }
  }

  // 5. 若有未點開的 action-btn / btn-reveal-tag
  const btn = activeSlide.querySelector('.btn-reveal-tag, .action-btn:not(#btn-sound-toggle):not(#btn-remote-toggle)');
  if (btn && btn.offsetParent !== null && !btn.disabled) {
    btn.click();
    return;
  }

  // 6. 通用：點開目前投影片中的所有 QA 項目
  const options = activeSlide.querySelectorAll('.qa-answer, .option-card');
  if (options.length > 0) {
    options.forEach(el => {
      el.classList.add('show', 'revealed');
      const d = el.querySelector('.qa-detail, .option-result');
      if (d) d.style.display = 'block';
    });
    sfx.playOptionCard();
  }
}

// ── 四個選項逐一打開 ──
function triggerSingleOptionReveal(optionIndex) {
  const slides = document.querySelectorAll('.slide');
  const activeSlide = slides[state.current];
  if (!activeSlide) return;

  // 4. 大明星介紹頁的四隻動物
  const introAnimals = activeSlide.querySelectorAll('.intro-animal');
  if (introAnimals.length > optionIndex) {
    revealIntroAnimal(optionIndex, false);
    return;
  }

  const slide32Emojis = activeSlide.querySelectorAll('.slide32-animal-emoji');
  if (slide32Emojis.length > optionIndex) {
    revealSlide32Emoji(optionIndex, false);
    return;
  }

  if (activeSlide.querySelector('#act2-q1')) {
    revealAct2Option(optionIndex, false);
    return;
  }

  const act2OptionGrid = activeSlide.querySelector('#act2-q2, #act2-q3, #act2-q4');
  if (act2OptionGrid) {
    revealAct2OptionCard(act2OptionGrid.id.slice('act2-'.length), optionIndex, false);
    return;
  }

  // 1. 若在抽卡頁（點 A/B/C/D 分別翻開第 1/2/3/4 組動物）
  const drawSlots = activeSlide.querySelectorAll('.draw-slot');
  if (drawSlots.length > optionIndex) {
    drawAnimalForGroup(optionIndex);
    return;
  }

  // 2. 活動一的 .qa-answer (松鼠、青蛙、烏鴉、白馬)
  const qaAnswers = activeSlide.querySelectorAll('.qa-answer');
  if (qaAnswers.length > optionIndex) {
    const target = qaAnswers[optionIndex];
    if (activeSlide.querySelector('#act1-q1')) {
      handleAct1Q1CardReveal(target);
      return;
    }
    if (activeSlide.querySelector('#act1-q2')) {
      handleAct1Q2CardReveal(target);
      return;
    }
    target.classList.toggle('show');
    target.classList.add('revealed');
    const d = target.querySelector('.qa-detail');
    if (d) d.style.display = 'block';
    sfx.playOptionCard();

    // 檢查是否 4 個選項都已揭曉，若全部揭曉則自動結算該題步數
    const allShown = Array.from(qaAnswers).every(el => el.classList.contains('show'));
    if (allShown) {
      if (activeSlide.querySelector('#act1-q1')) applyAct1Step('q1');
      if (activeSlide.querySelector('#act1-q2')) applyAct1Step('q2');
    }
    return;
  }

  // 3. 活動二的 .option-card (A, B, C, D)
  const optionCards = activeSlide.querySelectorAll('.option-card');
  if (optionCards.length > optionIndex) {
    const target = optionCards[optionIndex];
    revealOption(target);

    // 檢查是否 4 個選項都已揭曉
    const allRevealed = Array.from(optionCards).every(el => el.classList.contains('show') || el.classList.contains('revealed'));
    if (allRevealed) {
      for (let i = 1; i <= 4; i++) {
        if (activeSlide.querySelector(`#act2-q${i}`)) {
          applyAct2Score(`q${i}`);
          break;
        }
      }
    }
    return;
  }

  // 4. 四面鏡子 (.trait-card)
  const traitCards = activeSlide.querySelectorAll('.trait-card');
  if (traitCards.length > optionIndex) {
    const card = traitCards[optionIndex];
    card.classList.add('revealed');
    sfx.playOptionCard();
    return;
  }
}

function updateRemoteStatusBadge(count) {
  remoteBridgeState.clientCount = count;
  const btn = document.getElementById('btn-remote-toggle');
  if (btn) btn.classList.toggle('connected', count > 0);
}

// ── Remote Modal Controls ──
function toggleRemoteModal() {
  const modal = document.getElementById('remote-modal');
  if (!modal) return;
  if (modal.classList.contains('show')) {
    closeRemoteModal();
  } else {
    openRemoteModal();
  }
}

function openRemoteModal() {
  const modal = document.getElementById('remote-modal');
  if (!modal) return;
  sfx.playClick();

  const base = getApiBase();
  fetch(`${base}/api/info`)
    .then(r => r.json())
    .then(info => {
      remoteBridgeState.remoteUrl = info.remoteUrl;
      renderQRCode(info.remoteUrl);
    })
    .catch(() => {
      if (remoteBridgeState.remoteUrl) {
        renderQRCode(remoteBridgeState.remoteUrl);
      }
    });

  modal.classList.add('show');
}


function closeRemoteModal() {
  const modal = document.getElementById('remote-modal');
  if (modal) {
    modal.classList.remove('show');
    sfx.playClick();
  }
}
