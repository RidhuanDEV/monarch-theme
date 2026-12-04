import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

import {
  applyMotion,
  applyTheme,
  createMonarchAudio,
  createMonarchFX,
  getSfxEnabled,
  MONARCH_DARK_TOKENS,
  MONARCH_SEMANTIC_TOKEN_NAMES,
  MONARCH_SIGNATURE_TOKEN_NAMES,
  playSfx,
  readMonarchTokens,
  resolveTheme,
} from '../src/index.js';

const pkgRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');

describe('SSR safety and no-browser environment', () => {
  it('imports and runs cleanly in pure Node.js without window or document', () => {
    expect(typeof window).toBe('undefined');
    expect(typeof document).toBe('undefined');
    expect(resolveTheme('dark')).toBe('dark');
    expect(resolveTheme('light')).toBe('light');
    expect(resolveTheme('system', true)).toBe('light');
    expect(resolveTheme('system', false)).toBe('dark');
    expect(applyTheme('dark')).toBe('dark');
    expect(() => {
      applyMotion('reduced');
    }).not.toThrow();
    expect(readMonarchTokens()).toEqual(MONARCH_DARK_TOKENS);
  });

  it('degrades VFX and Audio gracefully without browser APIs', () => {
    const fx = createMonarchFX();
    let done = false;
    const id = fx.play('brackets', {
      x: 100,
      y: 100,
      duration: 200,
      onComplete: () => {
        done = true;
      },
    });
    expect(id).toMatch(/^mc-fx-/);
    expect(fx.getActiveCount()).toBe(1);
    for (let i = 0; i < 10; i++) fx.advance(0.05);
    expect(fx.getActiveCount()).toBe(0);
    expect(done).toBe(true);
    fx.destroy();

    expect(getSfxEnabled()).toBe(false);
    expect(playSfx('click')).toBe(false);
    const audio = createMonarchAudio({ enabled: true });
    expect(audio.playSfx('confirm')).toBe(false);
    audio.destroy();
  });
});

describe('monarch.css token contract', () => {
  const css = readFileSync(join(pkgRoot, 'src', 'monarch.css'), 'utf8');

  it('declares all required semantic and Monarch signature tokens', () => {
    for (const token of MONARCH_SEMANTIC_TOKEN_NAMES) {
      expect(css).toContain(`${token}:`);
    }
    for (const token of MONARCH_SIGNATURE_TOKEN_NAMES) {
      expect(css).toContain(`${token}:`);
    }
  });

  it('uses cascade layers and supports dark, light, system, and reduced motion', () => {
    expect(css).toContain('@layer monarch.tokens, monarch.base, monarch.utilities;');
    expect(css).toContain("[data-theme='light']");
    expect(css).toContain("[data-theme='system']");
    expect(css).toContain('prefers-color-scheme: light');
    expect(css).toContain('prefers-reduced-motion: reduce');
    expect(css).not.toMatch(/^\s*\*\s*\{/m);
  });
});
