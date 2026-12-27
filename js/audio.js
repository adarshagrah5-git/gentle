// Gentle — Optional Soft Voice Playback (Web Speech API) & Gentle Bell Chime (Web Audio API)
// Respects Silent mode, quiet hours, and explicit user action. Zero external audio files.

let audioCtx = null;

export function playSoftBell(prefs) {
  if (prefs && prefs.voiceMode === 'silent') return;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    if (!audioCtx) audioCtx = new AudioContext();
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    // Warm soft singing-bowl fifth
    osc.type = 'sine';
    osc.frequency.setValueAtTime(432, now);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(648, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);

    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + 2.3);
    osc2.stop(now + 2.3);
  } catch {
    // Silent fallback if browser blocks autoplay
  }
}

export function pickWarmVoice(lang = 'hinglish') {
  if (!('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  if (!voices.length) return null;

  const preferredLangs = lang === 'hindi' ? ['hi-IN', 'en-IN'] : ['en-IN', 'hi-IN', 'en-GB', 'en-US'];
  const femaleHints = ['female', 'neerja', 'heera', 'kalpana', 'swara', 'aditi', 'priya', 'veena', 'lekha', 'samantha', 'zira', 'aria', 'google'];

  for (const code of preferredLangs) {
    const matching = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith(code.toLowerCase()));
    const hinted = matching.find((v) => femaleHints.some((h) => v.name.toLowerCase().includes(h)));
    if (hinted) return hinted;
    if (matching.length) return matching[0];
  }
  return voices[0];
}

export function speakGentle(text, prefs, { force = false } = {}) {
  if (!('speechSynthesis' in window)) return false;
  if (!force && (!prefs || prefs.voiceMode === 'silent')) return false;

  try {
    window.speechSynthesis.cancel();
    const clean = (text || '').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '');
    const utter = new SpeechSynthesisUtterance(clean);
    const voice = pickWarmVoice(prefs?.language || 'hinglish');
    if (voice) {
      utter.voice = voice;
      utter.lang = voice.lang;
    } else {
      utter.lang = prefs?.language === 'hindi' ? 'hi-IN' : 'en-IN';
    }
    utter.rate = 0.92; // Moderate, calm speaking pace
    utter.pitch = 1.04; // Warm, slightly soft female register without being childish
    utter.volume = 0.85;
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    return false;
  }
}

export function stopSpeaking() {
  try {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}
