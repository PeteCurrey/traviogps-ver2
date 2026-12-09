/**
 * Gated seeking: never write currentTime while a seek is in flight.
 * Coalesces to the newest target, and resets on error so the gate
 * cannot deadlock and freeze the scrub mid-scroll.
 */
export function createSeeker(video: HTMLVideoElement) {
  let busy = false;
  let pending: number | null = null;

  const request = (raw: number) => {
    const d = video.duration;
    if (!d || !isFinite(d)) return;
    // Seeking to exactly `duration` is unreliable across browsers: some
    // clamp, some fire no `seeked` at all, which would wedge the gate.
    // Stop a hair short so the final frame is always reachable.
    const t = Math.max(0, Math.min(raw, d - 0.05));
    if (busy) { pending = t; return; }
    busy = true;
    video.currentTime = t;
  };

  const onSeeked = () => {
    busy = false;
    if (pending !== null) { const t = pending; pending = null; request(t); }
  };
  const onError = () => { busy = false; pending = null; };

  video.addEventListener('seeked', onSeeked);
  video.addEventListener('error', onError);

  return {
    request,
    destroy() {
      video.removeEventListener('seeked', onSeeked);
      video.removeEventListener('error', onError);
    },
  };
}
