import Tts from 'react-native-tts';

let initialized = false;

export async function initTts() {
  if (initialized) return;
  Tts.setDefaultRate(0.48);
  Tts.setDefaultPitch(1.0);
  initialized = true;
}

export function speak(text) {
  return new Promise((resolve) => {
    const listener = Tts.addEventListener('tts-finish', () => {
      listener.remove();
      resolve();
    });
    Tts.speak(text);
  });
}

export function stopSpeaking() {
  Tts.stop();
}