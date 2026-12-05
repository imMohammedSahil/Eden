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
  keyTarget.addEventListener('keydown', onKeyDown);
  gsap.ticker.add(tick);

  return {
    scrollToTop: (duration = 1.45) => {
      killTween();
      state.tween = gsap.to(state, {
        target: 0,
        duration,
        ease: 'power3.inOut',
        onComplete: () => {
          state.tween = null;
        },
      });
    },
    destroy: () => {
      killTween();
      gsap.ticker.remove(tick);
      eventTarget.removeEventListener('wheel', onWheel);
      eventTarget.removeEventListener('touchstart', onTouchStart);
      eventTarget.removeEventListener('touchmove', onTouchMove);
      eventTarget.removeEventListener('scroll', onNativeScroll);
      if (onScroll) eventTarget.removeEventListener('scroll', onScroll);
      keyTarget.removeEventListener('keydown', onKeyDown);
    },
  };
}

function findScrollableContainer(target, deltaY = 0) {
  let node = target instanceof Element ? target : null;
  const docEl = document.scrollingElement || document.documentElement;

  while (node && node !== document.body && node !== docEl) {
    const style = window.getComputedStyle(node);
    const overflowY = style.overflowY;
    if (
      (overflowY === 'auto' || overflowY === 'scroll') &&
      node.scrollHeight > node.clientHeight + 2
    ) {
      if (deltaY === 0) return node;
      const atTop = node.scrollTop <= 0;
      const atBottom =
        node.scrollTop + node.clientHeight >= node.scrollHeight - 1;
      if ((deltaY < 0 && !atTop) || (deltaY > 0 && !atBottom)) {
        return node;
      }
    }
    node = node.parentElement;
  }

  if (docEl && docEl.scrollHeight > docEl.clientHeight + 2) {
    return docEl;
  }
  return null;
}

/**
 * Attaches heavy, acceleration-free GSAP scroll physics globally across all
 * scrollable containers in the app (since `#root` uses `overflow: hidden` and
 * routes like `/app`, `/operation/:id`, and `AppShell` scroll inside their own
 * `overflow-y: auto` containers).
 *
 * Skips any event already handled (`e.defaultPrevented`), such as `LandingPage`.
 */
export function attachGlobalHeavyGsapScroll(configOverrides = {}) {
  const config = { ...HEAVY_SCROLL_CONFIG, ...configOverrides };
  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;
  if (prefersReducedMotion) return () => {};

  const states = new WeakMap();
  const activeEls = new Set();
  let lastTouchY = 0;
  let activeTouchEl = null;

  const getState = (el) => {
    let state = states.get(el);
    if (!state) {
      state = {
        current: el.scrollTop,
        target: el.scrollTop,
        lastAppliedTop: el.scrollTop,
      };
      states.set(el, state);
    } else if (
      !activeEls.has(el) &&
      Math.abs(el.scrollTop - state.lastAppliedTop) > 4
    ) {
      state.current = el.scrollTop;
      state.target = el.scrollTop;
      state.lastAppliedTop = el.scrollTop;
    }
    return state;
  };

  const clampForEl = (el, val) => {
    const max = Math.max(0, el.scrollHeight - el.clientHeight);
    return Math.max(0, Math.min(max, val));
  };

  const onWheel = (e) => {
    if (e.defaultPrevented || e.ctrlKey) return;
    let delta = e.deltaY;
    if (e.deltaMode === 1) delta *= 36;
    else if (e.deltaMode === 2) delta *= window.innerHeight * 0.85;

    const el = findScrollableContainer(e.target, delta);
    if (!el) return;

    e.preventDefault();
    const state = getState(el);
    const clampedDelta = Math.max(
      -config.maxImpulse,
      Math.min(config.maxImpulse, delta)
    );
    const nextTarget = state.target + clampedDelta * config.wheelMultiplier;
    state.target = clampForEl(
      el,
      Math.max(
        state.current - config.maxLead,
        Math.min(state.current + config.maxLead, nextTarget)
      )
    );
    activeEls.add(el);
  };

  const onTouchStart = (e) => {
    if (e.touches.length !== 1) return;
    lastTouchY = e.touches[0].clientY;
    activeTouchEl = findScrollableContainer(e.target, 0);
  };

  const onTouchMove = (e) => {
    if (e.defaultPrevented || e.touches.length !== 1) return;
    const y = e.touches[0].clientY;
    const delta = (lastTouchY - y) * config.touchMultiplier;
    lastTouchY = y;

    const el = activeTouchEl || findScrollableContainer(e.target, delta);
    if (!el) return;

    e.preventDefault();
    const state = getState(el);
    state.target = clampForEl(el, state.target + delta);
    activeEls.add(el);
  };

  const onTouchEnd = () => {
    activeTouchEl = null;
  };

  const tick = () => {
    if (activeEls.size === 0) return;
    const dt = gsap.ticker.deltaRatio(60);
    const alpha = 1 - Math.pow(1 - config.alpha, dt);

    activeEls.forEach((el) => {
      if (!el.isConnected) {
        activeEls.delete(el);
        return;
      }
      const state = states.get(el);
      if (!state) {
        activeEls.delete(el);
        return;
      }

      const max = Math.max(0, el.scrollHeight - el.clientHeight);
      if (state.target > max) state.target = max;

      const diff = state.target - state.current;
      if (Math.abs(diff) < 0.08) {
        state.current = state.target;
        el.scrollTop = state.current;
        state.lastAppliedTop = el.scrollTop;
        activeEls.delete(el);
        return;
      }

      const dt = gsap.ticker.deltaRatio(60);
      const alpha = 1 - Math.pow(1 - config.alpha, dt);
      const maxStep = config.maxStepPerFrame * dt;
      let step = diff * alpha;
      if (Math.abs(step) > maxStep) {
        step = Math.sign(step) * maxStep;
      }
      state.current += step;
      el.scrollTop = state.current;
      state.lastAppliedTop = el.scrollTop;
    });
  };

  window.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('touchmove', onTouchMove, { passive: false });
  window.addEventListener('touchend', onTouchEnd, { passive: true });
  gsap.ticker.add(tick);

  return () => {
    gsap.ticker.remove(tick);
    window.removeEventListener('wheel', onWheel);
    window.removeEventListener('touchstart', onTouchStart);
    window.removeEventListener('touchmove', onTouchMove);
    window.removeEventListener('touchend', onTouchEnd);
    activeEls.clear();
  };
}
