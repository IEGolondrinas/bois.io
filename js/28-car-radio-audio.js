/* BOIS.IO · 28-car-radio-audio.js — Radio MP3 del auto y crossfader de 3 decks */

const CAR_RADIO_MP3 = {
  1: 'public/assets/music/tardes_de_octubre.mp3',
  2: 'public/assets/music/tren_de_medianoche.mp3',
  3: 'public/assets/music/aprendiendo_a_vivir.mp3',
  quiet: 'public/assets/music/lo_que_queda_en_la_banca.mp3',
  swan: 'public/assets/music/dos_ventanas_bajo_la_lluvia.mp3',
  oct: 'public/assets/music/brisa_en_el_alba.mp3'
};
const CAR_RADIO_META = {
  1: { title: 'Tardes de octubre', mood: 'nostálgico' },
  2: { title: 'Tren de medianoche', mood: 'nocturno' },
  3: { title: 'Aprendiendo a vivir', mood: 'luminoso' },
  quiet: { title: 'Lo que queda en la banca', mood: 'luz serena' },
  swan: { title: 'Dos ventanas bajo la lluvia', mood: 'lago de los cisnes' },
  oct: { title: 'Brisa en el alba', mood: 'ecos de octubre' }
};
const CAR_RADIO_CROSSFADE_SEC = 1.25;
const _carRadioDecks = [null, null, null];
const _carRadioSrcs = ['', '', ''];
const _carRadioFades = [0, 0, 0];
const _carRadioWaits = [0, 0, 0];
let _carRadioActive = 0;
let _carRadioLastMs = 0;

function carRadioCrossfadeCurve(p) {
  const x = Math.max(0, Math.min(1, Number(p) || 0));
  const s = x * x * (3 - 2 * x);
  return Math.sin(s * Math.PI * 0.5);
}

function advanceCarRadioFade(cur, goal, dt, durationSec) {
  const c = Math.max(0, Math.min(1, Number(cur) || 0));
  const g = Math.max(0, Math.min(1, Number(goal) || 0));
  const step = Math.max(0, Number(dt) || 0) / Math.max(0.05, Number(durationSec) || CAR_RADIO_CROSSFADE_SEC);
  return c < g ? Math.min(g, c + step) : Math.max(g, c - step);
}

function resolveCarRadioTrack(stationIdx, moodObj) {
  const idx = Number(stationIdx) || 0;
  if (idx <= 0) return { key: 'off', src: '', title: '' };
  if (idx === 4) {
    const m = moodObj || carRadioAmbientMood();
    const key = CAR_RADIO_MP3[m.key] ? m.key : 'oct';
    const meta = CAR_RADIO_META[key] || CAR_RADIO_META.oct;
    return { key, src: CAR_RADIO_MP3[key], title: meta.title };
  }
  const src = CAR_RADIO_MP3[idx] || CAR_RADIO_MP3[1];
  const meta = CAR_RADIO_META[idx] || CAR_RADIO_META[1];
  return { key: String(idx), src, title: meta.title };
}

function pickCarRadioSlot() {
  for (let i = 0; i < 2; i++) {
    if (!_carRadioDecks[i]) return i;
  }
  for (let i = 0; i < 2; i++) {
    if (i !== _carRadioActive && (_carRadioDecks[i].paused || _carRadioFades[i] <= 0.01)) return i;
  }
  if (!_carRadioDecks[2] || (2 !== _carRadioActive && (_carRadioDecks[2].paused || _carRadioFades[2] <= 0.01))) return 2;
  let quietest = 0;
  let minFade = 2;
  for (let i = 0; i < _carRadioDecks.length; i++) {
    if (i !== _carRadioActive && _carRadioFades[i] < minFade) {
      minFade = _carRadioFades[i];
      quietest = i;
    }
  }
  return quietest;
}

function stopCarRadioAudio() {
  for (let i = 0; i < _carRadioDecks.length; i++) {
    if (_carRadioDecks[i]) {
      try { _carRadioDecks[i].pause(); _carRadioDecks[i].volume = 0; } catch (_) {}
    }
    _carRadioFades[i] = 0;
    _carRadioWaits[i] = 0;
  }
  _carRadioLastMs = 0;
}
if (typeof window !== 'undefined') {
  window.__boisStopCarRadio = stopCarRadioAudio;
  window.__boisCarRadioAudible = () => _carRadioDecks.some((d, i) => d && !d.paused && (_carRadioFades[i] > 0.015 || d.volume > 0.01));
  window.__boisCarRadioHelpers = {
    carRadioCrossfadeCurve,
    advanceCarRadioFade,
    resolveCarRadioTrack,
    CAR_RADIO_META,
    CAR_RADIO_MP3
  };
  if (typeof window.__boisRegisterDisposable === 'function') {
    window.__boisRegisterDisposable(() => {
      stopCarRadioAudio();
      for (let i = 0; i < _carRadioDecks.length; i++) {
        if (_carRadioDecks[i]) {
          try { _carRadioDecks[i].removeAttribute?.('src'); _carRadioDecks[i].load?.(); } catch (_) {}
          _carRadioDecks[i] = null;
        }
        _carRadioSrcs[i] = '';
      }
    });
  }
}

