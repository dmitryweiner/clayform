// Расстояние от точек внутри маски до её края и от точек снаружи до неё, в
// пикселях (точное евклидово, Felzenszwalb–Huttenlocher): им клеймо мягчит
// края букв и устья канавок вокруг них.

import { insideDistance, outsideDistance } from '../src/geo/distance';

const mask = (w: number, h: number, ink: (col: number, row: number) => boolean): Uint8Array => {
  const pixels = new Uint8Array(w * h);
  for (let row = 0; row < h; row++) for (let col = 0; col < w; col++) pixels[row * w + col] = ink(col, row) ? 255 : 0;
  return pixels;
};

describe('insideDistance', () => {
  it('снаружи — 0, внутри — от центра пикселя до края маски', () => {
    // полоса в три пикселя: столбцы 2…4 из 7
    const d = insideDistance(
      mask(7, 3, (col) => col >= 2 && col <= 4),
      7,
      3,
    );
    expect(Array.from(d.slice(7, 14))).toEqual([0, 0, 0.5, 1.5, 0.5, 0, 0]);
  });

  it('за краем растра — снаружи', () => {
    const d = insideDistance(
      mask(3, 3, () => true),
      3,
      3,
    );
    expect(d[4]).toBe(1.5);
    expect(d[0]).toBe(0.5);
  });

  it('евклидово, а не по клеткам: угол квадрата дальше от края по диагонали', () => {
    // квадрат 9 × 9 с вырезом в одну точку в центре
    const d = insideDistance(
      mask(9, 9, (col, row) => !(col === 4 && row === 4)),
      9,
      9,
    );
    // (7, 7) — в 2 от края растра и в √18 от выреза: ближе край
    expect(d[7 * 9 + 7]).toBeCloseTo(1.5, 6);
    // (6, 6) — в 3 от края и в √8 от выреза по диагонали: ближе вырез
    expect(d[6 * 9 + 6]).toBeCloseTo(Math.sqrt(8) - 0.5, 6);
    // (3, 3) — в √2 от выреза, до края 3: ближе вырез
    expect(d[3 * 9 + 3]).toBeCloseTo(Math.SQRT2 - 0.5, 6);
  });

  it('порог — половина: светлее 50 % — внутри', () => {
    const pixels = new Uint8Array([0, 127, 128, 255, 0]);
    expect([...insideDistance(pixels, 5, 1)]).toEqual([0, 0, 0.5, 0.5, 0]);
  });
});

describe('outsideDistance', () => {
  it('внутри — 0, снаружи — от центра пикселя до края маски', () => {
    // полоса в три пикселя: столбцы 2…4 из 7
    const d = outsideDistance(
      mask(7, 3, (col) => col >= 2 && col <= 4),
      7,
      3,
    );
    expect(Array.from(d.slice(7, 14))).toEqual([1.5, 0.5, 0, 0, 0, 0.5, 1.5]);
  });

  it('за краем растра — пусто: там букв нет', () => {
    const d = outsideDistance(
      mask(5, 1, (col) => col === 4),
      5,
      1,
    );
    expect([...d]).toEqual([3.5, 2.5, 1.5, 0.5, 0]);
  });

  it('евклидово: от угла квадрата по диагонали', () => {
    const d = outsideDistance(
      mask(5, 5, (col, row) => col === 0 && row === 0),
      5,
      5,
    );
    expect(d[3 * 5 + 4]).toBeCloseTo(5 - 0.5, 6);
    expect(d[2 * 5 + 2]).toBeCloseTo(Math.sqrt(8) - 0.5, 6);
  });

  it('без букв — далеко, но конечно', () => {
    const d = outsideDistance(new Uint8Array(4), 2, 2);
    for (const v of d) expect(v).toBeGreaterThan(1e6);
    for (const v of d) expect(Number.isFinite(v)).toBe(true);
  });
});
