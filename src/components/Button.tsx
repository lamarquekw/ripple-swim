import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';
import styles from './Button.module.css';

type Variant = 'primary' | 'coral' | 'outline' | 'ghost' | 'link';
type Common = { variant?: Variant; size?: 'md' | 'lg'; block?: boolean; icon?: ReactNode; children: ReactNode; className?: string };
type AsLink = { href: string; onClick?: () => void };

const cls = ({ variant = 'primary', size = 'md', block, className }: Omit<Common, 'children'>) =>
  [styles.btn, styles[variant], styles[size], block && styles.block, className].filter(Boolean).join(' ');

/** Button, or a link styled as one when `href` is given (an onClick still runs before navigating). */
export function Button(props: Common & (AsLink | ComponentProps<'button'>)) {
  const { variant, size, block, icon, children, className, ...rest } = props;
  const c = cls({ variant, size, block, className });
  if ('href' in rest && rest.href) return <Link href={rest.href} onClick={rest.onClick} className={c}>{icon}{children}</Link>;
  return <button type="button" className={c} {...(rest as ComponentProps<'button'>)}>{icon}{children}</button>;
}
