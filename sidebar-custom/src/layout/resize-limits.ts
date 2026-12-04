// Resize limits for the sidebar (EB 1.22 config.min / config.max, in pixels).
// Pure module: no jimu, no esri imports, so it can be checked on its own.

/** A limit counts only when it is a positive number; 0, empty or invalid means no limit. */
function limit (value: any): number {
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? n : 0
}

/**
 * Clamp a drag delta so base + delta stays inside [min, max].
 * base is the panel size in pixels before the drag delta is applied.
 */
export function clampResizeDelta (base: number, delta: number, min?: any, max?: any): number {
  if (!Number.isFinite(base) || !Number.isFinite(delta)) return delta
  const lo = limit(min)
  const hi = limit(max)
  let size = base + delta
  if (hi > 0 && (lo === 0 || hi >= lo) && size > hi) size = hi
  if (lo > 0 && size < lo) size = lo
  return Math.round(size - base)
}
