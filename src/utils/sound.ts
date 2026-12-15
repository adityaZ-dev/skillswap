export type SoundCue =
  | 'dockTick'
  | 'click'
  | 'bookingSuccess'
  | 'creditReceived'
  | 'cancelSession'
  | 'themeSwitchToLight'
  | 'themeSwitchToDark'
  | 'error';

const MASTER_GAIN = 0.12; // 12% volume for subtle OS-grade microinteractions
const MIN_COOLDOWN_MS = 65;

let sharedAudioCtx: AudioContext | null = null;
const lastPlayedAt = new Map<SoundCue, number>();
let lastAnySoundAt = 0;

function getOrCreateAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;

  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {
      // Ignore autoplay errors if called outside gesture
    });
  }
  return sharedAudioCtx;
}

function scheduleTone(
  ctx: AudioContext,
  opts: {
    type?: OscillatorType;
    freqStart: number;
    freqEnd?: number;
    startOffset: number;
    duration: number;
    gainPeak: number;
  }
) {
  const now = ctx.currentTime + opts.startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = opts.type ?? 'sine';
  osc.frequency.setValueAtTime(opts.freqStart, now);
  if (opts.freqEnd !== undefined && opts.freqEnd !== opts.freqStart) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(20, opts.freqEnd),
      now + opts.duration
    );
  }

  const peak = Math.min(0.15, Math.max(0.01, opts.gainPeak));
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(peak, now + Math.min(0.012, opts.duration * 0.25));
  gain.gain.exponentialRampToValueAtTime(0.0001, now + opts.duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + opts.duration + 0.015);
}

export function playSynthesizedSound(cue: SoundCue): void {
  const nowMs = Date.now();
  const prevForCue = lastPlayedAt.get(cue) ?? 0;
  if (nowMs - prevForCue < MIN_COOLDOWN_MS) return;

  // Prevent overlapping rapid-fire micro-clicks within 30ms unless it's a high-priority outcome
  const isOutcome =
    cue === 'bookingSuccess' ||
    cue === 'creditReceived' ||
    cue === 'cancelSession' ||
    cue === 'error';
  if (!isOutcome && nowMs - lastAnySoundAt < 35) return;

  const ctx = getOrCreateAudioContext();
  if (!ctx) return;

  lastPlayedAt.set(cue, nowMs);
  lastAnySoundAt = nowMs;

  switch (cue) {
    case 'dockTick':
      scheduleTone(ctx, {
        type: 'triangle',
        freqStart: 680,
        freqEnd: 880,
        startOffset: 0,
        duration: 0.032,
        gainPeak: MASTER_GAIN * 0.75,
      });
      break;

    case 'click':
      scheduleTone(ctx, {
        type: 'sine',
        freqStart: 540,
        freqEnd: 340,
        startOffset: 0,
        duration: 0.025,
        gainPeak: MASTER_GAIN * 0.65,
      });
      break;

    case 'bookingSuccess':
      // Gentle ascending 3-note chime (C5 -> E5 -> G5)
      scheduleTone(ctx, {
        type: 'sine',
        freqStart: 523.25,
        startOffset: 0,
        duration: 0.12,
        gainPeak: MASTER_GAIN * 0.85,
      });
      scheduleTone(ctx, {
        type: 'sine',
        freqStart: 659.25,
        startOffset: 0.065,
        duration: 0.14,
        gainPeak: MASTER_GAIN * 0.9,
      });
      scheduleTone(ctx, {
        type: 'sine',
        freqStart: 783.99,
        startOffset: 0.13,
        duration: 0.22,
        gainPeak: MASTER_GAIN,
      });
      break;

    case 'creditReceived':
      // Soft crystalline confirmation (A5 -> E6)
      scheduleTone(ctx, {
        type: 'sine',
        freqStart: 880,
        startOffset: 0,
        duration: 0.13,
        gainPeak: MASTER_GAIN * 0.85,
      });
      scheduleTone(ctx, {
        type: 'sine',
        freqStart: 1318.5,
        startOffset: 0.075,
        duration: 0.24,
        gainPeak: MASTER_GAIN * 0.95,
      });
      break;

    case 'cancelSession':
      // Subtle descending tone
      scheduleTone(ctx, {
        type: 'triangle',
        freqStart: 460,
        freqEnd: 280,
        startOffset: 0,
        duration: 0.16,
        gainPeak: MASTER_GAIN * 0.8,
      });
      break;

    case 'themeSwitchToLight':
      scheduleTone(ctx, {
        type: 'sine',
        freqStart: 380,
        freqEnd: 600,
        startOffset: 0,
        duration: 0.11,
        gainPeak: MASTER_GAIN * 0.75,
      });
      break;

    case 'themeSwitchToDark':
      scheduleTone(ctx, {
        type: 'sine',
        freqStart: 580,
        freqEnd: 340,
        startOffset: 0,
        duration: 0.12,
        gainPeak: MASTER_GAIN * 0.75,
      });
      break;

    case 'error':
      // Muted double tap
      scheduleTone(ctx, {
        type: 'triangle',
        freqStart: 220,
        freqEnd: 170,
        startOffset: 0,
        duration: 0.05,
        gainPeak: MASTER_GAIN * 0.85,
      });
      scheduleTone(ctx, {
        type: 'triangle',
        freqStart: 200,
        freqEnd: 155,
        startOffset: 0.075,
        duration: 0.06,
        gainPeak: MASTER_GAIN * 0.8,
      });
      break;
  }
}
