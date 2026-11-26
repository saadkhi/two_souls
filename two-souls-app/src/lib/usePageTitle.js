import { useEffect } from 'react';

export const SITE_TITLE = 'Two Souls — Two Hearts, One Fragrance';

// Sets the browser tab title (and optionally the meta description) for a page.
export function usePageTitle(title, description) {
  useEffect(() => {
    document.title = title ? `${title} · Two Souls` : SITE_TITLE;
  }, [title]);

  useEffect(() => {
    if (!description) return undefined;
    const meta = document.querySelector('meta[name="description"]');
    if (!meta) return undefined;
    const previous = meta.getAttribute('content');
    meta.setAttribute('content', description);
    return () => meta.setAttribute('content', previous);
  }, [description]);
}
