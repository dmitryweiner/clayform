// Сглаживание букв — общее у текста на боку и строки клейма: кромка буквы
// скруглена четвертью круга или срезана фаской 45° (профиль и террасы —
// китовые, `maker-kit/core/edges`, как у plate-builder). У выпуклой буквы
// это её верхняя кромка, у вдавленной — края дна канавки: вдавленная буква —
// оттиск такого же штампа.
//
// В состоянии размер хранится как есть, а к глубине его прижимает сборка
// (`letterEdgeMm`): глубина ползёт через 0, когда выпуклое делают
// вдавленным, и сглаживание при этом не должно теряться.

import type { EdgeProfile } from 'maker-kit/core/edges';
import { EDGE_PROFILES } from 'maker-kit/core/edges';

export interface LetterEdge {
  /** радиус скругления или катет фаски, мм; 0 — острые края */
  edgeMm: number;
  edgeProfile: EdgeProfile;
}

/** Предел сглаживания текста на боку, мм — как у plate-builder. */
export const LETTER_EDGE_MAX_MM = 5;

export function defaultLetterEdge(): LetterEdge {
  return { edgeMm: 0, edgeProfile: 'fillet' };
}

/** Поля сглаживания из записи извне: 0…maxMm, неизвестный профиль — скругление. */
export function sanitizeLetterEdge(source: Record<string, unknown>, maxMm: number): LetterEdge {
  const raw = source.edgeMm;
  const mm = typeof raw === 'number' && Number.isFinite(raw) ? raw : 0;
  return {
    edgeMm: Math.min(maxMm, Math.max(0, mm)),
    edgeProfile: EDGE_PROFILES.find((profile) => profile === source.edgeProfile) ?? 'fillet',
  };
}

/** Сглаживание, которое строится: не больше глубины надписи (со знаком или без). */
export function letterEdgeMm(edgeMm: number, depthMm: number): number {
  return Math.min(edgeMm, Math.abs(depthMm));
}
