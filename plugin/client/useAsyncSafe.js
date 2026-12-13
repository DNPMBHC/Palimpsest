import { useCallback, useEffect, useRef } from 'react';

export function useAsyncSafe() {
  const mounted = useRef(true);
  const controllers = useRef(new Set());
  const activeKeys = useRef(new Map());

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      for (const controller of controllers.current) controller.abort();
      controllers.current.clear();
      activeKeys.current.clear();
    };
  }, []);

  return useCallback(async (key, action) => {
    if (!mounted.current || activeKeys.current.has(key)) return undefined;
    const controller = new AbortController();
    activeKeys.current.set(key, controller);
    controllers.current.add(controller);
    try {
      return await action({
        signal: controller.signal,
        isCurrent: () => mounted.current && !controller.signal.aborted,
      });
    } finally {
      controllers.current.delete(controller);
      if (activeKeys.current.get(key) === controller) activeKeys.current.delete(key);
    }
  }, []);
}
