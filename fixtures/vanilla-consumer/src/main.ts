import {
  applyMotion,
  applyTheme,
  createMonarchAudio,
  createMonarchFX,
  createSpring,
} from '@monarch/core';

/**
 * Framework-agnostic Vanilla TypeScript usage proof for @monarch/core.
 * Zero React, Tailwind, or framework dependencies.
 */
export function mountVanillaMonarchDemo(button: HTMLElement): () => void {
  applyTheme('dark');
  applyMotion('system');

  const fx = createMonarchFX({ enabled: true, intensity: 1 });
  const audio = createMonarchAudio({ enabled: false });
  const scaleSpring = createSpring({ initialValue: 1, target: 1, stiffness: 460, damping: 30 });

  const onClick = (): void => {
    fx.play('brackets', { target: button, duration: 360 });
    fx.play('ring', { target: button, square: true, duration: 480 });
    fx.play('sparks', { target: button, count: 10 });
    audio.playSfx('confirm');
    scaleSpring.reset(0.95, 0, 1);
  };

  button.addEventListener('click', onClick);

  return () => {
    button.removeEventListener('click', onClick);
    fx.destroy();
    audio.destroy();
  };
}
