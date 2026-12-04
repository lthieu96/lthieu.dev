import { rasterise } from './rasterise'

/** Rasterises the logos off the main thread; each comes back as a flat x, y, angle Float32Array. */
self.onmessage = ({ data }: MessageEvent<{ g: number; paths: [string, number | undefined][] }>) => {
  data.paths.forEach(([path, weight], i) => {
    const cells = new Float32Array(rasterise(path, weight, data.g).flat())
    self.postMessage({ i, cells }, { transfer: [cells.buffer] })
  })
}
