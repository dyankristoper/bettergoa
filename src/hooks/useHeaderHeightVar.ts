import { RefObject, useLayoutEffect } from 'react';

const HEADER_HEIGHT_VAR = '--site-header-height';

export function useHeaderHeightVar(ref: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element || typeof ResizeObserver === 'undefined') return;

    const root = document.documentElement;
    const publish = () =>
      root.style.setProperty(HEADER_HEIGHT_VAR, `${element.offsetHeight}px`);

    publish();
    const observer = new ResizeObserver(publish);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
}
