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

    const clampedDelta = Math.max(
      -HEAVY_SCROLL_CONFIG.maxImpulse,
      Math.min(HEAVY_SCROLL_CONFIG.maxImpulse, delta)
    );
    const nextTarget =
      state.target + clampedDelta * HEAVY_SCROLL_CONFIG.wheelMultiplier;
    state.target = clampTarget(
      Math.max(
        state.current - HEAVY_SCROLL_CONFIG.maxLead,
        Math.min(state.current + HEAVY_SCROLL_CONFIG.maxLead, nextTarget)
      )
    );
  };

  const onTouchStart = (e) => {
    if (e.touches.length !== 1) return;
    killTween();
    state.lastTouchY = e.touches[0].clientY;
  };

  const onTouchMove = (e) => {
    if (e.defaultPrevented || e.touches.length !== 1) return;
    const y = e.touches[0].clientY;
    const rawDelta = state.lastTouchY - y;
    if (respectNested && canNestedElementScroll(e.target, rawDelta)) {
      state.lastTouchY = y;
      return;
    }
    e.preventDefault();
    state.lastTouchY = y;
    state.target = clampTarget(
      state.target + rawDelta * HEAVY_SCROLL_CONFIG.touchMultiplier
    );
  };

  const onKeyDown = (e) => {
    if (e.defaultPrevented) return;
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || e.target?.isContentEditable) {
      return;
    }
    let step = 0;
    if (e.key === 'ArrowDown') step = 90;
    else if (e.key === 'ArrowUp') step = -90;
    else if (e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey)) {
      step = scrollEl.clientHeight * 0.72;
    } else if (e.key === 'PageUp' || (e.key === ' ' && e.shiftKey)) {
      step = -scrollEl.clientHeight * 0.72;
    } else if (e.key === 'Home') {
      e.preventDefault();
      killTween();
      state.target = 0;
      return;
    } else if (e.key === 'End') {
      e.preventDefault();
      killTween();
      state.target = getMaxScroll();
      return;
    }
    if (step !== 0) {
      e.preventDefault();
      killTween();
      state.target = clampTarget(state.target + step);
    }
  };

  const onNativeScroll = () => {
    if (Math.abs(scrollEl.scrollTop - state.lastAppliedTop) > 4) {
      state.target = scrollEl.scrollTop;
      state.current = scrollEl.scrollTop;
      state.lastAppliedTop = scrollEl.scrollTop;
    }
  };

  const tick = () => {
    const maxScroll = getMaxScroll();
    if (state.target > maxScroll) state.target = maxScroll;
    const diff = state.target - state.current;
    if (Math.abs(diff) < 0.08) {
      if (state.current !== state.target) {
        state.current = state.target;
        scrollEl.scrollTop = state.current;
        state.lastAppliedTop = scrollEl.scrollTop;
      }
      return;
    }

    const dt = gsap.ticker.deltaRatio(60);
    const alpha = 1 - Math.pow(1 - HEAVY_SCROLL_CONFIG.alpha, dt);
    const maxStep = HEAVY_SCROLL_CONFIG.maxStepPerFrame * dt;
    let step = diff * alpha;
    if (Math.abs(step) > maxStep) {
      step = Math.sign(step) * maxStep;
    }
    state.current += step;

    scrollEl.scrollTop = state.current;
    state.lastAppliedTop = scrollEl.scrollTop;
  };

  eventTarget.addEventListener('wheel', onWheel, { passive: false });
  eventTarget.addEventListener('touchstart', onTouchStart, { passive: true });
  eventTarget.addEventListener('touchmove', onTouchMove, { passive: false });
  eventTarget.addEventListener('scroll', onNativeScroll, { passive: true });
