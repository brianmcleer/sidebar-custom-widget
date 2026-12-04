// Reduced motion, shared by the runtime widget and the layout so every animation
// follows the same rule. Pure module: no esri, no jimu imports.

/** True when the config honors the OS setting (default on) and the OS asks for reduced motion. */
export function shouldReduceMotion (config: any): boolean {
  const respect = (config?.respectReducedMotion ?? config?.get?.('respectReducedMotion')) ?? true
  if (!respect) return false
  try {
    return typeof window !== 'undefined' && typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  } catch (e) {
    return false
  }
}
