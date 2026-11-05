import defaults from "./editorial-defaults.json";
export const EDITORIAL: Record<string, string> = { ...defaults };
export function editorialText(id: string, fallback: string): string {
  return EDITORIAL[id] ?? fallback;
}
/** Resolve module-level demo data lazily, so preview/published overrides are reflected on each render. */
export function liveEditorial<T extends object>(read: () => T): T {
  return new Proxy(read(), {
    get: (_target, key) => Reflect.get(read(), key),
    ownKeys: () => Reflect.ownKeys(read()),
    getOwnPropertyDescriptor: (_target, key) => Object.getOwnPropertyDescriptor(read(), key),
  });
}
