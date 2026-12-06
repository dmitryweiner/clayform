// Клеймо на донышке: состояние, раскладка строки по кругу, чтение снизу,
// лого и то, как клеймо садится в изделие, полое изделие, форму и матрицу.

import {
  sanitizeMark,
  defaultMark,
  markText,
  markLayout,
  markDepth,
  markCap,
  markActive,
  sanitizeMarkRaster,
  MARK_TEXT_MAX,
  MARK_DEPTH_MAX_MM,
} from '../src/geo/mark';
import type { MarkRaster, MarkState } from '../src/geo/mark';
import { encodeBase64 } from '../src/geo/bytes';
import { buildVessel, defaultBuildParams, vesselBottom, vesselConcave, vesselGrid } from '../src/geo/build';
import { sanitizeConcave } from '../src/geo/concave';
import { buildHollowVessel, defaultHollow } from '../src/geo/hollow';
import { defaultFamilyParams, familyById } from '../src/geo/profiles';
import { validateMesh } from 'maker-kit/3d/validate';

const strip = (w: number, h: number, ink: (col: number, row: number) => boolean, mmPerPx = 0.1): MarkRaster => {
  const pixels = new Uint8Array(w * h);
  for (let row = 0; row < h; row++) for (let col = 0; col < w; col++) pixels[row * w + col] = ink(col, row) ? 255 : 0;
  return { w, h, pixels, mmPerPx };
};

const mark = (over: Partial<MarkState> = {}): MarkState => ({ ...defaultMark(), on: true, text: 'x', ...over });

const params = (family: string, input?: { state: MarkState; strip: MarkRaster | null }) => ({
  ...defaultBuildParams(),
  family,
  shape: defaultFamilyParams(family),
  heightMm: familyById(family).defaultHeightMm,
  nu: 96,
  nv: 96,
  ...(input ? { mark: input } : {}),
});

/** Лого 8×8: белая левая половина, как она видна снизу. */
const leftHalfLogo = () => {
  const bytes = new Uint8Array(64);
  for (let row = 0; row < 8; row++) for (let col = 0; col < 4; col++) bytes[row * 8 + col] = 255;
  return { image: { w: 8, h: 8, data: encodeBase64(bytes), invert: false }, angleDeg: 0, sizeMm: 20 };
};

describe('состояние клейма', () => {
  it('санатор не бросает на мусоре и идемпотентен', () => {
    for (const raw of [null, 7, 'клеймо', { text: 5, font: 'comic', date: '2026-02-30', logo: { image: 1 } }]) {
      const once = sanitizeMark(raw);
      expect(sanitizeMark(once)).toEqual(once);
      expect(once.font).toBe('rubik');
      expect(once.date).toBeNull();
      expect(once.logo).toBeNull();
    }
    const full = sanitizeMark({ ...mark({ date: '2026-10-18', logo: leftHalfLogo() }) });
    expect(sanitizeMark(full)).toEqual(full);
    expect(full.logo?.sizeMm).toBe(20);
  });

  it('сглаживание букв: по умолчанию острые края, не больше предела глубины', () => {
    expect(defaultMark()).toMatchObject({ edgeMm: 0, edgeProfile: 'fillet' });
    expect(sanitizeMark({ edgeMm: 9, edgeProfile: 'chamfer' })).toMatchObject({ edgeMm: MARK_DEPTH_MAX_MM, edgeProfile: 'chamfer' });
    expect(sanitizeMark({ edgeMm: -1, edgeProfile: 'round' })).toMatchObject({ edgeMm: 0, edgeProfile: 'fillet' });
  });

  it('строка без управляющих символов и не длиннее предела', () => {
    expect(sanitizeMark({ text: 'a\nb\tc' }).text).toBe('a b c');
    expect([...sanitizeMark({ text: 'я'.repeat(200) }).text]).toHaveLength(MARK_TEXT_MAX);
  });

  it('дата пишется по-русски при любом языке и встаёт через точку', () => {
    expect(markText(mark({ text: ' Гончар ', date: '2026-10-18' }))).toBe('Гончар · 18.10.2026');
    expect(markText(mark({ text: '', date: '2026-10-18' }))).toBe('18.10.2026');
    expect(markActive(mark({ text: ' ', date: null }))).toBe(false);
  });

  it('растр из сообщения: только целый и в пределах', () => {
    const good = strip(10, 4, () => true);
    expect(sanitizeMarkRaster(good)).toEqual(good);
    expect(sanitizeMarkRaster({ ...good, w: 11 })).toBeNull();
    expect(sanitizeMarkRaster({ ...good, mmPerPx: -1 })).toBeNull();
    expect(sanitizeMarkRaster(null)).toBeNull();
  });
});

