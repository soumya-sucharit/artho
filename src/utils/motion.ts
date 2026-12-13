/**
 * Apple Fluid Interface motion constants & pure gesture physics helpers.
 * Grounded in WWDC "Designing Fluid Interfaces" (2018):
 *  - Critically damped defaults (`bounce: 0`) for non-distracting UI settling.
 *  - Under-damped bounce (~0.2) reserved strictly for momentum/flick gestures.
 *  - Exponential deceleration momentum projection & progressive rubber-banding.
 */

export const SPRING_UI = {
  type: "spring" as const,
  bounce: 0,
  duration: 0.36,
};

export const SPRING_TAB = {
  type: "spring" as const,
  bounce: 0,
  duration: 0.3,
};

export const SPRING_FLICK = {
  type: "spring" as const,
  bounce: 0.2,
  duration: 0.4,
};

export const SPRING_BAR = {
  type: "spring" as const,
  bounce: 0,
  duration: 0.45,
};

/**
 * Apple exponential-decay momentum projection:
 * `(v / 1000) * d / (1 - d)` where `v` is release velocity in px/s.
 */
export function projectMomentum(
  initialVelocityPxPerSec: number,
  decelerationRate = 0.998,
): number {
  if (!Number.isFinite(initialVelocityPxPerSec)) return 0;
  const clampedDecel = Math.min(0.9999, Math.max(0.5, decelerationRate));
  return (
    ((initialVelocityPxPerSec / 1000) * clampedDecel) / (1 - clampedDecel)
  );
}

/**
 * Progressive boundary resistance (rubber-banding):
 * As overshoot grows past a boundary, movement slows smoothly without hard-stopping.
 */
export function rubberband(
  overshoot: number,
  dimension: number,
  constant = 0.55,
): number {
  if (!Number.isFinite(overshoot) || !Number.isFinite(dimension) || dimension <= 0) {
    return 0;
  }
  const c = Math.max(0.05, Math.min(1, constant));
  return (overshoot * dimension * c) / (dimension + c * Math.abs(overshoot));
}

export interface SheetDismissDecisionInput {
  offsetY: number;
  velocityY: number;
  sheetHeight: number;
  dismissThresholdRatio?: number;
}

/**
 * Decide whether a dragged bottom sheet should dismiss or snap back
 * by projecting its release momentum forward rather than looking only at static offset.
 */
export function shouldDismissSheet({
  offsetY,
  velocityY,
  sheetHeight,
  dismissThresholdRatio = 0.34,
}: SheetDismissDecisionInput): boolean {
  const safeHeight = Math.max(180, sheetHeight);
  if (offsetY < -12 && velocityY <= 0) return false;
  // Strong upward flick cancels dismissal
  if (velocityY < -450) return false;
  // Crisp downward flick commits dismissal immediately
  if (velocityY > 680 && offsetY > 12) return true;

  const projectedEndpoint = Math.max(
    0,
    offsetY + projectMomentum(velocityY, 0.995),
  );
  return projectedEndpoint >= safeHeight * dismissThresholdRatio;
}

export interface FloatingHeaderScrollInput {
  scrollY: number;
  prevScrollY: number;
  prevVisible: boolean;
  isPinnedOpen?: boolean;
  topRevealThreshold?: number;
  hideThreshold?: number;
  minDelta?: number;
}

export interface FloatingHeaderScrollState {
  visible: boolean;
  scrolled: boolean;
  clampedScrollY: number;
}

/**
 * Pure scroll-state transition for Apple-style floating top islands:
 *  - Clamps negative overscroll bounce (`scrollY < 0`) so top islands never flicker hidden.
 *  - Always visible near the top or while search/controls are focused (`isPinnedOpen`).
 *  - Ignores sub-threshold micro-jitter (`|delta| <= minDelta`), hides smoothly on downward scroll,
 *    and springs right back as soon as the user scrolls up.
 */
export function resolveFloatingHeaderState({
  scrollY,
  prevScrollY,
  prevVisible,
  isPinnedOpen = false,
  topRevealThreshold = 16,
  hideThreshold = 56,
  minDelta = 8,
}: FloatingHeaderScrollInput): FloatingHeaderScrollState {
  const clampedScrollY = Number.isFinite(scrollY) ? Math.max(0, scrollY) : 0;
  const clampedPrev = Number.isFinite(prevScrollY) ? Math.max(0, prevScrollY) : 0;
  const scrolled = clampedScrollY > 10;

  if (isPinnedOpen || clampedScrollY <= topRevealThreshold) {
    return { visible: true, scrolled, clampedScrollY };
  }

  const delta = clampedScrollY - clampedPrev;
  if (Math.abs(delta) <= minDelta) {
    return { visible: prevVisible, scrolled, clampedScrollY };
  }

  if (delta > 0 && clampedScrollY > hideThreshold) {
    return { visible: false, scrolled, clampedScrollY };
  }

  if (delta < 0) {
    return { visible: true, scrolled, clampedScrollY };
  }

  return { visible: prevVisible, scrolled, clampedScrollY };
}
