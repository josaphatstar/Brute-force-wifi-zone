import type { PositionSlot } from './usePattern';

export function generateCombination(
  positions: PositionSlot[]
): string {
  return positions
    .map(pos => pos.type === 'fixed' ? pos.val : pos.val[0] ?? '')
    .join('');
}