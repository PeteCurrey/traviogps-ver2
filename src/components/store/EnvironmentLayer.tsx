/**
 * The store's fixed environment layer: one slow wash of grain and light over
 * an abyss-to-canvas gradient, sitting behind every page. It is the house
 * "one living element" at page level, on a 90 second cycle, paused on hidden
 * tabs and switched off entirely under reduced motion.
 *
 * It is scenery, not imagery: it never stands in for a photograph of a
 * product. Decorative, so it is hidden from assistive technology.
 */
export function EnvironmentLayer() {
  return (
    <div className="env-layer" aria-hidden="true">
      <div
        className="env-drift"
        style={{
          backgroundImage:
            "radial-gradient(circle at 18% 22%, rgba(169,178,195,0.05) 0%, transparent 38%), radial-gradient(circle at 82% 68%, rgba(255,107,26,0.045) 0%, transparent 42%), radial-gradient(circle at 54% 94%, rgba(169,178,195,0.035) 0%, transparent 36%)",
        }}
      />
    </div>
  );
}