function carRadioAmbientMood() {
  const pc = typeof PC !== 'undefined' && PC ? PC : { dusk: 0, night: 0 };
  const wx = typeof WX !== 'undefined' && WX && WX.st ? WX.st : { rain: 0 };
  if (pc.dusk > 0.35) return { key: 'quiet', hint: 'luz serena', step: 0.34, seq: [220, 261.63, 329.63, 293.66, 349.23, 329.63, 261.63, 246.94] };
  if (wx.rain > 0.25) return { key: 'swan', hint: 'lago bajo la lluvia', step: 0.28, seq: [440, 329.63, 293.66, 329.63, 392, 329.63, 293.66, 261.63] };
  return { key: 'oct', hint: 'ecos del bosque', step: 0.25, seq: [246.94, 293.66, 329.63, 293.66, 220, 261.63, 293.66, 246.94] };
}

function setRadio() {
  if (!CAR.on) return;
  CAR.radio = (CAR.radio + 1) % CAR_STATIONS.length;
  CAR.nextRadio = 0;
  saveCarState(true);
  if (CAR.radio === 0) {
    showMsg('📻 Radio apagada');
    return;
  }
  const st = CAR_STATIONS[CAR.radio];
  const track = resolveCarRadioTrack(CAR.radio, st.style === 4 ? carRadioAmbientMood() : null);
  if (st.style === 4) {
    showMsg('📻 ' + st.name + ' · ' + track.title);
    return;
  }
  showMsg('📻 ' + st.name + (track.title ? ' · ' + track.title : ''));
}

function radioFrame() {
  if (!CAR.on || !AU.on || (typeof document !== 'undefined' && document.hidden)) {
    stopCarRadioAudio();
    return;
  }
  if (typeof Audio !== 'function') return;
  const now = typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
  const dt = _carRadioLastMs ? Math.min(0.08, Math.max(0.016, (now - _carRadioLastMs) * 0.001)) : 0.04;
  _carRadioLastMs = now;

  const radioOn = CAR.radio > 0;
  let incomingReady = true;
  if (radioOn) {
    const track = resolveCarRadioTrack(CAR.radio, CAR.radio === 4 ? carRadioAmbientMood() : null);
    const src = track.src;
    let foundIdx = -1;
    for (let i = 0; i < _carRadioDecks.length; i++) {
      if (_carRadioDecks[i] && _carRadioSrcs[i] === src) { foundIdx = i; break; }
    }
    if (foundIdx >= 0) {
      _carRadioActive = foundIdx;
    } else {
      const nextIdx = pickCarRadioSlot();
      if (!_carRadioDecks[nextIdx]) {
        try {
          const a = new Audio(window.__boisAssetUrl ? window.__boisAssetUrl(src) : src);
          a.loop = true;
          a.preload = 'auto';
          a.volume = 0;
          _carRadioDecks[nextIdx] = a;
        } catch (_) { return; }
      } else {
        try {
          _carRadioDecks[nextIdx].pause();
          _carRadioDecks[nextIdx].src = window.__boisAssetUrl ? window.__boisAssetUrl(src) : src;
          _carRadioDecks[nextIdx].currentTime = 0;
          _carRadioDecks[nextIdx].volume = 0;
        } catch (_) {}
      }
      _carRadioSrcs[nextIdx] = src;
      _carRadioFades[nextIdx] = 0;
      _carRadioWaits[nextIdx] = 0;
      _carRadioActive = nextIdx;
    }
    const activeDeck = _carRadioDecks[_carRadioActive];
    if (activeDeck) {
      if (activeDeck.paused) {
        try {
          const p = activeDeck.play();
          if (p && typeof p.catch === 'function') p.catch(() => {});
        } catch (_) {}
      }
      if (typeof activeDeck.readyState === 'number' && activeDeck.readyState < 2 && _carRadioWaits[_carRadioActive] < 0.65) {
        _carRadioWaits[_carRadioActive] += dt;
        incomingReady = false;
      }
    }
  }

  const gScale = typeof boisVolGain === 'function' ? boisVolGain() : 1;
  const baseRadioGain = CAR.camMode === 'first' ? 0.38 : 0.26;
  const targetVol = Math.max(0, Math.min(1, baseRadioGain * gScale));
  let outAudible = 0;
  for (let i = 0; i < _carRadioDecks.length; i++) {
    if ((!radioOn || i !== _carRadioActive) && _carRadioDecks[i] && !_carRadioDecks[i].paused && _carRadioFades[i] > 0.01) {
      outAudible++;
    }
  }
  for (let i = 0; i < _carRadioDecks.length; i++) {
    const d = _carRadioDecks[i];
    if (!d) continue;
    if (radioOn && i === _carRadioActive) {
      if (incomingReady) {
        _carRadioFades[i] = advanceCarRadioFade(_carRadioFades[i], 1, dt, CAR_RADIO_CROSSFADE_SEC);
      }
    } else if (!radioOn || incomingReady) {
      const outDur = outAudible > 1 && _carRadioFades[i] < 0.65 ? 0.4 : CAR_RADIO_CROSSFADE_SEC / 1.35;
      _carRadioFades[i] = advanceCarRadioFade(_carRadioFades[i], 0, dt, outDur);
    }
    const vol = carRadioCrossfadeCurve(_carRadioFades[i]) * targetVol;
    try {
      d.volume = Math.max(0, Math.min(1, vol));
      const fadedOut = (!radioOn || i !== _carRadioActive) && _carRadioFades[i] <= 0.001;
      if (fadedOut && !d.paused) d.pause();
    } catch (_) {}
  }
}
