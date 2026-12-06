import { GROUPS, SEASONS } from './data';

/** Family discount: 2 children save 10%, 3 or more save 15%. */
export const discountPercent = (children: number) => (children >= 3 ? 15 : children === 2 ? 10 : 0);

export const DISCOUNT_TIERS = [
  { children: 1, percent: 0, label: '1 child' },
  { children: 2, percent: 10, label: '2 children' },
  { children: 3, percent: 15, label: '3 or more' },
] as const;

/** What the parent would unlock by adding one more child, or null at the top tier. */
export function nextDiscount(children: number): { percent: number; message: string } | null {
  if (children <= 1) return { percent: 10, message: 'Add a 2nd child and save 10% on everyone' };
  if (children === 2) return { percent: 15, message: 'Add a 3rd child to save 15% on everyone' };
  return null;
}

export const pricePerChild = (seasonIndex: number, groupIndex: number) => SEASONS[seasonIndex].price + GROUPS[groupIndex].extra;

export function totals(seasonIndex: number, childGroups: number[]) {
  const subtotal = childGroups.reduce((sum, g) => sum + pricePerChild(seasonIndex, g), 0);
  const percent = discountPercent(childGroups.length);
  const discount = Math.round(subtotal * percent * 10) / 1000; // stay exact to the fils
  return { subtotal, percent, discount, total: subtotal - discount, count: childGroups.length };
}