describe('раскладка строки', () => {
  it('влезает — кегль как есть, верх букв на отступ от края', () => {
    const layout = markLayout(
      mark({ marginMm: 2 }),
      strip(200, 50, () => true),
      40,
    );
    expect(layout?.scale).toBe(1);
    expect(layout?.rOut).toBe(38);
    expect(layout?.rIn).toBeCloseTo(33, 6);
    expect(layout?.warnings).toEqual([]);
  });

  it('длиннее окружности — ужимается и предупреждает', () => {
    const layout = markLayout(
      mark(),
      strip(4000, 50, () => true),
      30,
    );
    expect(layout?.scale).toBeLessThan(1);
    expect(layout?.warnings[0]?.code).toBe('mark.tooLong');
    // ужатая строка укладывается в окружность по средней линии
    const length = 4000 * 0.1 * (layout?.scale ?? 0);
    const mid = ((layout?.rIn ?? 0) + (layout?.rOut ?? 0)) / 2;
    expect(length).toBeLessThanOrEqual(2 * Math.PI * mid);
  });

  it('на крошечном дне строке нет места', () => {
    expect(
      markLayout(
        mark({ marginMm: 2 }),
        strip(100, 50, () => true),
        5,
      )?.warnings[0]?.code,
    ).toBe('mark.noRoom');
  });
});

