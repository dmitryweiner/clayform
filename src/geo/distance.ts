// Расстояние от точек внутри маски до её края и от точек снаружи до неё —
// точное евклидово, за линейное время (Felzenszwalb, Huttenlocher, «Distance
// Transforms of Sampled Functions»: две прогонки одномерного преобразования,
// по столбцам и по строкам). Им клеймо мягчит края букв и устья канавок
// вокруг них (`geo/mark.ts`).

/** Больше любого квадрата расстояния в растре, но конечное: ∞ − ∞ дал бы NaN. */
const FAR = 1e20;

/** Одномерное преобразование: d[q] = min_p (q − p)² + f[p] — нижняя огибающая парабол. */
function envelope(f: Float64Array, n: number, d: Float64Array, v: Int32Array, z: Float64Array): void {
  let k = 0;
  v[0] = 0;
  z[0] = -Infinity;
  z[1] = Infinity;
  for (let q = 1; q < n; q++) {
    let s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    while (s <= z[k]) {
      k--;
      s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    }
    k++;
    v[k] = q;
    z[k] = s;
    z[k + 1] = Infinity;
  }
  k = 0;
  for (let q = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    d[q] = (q - v[k]) ** 2 + f[v[k]];
  }
}

/** Квадраты расстояний до ближайшей нулевой клетки сетки W × H, на месте. */
function squaredDistances(grid: Float64Array, W: number, H: number): void {
  const n = Math.max(W, H);
  const f = new Float64Array(n);
  const d = new Float64Array(n);
  const v = new Int32Array(n);
  const z = new Float64Array(n + 1);
  for (let col = 0; col < W; col++) {
    for (let row = 0; row < H; row++) f[row] = grid[row * W + col];
    envelope(f, H, d, v, z);
    for (let row = 0; row < H; row++) grid[row * W + col] = d[row];
  }
  for (let row = 0; row < H; row++) {
    for (let col = 0; col < W; col++) f[col] = grid[row * W + col];
    envelope(f, W, d, v, z);
    for (let col = 0; col < W; col++) grid[row * W + col] = d[col];
  }
}

/**
 * Для каждого пикселя маски (ряд 0 сверху, порог — половина) — расстояние
 * от его центра до края маски, px: до ближайшего центра пикселя снаружи
 * минус полпикселя. Снаружи — 0; за краем растра — снаружи.
 */
export function insideDistance(pixels: Uint8Array, w: number, h: number): Float32Array {
  // рамка в пиксель снаружи: край растра — тоже край маски
  const W = w + 2;
  const H = h + 2;
  const grid = new Float64Array(W * H);
  for (let row = 0; row < h; row++) {
    for (let col = 0; col < w; col++) if (pixels[row * w + col] >= 128) grid[(row + 1) * W + col + 1] = FAR;
  }
  squaredDistances(grid, W, H);
  const out = new Float32Array(w * h);
  for (let row = 0; row < h; row++) {
    for (let col = 0; col < w; col++) {
      const squared = grid[(row + 1) * W + col + 1];
      out[row * w + col] = squared > 0 ? Math.sqrt(squared) - 0.5 : 0;
    }
  }
  return out;
}

/**
 * Для каждого пикселя вне маски — расстояние от его центра до неё, px: до
 * ближайшего центра пикселя маски минус полпикселя. В маске — 0; за краем
 * растра маски нет. Без маски — очень далеко, но конечно.
 */
export function outsideDistance(pixels: Uint8Array, w: number, h: number): Float32Array {
  const grid = new Float64Array(w * h);
  for (let i = 0; i < grid.length; i++) if (pixels[i] < 128) grid[i] = FAR;
  squaredDistances(grid, w, h);
  const out = new Float32Array(w * h);
  for (let i = 0; i < out.length; i++) out[i] = grid[i] > 0 ? Math.sqrt(grid[i]) - 0.5 : 0;
  return out;
}
