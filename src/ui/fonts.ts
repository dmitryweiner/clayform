// Шрифты надписей: клеймо на дне и текст на боку — тот же набор, что у
// plate-builder, и те же файлы. Лежат в public/fonts (woff2, подмножества
// latin, cyrillic и hebrew, где они есть, лицензия OFL рядом) и грузятся
// только когда надпись включена: интерфейсу они не нужны. С внешнего CDN не
// тянем — шрифт обязан быть ровно тем же при каждой сборке меша, иначе
// буквы «поплывут». Загрузчик — китовый (`maker-kit/ui/fonts`).

import type { FontFile } from 'maker-kit/ui/fonts';
import { createFontLoader } from 'maker-kit/ui/fonts';
import type { MarkFont } from '../geo/mark';

export const MARK_FONT_FILES: Record<MarkFont, FontFile> = {
  rubik: { family: 'clayform-rubik', label: 'Rubik', file: 'rubik', weight: '700', subsets: ['latin', 'cyrillic', 'hebrew'] },
  oswald: { family: 'clayform-oswald', label: 'Oswald', file: 'oswald', weight: '600', subsets: ['latin', 'cyrillic'] },
  ptSerif: { family: 'clayform-pt-serif', label: 'PT Serif', file: 'pt-serif', weight: '700', subsets: ['latin', 'cyrillic'] },
  comfortaa: { family: 'clayform-comfortaa', label: 'Comfortaa', file: 'comfortaa', weight: '700', subsets: ['latin', 'cyrillic'] },
  marckScript: {
    family: 'clayform-marck-script',
    label: 'Marck Script',
    file: 'marck-script',
    weight: '400',
    subsets: ['latin', 'cyrillic'],
  },
  // кириллицы у него нет: русские буквы нарисует запасной шрифт браузера
  frankRuhl: { family: 'clayform-frank-ruhl', label: 'Frank Ruhl Libre', file: 'frank-ruhl', weight: '700', subsets: ['latin', 'hebrew'] },
  lobster: { family: 'clayform-lobster', label: 'Lobster', file: 'lobster', weight: '400', subsets: ['latin', 'cyrillic'] },
  playfair: {
    family: 'clayform-playfair-display',
    label: 'Playfair Display',
    file: 'playfair-display',
    weight: '900',
    subsets: ['latin', 'cyrillic'],
  },
  russoOne: { family: 'clayform-russo-one', label: 'Russo One', file: 'russo-one', weight: '400', subsets: ['latin', 'cyrillic'] },
  rubikBubbles: {
    family: 'clayform-rubik-bubbles',
    label: 'Rubik Bubbles',
    file: 'rubik-bubbles',
    weight: '400',
    subsets: ['latin', 'cyrillic', 'hebrew'],
  },
  pacifico: { family: 'clayform-pacifico', label: 'Pacifico', file: 'pacifico', weight: '400', subsets: ['latin', 'cyrillic'] },
  bonaNova: {
    family: 'clayform-bona-nova',
    label: 'Bona Nova',
    file: 'bona-nova',
    weight: '700',
    subsets: ['latin', 'cyrillic', 'hebrew'],
  },
  pressStart: {
    family: 'clayform-press-start-2p',
    label: 'Press Start 2P',
    file: 'press-start-2p',
    weight: '400',
    subsets: ['latin', 'cyrillic'],
  },
};

export const fonts = createFontLoader(MARK_FONT_FILES, `${import.meta.env.BASE_URL}fonts/`);
