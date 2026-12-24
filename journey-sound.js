// Sound for Explore My Journey. The music loads only after the button is clicked.
// Two layers play together: the core melody, and drums and bass that grow with every stop.
// To use other music: replace journey-sound.mp3 with a file of the same name and set LAYER = ''.
(() => {
  const FILE = 'journey-sound.mp3';
  const LAYER = 'journey-sound-2.mp3';
  const GROWTH = [0.12, 0.28, 0.42, 0.58, 0.72, 0.86, 1]; // strength of the second layer at each stop
  const VOLUME = 0.6;    // background music, 0 to 1
  const EFFECTS = 0.5;  // flight and arrival sounds, 0 to 1
  const box = document.getElementById('journey'), button = box && box.querySelector('.j-sound');
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!button) return;
  if (!Ctx) { button.hidden = true; return; }
  let ctx, music, grow, fx, loading, tags = [], sleep, stop_ = 1, playing = false, on = true;
  try { on = localStorage.getItem('journey-sound') !== 'off'; } catch (e) {}

  const label = () => { button.setAttribute('aria-pressed', on); button.querySelector('span').textContent = on ? 'Sound on' : 'Sound off'; };
  const fade = (to, s) => { const g = music.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(to, t + s); };
  const names = [FILE, LAYER].filter(Boolean);
  const get = f => fetch(f).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((ok, no) => ctx.decodeAudioData(b, ok, no)));
  const playTags = () => { tags.forEach(t => { t.currentTime = tags[0].currentTime; }); tags.forEach(t => t.play().catch(() => {})); };
  const load = () => loading || (loading = Promise.all(names.map(get)).then(list => {
    const at = ctx.currentTime + 0.05;
    list.forEach((b, i) => {
      const s = ctx.createBufferSource(); s.buffer = b; s.loop = true;
      if (Math.abs(b.duration - 72.11) < 0.3) { s.loopStart = 0.25; s.loopEnd = 0.25 + 640 / 9; } // seamless loop of the original piece
      s.connect(i ? grow : music); s.start(at, s.loopStart);
    });
    if (playing) { music.gain.value = 0; fade(VOLUME, 2); }
  })
    // opened from a folder: browsers do not allow fetch there, so plain audio elements play the files
    .catch(() => { tags = names.map((f, i) => { const t = new Audio(f); t.loop = true; t.volume = VOLUME * (i ? GROWTH[stop_ - 1] : 1); return t; }); if (playing) playTags(); }));
  // the second layer follows the stop on the map
  const level = (n, s) => {
    stop_ = n; if (!ctx) return;
    const g = grow.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(GROWTH[n - 1], t + Math.max(s, 0.6));
    if (tags[1]) tags[1].volume = VOLUME * GROWTH[n - 1];
  };

  function play() {
    if (!on) return;
    if (!ctx) {
      ctx = new Ctx(); music = ctx.createGain(); grow = ctx.createGain(); fx = ctx.createGain(); music.gain.value = 0; grow.gain.value = GROWTH[stop_ - 1]; grow.connect(music); fx.gain.value = EFFECTS;
      music.connect(ctx.destination); fx.connect(ctx.destination);
    }
    clearTimeout(sleep); playing = true; ctx.resume(); fx.gain.value = EFFECTS; load();
    if (tags.length) playTags(); else fade(VOLUME, 1.5);
  }
  function stop(s = 0.7) {
    if (!playing) return;
    playing = false; fade(0, s); fx.gain.setTargetAtTime(0, ctx.currentTime, s / 4); tags.forEach(t => t.pause());
    clearTimeout(sleep); sleep = setTimeout(() => { if (!playing) ctx.suspend(); }, s * 1000 + 100);
  }
  const ready = () => playing && ctx.state === 'running';

  // soft rush of air while the map flies
  function fly(s) {
    if (!ready() || s < 0.5) return;
    const t = ctx.currentTime, n = Math.ceil(ctx.sampleRate * s), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = b; f.type = 'bandpass'; f.Q.value = 0.8;
    f.frequency.setValueAtTime(180, t); f.frequency.exponentialRampToValueAtTime(900, t + s * 0.5); f.frequency.exponentialRampToValueAtTime(200, t + s);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.2, t + s * 0.48); g.gain.linearRampToValueAtTime(0, t + s);
    src.connect(f); f.connect(g); g.connect(fx); src.start(t);
    fly.last = g;
  }
  // a new flight started before the last one ended
  const hush = () => { if (fly.last) { fly.last.gain.cancelScheduledValues(ctx.currentTime); fly.last.gain.setTargetAtTime(0, ctx.currentTime, 0.12); fly.last = null; } };
  // two small bells on arrival, one step higher at each stop, in the same pelog tuning as the music
  const PELOG = [0, 125, 275, 675, 790], tone = k => 293 * 2 ** ((PELOG[k % 5] + 1200 * Math.floor(k / 5)) / 1200);
  function arrive(step) {
    if (!ready()) return;
    (step === 7 ? [5, 8, 10, 13] : [step + 4, step + 7]).forEach((note, k) => {
      const t = ctx.currentTime + k * 0.13, hz = tone(note);
      [[1, 0.13], [2.76, 0.025]].forEach(([r, a]) => {
        const o = ctx.createOscillator(), g = ctx.createGain(), len = r > 1 ? 0.7 : 2.4;
        o.frequency.value = hz * r; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
        o.connect(g); g.connect(fx); o.start(t); o.stop(t + len);
      });
    });
  }

  button.addEventListener('click', () => { on = !on; try { localStorage.setItem('journey-sound', on ? 'on' : 'off'); } catch (e) {} label(); if (on) play(); else stop(0.3); });
  document.addEventListener('visibilitychange', () => { if (box.hidden) return; if (document.hidden) stop(0.3); else play(); });
  addEventListener('pagehide', () => stop(0.1));
  label();
  window.journeySound = { play, stop, fly(s, step) { level(step, s); if (ready()) { hush(); fly(s); } }, arrive, state: () => ({ on, playing, ctx: ctx && ctx.state, tags: tags.map(t => [t.paused, +t.volume.toFixed(2), +t.currentTime.toFixed(2)]), grow: grow && +grow.gain.value.toFixed(2), gain: music && music.gain.value }) };
})();
