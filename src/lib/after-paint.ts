import { useEffect, useState } from 'react'

/**
 * False on the first render, true from the next frame. WebGL canvases wait for it: creating a
 * context and compiling shaders takes ~5ms each, and inside a page transition that work holds the
 * transition back (the browser doesn't run frame callbacks until the new page is in place).
 */
export function useAfterPaint() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(id)
  }, [])
  return ready
}

/**
 * Like useAfterPaint, but waits until the page's `.enter` animations have finished. Their blur
 * runs on the main thread, so heavy setup during them (ParticleLogo rasterising every logo, ~150ms
 * on a slow phone) stutters the entrance. True on the next frame when nothing is entering.
 */
export function useAfterEntrance() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let live = true
    const id = requestAnimationFrame(() => {
      const entering = document
        .getAnimations()
        .filter((a) => a instanceof CSSAnimation && a.animationName === 'enter')
      // A cancelled animation (its element left the page) rejects `finished`: ready all the same.
      Promise.all(entering.map((a) => a.finished))
        .catch(() => {})
        .then(() => live && setReady(true))
    })
    return () => {
      live = false
      cancelAnimationFrame(id)
    }
  }, [])
  return ready
}
