import { gsap } from 'gsap'

// ---------------------------------------------------------------------------
// triggerImageExpandTransition — Info list -> article. The hovered preview
// image is cloned at its on-screen rect, the real navigation happens right
// away underneath it, and once the article's hero image (`[data-hero-img]`)
// is on the page the clone smoothly expands/moves into exactly that spot.
// The site nav sits above the clone (z-50 vs. 40) and is left untouched.
// While it runs, `isHeroTransitionPending()` is true so the hero text can
// hold back and play its entrance when `onHeroTransitionDone` fires.
// ---------------------------------------------------------------------------

let inProgress = false
let pending = false
const listeners = new Set()

export const isHeroTransitionPending = () => pending

export function onHeroTransitionDone(cb) {
  if (!pending) {
    cb()
    return () => {}
  }
  listeners.add(cb)
  return () => listeners.delete(cb)
}

function finish() {
  pending = false
  inProgress = false
  listeners.forEach((cb) => cb())
  listeners.clear()
}

/**
 * @param {(to: any) => void} navigate - react-router navigate fn
 * @param {string} to - route to navigate to
 * @param {object} opts
 * @param {string} opts.src - full-size hero image url (matches the article page)
 * @param {DOMRect} opts.rect - starting rect (the hover preview box)
 * @param {string} opts.slug - target article id, matched to data-hero-img
 */
export function triggerImageExpandTransition(navigate, to, { src, rect, slug } = {}) {
  if (inProgress || !src || !rect || typeof window === 'undefined') {
    navigate(to)
    return
  }
  inProgress = true
  pending = true

  // Frozen snapshot of the current page, pinned under the image so the old
  // page never visibly disappears while the new route loads and mounts.
  const freeze = document.createElement('div')
  const pageEl = document.getElementById('root')?.firstElementChild
  if (pageEl) {
    const clone = pageEl.cloneNode(true)
    clone.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'))
    clone.querySelectorAll('[data-hover-preview]').forEach((n) => n.remove())
    clone.style.cssText += `;position:absolute;left:0;top:0;width:${pageEl.getBoundingClientRect().width}px;transform:translateY(${-window.scrollY}px);`
    freeze.appendChild(clone)
  }
  freeze.style.cssText = `
    position: fixed; inset: 0; overflow: hidden; z-index: 39;
    pointer-events: none; background: var(--texture-bg);
  `
  document.body.appendChild(freeze)

  const overlay = document.createElement('div')
  overlay.style.cssText = `
    position: fixed;
    left: ${rect.left}px;
    top: ${rect.top}px;
    width: ${rect.width}px;
    height: ${rect.height}px;
    border-radius: 16px;
    overflow: hidden;
    background: #111;
    z-index: 40;
    pointer-events: none;
    will-change: left, top, width, height;
  `
  const img = document.createElement('img')
  img.src = src
  img.draggable = false
  img.style.cssText = 'display:block;width:100%;height:100%;object-fit:cover;'
  overlay.appendChild(img)
  document.body.appendChild(overlay)

  let target = null
  const land = () => {
    if (target) target.style.visibility = ''
    overlay.remove()
    freeze.remove()
    finish()
  }

  navigate(to)

  const started = performance.now()
  const find = () => {
    const el = document.querySelector(`[data-hero-img="${slug}"]`)
    if (!el) {
      if (performance.now() - started > 5000) {
        gsap.to([overlay, freeze], { opacity: 0, duration: 0.3, onComplete: land })
        return
      }
      requestAnimationFrame(find)
      return
    }
    target = el
    el.style.visibility = 'hidden'
    // Let the page settle (scroll reset, title fit) before measuring.
    const ready = el.decode ? el.decode().catch(() => {}) : Promise.resolve()
    ready.then(() =>
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          const r = el.getBoundingClientRect()
          const tl = gsap.timeline({ onComplete: land })
          tl.to(overlay, {
            left: r.left,
            top: r.top,
            width: r.width,
            height: r.height,
            duration: 0.9,
            ease: 'power3.inOut',
          })
          // The old page dissolves late, once the image is nearly home.
          tl.to(freeze, { opacity: 0, duration: 0.35, ease: 'none' }, 0.55)
        })
      )
    )
  }
  requestAnimationFrame(find)
}
