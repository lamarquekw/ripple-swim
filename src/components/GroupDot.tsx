import { GROUPS } from '@/lib/data';

/** Coloured dot identifying a class group / pool lane. */
export function GroupDot({ group, size = 8 }: { group: number; size?: number }) {
  const c = GROUPS[group]?.color ?? '#999';
  return (
    <span
      aria-hidden
      style={{ display: 'inline-block', width: size, height: size, borderRadius: '50%', background: c, boxShadow: `0 0 0 2px ${c}40`, flex: 'none' }}
    />
  );
}
