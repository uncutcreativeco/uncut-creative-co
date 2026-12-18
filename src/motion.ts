/** The visitor asked for less motion, unless they turned it back on here (?motion=on; saved by the pre-paint script in app/layout.tsx). */
export const reducedMotion = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches && !document.documentElement.classList.contains('motion-on')
