// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';

import { createMonarchAudio, type MonarchSfxType } from '../src/audio.js';

class MockAudioParam {
  public setValueAtTime = vi.fn();
  public exponentialRampToValueAtTime = vi.fn();
}

class MockOscillator {
  public type: OscillatorType = 'sine';
  public frequency = new MockAudioParam();
  public connect = vi.fn();
  public start = vi.fn();
  public stop = vi.fn();
}

class MockGain {
  public gain = new MockAudioParam();
  public connect = vi.fn();
}

class MockAudioContext {
  public state: AudioContextState = 'running';
  public currentTime = 0;
  public destination = {};
  public resume = vi.fn(() => Promise.resolve());
  public close = vi.fn(() => {
    this.state = 'closed';
    return Promise.resolve();
  });
  public createOscillator = vi.fn(() => new MockOscillator());
  public createGain = vi.fn(() => new MockGain());
}

describe('Monarch Audio Engine', () => {
  afterEach(() => {
    Reflect.deleteProperty(window, 'AudioContext');
  });

  it('defaults to OFF and does not play until explicitly enabled', () => {
    Reflect.set(window, 'AudioContext', MockAudioContext);
    const audio = createMonarchAudio();

    expect(audio.getSfxEnabled()).toBe(false);
    expect(audio.playSfx('click')).toBe(false);

    audio.setSfxEnabled(true);
    expect(audio.getSfxEnabled()).toBe(true);
    expect(audio.playSfx('click')).toBe(true);

    audio.destroy();
  });

  it('clamps volume and enforces per-cue rate limiting', () => {
    Reflect.set(window, 'AudioContext', MockAudioContext);
    const audio = createMonarchAudio({ enabled: true, rateLimitMs: 100 });

    audio.setSfxVolume(5);
    expect(audio.getSfxVolume()).toBe(1);
    audio.setSfxVolume(-2);
    expect(audio.getSfxVolume()).toBe(0);
    expect(audio.playSfx('confirm')).toBe(false);

    audio.setSfxVolume(0.6);
    expect(audio.playSfx('confirm')).toBe(true);
    expect(audio.playSfx('confirm')).toBe(false);
    expect(audio.playSfx('error')).toBe(true);

    audio.destroy();
  });

  it('supports all semantic sound cues cleanly and handles missing AudioContext', () => {
    const cues: readonly MonarchSfxType[] = [
      'click',
      'hover',
      'open',
      'close',
      'success',
      'error',
      'confirm',
      'notification',
    ];

    const noApiAudio = createMonarchAudio({ enabled: true });
    for (const cue of cues) {
      expect(noApiAudio.playSfx(cue)).toBe(false);
    }
    noApiAudio.destroy();

    Reflect.set(window, 'AudioContext', MockAudioContext);
    const audio = createMonarchAudio({ enabled: true, rateLimitMs: 0 });
    for (const cue of cues) {
      expect(audio.playSfx(cue)).toBe(true);
    }
    audio.destroy();
  });
});
