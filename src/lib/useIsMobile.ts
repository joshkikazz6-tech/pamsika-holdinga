import { useEffect, useState } from 'react';

/** True on phones (narrower than 768px). Updates when the screen is rotated or resized. */
export function useIsMobile(query = '(max-width: 767px)'): boolean {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);

  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [query]);

  return matches;
}