describe('оттиск на дне', () => {
  const flat = 40;
  const rMid = 40 - 1.5 - 2.5;

  it('строка читается снизу по часовой от «двенадцати»', () => {
    // чернила только в начале строки
    const input = { state: mark(), strip: strip(300, 50, (col) => col < 30) };
    const depth = markDepth(input, flat);
    expect(depth).not.toBeNull();
    if (!depth) return;
    // снизу ось x зеркальна: чуть по часовой от «двенадцати» — это x < 0
    expect(depth(-1, rMid)).toBeCloseTo(0.5, 3);
    expect(depth(1, rMid)).toBe(0);
  });

  it('угол начала поворачивает строку по часовой', () => {
    const input = { state: mark({ startDeg: 90 }), strip: strip(300, 50, (col) => col < 30) };
    const depth = markDepth(input, flat);
    if (!depth) throw new Error('no depth');
    // «три часа» снизу — это −x в мировых координатах; дальше по часовой — вниз
    expect(depth(-rMid, -1)).toBeCloseTo(0.5, 3);
    expect(depth(-rMid, 1)).toBe(0);
  });

  it('верх букв — к краю дна', () => {
    const input = { state: mark(), strip: strip(300, 50, (_, row) => row < 10) };
    const depth = markDepth(input, flat);
    if (!depth) throw new Error('no depth');
    expect(depth(-0.5, 38)).toBeCloseTo(0.5, 3);
    expect(depth(-0.5, 34)).toBe(0);
  });

  // штрих 3 мм поперёк: строки 0…29 растра, от края дна внутрь
  const band = () => strip(300, 50, (_, row) => row < 30);
  const rTop = 40 - 1.5;
  /** Глубина в точке ровно на радиусе r, в середине строки (0,4 рад по часовой от «двенадцати», снизу x зеркален). */
  const onRadius = (depth: (x: number, y: number) => number, r: number): number => depth(-r * Math.sin(0.4), r * Math.cos(0.4));

  it('сглаживание: середина штриха — на полной глубине, к краю глубина спадает по профилю, снаружи дно сходит к канавке', () => {
    const depth = markDepth({ state: mark({ depthMm: 1, edgeMm: 0.5, edgeProfile: 'chamfer' }), strip: band() }, flat);
    if (!depth) throw new Error('no depth');
    expect(onRadius(depth, rTop - 1.5)).toBeCloseTo(1, 2);
    // в 0,25 мм от края внутри фаска в 0,5 мм отнимает 0,25
    expect(onRadius(depth, rTop - 0.25)).toBeCloseTo(0.75, 2);
    expect(onRadius(depth, rTop - 0.45)).toBeCloseTo(0.95, 2);
    // снаружи — основание буквы на штампе: устье канавки срезано той же фаской, и за краем растра тоже
    expect(onRadius(depth, rTop + 0.25)).toBeCloseTo(0.25, 2);
    expect(onRadius(depth, rTop + 0.45)).toBeCloseTo(0.05, 2);
    expect(onRadius(depth, rTop + 0.6)).toBe(0);
    // и у внутреннего края штриха, внутри растра
    expect(onRadius(depth, rTop - 3 - 0.25)).toBeCloseTo(0.25, 2);
    // скругление глубже фаски у края дна канавки и мельче — у устья
    const round = markDepth({ state: mark({ depthMm: 1, edgeMm: 0.5 }), strip: band() }, flat);
    if (!round) throw new Error('no depth');
    expect(onRadius(round, rTop - 0.25)).toBeGreaterThan(0.75 + 0.1);
    expect(onRadius(round, rTop + 0.25)).toBeLessThan(0.25 - 0.1);
    expect(onRadius(round, rTop - 1.5)).toBeCloseTo(1, 2);
  });

  it('сглаживание больше половины оттиска — на половину его глубины, острые края — прежний оттиск', () => {
    const at = (over: Partial<MarkState>) => {
      const depth = markDepth({ state: mark(over), strip: band() }, flat);
      if (!depth) throw new Error('no depth');
      return [rTop + 0.1, rTop - 0.05, rTop - 0.25, rTop - 1.5].map((r) => onRadius(depth, r));
    };
    expect(at({ edgeMm: 1.5 })).toEqual(at({ edgeMm: 0.25 }));
    expect(at({ edgeMm: 0, edgeProfile: 'chamfer' })).toEqual(at({}));
    expect(at({})[1]).toBeCloseTo(0.5, 3);
    expect(at({})[0]).toBe(0);
  });

  it('ужатая строка: расстояние до края меряется на дне, после ужатия', () => {
    // строка вдвое длиннее, чем влезет, — растр ужат примерно вдвое
    const long = strip(6000, 50, (_, row) => row < 30);
    const input = { state: mark({ depthMm: 1, edgeMm: 0.5, edgeProfile: 'chamfer' }), strip: long };
    const layout = markLayout(input.state, long, flat);
    const depth = markDepth(input, flat);
    if (!depth || !layout) throw new Error('no depth');
    expect(layout.scale).toBeLessThan(0.7);
    // в 0,25 мм от края дна — всё ещё 0,25 мм фаски, внутри и снаружи
    expect(onRadius(depth, layout.rOut - 0.25)).toBeCloseTo(0.75, 1);
    expect(onRadius(depth, layout.rOut + 0.25)).toBeCloseTo(0.25, 1);
  });

  it('устье первой буквы — и перед началом строки', () => {
    // чернила с самого начала растра; снизу ось x зеркальна: перед началом — x > 0
    const input = { state: mark({ depthMm: 1, edgeMm: 0.5, edgeProfile: 'chamfer' }), strip: strip(300, 50, (col) => col < 30) };
    const depth = markDepth(input, flat);
    if (!depth) throw new Error('no depth');
    expect(depth(0.25, rMid)).toBeCloseTo(0.25, 1);
    expect(depth(1, rMid)).toBe(0);
  });

  it('густая сетка дна захватывает и устья вокруг строки', () => {
    const input = { state: mark({ depthMm: 1, edgeMm: 0.5 }), strip: band() };
    const layout = markLayout(input.state, input.strip, flat);
    const cap = markCap(input, flat, 0.2);
    if (!layout || !cap) throw new Error('no mark');
    expect(cap.dense?.[0]).toEqual({ from: layout.rIn - 0.5, to: layout.rOut + 0.5, stepMm: 0.2 });
  });

  it('лого сглаживание не трогает', () => {
    const plain = markDepth({ state: mark({ text: '', logo: leftHalfLogo() }), strip: null }, flat);
    const edged = markDepth({ state: mark({ text: '', logo: leftHalfLogo(), edgeMm: 0.5 }), strip: null }, flat);
    if (!plain || !edged) throw new Error('no depth');
    for (const x of [0.2, 1, 5]) expect(edged(x, 0)).toBe(plain(x, 0));
  });

  it('лого по центру, как видно снизу', () => {
    const depth = markDepth({ state: mark({ text: '', logo: leftHalfLogo() }), strip: null }, flat);
    if (!depth) throw new Error('no depth');
    // левая половина снизу — это +x
    expect(depth(5, 0)).toBeCloseTo(0.5, 3);
    expect(depth(-5, 0)).toBe(0);
    // за краем картинки — ничего
    expect(depth(15, 0)).toBe(0);
  });

  it('поворот лого — по часовой, как видно снизу', () => {
    const depth = markDepth({ state: mark({ text: '', logo: { ...leftHalfLogo(), angleDeg: 90 } }), strip: null }, flat);
    if (!depth) throw new Error('no depth');
    // левая половина, повёрнутая по часовой на 90°, смотрит вверх
    expect(depth(0, 5)).toBeCloseTo(0.5, 3);
    expect(depth(0, -5)).toBe(0);
  });
});

