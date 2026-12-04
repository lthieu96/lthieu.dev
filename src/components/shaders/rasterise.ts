/**
 * The cells of a g×g grid an icon path (24-unit viewBox) covers, as x, y pairs in -1..1, with
 * their angle. Sampling every logo on the same grid keeps the particle density even; sorting by
 * angle means particle i lands at a similar angle in every logo, so morphs travel locally.
 */
export function rasterise(path: string, weight: number | undefined, g: number) {
  const ctx = new OffscreenCanvas(g, g).getContext('2d', {
    willReadFrequently: true,
  }) as OffscreenCanvasRenderingContext2D
  const s = g / 28 // viewBox -2 -2 28 28
  ctx.setTransform(s, 0, 0, s, 2 * s, 2 * s)
  const p = new Path2D(path)
  ctx.fill(p)
  if (weight) {
    ctx.lineWidth = weight
    ctx.lineJoin = 'round'
    ctx.stroke(p)
  }
  const d = ctx.getImageData(0, 0, g, g).data
  const cells: [number, number, number][] = []
  for (let j = 0; j < g; j++)
    for (let i = 0; i < g; i++) {
      if (d[(j * g + i) * 4 + 3] < 100) continue
      const x = ((i + 0.5) / g) * 2 - 1
      const y = 1 - ((j + 0.5) / g) * 2
      cells.push([x, y, Math.atan2(y, x)])
    }
  cells.sort((a, b) => a[2] - b[2])
  return cells
}
