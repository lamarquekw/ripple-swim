import { Chip } from './Chip';

/** How many places are left in a group: "5 spots", "2 left" (few), "Full". Shows nothing until a slot is chosen. */
export function SpotsBadge({ left, need = 1 }: { left: number | null; need?: number }) {
  if (left == null) return null;
  if (left === 0) return <Chip tone="muted" strike>Full</Chip>;
  if (left < need) return <Chip tone="warning">Only {left} left</Chip>;
  if (left <= 2) return <Chip tone="warning">{left} left</Chip>;
  return <Chip tone="aqua">{left} spots</Chip>;
}
