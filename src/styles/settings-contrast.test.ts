import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const scss = readFileSync(new URL('./accessibility.scss', import.meta.url), 'utf8');

function readColor(palette: string, property: string) {
  const hex = palette.match(new RegExp('^ *' + property + ': #([0-9a-f]{6});', 'im'))?.[1];
  if (!hex) throw new Error('Missing opaque settings color for ' + property);
  return hex;
}

function luminance(hex: string) {
  const channel = (offset: number) => {
    const value = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
}

for (const mode of ['light', 'dark', 'balanced']) {
  const palette = scss.split(`@mixin sra2-${mode}-surface {`)[1]?.split('}')[0] ?? '';
  test.each([
    ['--color-text-primary', 7],
    ['--color-text-secondary', 7],
    ['--color-text-emphatic', 7],
    ['--sr-ui-color', 7],
    ['--color-level-error', 7],
    ['--sr-ui-border-color', 3],
  ] as const)(`${mode} contrast for %s is at least %i:1`, (property, minimum) => {
    const foreground = readColor(palette, property);
    const backgrounds = mode === 'light'
      ? ['background', '--sr-ui-bg-color', '--sr-ui-bg-color-hover']
      : ['background'];
    for (const key of backgrounds) {
      const ratio = (luminance(foreground) + 0.05) / (luminance(readColor(palette, key)) + 0.05);
      expect(mode === 'light' ? 1 / ratio : ratio, key).toBeGreaterThanOrEqual(minimum);
    }
  });
}
