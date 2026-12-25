import { useEffect, useRef, useState } from "react";

// Shared IntersectionObserver cache keyed by "threshold|rootMargin"
const observerPool = new Map();

function getSharedObserver(threshold, rootMargin) {
  const key = `${threshold}|${rootMargin}`;
  let entry = observerPool.get(key);
  if (!entry) {
    const callbacks = new Map();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const item of entries) {
          if (item.isIntersecting) {
            const cb = callbacks.get(item.target);
            if (cb) {
              cb();
              callbacks.delete(item.target);
              observer.unobserve(item.target);
            }
          }
        }
      },
      { threshold, rootMargin }
    );
    entry = { observer, callbacks };
    observerPool.set(key, entry);
  }
  return entry;
}

export function useScrollReveal(threshold = 0.1, rootMargin = "0px 0px -40px 0px") {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return;

    const { observer, callbacks } = getSharedObserver(threshold, rootMargin);
    callbacks.set(el, () => setVisible(true));
    observer.observe(el);

    return () => {
      callbacks.delete(el);
      observer.unobserve(el);
    };
  }, [threshold, rootMargin, visible]);

  return { ref, visible };
}
