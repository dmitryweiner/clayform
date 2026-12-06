// Сглаживание букв — общее у текста на боку и строки клейма: обе кромки
// буквы скруглены четвертью круга или срезаны фаской 45° одного размера
// (профиль и террасы — китовые, `maker-kit/core/edges`, как у
// plate-builder). У выпуклой буквы это её верхняя кромка и основание на
// стенке (галтель), у вдавленной — края дна канавки и её устье: вдавленная
// буква — оттиск такого же штампа. С острым устьем глина, вжатая в отминку,
// цепляется за его край.
//
// В состоянии размер хранится как есть, а к половине глубины его прижимает
// сборка (`letterEdgeMm`): глубина ползёт через 0, когда выпуклое делают
// вдавленным, и сглаживание при этом не должно теряться.

import type { EdgeProfile } from 'maker-kit/core/edges';
import { EDGE_PROFILES, letterEdgeSize } from 'maker-kit/core/edges';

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

/** Сглаживание, которое строится: верх букв и основание делят глубину надписи (со знаком или без), каждому — не больше половины. */
export function letterEdgeMm(edgeMm: number, depthMm: number): number {
  return letterEdgeSize(edgeMm, depthMm);
}
