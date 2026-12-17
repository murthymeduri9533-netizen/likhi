'use client';

import type { PersonaId } from '@/types/likhi';
import { AGENT_PERSONAS } from './personas';

class TtsVoiceAdapter {
  isSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  stop(): void {
    if (this.isSupported()) {
      window.speechSynthesis.cancel();
    }
  }

  speak(text: string, personaId?: PersonaId, onEnd?: () => void): void {
    if (!this.isSupported() || !text) return;
    this.stop();
    const cleanText = text.replace(/\*\*/g, '').replace(/\n+/g, '. ');
    const utter = new SpeechSynthesisUtterance(cleanText);
    const profile = personaId ? AGENT_PERSONAS[personaId]?.voiceProfile : undefined;
    utter.pitch = profile?.pitch ?? 1.0;
    utter.rate = profile?.rate ?? 1.0;

    const voices = window.speechSynthesis.getVoices() || [];
    if (voices.length > 0) {
      const enVoices = voices.filter((v) => v.lang?.startsWith('en'));
      const pool = enVoices.length ? enVoices : voices;
      const hash = (personaId || 'default')
        .split('')
        .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
      utter.voice = pool[Math.abs(hash) % pool.length];
    }

    if (onEnd) {
      utter.onend = onEnd;
      utter.onerror = onEnd;
    }

    window.speechSynthesis.speak(utter);
  }
}

export const ttsAdapter = new TtsVoiceAdapter();
