import { describe, expect, it } from 'vitest';

import {
  generateThemeCss,
  getContrastRatio,
  isSafeCssTokenValue,
  isValidMonarchTokenName,
  meetsWcagAA,
  meetsWcagAAA,
  MONARCH_CHART_TOKEN_NAMES,
  MONARCH_DARK_TOKENS,
  MONARCH_LIGHT_TOKENS,
  MONARCH_THEME_PRESETS,
  parseHexColor,
  parseThemeConfig,
  serializeThemeConfig,
} from '../src/theme.js';

describe('@monarch/core theme engine & security validation', () => {
  it('calculates WCAG 2.x contrast ratios accurately and verifies Monarch Dark/Light defaults', () => {
    expect(parseHexColor('#fff')).toEqual({ r: 255, g: 255, b: 255 });
    expect(parseHexColor('#000000')).toEqual({ r: 0, g: 0, b: 0 });
    expect(parseHexColor('not-a-color')).toBeNull();

    const bw = getContrastRatio('#ffffff', '#000000');
    expect(bw).toBe(21);
    expect(meetsWcagAA(bw ?? 0)).toBe(true);
    expect(meetsWcagAAA(bw ?? 0)).toBe(true);

    const darkText = getContrastRatio(
      MONARCH_DARK_TOKENS.foreground,
      MONARCH_DARK_TOKENS.background,
    );
    expect(darkText).not.toBeNull();
    expect(meetsWcagAAA(darkText ?? 0)).toBe(true);

    const lightText = getContrastRatio(
      MONARCH_LIGHT_TOKENS.foreground,
      MONARCH_LIGHT_TOKENS.background,
    );
    expect(lightText).not.toBeNull();
    expect(meetsWcagAAA(lightText ?? 0)).toBe(true);
  });

  it('serializes, parses, and generates CSS for valid theme configurations', () => {
    const preset = MONARCH_THEME_PRESETS['monarch-dark'];
    const json = serializeThemeConfig(preset);
    const parsed = parseThemeConfig(json);

    expect(parsed.ok).toBe(true);
    expect(parsed.config?.name).toBe('Monarch Dark');
    expect(parsed.config?.tokens['--mc-primary']).toBe('#5fd0ff');

    if (parsed.config) {
      const css = generateThemeCss(parsed.config);
      expect(css).toContain(':root {');
      expect(css).toContain('--mc-primary: #5fd0ff;');
    }
    expect(MONARCH_CHART_TOKEN_NAMES).toHaveLength(8);
  });

  it('rejects prototype pollution, non-Monarch token names, and CSS injection payloads', () => {
    expect(isValidMonarchTokenName('--mc-primary')).toBe(true);
    expect(isValidMonarchTokenName('--other-color')).toBe(false);
    expect(isValidMonarchTokenName('__proto__')).toBe(false);

    expect(isSafeCssTokenValue('#5fd0ff')).toBe(true);
    expect(isSafeCssTokenValue('rgba(95, 208, 255, 0.5)')).toBe(true);
    expect(isSafeCssTokenValue('red; background: url(https://evil.example)')).toBe(false);
    expect(isSafeCssTokenValue('expression(alert(1))')).toBe(false);

    const badToken = parseThemeConfig(
      JSON.stringify({
        version: 1,
        name: 'Bad',
        tokens: { '--evil': '#fff' },
      }),
    );
    expect(badToken.ok).toBe(false);

    const cssInjection = parseThemeConfig(
      JSON.stringify({
        version: 1,
        name: 'Inject',
        tokens: { '--mc-primary': '#fff; } body { display: none' },
      }),
    );
    expect(cssInjection.ok).toBe(false);

    const wrongVersion = parseThemeConfig(JSON.stringify({ version: 2, name: 'V2', tokens: {} }));
    expect(wrongVersion.ok).toBe(false);
  });
});
