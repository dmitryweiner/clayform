// Строки «Сглаживание букв» и «Профиль кромки» — общие у текста на боку и
// клейма (`geo/letterEdge.ts`). Ползунок показывает то, что строится: не
// больше половины глубины надписи; в состоянии размер остаётся, каким его
// задали.

import { EDGE_PROFILES } from 'maker-kit/core/edges';
import type { LetterEdge } from '../geo/letterEdge';
import { letterEdgeMm } from '../geo/letterEdge';
import type { Key } from '../i18n';
import type { Control } from './controls';

/** Самый короткий ползунок, мм: у мелкой надписи ему всё равно есть куда двигаться. */
const MIN_RANGE_MM = 0.1;

export function letterEdgeControls<T extends LetterEdge & { depthMm: number }>(hint: Key): Control<T>[] {
  return [
    {
      kind: 'range',
      key: 'edge',
      label: 'letterEdge.label',
      hint,
      min: 0,
      max: (s) => Math.max(MIN_RANGE_MM, letterEdgeMm(Infinity, s.depthMm)),
      step: 0.1,
      unit: 'unit.mm',
      get: (s) => letterEdgeMm(s.edgeMm, s.depthMm),
      set: (s, v) => ({ ...s, edgeMm: v }),
    },
    {
      kind: 'select',
      key: 'edgeProfile',
      label: 'letterEdge.profile',
      options: [
        { value: 'fillet', label: 'letterEdge.fillet' },
        { value: 'chamfer', label: 'letterEdge.chamfer' },
      ],
      when: (s) => letterEdgeMm(s.edgeMm, s.depthMm) > 0,
      get: (s) => s.edgeProfile,
      set: (s, v) => ({ ...s, edgeProfile: EDGE_PROFILES.find((profile) => profile === v) ?? s.edgeProfile }),
    },
  ];
}
