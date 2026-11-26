import { Link } from 'react-router-dom';
import { usePageTitle } from '@/lib/usePageTitle';

export default function PageNotFound() {
  usePageTitle('Page not found');

  return (
    <section className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-5 py-24 text-center">
      <p className="eyebrow">Error 404</p>
      <h1 className="mt-5 font-heading text-5xl sm:text-6xl">
        This page has <em>faded.</em>
      </h1>
      <p className="mt-6 max-w-sm text-sm leading-relaxed text-muted-foreground">
        Like the last trace of a fragrance, the page you are looking for is no longer here. It may have moved, or the link may be mistyped.
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link to="/shop" className="btn-luxe">Explore the collection</Link>
        <Link to="/" className="btn-luxe-ghost">Return home</Link>
      </div>
    </section>
  );
}
