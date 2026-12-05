import gsap from 'gsap';

export const HEAVY_SCROLL_CONFIG = {
  maxImpulse: 120,
  wheelMultiplier: 0.72,
  alpha: 0.045,
  maxLead: 260,
  maxStepPerFrame: 14,
  touchMultiplier: 1.0,
};

function canNestedElementScroll(target, deltaY) {
  let node = target instanceof Element ? target : null;
  const root = document.scrollingElement || document.documentElement;

  while (node && node !== root && node !== document.body) {
    const style = window.getComputedStyle(node);
    const overflowY = style.overflowY;
    if (
      (overflowY === 'auto' || overflowY === 'scroll') &&
      node.scrollHeight > node.clientHeight + 2
    ) {
      const atTop = node.scrollTop <= 0;
      const atBottom = node.scrollTop + node.clientHeight >= node.scrollHeight - 1;
      if ((deltaY < 0 && !atTop) || (deltaY > 0 && !atBottom)) {
        return true;
      }
    }
    node = node.parentElement;
  }

  return false;
}

/**
 * Attaches heavy, acceleration-free GSAP ticker scroll physics to either a
 * dedicated scroll container element or the document viewport (when
 * `isDocument` is true).
 *
 * Returns `{ scrollToTop, destroy }`.
 */
export function attachHeavyGsapScroll(
  element,
  { isDocument = false, onScroll, respectNested = false } = {}
) {
  const scrollEl =
    element || document.scrollingElement || document.documentElement;
  if (!scrollEl) {
    return { scrollToTop: () => {}, destroy: () => {} };
  }

  const eventTarget = isDocument ? window : scrollEl;
  const keyTarget = window;

  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  if (onScroll) {
    eventTarget.addEventListener('scroll', onScroll, { passive: true });
  }

  if (prefersReducedMotion) {
    return {
      scrollToTop: () => {
        if (isDocument) window.scrollTo({ top: 0, behavior: 'auto' });
        else scrollEl.scrollTo({ top: 0, behavior: 'auto' });
      },
      destroy: () => {
        if (onScroll) eventTarget.removeEventListener('scroll', onScroll);
      },
    };
  }

  const state = {
    current: scrollEl.scrollTop,
    target: scrollEl.scrollTop,
    lastAppliedTop: scrollEl.scrollTop,
    tween: null,
    lastTouchY: 0,
  };

  const getMaxScroll = () =>
    Math.max(0, scrollEl.scrollHeight - scrollEl.clientHeight);
  const clampTarget = (value) => Math.max(0, Math.min(getMaxScroll(), value));

  const killTween = () => {
    if (state.tween) {
      state.tween.kill();
      state.tween = null;
    }
  };

  const onWheel = (e) => {
    if (e.defaultPrevented || e.ctrlKey) return;
    if (respectNested && canNestedElementScroll(e.target, e.deltaY)) return;

    e.preventDefault();
    killTween();

    let delta = e.deltaY;
    if (e.deltaMode === 1) delta *= 36;
    else if (e.deltaMode === 2) delta *= scrollEl.clientHeight * 0.85;

