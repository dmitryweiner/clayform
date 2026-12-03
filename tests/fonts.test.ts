// Шрифты надписей — те же тринадцать, что у plate-builder, в том же порядке
// списка; у каждого на диске файл на каждое подмножество и лицензия OFL.

import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { MARK_FONTS, sanitizeMark } from '../src/geo/mark';
import { sanitizeSideText } from '../src/geo/sideText';
import { MARK_FONT_FILES } from '../src/ui/fonts';

const fonts = resolve(import.meta.dirname, '../public/fonts');

describe('шрифты надписей', () => {
  it('тринадцать, как у plate-builder, в его порядке', () => {
    expect(MARK_FONTS.map((id) => MARK_FONT_FILES[id].label)).toEqual([
      'Rubik',
      'Oswald',
      'PT Serif',
      'Comfortaa',
      'Marck Script',
      'Frank Ruhl Libre',
      'Lobster',
      'Playfair Display',
      'Russo One',
      'Rubik Bubbles',
      'Pacifico',
      'Bona Nova',
      'Press Start 2P',
    ]);
  });

  it('у каждого — woff2 на подмножество и лицензия OFL рядом', () => {
    for (const id of MARK_FONTS) {
      const { file, subsets } = MARK_FONT_FILES[id];
      for (const subset of subsets) expect(existsSync(resolve(fonts, `${file}-${subset}.woff2`)), `${file}-${subset}`).toBe(true);
      expect(readFileSync(resolve(fonts, `${file}-LICENSE.txt`), 'utf8')).toContain('SIL Open Font License');
    }
  });

  it('у каждого латиница и кириллица или иврит, своё семейство', () => {
    for (const id of MARK_FONTS) {
      const { subsets } = MARK_FONT_FILES[id];
      expect(subsets).toContain('latin');
      expect(subsets.includes('cyrillic') || subsets.includes('hebrew')).toBe(true);
    }
    const families = MARK_FONTS.map((id) => MARK_FONT_FILES[id].family);
    expect(new Set(families).size).toBe(families.length);
  });

  it('клеймо и текст на боку держат любой из них, прежние id не меняются', () => {
    for (const font of MARK_FONTS) {
      expect(sanitizeMark({ font }).font).toBe(font);
      expect(sanitizeSideText({ font }).font).toBe(font);
    }
    for (const font of ['rubik', 'ptSerif', 'comfortaa', 'oswald']) expect(MARK_FONTS).toContain(font);
  });
});
