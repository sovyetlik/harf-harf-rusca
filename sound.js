// Ses efektleri: dosya indirmeden, tarayıcıda üretilir. Nota: [frekans, başlangıç sn, süre sn, ses düzeyi]
const SOUNDS = {
  new: { wave: "sine", notes: [[587, 0, .1, .14], [784, .08, .16, .14]] },
  right: { wave: "triangle", notes: [[523, 0, .14, .26], [659, .09, .14, .26], [784, .18, .32, .28]] },
  streak: { wave: "triangle", notes: [[523, 0, .12, .24], [659, .07, .12, .24], [784, .14, .12, .24], [1047, .21, .16, .26], [1319, .3, .36, .22]] },
  wrong: { wave: "triangle", notes: [[247, 0, .16, .34], [185, .15, .3, .34]] },
  reveal: { wave: "sine", notes: [[880, 0, .08, .16], [1175, .06, .08, .15], [1480, .12, .22, .12]] },
  why: { wave: "sine", notes: [[659, 0, .1, .16], [587, .09, .1, .16], [740, .18, .2, .16]] },
  solved: { wave: "sine", notes: [[440, 0, .14, .2], [494, .13, .24, .2]] },
  win: { wave: "triangle", notes: [[523, 0, .14, .24], [523, .14, .1, .22], [659, .26, .14, .24], [784, .4, .16, .26], [1047, .56, .6, .28], [784, .56, .6, .14]] },
  lose: { wave: "sine", notes: [[392, 0, .2, .24], [349, .2, .2, .24], [294, .4, .45, .24]] }
};
let audio = null;
function scheduleSound(ac, name, at) {
  const s = SOUNDS[name];
  for (const [freq, start, dur, vol] of s.notes) {
    const o = ac.createOscillator(), g = ac.createGain(), from = at + start;
    o.type = s.wave; o.frequency.value = freq;
    g.gain.setValueAtTime(0, from);
    g.gain.linearRampToValueAtTime(vol, from + .012);
    g.gain.exponentialRampToValueAtTime(.0008, from + dur);
    o.connect(g).connect(ac.destination);
    o.start(from); o.stop(from + dur + .02);
  }
}
const soundLength = name => Math.max(...SOUNDS[name].notes.map(n => n[1] + n[2]));
function playSound(name) {
  if (save.sound === false) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const go = () => scheduleSound(audio, name, audio.currentTime + .02);
    // Telefon sesi yalnızca dokunuştan sonra açar; açılana kadar bekleyen eski sesi çalma
    if (audio.state === "running") go();
    else { const asked = Date.now(); audio.resume().then(() => { if (Date.now() - asked < 400) go(); }).catch(() => {}); }
  } catch {}
}
