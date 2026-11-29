/* Кукольный риг принцесс: цикл походки завязан на пройденный путь (ступня не скользит). */
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  const META = {
    anisa:   { type: 'gown',  aspect: .78, skin: '#f1c4a6', skin_d: '#e0a888', sleeve: '#d7eccf', shoe: '#2f9a62', pant: '#f1c4a6', hip: 24, arm: 11, braid: false },
    aisha:   { type: 'gown',  aspect: .78, skin: '#f1c4a6', skin_d: '#e0a888', sleeve: '#d7c4f0', shoe: '#c9c6e8', pant: '#f1c4a6', hip: 24, arm: 12, braid: false },
    maryam:  { type: 'gown',  aspect: .82, skin: '#f0c0a0', skin_d: '#deA080', sleeve: '#f0b56a', shoe: '#e09a28', pant: '#f0c0a0', hip: 22, arm: 12, braid: false },
    zlata:   { type: 'gown',  aspect: .92, skin: '#f3cbb0', skin_d: '#e2b08e', sleeve: '#efe3c8', shoe: '#d4a017', pant: '#f3cbb0', hip: 24, arm: 10, braid: true },
    zarina:  { type: 'gown',  aspect: .72, skin: '#e8b894', skin_d: '#d09a72', sleeve: '#1a8f8a', shoe: '#c9a227', pant: '#e8b894', hip: 24, arm: 14, braid: false },
    elina:   { type: 'gown',  aspect: .76, skin: '#f1c4a6', skin_d: '#e0a888', sleeve: '#d7e6f8', shoe: '#d4eaf8', pant: '#f1c4a6', hip: 24, arm: 11, braid: false },
    tomiris: { type: 'boots', aspect: .55, skin: '#e8b894', skin_d: '#d09a72', sleeve: '#2c4a38', shoe: '#5a3d28', pant: '#4a3220', hip: 30, arm: 28, braid: false }
  };

  function deg(a) { return a + 'deg'; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function mix(A, B, t) {
    const o = {};
    const keys = new Set([...Object.keys(A), ...Object.keys(B)]);
    keys.forEach(k => { o[k] = lerp(A[k] || 0, B[k] || 0, t); });
    return o;
  }
  function knee(p, boots) {
    const amp = boots ? 52 : 40;
    if (p >= 0.5) return Math.sin((p - 0.5) * TAU) * amp;
    return Math.sin(p * TAU) * (boots ? 14 : 9);
  }
  function footAng(p) {
    if (p < 0.08) return -14 + p / 0.08 * 14;
    if (p < 0.42) return 0;
    if (p < 0.55) return (p - 0.42) / 0.13 * 24;
    if (p < 0.82) return 24 - (p - 0.55) / 0.27 * 8;
    return 16 - (p - 0.82) / 0.18 * 30;
  }

  function walkPose(ph, m) {
    const s = Math.sin(ph * TAU), c = Math.cos(ph * TAU);
    const boots = m.type === 'boots';
    const hip = m.hip, arm = m.arm;
    const bob = Math.abs(Math.sin(ph * TAU)) * (boots ? 5.2 : 4.2);
    return {
      bob, sway: s * (boots ? 4.2 : 3.2),
      headY: -bob * 0.3, headRot: -s * 3.2, headX: s * 1.2,
      hairRot: Math.sin((ph - 0.14) * TAU) * (m.braid ? 16 : 8),
      gownRot: s * 5.5, gownSkew: s * 6.5,
      hipL: c * hip, hipR: Math.cos((ph + 0.5) * TAU) * hip,
      kneeL: knee(ph % 1, boots), kneeR: knee((ph + 0.5) % 1, boots),
      footL: footAng(ph % 1), footR: footAng((ph + 0.5) % 1),
      armL: -(c * hip) / hip * arm, armR: -(Math.cos((ph + 0.5) * TAU) * hip) / hip * arm,
      elbL: 12 + Math.max(0, -c) * 22, elbR: 12 + Math.max(0, c) * 22,
      sit: 0, bend: 0
    };
  }
  function idlePose(t, m) {
    const breathe = Math.sin(t * 1.6) * 1.2;
    const shift = Math.sin(t * 0.7) * 1.5;
    return {
      bob: 1.2 + breathe, sway: shift,
      headY: -breathe * 0.4, headRot: shift * 0.6, headX: 0,
      hairRot: Math.sin(t * 0.9) * 3,
      gownRot: shift * 0.4, gownSkew: shift * 0.3,
      hipL: 4, hipR: -4, kneeL: 6, kneeR: 6, footL: 0, footR: 0,
      armL: 6 + breathe, armR: -8 - breathe, elbL: 18, elbR: 16,
      sit: 0, bend: 0
    };
  }
  function sitPose(t, m) {
    const nibble = Math.sin(t * 2.2) * 4;
    return {
      bob: 0, sway: 1, sit: 18, bend: 0,
      headY: 2, headRot: 4 + Math.sin(t * 1.1) * 2, headX: 0,
      hairRot: Math.sin(t * 0.8) * 4,
      gownRot: -2, gownSkew: 0,
      hipL: 12, hipR: -8, kneeL: 72, kneeR: 68, footL: 8, footR: -4,
      armL: 10, armR: -6 + nibble, elbL: 30, elbR: 40 + nibble,
      eatArm: nibble
    };
  }
  function eatPose(t, m) {
    const p = sitPose(t, m);
    const bite = (Math.sin(t * 3.2) + 1) / 2;
    p.armR = -8 - bite * 50;
    p.elbR = 20 + bite * 50;
    p.headRot = 6 - bite * 8;
    p.headY = 2 - bite * 2;
    return p;
  }
  function sewPose(t, m) {
    const p = sitPose(t, m);
    const st = Math.sin(t * 8);
    p.armR = 8 + st * 10;
    p.elbR = 50 + st * 16;
    p.headRot = 10;
    p.headY = 4;
    return p;
  }
  function pickPose(t, m) {
    const dip = (Math.sin(t * 2.4) + 1) / 2;
    return {
      bob: 2, sway: 2, sit: 0, bend: 16 + dip * 10,
      headY: 6, headRot: 12, headX: 2,
      hairRot: 8,
      gownRot: 8, gownSkew: 4,
      hipL: 8, hipR: -16, kneeL: 20, kneeR: 34, footL: 0, footR: 6,
      armL: 8, armR: 28 + dip * 20, elbL: 16, elbR: 30,
    };
  }
  function singPose(t, m) {
    const w = Math.sin(t * 2.6);
    return {
      bob: 3 + Math.abs(w) * 2, sway: w * 3, sit: 0, bend: 0,
      headY: -2 + w, headRot: w * 6, headX: 0,
      hairRot: w * 7,
      gownRot: w * 2, gownSkew: w * 2,
      hipL: 6, hipR: -6, kneeL: 8, kneeR: 8, footL: 0, footR: 0,
      armL: -18 + w * 6, armR: 18 - w * 6, elbL: 28, elbR: 28
    };
  }

  const POSES = { idle: idlePose, sit: sitPose, eat: eatPose, sew: sewPose, pick: pickPose, singing: singPose, walk: walkPose };

  function targetPose(act, t, ph, m) {
    if (act === 'walk') return walkPose(ph, m);
    if (act === 'hidden') return idlePose(t, m);
    const fn = POSES[act] || idlePose;
    return fn(t, m);
  }

  function apply(g, p) {
    const r = g.rig; if (!r) return;
    const q = (sel) => r.querySelector(sel);
    r.style.transform = '';
    const bob = p.bob || 0, sit = p.sit || 0, bend = p.bend || 0;
    const body = q('.pp-body-i');
    if (body) body.style.transform = `translateY(${-bob + sit}%) rotate(${(p.gownRot || 0) + bend}deg) skewX(${p.gownSkew || 0}deg)`;
    const head = q('.pp-head-i');
    if (head) head.style.transform = `translate(${p.headX || 0}px, ${(p.headY || 0) + sit * 0.15}px) rotate(${p.headRot || 0}deg)`;
    const braid = q('.pp-braid');
    if (braid) braid.style.transform = `rotate(${p.hairRot || 0}deg)`;
    const setLeg = (sel, hip, kn, ft) => {
      const L = q(sel); if (!L) return;
      L.style.transform = `rotate(${hip || 0}deg)`;
      const sh = L.querySelector('.pp-sh');
      if (sh) sh.style.transform = `rotate(${kn || 0}deg)`;
      const f = L.querySelector('.pp-ft');
      if (f) f.style.transform = `rotate(${ft || 0}deg)`;
    };
    setLeg('.pp-leg.back', p.hipL, p.kneeL, p.footL);
    setLeg('.pp-leg.front', p.hipR, p.kneeR, p.footR);
    const setArm = (sel, a, e) => {
      const A = q(sel); if (!A) return;
      A.style.transform = `rotate(${a || 0}deg)`;
      const f = A.querySelector('.pp-f');
      if (f) f.style.transform = `rotate(${e || 0}deg)`;
    };
    setArm('.pp-arm.back', p.armL, p.elbL);
    setArm('.pp-arm.front', p.armR, p.elbR);
  }

  function mount(el, id) {
    const m = META[id] || META.anisa;
    const parts = 'images/world/parts/';
    el.classList.add('pp', m.type === 'boots' ? 'pp-boots' : 'pp-gown');
    el.style.setProperty('--skin', m.skin);
    el.style.setProperty('--skin-d', m.skin_d);
    el.style.setProperty('--sleeve', m.sleeve);
    el.style.setProperty('--shoe', m.shoe);
    el.style.setProperty('--pant', m.pant);
    el.style.setProperty('--aspect', String(m.aspect));
    const shoe = (side) => `${parts}${id}-shoe-${side}.webp`;
    const braid = m.braid ? `<div class="pp-braid"><img src="${parts}${id}-braid.webp" alt="" draggable="false"></div>` : '';
    const leg = (side, shoeSide) =>
      `<div class="pp-leg ${side}"><i class="pp-th"></i><i class="pp-sh"><b class="pp-ft"><img src="${shoe(shoeSide)}" alt="" draggable="false"></b></i></div>`;
    const arm = (side) =>
      `<div class="pp-arm ${side}"><i class="pp-u"></i><i class="pp-f"><b class="pp-hd"></b></i></div>`;
    const rig = document.createElement('div');
    rig.className = 'pp-rig';
    rig.innerHTML =
      arm('back') +
      leg('back', 'l') +
      braid +
      `<div class="pp-body"><div class="pp-body-i"><img src="${parts}${id}-body.webp" alt="" draggable="false"></div></div>` +
      leg('front', 'r') +
      arm('front') +
      `<div class="pp-head"><div class="pp-head-i"><img src="${parts}${id}-head.webp" alt="" draggable="false"></div></div>`;
    /* notes + tag already on the button; insert rig first */
    el.insertBefore(rig, el.firstChild);
    return rig;
  }

  function stridePx(el, id) {
    const m = META[id] || META.anisa;
    const h = (el && (el.offsetHeight || parseFloat(getComputedStyle(el).getPropertyValue('--h')))) || 150;
    const leg = h * (m.type === 'boots' ? 0.38 : 0.30);
    return 2 * leg * Math.sin(m.hip * Math.PI / 180);
  }

  function tick(g, ev) {
    const m = META[g.id] || META.anisa;
    if (g.phase == null) g.phase = 0;
    if (g.clock == null) g.clock = 0;
    if (g._pose == null) g._pose = idlePose(0, m);
    g.clock += ev.dt || 0;
    const moving = ev.moving && ev.act === 'walk';
    if (moving && ev.distPx) {
      const stride = ev.stridePx || stridePx(g.el, g.id);
      /* один шаг = половина цикла (phase += 0.5) */
      g.phase = (g.phase + ev.distPx / (stride * 2 + 0.0001)) % 1;
    } else if (ev.act !== 'walk') {
      /* плавно довести цикл до спокойной позы */
      const target = g.phase < 0.25 || g.phase > 0.75 ? 0 : 0.5;
      const d = target - g.phase;
      g.phase = Math.abs(d) < 0.02 ? target : g.phase + d * Math.min(1, (ev.dt || 0) * 6);
    }
    const want = targetPose(ev.act === 'hidden' ? 'idle' : ev.act, g.clock, g.phase, m);
    const t = ev.act === ev._lastAct ? Math.min(1, (ev.dt || 0) * 8) : Math.min(1, (ev.dt || 0) * 5);
    g._pose = mix(g._pose, want, isNaN(t) ? 0.3 : t);
    ev._lastAct = ev.act;
    g._lastAct = ev.act;
    apply(g, g._pose);
  }

  window.PrincessPuppet = { META, mount, tick, stridePx, walkPose };
})();
