import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { useSearchParams } from 'react-router-dom';
import { defaultParams, sanitizeParams } from './distributions/core';
import type { Distribution, Params } from './distributions/types';

/** Tracks the width of an element as it resizes. */
export function useElementWidth<T extends HTMLElement>(): [RefObject<T | null>, number] {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    setWidth(element.clientWidth);
    const observer = new ResizeObserver((entries) => setWidth(entries[0].contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}

function paramsEqual(a: Params, b: Params): boolean {
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => a[key] === b[key]);
}

/**
 * Parameter state that is mirrored into the URL query string, so a particular
 * view can be bookmarked or shared. Updates to the URL are debounced because
 * browsers rate-limit history changes.
 */
export function useUrlParams(dist: Distribution) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [params, setParams] = useState<Params>(() => {
    const raw = defaultParams(dist);
    for (const def of dist.params) {
      const value = searchParams.get(def.key);
      if (value !== null && value !== '') raw[def.key] = Number(value);
    }
    return sanitizeParams(dist, raw);
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      const next = new URLSearchParams();
      if (!paramsEqual(params, defaultParams(dist))) {
        for (const def of dist.params) next.set(def.key, String(params[def.key]));
      }
      if (next.toString() !== searchParams.toString()) setSearchParams(next, { replace: true });
    }, 300);
    return () => clearTimeout(timer);
    // Only the parameters should trigger a URL update.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, dist]);

  const setParam = useCallback(
    (key: string, value: number) => {
      setParams((current) => sanitizeParams(dist, { ...current, [key]: value }, key));
    },
    [dist],
  );
  const replaceParams = useCallback(
    (next: Params) => setParams(sanitizeParams(dist, next)),
    [dist],
  );
  const resetParams = useCallback(() => setParams(defaultParams(dist)), [dist]);

  return { params, setParam, replaceParams, resetParams };
}
