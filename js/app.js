/* ---------------------------------------------------------------
   100 WAYS TO SAY SORRY — canvas edition
   The turtle sketch, ported to a responsive full-screen wheel.
   --------------------------------------------------------------- */

(() => {
  'use strict';

  const PHRASES = [
    "I'm so sorry", "I was wrong", "Please forgive me",
    "I take full responsibility", "That was my mistake",
    "I should have listened", "I owe you an apology",
    "I didn't mean to hurt you", "I'm sorry I let you down", "I messed up",
    "I'm truly sorry", "I regret my words", "I was selfish",
    "I should have been there", "I'm sorry for yelling",
    "I'm sorry I wasn't honest", "I was not thinking of you",
    "I handled it badly", "I'm ashamed of how I acted", "You deserved better",
    "I'm sorry I broke my promise", "I'm sorry I forgot",
    "I put my pride first", "I'm sorry I didn't call", "I was unfair to you",
    "I judged too quickly", "I'm sorry I dismissed you",
    "I should have trusted you", "I'm sorry I interrupted", "I wasn't fair",
    "I made it about me", "I'm sorry I was distant",
    "I'm sorry I was late again", "I ignored what you needed",
    "I let my temper win", "I said things I didn't mean",
    "I'm sorry I made you worry", "I didn't see your side",
    "I should have asked first", "I'm sorry I stayed silent",
    "I took you for granted", "I'm sorry I was careless",
    "My words were unkind", "I'm sorry for the silence",
    "I was too proud to say it", "I'm sorry I wasn't listening",
    "I hurt someone I love", "I'm sorry I broke your trust",
    "I should have said it sooner", "I'm sorry it took so long",
    "I'm sorry I made excuses", "No excuses, just sorry",
    "I want to make it right", "Let me make it up to you",
    "I'm here to listen now", "I'll do better, I promise",
    "I'll be more patient", "I'm learning from this",
    "Tell me how to fix it", "I miss you, and I'm sorry",
    "You matter more than winning", "I can't lose you over this",
    "I'm sorry for the hurt", "I'm sorry for the tears",
    "I wish I could undo it", "I'd take it back if I could",
    "I'm sorry for my harsh words", "I was scared and lashed out",
    "I let stress speak for me", "I'm sorry I wasn't kind",
    "You didn't deserve that", "It was never your fault",
    "I'm sorry I blamed you", "I'm sorry I compared us",
    "I'm sorry I overreacted", "I misunderstood you",
    "I wasn't there for you", "I should have shown up",
    "I'm sorry I missed it", "I forgot what mattered",
    "I was busy, not present", "I took it out on you",
    "I'm sorry for the bad timing", "I made you feel small",
    "I'm sorry I wasn't gentle", "I'm sorry I held a grudge",
    "I let it go on too long", "I should have spoken first",
    "I'm sorry I lied", "I'm sorry I hid the truth",
    "You can trust me again", "Give me another chance", "I'm ready to talk",
    "I'm sorry, and I mean it", "I'm sorry from my heart",
    "Forgive me when you can", "I'm grateful for you",
    "I love you, and I'm sorry", "Can we start over?", "I'm sorry. Ruhi I Love u Always ."
  ];

  const N = PHRASES.length;
  const TAU = Math.PI * 2;

  const STOPS = [
    [0.42, 0.52, 0.98],   // indigo
    [0.68, 0.48, 0.96],   // violet
    [0.96, 0.46, 0.68],   // rose
    [1.00, 0.62, 0.45],   // coral
    [1.00, 0.82, 0.46]    // gold
  ];
  const CREAM = [1.0, 0.95, 0.88];
  const GOLD  = [0.86, 0.69, 0.40];
  const FLASH = [1.0, 0.97, 0.92];
  const INK   = [0.06, 0.05, 0.13];

  const SANS  = '"Helvetica Neue", Helvetica, Arial, sans-serif';
  const SERIF = 'Georgia, "Times New Roman", serif';

  /* ---------------- helpers ---------------- */

  const clamp = (v, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v);
  const mix = (a, b, k) => a.map((p, i) => p + (b[i] - p) * k);
  const css = (c, alpha = 1) =>
    `rgba(${Math.round(clamp(c[0]) * 255)},${Math.round(clamp(c[1]) * 255)},${Math.round(clamp(c[2]) * 255)},${alpha})`;

  function palette(k) {
    k = clamp(k) * (STOPS.length - 1);
    const i = Math.min(Math.floor(k), STOPS.length - 2);
    return mix(STOPS[i], STOPS[i + 1], k - i);
  }

  /* ---------------- dom ---------------- */

  const canvas   = document.getElementById('wheel');
  const ctx      = canvas.getContext('2d');
  const song     = document.getElementById('song');
  const overlay  = document.getElementById('start');
  const beginBtn = document.getElementById('beginBtn');
  const soundBtn = document.getElementById('soundBtn');

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- layout ---------------- */

  let W = 0, H = 0, DPR = 1, cx = 0, cy = 0, S = 0;
  let RMAX = 0, R0 = 0, FONT = 10, phraseFont = 18, titleFont = 9, counterFont = 9;
  let spokes = [];
  let sparkles = [];

  function buildSparkles() {
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    sparkles = [];
    for (let i = 0; i < 54; i++) {
      sparkles.push({
        a: rnd() * TAU,
        r: RMAX * (1.0 + rnd() * 0.24),
        s: 0.5 + rnd() * 1.1,
        ph: rnd() * TAU,
        sp: 0.35 + rnd() * 0.9
      });
    }
  }

  function layout() {
    W = window.innerWidth;
    H = window.innerHeight;
    DPR = Math.min(window.devicePixelRatio || 1, 2.5);

    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

    S = Math.min(W, H);
    cx = W / 2;
    cy = H / 2;

    const compact = S < 700;
    RMAX = S * (compact ? 0.472 : 0.455);
    R0 = S * (compact ? 0.185 : 0.235);

    const avail = RMAX - R0;
    FONT = clamp(avail / 13.4, compact ? 6.6 : 8.4, 14.5);

    phraseFont  = clamp(R0 * 0.165, compact ? 11 : 14, 22);
    titleFont   = clamp(R0 * 0.052, compact ? 6.8 : 6.4, 9.5);
    counterFont = clamp(R0 * 0.055, 6.6, 10);

    const prev = spokes;
    spokes = PHRASES.map((text, i) => {
      ctx.font = `500 ${FONT}px ${SANS}`;
      const w = ctx.measureText(text).width;
      let f = FONT;
      if (w > avail * 0.985) f = Math.max(5.4, (FONT * avail * 0.985) / w);
      return {
        text,
        th: Math.PI / 2 - (TAU * i) / N,
        color: palette(i / (N - 1)),
        born: prev[i] ? prev[i].born : -1,
        f
      };
    });

    buildSparkles();
  }

  /* ---------------- state ---------------- */

  const state = {
    started: false,
    t0: 0,
    ticks: 0,
    rot: 0,
    shown: 0,
    cur: -1,
    curT: 0,
    doneT: 0
  };

  function update(t) {
    state.ticks = t / 16;
    state.rot = reduced ? 0 : -0.0006 * state.ticks;

    if (state.shown < N) {
      const s = Math.min(N, Math.floor(t / 144));
      if (s > state.shown) {
        for (let i = state.shown; i < s; i++) spokes[i].born = t;
        state.shown = s;
        state.cur = s - 1;
        state.curT = t;
        if (s === N) state.doneT = t;
      }
    } else if (t - state.doneT > 3200 && t - state.curT > 3600) {
      let k;
      do { k = Math.floor(Math.random() * N); } while (k === state.cur);
      state.cur = k;
      state.curT = t;
    }
  }

  /* ---------------- text helpers ---------------- */

  function wrapText(text, maxW) {
    const words = text.split(' ');
    const lines = [];
    let line = '';
    for (const word of words) {
      const test = line ? line + ' ' + word : word;
      if (line && ctx.measureText(test).width > maxW) {
        lines.push(line);
        line = word;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  function drawFitted(text, x, y, size, maxW, color) {
    ctx.font = `500 ${size}px ${SANS}`;
    const w = ctx.measureText(text).width;
    const f = w > maxW ? (size * maxW) / w : size;
    ctx.font = `500 ${f.toFixed(2)}px ${SANS}`;
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y);
  }

  /* ---------------- drawing ---------------- */

  function draw(t) {
    ctx.clearRect(0, 0, W, H);

    const ringR = RMAX * 1.012;

    // outer hairline
    ctx.beginPath();
    ctx.arc(cx, cy, ringR, 0, TAU);
    ctx.strokeStyle = 'rgba(219,175,102,0.20)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // inner hairline
    ctx.beginPath();
    ctx.arc(cx, cy, R0 * 1.02, 0, TAU);
    ctx.strokeStyle = 'rgba(219,175,102,0.13)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // progress arc — 12 o'clock, clockwise
    const prog = state.shown / N;
    if (prog > 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, RMAX * 1.055, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(prog, 0.99999));
      ctx.strokeStyle = 'rgba(219,175,102,0.85)';
      ctx.lineWidth = 1.8;
      ctx.shadowColor = 'rgba(219,175,102,0.55)';
      ctx.shadowBlur = 12;
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    // drifting sparks outside the ring
    for (const s of sparkles) {
      const a = s.a + (reduced ? 0 : t * 0.00001);
      const x = cx + Math.cos(a) * s.r;
      const y = cy - Math.sin(a) * s.r;
      const tw = Math.max(0, Math.sin(t * 0.001 * s.sp + s.ph));
      const alpha = 0.06 + 0.42 * tw * tw;
      ctx.beginPath();
      ctx.arc(x, y, s.s, 0, TAU);
      ctx.fillStyle = css(CREAM, alpha);
      ctx.fill();
    }

    // ---------------- spokes ----------------
    ctx.textBaseline = 'middle';

    const sweep = (state.ticks * 0.22) % N;
    const slideUnit = S / 800;
    const done = state.shown >= N;

    for (let i = 0; i < N; i++) {
      const p = spokes[i];
      if (p.born < 0) continue;

      const u = clamp((t - p.born) / 650);
      const e = 1 - Math.pow(1 - u, 3);
      if (e <= 0.002) continue;

      const a = p.th + state.rot;
      const r = R0 + (1 - e) * 20 * slideUnit;
      const x = cx + Math.cos(a) * r;
      const y = cy - Math.sin(a) * r;

      let aa = ((a % TAU) + TAU) % TAU;
      const leftHalf = aa > Math.PI / 2 && aa < Math.PI * 1.5;

      let glow = 0;
      if (done) {
        let d = Math.abs(i - sweep);
        d = Math.min(d, N - d);
        glow = Math.exp(-Math.pow(d / 3.0, 2)) * 0.6;
      }
      const pop = u < 0.62 ? 0.85 * Math.sin(Math.PI * clamp((u - 0.08) / 0.54)) : 0;
      const boost = Math.max(glow, pop);

      const col = mix(p.color, FLASH, boost * 0.9);

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-a + (leftHalf ? Math.PI : 0));
      ctx.font = `500 ${p.f.toFixed(2)}px ${SANS}`;
      ctx.textAlign = leftHalf ? 'right' : 'left';

      // faint dark edge keeps the words readable over bright sky
      ctx.lineWidth = Math.max(1, p.f * 0.22);
      ctx.strokeStyle = `rgba(5,5,14,${0.38 * e})`;
      ctx.strokeText(p.text, 0, 0);

      ctx.fillStyle = css(col, 0.94 * e);
      ctx.fillText(p.text, 0, 0);
      ctx.restore();
    }

    // ---------------- centre ----------------
    const pool = ctx.createRadialGradient(cx, cy, 0, cx, cy, R0 * 1.5);
    pool.addColorStop(0, 'rgba(6,6,16,0.60)');
    pool.addColorStop(0.30, 'rgba(6,6,16,0.52)');
    pool.addColorStop(0.62, 'rgba(6,6,16,0.30)');
    pool.addColorStop(0.85, 'rgba(6,6,16,0.12)');
    pool.addColorStop(1, 'rgba(6,6,16,0)');
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.arc(cx, cy, R0 * 1.5, 0, TAU);
    ctx.fill();

    const fadeIn = clamp(t / 900);

    // small gold headings
    ctx.globalAlpha = 0.9 * fadeIn;
    drawFitted('1 0 0   W A Y S   T O   S A Y', cx, cy - R0 * 0.42, titleFont, R0 * 1.72, css(GOLD));
    drawFitted('S O R R Y', cx, cy - R0 * 0.31, titleFont, R0 * 0.72, css(GOLD));
    ctx.globalAlpha = 1;

    // thin rule
    const ruleK = clamp((t - 400) / 900);
    ctx.beginPath();
    ctx.moveTo(cx - R0 * 0.14 * ruleK, cy + R0 * 0.275);
    ctx.lineTo(cx + R0 * 0.14 * ruleK, cy + R0 * 0.275);
    ctx.strokeStyle = css(GOLD, 0.5 * ruleK);
    ctx.lineWidth = 1;
    ctx.stroke();

    // the apology itself
    if (state.cur >= 0) {
      const fe = clamp((t - state.curT) / 300);
      if (fe > 0.01) {
        const text = PHRASES[state.cur];
        const maxW = R0 * 1.64;
        let f = phraseFont;
        let lines = [];
        while (f >= 9) {
          ctx.font = `italic 400 ${f.toFixed(1)}px ${SERIF}`;
          lines = wrapText(text, maxW);
          if (lines.length <= 2) break;
          f -= 0.6;
        }
        const lh = f * 1.22;
        const top = cy - ((lines.length - 1) * lh) / 2 + R0 * 0.005;

        ctx.font = `italic 400 ${f.toFixed(1)}px ${SERIF}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.globalAlpha = fe;
        ctx.fillStyle = css(mix(CREAM, spokes[state.cur].color, 0.14));
        ctx.shadowColor = 'rgba(0,0,0,0.55)';
        ctx.shadowBlur = 14;
        lines.forEach((line, i) => ctx.fillText(line, cx, top + i * lh));
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;

        // counter
        ctx.globalAlpha = fe;
        drawFitted('N° ' + String(state.cur + 1).padStart(3, '0'),
          cx, cy + R0 * 0.41, counterFont, R0 * 0.9, css(GOLD, 0.9));
        ctx.globalAlpha = 1;
      }
    }
  }

  /* ---------------- loop ---------------- */

  let raf = 0;
  let timeOffset = 0;

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!state.started) return;
    if (!state.t0) state.t0 = now - timeOffset;
    const t = now - state.t0;
    update(t);
    draw(t);
  }

  /* ---------------- audio ---------------- */

  const TARGET_VOL = 0.55;
  let vol = 0;
  let wasPlaying = false;

  function setSoundUI(on) {
    soundBtn.classList.toggle('is-on', on);
    soundBtn.classList.toggle('is-off', !on);
    soundBtn.setAttribute('aria-pressed', String(on));
    soundBtn.setAttribute('aria-label', on ? 'Pause music' : 'Play music');
  }

  function startAudio() {
    vol = 0;
    song.volume = 0;
    const p = song.play();
    if (p && typeof p.then === 'function') {
      p.then(() => setSoundUI(true)).catch(() => setSoundUI(false));
    } else {
      setSoundUI(true);
    }
  }

  function startExperience() {
    if (state.started) return;
    state.started = true;
    document.body.classList.add('started');
    overlay.classList.add('is-gone');
    state.t0 = 0;
    startAudio();
  }

  beginBtn.addEventListener('click', (ev) => {
    ev.stopPropagation();
    startExperience();
  });
  overlay.addEventListener('click', startExperience);

  soundBtn.addEventListener('click', (ev) => {
    ev.stopPropagation();
    if (song.paused) {
      startAudio();
    } else {
      song.pause();
      setSoundUI(false);
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      wasPlaying = !song.paused;
      if (wasPlaying) song.pause();
    } else if (wasPlaying) {
      song.play().then(() => setSoundUI(true)).catch(() => {});
      wasPlaying = false;
    }
  });

  /* ---------------- volume ramp + resize ---------------- */

  function tickVolume() {
    if (!song.paused) {
      vol += (TARGET_VOL - vol) * 0.06;
      if (vol > TARGET_VOL - 0.005) vol = TARGET_VOL;
      song.volume = vol;
    }
    setTimeout(tickVolume, 80);
  }

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(layout, 120);
  });
  window.addEventListener('orientationchange', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(layout, 260);
  });

  /* ---------------- go ---------------- */

  layout();
  setSoundUI(false);
  tickVolume();
  raf = requestAnimationFrame(frame);

  // ?auto — skip the tap gate (handy for screen recording; music needs one tap on the speaker)
  const params = new URLSearchParams(location.search);
  if (params.has('auto')) {
    overlay.style.display = 'none';
    document.body.classList.add('started');
    state.started = true;
    state.t0 = 0;
    timeOffset = Math.max(0, parseFloat(params.get('at') || '0')) * 1000;
  }
})();
