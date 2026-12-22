
export type SoundSettings = {
  buttonSound: boolean;
  openingSound: boolean;
  internetSound: boolean;
};

const SETTINGS_KEY = "chitrobari_sound_settings";

const DEFAULT_SETTINGS: SoundSettings = {
  buttonSound: true,
  openingSound: true,
  internetSound: true,
};

let audioContext: AudioContext | null = null;
let audioUnlocked = false;
let openingSoundPending = false;
let openingSoundPlayed = false;

export function getSoundSettings(): SoundSettings {
  try {
    const saved = localStorage.getItem(SETTINGS_KEY);

    if (!saved) return DEFAULT_SETTINGS;

    return {
      ...DEFAULT_SETTINGS,
      ...JSON.parse(saved),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function updateSoundSettings(
  settings: Partial<SoundSettings>
): SoundSettings {
  const updated = {
    ...getSoundSettings(),
    ...settings,
  };

  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
  } catch {
    // Continue even if local storage is unavailable.
  }

  return updated;
}

function getAudioContext(): AudioContext | null {
  try {
    if (!audioContext) {
      audioContext = new AudioContext();
    }

    return audioContext;
  } catch {
    return null;
  }
}

function playTone(
  frequency: number,
  startTime: number,
  duration: number,
  volume = 0.12,
  type: OscillatorType = "sine"
) {
  const context = getAudioContext();

  if (!context) return;

  const oscillator = context.createOscillator();
  const gain = context.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startTime);

  gain.gain.setValueAtTime(0.001, startTime);
  gain.gain.exponentialRampToValueAtTime(
    volume,
    startTime + 0.04
  );
  gain.gain.exponentialRampToValueAtTime(
    0.001,
    startTime + duration
  );

  oscillator.connect(gain);
  gain.connect(context.destination);

  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.02);
}

function playCinematicSequence(
  notes: number[],
  spacing = 0.16,
  duration = 0.65,
  volume = 0.12
) {
  const context = getAudioContext();

  if (!context || context.state !== "running") return;

  const start = context.currentTime + 0.05;

  notes.forEach((frequency, index) => {
    playTone(
      frequency,
      start + index * spacing,
      duration,
      volume
    );
  });
}

// Call this after the user's first tap or click.
export async function unlockAudio(): Promise<void> {
  const context = getAudioContext();

  if (!context) return;

  try {
    await context.resume();

    if (context.state !== "running") return;

    audioUnlocked = true;

    if (openingSoundPending && !openingSoundPlayed) {
      openingSoundPending = false;
      playOpeningSoundNow();
    }
  } catch {
    audioUnlocked = false;
  }
}

function playOpeningSoundNow() {
  if (openingSoundPlayed) return;

  openingSoundPlayed = true;

  playCinematicSequence(
    [261.63, 329.63, 392.0, 523.25, 659.25],
    0.19,
    0.9,
    0.13
  );
}

// Call once when the app launches.
export function playOpeningSound(): void {
  if (!getSoundSettings().openingSound) return;
  if (openingSoundPlayed) return;

  if (!audioUnlocked) {
    openingSoundPending = true;
    return;
  }

  playOpeningSoundNow();
}

export function playButtonSound(): void {
  if (!getSoundSettings().buttonSound) return;

  const context = getAudioContext();

  if (!context || context.state !== "running") return;

  playCinematicSequence(
    [659.25, 783.99],
    0.055,
    0.16,
    0.045
  );
}

export function playInternetOnlineSound(): void {
  if (!getSoundSettings().internetSound) return;

  const context = getAudioContext();

  if (!context || context.state !== "running") return;

  playCinematicSequence(
    [523.25, 659.25, 783.99, 1046.5],
    0.13,
    0.42,
    0.1
  );
}

export function playInternetOfflineSound(): void {
  if (!getSoundSettings().internetSound) return;

  const context = getAudioContext();

  if (!context || context.state !== "running") return;

  playCinematicSequence(
    [783.99, 659.25, 523.25, 392.0],
    0.15,
    0.42,
    0.1
  );
}
