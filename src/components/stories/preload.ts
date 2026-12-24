// Loads and decodes images ahead of the slide that needs them. A failed image resolves too:
// the slide should still play, just without it.

const pending = new Map<string, Promise<void>>();
const ready = new Set<string>();

export function preloadImage(src: string) {
  let promise = pending.get(src);
  if (!promise) {
    promise = new Promise<void>((resolve) => {
      const img = new Image();
      const finish = () => {
        ready.add(src);
        resolve();
      };
      img.onload = () => {
        img.decode().then(finish, finish);
      };
      img.onerror = finish;
      img.src = src;
    });
    pending.set(src, promise);
  }
  return promise;
}

export const isPreloaded = (src: string) => ready.has(src);
