/**
 * Stream the film as a Blob behind an honest progress ring.
 *
 * A fully-buffered Blob seeks instantly and identically on every host, which
 * byte-range requests do not guarantee. The poster paints first and wins the
 * bandwidth race, so the page is usable long before this resolves.
 */
export async function loadHeroBlob(
  url: string,
  knownBytes: number,
  onProgress: (fraction: number) => void,
  signal: AbortSignal,
): Promise<string> {
  const res = await fetch(url, { priority: 'low', signal } as RequestInit);
  if (!res.ok || !res.body) throw new Error(`hero film ${res.status}`);

  const total = Number(res.headers.get('Content-Length')) || knownBytes;
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let got = 0;
  let last = 0;

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    got += value.length;
    const now = performance.now();
    if (now - last > 100) { last = now; onProgress(Math.min(1, got / total)); }
  }

  onProgress(1);
  return URL.createObjectURL(new Blob(chunks as BlobPart[], { type: 'video/mp4' }));
}

/** Abort the load if no chunk arrives for `ms`, so a ring can never stick. */
export function armWatchdog(controller: AbortController, ms = 20_000) {
  let timer = setTimeout(() => controller.abort(), ms);
  return {
    kick() { clearTimeout(timer); timer = setTimeout(() => controller.abort(), ms); },
    clear() { clearTimeout(timer); },
  };
}
