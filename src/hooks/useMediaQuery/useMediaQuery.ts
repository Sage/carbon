import {
  useLayoutEffect,
  useCallback,
  useState,
  useEffect,
  useContext,
} from "react";
import { getWindow } from "../../__internal__/dom/globals";
import { PortalContext } from "../../components/portal/portal.context";

type Listener = () => void;

// Changes to this should be treated as a breaking change
export interface QueryEntry {
  mediaQueryList: MediaQueryList;
  listeners: Set<Listener>;
  nativeHandler: () => void;
  refCount: number;
}

const browserWindow = getWindow();
// Can't have a guard against window being undefined. It could lead to uneven hook
// calls if the window is not available on first render but becomes available later.
// There is a guard to make the hooks noop but useLayoutEffect throws warnings in SSR
// which causes tests to fail
const useIsomorphicLayoutEffect = browserWindow ? useLayoutEffect : useEffect;
const CACHE_KEY = "__CARBON_INTERNALS_MEDIA_QUERY_CACHE" as const;
const STORAGE_PREFIX = "__CARBON_MQ_";
const scopedCaches = new WeakMap<HTMLElement, Map<string, QueryEntry>>();

const getQueryCache = (
  windowObject: Window,
  portalTarget?: HTMLElement,
): Map<string, QueryEntry> => {
  if (portalTarget) {
    let cache = scopedCaches.get(portalTarget);
    if (!cache) {
      cache = new Map<string, QueryEntry>();
      scopedCaches.set(portalTarget, cache);
    }
    return cache;
  }
  if (!windowObject[CACHE_KEY]) {
    windowObject[CACHE_KEY] = new Map<string, QueryEntry>();
  }

  return windowObject[CACHE_KEY];
};

const getOrCreateEntry = (
  query: string,
  windowObject: Window,
  portalTarget?: HTMLElement,
): { entry: QueryEntry; cache: Map<string, QueryEntry> } => {
  const cache = getQueryCache(windowObject, portalTarget);
  const existing = cache.get(query);

  /* if the query already exists do not add again, just return the existing entry */
  if (existing) {
    return { entry: existing, cache };
  }

  /* create a new entry for this media query */
  const mediaQueryList = windowObject.matchMedia(query);
  const entry: QueryEntry = {
    mediaQueryList,
    listeners: new Set(),
    nativeHandler: () => {
      entry.listeners.forEach((l) => l());
    },
    refCount: 0,
  };
  mediaQueryList.addEventListener("change", entry.nativeHandler);
  cache.set(query, entry);

  return { entry, cache };
};

const subscribe = (
  query: string,
  listener: Listener,
  windowObject: Window,
  portalTarget?: HTMLElement,
): { matches: boolean; unsubscribe: () => void } => {
  const { entry, cache } = getOrCreateEntry(query, windowObject, portalTarget);
  entry.refCount += 1;
  entry.listeners.add(listener);

  return {
    matches: entry.mediaQueryList.matches,
    unsubscribe: () => {
      entry.listeners.delete(listener);
      entry.refCount -= 1;

      if (!entry.refCount) {
        entry.mediaQueryList.removeEventListener("change", entry.nativeHandler);
        cache.delete(query);
      }
    },
  };
};

const readCached = (query: string): boolean | undefined => {
  try {
    const stored = sessionStorage.getItem(`${STORAGE_PREFIX}${query}`);
    if (stored === "true") {
      return true;
    }
    if (stored === "false") {
      return false;
    }

    return undefined;
  } catch {
    // sessionStorage unavailable (SSR, sandboxed iframe, quota)
    return undefined;
  }
};

const writeCached = (query: string, matches: boolean): void => {
  try {
    sessionStorage.setItem(`${STORAGE_PREFIX}${query}`, String(matches));
  } catch {
    // sessionStorage unavailable (SSR, sandboxed iframe, quota)
  }
};

const normalizeQuery = (query: string): string =>
  query
    .replace(/\s+/g, " ")
    .replace(/:\s*/g, ": ")
    .replace(/\(\s*/g, "(")
    .replace(/\s*\)/g, ")")
    .trim();

export default (queryInput: string): boolean | undefined => {
  const { portalTarget } = useContext(PortalContext);
  const query = normalizeQuery(
    queryInput?.replace(/^@media( ?)/m, "") ?? /* istanbul ignore next */ "",
  );
  const [match, setMatch] = useState<boolean | undefined>(() =>
    browserWindow && query && !portalTarget ? readCached(query) : undefined,
  );
  const updateMatch = useCallback(() => {
    /* istanbul ignore if */
    if (!browserWindow) {
      return;
    }

    const cache = getQueryCache(browserWindow, portalTarget);
    const entry = cache.get(query);

    /* istanbul ignore else */
    if (entry) {
      setMatch(entry.mediaQueryList.matches);
      if (!portalTarget) writeCached(query, entry.mediaQueryList.matches);
    }
  }, [query, portalTarget]);

  useIsomorphicLayoutEffect(() => {
    /* istanbul ignore if */
    if (!browserWindow || !query) {
      return undefined;
    }

    const { matches, unsubscribe } = subscribe(
      query,
      updateMatch,
      browserWindow,
      portalTarget,
    );
    setMatch(matches);
    if (!portalTarget) writeCached(query, matches);

    return unsubscribe;
  }, [query, updateMatch, portalTarget]);

  return match;
};
