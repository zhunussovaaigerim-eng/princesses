/* Оригинальные мелодии на Web Audio (никаких чужих песен). Звук стартует только после жеста. */
(function () {
  'use strict';

  const N = { C:0, D:2, E:4, F:5, G:7, A:9, B:11 };
  function midi(tok) {
    if (!tok || tok === '-' || tok === '.') return null;
    const m = String(tok).match(/^([A-G])(#|b)?(\d)$/);
    if (!m) return null;
    return 12 * (+m[3] + 1) + N[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  }
  function freq(n) { return 440 * Math.pow(2, (n - 69) / 12); }
  function parse(seq) {
    /* "E4/4 E4/8 F4/8 G4/2 - /4" */
    return seq.trim().split(/\s+/).map(p => {
      const [a, b] = p.split('/');
      return { n: midi(a), d: b ? +b : (a === '-' || a === '.' ? 4 : 4) };
    });
  }

  const TRACKS = [
    { id: 'garden', name: 'Утренний сад', bpm: 92,
      voices: [
        { type: 'triangle', g: .22, seq: parse('E4/4 E4/8 F4/8 G4/4 G4/8 F4/8 E4/4 D4/4 C4/4 C4/8 D4/8 E4/4 E4/8 D4/8 D4/2 E4/4 E4/8 F4/8 G4/4 G4/8 F4/8 E4/4 D4/4 C4/4 D4/4 E4/8 D4/8 C4/2 C4/2') },
        { type: 'sine', g: .1, seq: parse('C3/2 G2/2 C3/2 G2/2 A2/2 E3/2 G2/2 G2/2 C3/2 G2/2 C3/2 G2/2 F2/2 G2/2 C3/2 C3/2') }
      ]},
    { id: 'walk', name: 'Прогулка в королевстве', bpm: 108,
      voices: [
        { type: 'triangle', g: .2, seq: parse('D4/8 B3/8 D4/8 G4/4 A4/8 G4/8 F#4/8 D4/4 E4/8 G4/8 D4/8 B3/4 C4/8 D4/8 G3/2 D4/8 B3/8 D4/8 G4/4 B4/8 A4/8 G4/8 D4/4 E4/8 C4/8 D4/8 B3/4 A3/8 B3/8 G3/2') },
        { type: 'sine', g: .1, seq: parse('G2/2 D3/2 G2/2 D3/2 C3/2 G2/2 D3/2 D3/2 G2/2 D3/2 E3/2 B2/2 C3/2 D3/2 G2/2 G2/2') }
      ]},
    { id: 'meadow', name: 'Летняя поляна', bpm: 88,
      voices: [
        { type: 'sine', g: .24, seq: parse('A4/4 A4/8 G4/8 F4/4 G4/2 C5/2 A4/8 G4/8 F4/8 E4/8 F4/2 F4/4 C5/4 A4/4 G4/4 F4/4 E4/8 F4/8 G4/2 F4/2') },
        { type: 'triangle', g: .08, seq: parse('F3/2 C3/2 F3/2 C3/2 Bb2/2 C3/2 F3/2 F3/2') }
      ]},
    { id: 'waltz', name: 'Звёздный вальс', bpm: 84,
      voices: [
        { type: 'triangle', g: .22, seq: parse('E4/4 D4/8 C4/4 B3/8 A3/4 E4/8 D4/2 D4/8 E4/4 D4/8 C4/4 B3/8 A3/4 G3/8 A3/2 A3/8 C4/4 B3/8 A3/4 E3/8 F3/4 G3/8 A3/2 A3/4') },
        { type: 'sine', g: .1, seq: parse('A2/4. E3/8 A2/4. E3/8 F2/4. C3/8 E2/4. B2/8 A2/4. E3/8 D3/4. A2/8 E2/4. B2/8 A2/2') }
      ]},
    { id: 'lullaby', name: 'Колыбельная замка', bpm: 68,
      voices: [
        { type: 'sine', g: .26, seq: parse('F4/4 E4/4 D4/4 C4/4 D4/2 A3/2 Bb3/4 A3/4 G3/4 F3/4 C4/2 C4/4 F4/4 E4/4 D4/4 C4/8 D4/8 E4/2 F4/2 F4/2') },
        { type: 'triangle', g: .08, seq: parse('F2/2 C3/2 D3/2 A2/2 Bb2/2 C3/2 F2/2 F2/2') }
      ]}
  ];

  const SONGS = {
    anisa:   { bpm: 96, seq: parse('E4/8 G4/8 A4/4 G4/8 E4/8 D4/4 C4/8 D4/8 E4/4 G4/2 E4/8 G4/8 A4/4 C5/8 A4/8 G4/2') },
    aisha:   { bpm: 114, seq: parse('B4/8 D5/8 B4/8 A4/8 F#4/4 D4/8 F#4/8 A4/4 B4/8 A4/8 F#4/2 B4/8 D5/8 E5/8 D5/8 B4/2') },
    maryam:  { bpm: 100, seq: parse('C5/8 D5/8 E5/4 C5/8 A4/8 G4/4 E4/8 G4/8 A4/4 C5/2 C5/8 A4/8 G4/4 E4/2') },
    zlata:   { bpm: 90, seq: parse('D4/8 E4/8 F#4/8 G4/8 A4/4 D5/4 A4/8 G4/8 F#4/4 E4/4 D4/2 D4/8 F#4/8 A4/4 D5/2') },
    zarina:  { bpm: 104, seq: parse('E4/8 G4/8 A4/8 B4/4 A4/8 G4/8 E4/4 D4/8 E4/8 G4/4 A4/2 E4/8 A4/8 C5/8 B4/8 A4/2') },
    elina:   { bpm: 80, seq: parse('G4/4 F4/8 E4/4 D4/8 C4/4 G4/8 A4/2 A4/8 G4/4 E4/8 C4/4 D4/8 E4/2 E4/4') },
    tomiris: { bpm: 110, seq: parse('G3/8 D4/8 G4/4 D4/8 B3/8 G3/4 A3/8 B3/8 D4/4 G4/2 G4/8 F#4/8 G4/4 D4/2') }
  };

  const AudioK = {
    ctx: null, unlocked: false, muted: false, trackId: 'garden',
    master: null, music: null, sfx: null,
    _next: 0, _pos: [], _raf: 0, _singing: null, _songPos: 0, _songNext: 0,

    tracks: TRACKS,

    unlock() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.music = this.ctx.createGain();
        this.sfx = this.ctx.createGain();
        this.music.gain.value = 0.32;
        this.sfx.gain.value = 0.5;
        this.music.connect(this.master);
        this.sfx.connect(this.master);
        this.master.connect(this.ctx.destination);
      }
      this.ctx.resume();
      this.unlocked = true;
      this.master.gain.value = this.muted ? 0 : 1;
      if (!this.muted) this.start();
      return true;
    },

    setMuted(m) {
      this.muted = !!m;
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(t);
      this.master.gain.setTargetAtTime(m ? 0 : 1, t, 0.06);
      if (!m && this.unlocked) this.start();
    },

    setTrack(id) {
      if (id === this.trackId) return;
      this.trackId = id;
      this._pos = [];
      this._next = this.ctx ? this.ctx.currentTime + 0.05 : 0;
    },

    start() {
      if (!this.ctx || this.muted) return;
      if (!this._raf) this.loop();
    },

    _tone(dest, type, f, t, dur, g, slide) {
      const o = this.ctx.createOscillator();
      const e = this.ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, slide), t + dur);
      e.gain.setValueAtTime(0, t);
      e.gain.linearRampToValueAtTime(g, t + Math.min(0.03, dur * .15));
      e.gain.exponentialRampToValueAtTime(0.0008, t + dur);
      o.connect(e); e.connect(dest);
      o.start(t); o.stop(t + dur + 0.02);
    },

    loop() {
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      const look = 0.25;
      if (!this._singing && !this.muted) {
        const tr = TRACKS.find(x => x.id === this.trackId) || TRACKS[0];
        const beat = 60 / tr.bpm;
        if (!this._pos.length) this._pos = tr.voices.map(() => 0);
        if (this._next < t - 1) this._next = t;
        while (this._next < t + look) {
          tr.voices.forEach((v, i) => {
            const seq = v.seq;
            const step = this._pos[i] % seq.length;
            const ev = seq[step];
            const dur = (4 / ev.d) * beat;
            if (ev.n != null) this._tone(this.music, v.type, freq(ev.n), this._next, dur * 0.92, v.g, null);
            this._pos[i] = step + 1;
            if (i === 0) this._hold = dur;
          });
          this._next += this._hold || beat;
        }
      }
      if (this._singing) {
        const s = SONGS[this._singing];
        if (s) {
          const beat = 60 / s.bpm;
          if (this._songNext < t - 1) this._songNext = t;
          while (this._songNext < t + look) {
            const ev = s.seq[this._songPos % s.seq.length];
            const dur = (4 / ev.d) * beat;
            if (ev.n != null) {
              this._tone(this.music, 'triangle', freq(ev.n), this._songNext, dur * 0.9, .28, null);
              this._tone(this.music, 'sine', freq(ev.n) * 2, this._songNext, dur * 0.5, .06, null);
            }
            this._songPos++;
            this._songNext += dur;
          }
        }
      }
      this._raf = requestAnimationFrame(() => this.loop());
    },

    startSong(id) {
      if (!this.unlocked) this.unlock();
      this._singing = id;
      this._songPos = 0;
      this._songNext = this.ctx ? this.ctx.currentTime : 0;
    },
    stopSong() { this._singing = null; this._next = this.ctx ? this.ctx.currentTime + 0.05 : 0; },

    /* ---- звуки зверей и интерфейса ---- */
    _beep(f, d, g, type, slide) {
      if (!this.unlocked || this.muted || !this.ctx) return;
      this._tone(this.sfx, type || 'sine', f, this.ctx.currentTime, d, g || .3, slide);
    },
    sfxBleat() { this._beep(620, .18, .28, 'sine', 340); setTimeout(() => this._beep(520, .22, .22, 'sine', 280), 140); },
    sfxChirp() { this._beep(2100, .08, .18, 'sine', 2800); setTimeout(() => this._beep(2400, .07, .14, 'sine', 1900), 90); },
    sfxYip() { this._beep(920, .1, .3, 'square', 1400); setTimeout(() => this._beep(1100, .08, .2, 'square', 700), 100); },
    sfxHop() { this._beep(180, .12, .28, 'sine', 90); this._beep(700, .05, .08, 'triangle'); },
    sfxChitter() { for (let i = 0; i < 5; i++) setTimeout(() => this._beep(1600 + i * 80, .04, .12, 'square'), i * 55); },
    sfxFlutter() { this._beep(900, .05, .08, 'triangle', 1400); setTimeout(() => this._beep(1200, .05, .07, 'triangle', 800), 70); },
    sfxNibble() { this._beep(240, .07, .2, 'sawtooth', 120); setTimeout(() => this._beep(200, .06, .15, 'sawtooth', 90), 80); },
    sfxUi() { this._beep(880, .08, .12, 'triangle', 1320); }
  };

  window.KingdomAudio = AudioK;
})();