describe('клеймо в изделии', () => {
  const input = () => ({ state: mark({ depthMm: 1 }), strip: strip(400, 50, (col) => col % 40 < 20) });

  it('сплошное изделие: замкнуто, клеймо вдавлено', () => {
    const plain = validateMesh(buildVessel(params('pot')));
    const marked = validateMesh(buildVessel(params('pot', input())));
    expect(marked.watertight).toBe(true);
    expect(marked.volume).toBeLessThan(plain.volume);
    expect(marked.bbox.min[2]).toBeCloseTo(0, 6);
  });

  it('полое изделие: оттиск не проедает дно глубже минимальной стенки', () => {
    const hollow = { ...defaultHollow(), baseMm: 1.2 };
    const deep = { state: mark({ depthMm: 1.5 }), strip: strip(400, 50, () => true) };
    const { mesh } = buildHollowVessel(params('pot', deep), hollow);
    const report = validateMesh(mesh);
    expect(report.watertight).toBe(true);
    // вершины наружного дна (z < пола) не выше пола минус 0,6 мм
    let highest = 0;
    for (let i = 2; i < mesh.positions.length; i += 3) {
      const z = mesh.positions[i];
      if (z < 1.2 - 1e-6) highest = Math.max(highest, z);
    }
    expect(highest).toBeLessThanOrEqual(1.2 - 0.6 + 1e-6);
    expect(highest).toBeGreaterThan(0.5);
  });
});

describe('клеймо на вогнутом дне', () => {
  const input = () => ({ state: mark({ depthMm: 1, marginMm: 2 }), strip: strip(400, 50, () => true) });
  /** точка дна на радиусе r, на полрадиана по строке от её начала (как видно снизу) */
  const along = (r: number): [number, number] => [-r * Math.sin(0.5), r * Math.cos(0.5)];
  const recessed = (raw: Record<string, unknown>) => ({
    ...params('pot', input()),
    concave: sanitizeConcave({ on: true, ...raw }),
  });

  it('у утопленного дна строка — у края утопленного круга, на ступеньке и поясе оттиска нет', () => {
    const p = recessed({ kind: 'flat', depthMm: 5, ringMm: 5, filletMm: 1 });
    const grid = vesselGrid(p);
    const layout = vesselConcave(p, grid);
    const cap = vesselBottom(p, grid);
    if (!layout || !cap?.heightAt || !cap.section) throw new Error('no concave cap');
    const rho = layout.markMm;
    expect(rho).toBeLessThan(layout.footprintMm - 5);
    // верх букв — на отступ от края утопленного круга
    expect(cap.heightAt(...along(rho - 2.2))).toBeCloseTo(1, 6);
    expect(cap.heightAt(...along(rho - 1.8))).toBe(0);
    // за краем круга — ни на ступеньке, ни на поясе
    for (const r of [rho + 0.5, layout.footprintMm - 2.5]) expect(cap.heightAt(r, 0)).toBe(0);
    expect(cap.section).toEqual(layout.section);
  });

  it('у сферы — по всему дну, как на плоском', () => {
    const p = recessed({ kind: 'sphere', radiusMm: 100 });
    const grid = vesselGrid(p);
    const layout = vesselConcave(p, grid);
    const cap = vesselBottom(p, grid);
    if (!layout || !cap?.heightAt) throw new Error('no concave cap');
    expect(layout.markMm).toBe(layout.footprintMm);
    expect(cap.heightAt(...along(layout.footprintMm - 2.2))).toBeCloseTo(1, 6);
  });

  it('полое изделие с вогнутым дном и клеймом — замкнуто, оттиск не глубже, чем оставит дно', () => {
    for (const raw of [
      { kind: 'flat', depthMm: 5, ringMm: 5, filletMm: 1 },
      { kind: 'sphere', radiusMm: 100 },
    ]) {
      const p = { ...recessed(raw), mark: { state: mark({ depthMm: 1.5 }), strip: strip(400, 50, () => true) } };
      const plain = buildHollowVessel({ ...p, mark: undefined }, { ...defaultHollow(), baseMm: 1.2 });
      const marked = buildHollowVessel(p, { ...defaultHollow(), baseMm: 1.2 });
      expect(validateMesh(marked.mesh).watertight, raw.kind).toBe(true);
      // глубже 1,2 − 0,6 мм оттиск не уходит: объём убыл меньше, чем на полный
      expect(validateMesh(marked.mesh).volume, raw.kind).toBeLessThan(validateMesh(plain.mesh).volume);
    }
  });
});
