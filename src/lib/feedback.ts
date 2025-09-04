export const haptics = {
  light: () => navigator.vibrate?.(10),
  medium: () => navigator.vibrate?.(20),
  heavy: () => navigator.vibrate?.([30, 20, 30]),
  success: () => navigator.vibrate?.([10, 30, 10, 30]),
  error: () => navigator.vibrate?.([50, 30, 50]),
};

function createAudio(src: string): HTMLAudioElement | null {
  try {
    const audio = new Audio(src);
    audio.preload = "auto";
    return audio;
  } catch {
    return null;
  }
}

export const sounds = {
  capture: createAudio("/sounds/camera-shutter.mp3"),
  success: createAudio("/sounds/success.mp3"),
  tap: createAudio("/sounds/tap.mp3"),
};

export function play(audio: HTMLAudioElement | null | undefined) {
  try {
    audio?.currentTime && (audio.currentTime = 0);
    audio?.play?.();
  } catch {
    // ignore autoplay restrictions
  }
}


