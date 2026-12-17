/**
 * Pluggable TTS Voice Adapter for LIKHI Live Meet.
 * Maps each agent persona to a distinct natural pitch, rate, and voice preference
 * using window.speechSynthesis (with graceful no-op fallback if unsupported).
 */

window.LikhiTTS = (function () {
  const DEFAULT_PROFILES = {
    stakeholder: { pitch: 1.06, rate: 1.02, preferFemale: true },
    architect: { pitch: 0.9, rate: 0.98, preferFemale: false },
    qa: { pitch: 1.08, rate: 1.0, preferFemale: true },
    pm: { pitch: 0.95, rate: 1.03, preferFemale: false },
    dm: { pitch: 0.88, rate: 0.96, preferFemale: false },
    mentor: { pitch: 1.0, rate: 0.95, preferFemale: true },
    interview_panel: { pitch: 0.94, rate: 1.0, preferFemale: false }
  };

  function isSupported() {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  function stop() {
    if (isSupported()) window.speechSynthesis.cancel();
  }

  function speak(text, personaId) {
    if (!isSupported() || !text) return;
    stop();
    const cleanText = String(text).replace(/\*\*/g, '').replace(/\n+/g, '. ');
    const utter = new SpeechSynthesisUtterance(cleanText);
    const profile = DEFAULT_PROFILES[personaId] || { pitch: 1.0, rate: 1.0, preferFemale: false };
    utter.pitch = profile.pitch;
    utter.rate = profile.rate;

    const voices = window.speechSynthesis.getVoices() || [];
    if (voices.length > 0) {
      const enVoices = voices.filter((v) => v.lang && v.lang.startsWith('en'));
      const pool = enVoices.length ? enVoices : voices;
      const idx = Math.abs((personaId || '').split('').reduce((a, c) => a + c.charCodeAt(0), 0)) % pool.length;
      utter.voice = pool[idx];
    }
    window.speechSynthesis.speak(utter);
  }

  return { isSupported, speak, stop };
})();
