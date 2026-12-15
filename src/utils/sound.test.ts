import { describe, expect, it, vi } from 'vitest';
import { playSynthesizedSound } from './sound';

describe('Web Audio microinteraction synthesizer', () => {
  it('safely handles environments without AudioContext', () => {
    expect(() => playSynthesizedSound('dockTick')).not.toThrow();
    expect(() => playSynthesizedSound('error')).not.toThrow();
  });

  it('synthesizes cues at low volume (<= 15%) and deduplicates rapid repeats', () => {
    const startMock = vi.fn();
    const stopMock = vi.fn();
    const connectMock = vi.fn();
    const linearRampMock = vi.fn();
    const expRampMock = vi.fn();
    const setValMock = vi.fn();

    const fakeCtx = {
      currentTime: 0,
      state: 'running',
      destination: {},
      resume: vi.fn().mockResolvedValue(undefined),
      createOscillator: () => ({
        type: 'sine',
        frequency: {
          setValueAtTime: setValMock,
          exponentialRampToValueAtTime: expRampMock,
        },
        connect: connectMock,
        start: startMock,
        stop: stopMock,
      }),
      createGain: () => ({
        gain: {
          setValueAtTime: setValMock,
          linearRampToValueAtTime: linearRampMock,
          exponentialRampToValueAtTime: expRampMock,
        },
        connect: connectMock,
      }),
    };

    vi.stubGlobal('window', {
      AudioContext: vi.fn(() => fakeCtx),
    });

    playSynthesizedSound('bookingSuccess');
    expect(startMock).toHaveBeenCalledTimes(3);

    // Peak gain must stay <= 0.15 (15%)
    for (const call of linearRampMock.mock.calls) {
      expect(call[0]).toBeLessThanOrEqual(0.15);
    }

    // Immediate duplicate call within cooldown window is ignored
    playSynthesizedSound('bookingSuccess');
    expect(startMock).toHaveBeenCalledTimes(3);
  });
});
