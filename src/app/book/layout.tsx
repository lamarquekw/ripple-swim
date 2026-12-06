import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Book classes' };

/** The booking checkout keeps its focused, phone-width layout on every screen size. */
export default function BookLayout({ children }: LayoutProps<'/book'>) {
  return (
    <div className="bookShell">
      <div className="app">{children}</div>
    </div>
  );
}
