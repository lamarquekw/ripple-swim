// Stand-in for `next/link` in the artifact build: a plain anchor to the route's #hash.
import type { AnchorHTMLAttributes, Ref } from 'react';
import { hrefToHash } from './navigation';

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & { href: string; prefetch?: boolean | null; ref?: Ref<HTMLAnchorElement> };

export default function Link({ href, prefetch: _prefetch, ...rest }: LinkProps) {
  return <a href={`#${hrefToHash(href)}`} {...rest} />;
}
