import test from "node:test";
import assert from "node:assert/strict";
import {
  projectMomentum,
  resolveFloatingHeaderState,
  rubberband,
  shouldDismissSheet,
} from "./motion";

test("projectMomentum computes exponential decay projection accurately", () => {
  assert.equal(projectMomentum(0), 0);
  // With d = 0.998: (1000/1000) * 0.998 / 0.002 = 499
  assert.ok(Math.abs(projectMomentum(1000, 0.998) - 499) < 0.01);
  assert.ok(projectMomentum(-500, 0.998) < 0);
  assert.equal(projectMomentum(Number.NaN), 0);
});

test("rubberband resists progressively and never exceeds dimension * constant", () => {
  assert.equal(rubberband(0, 300), 0);
  const small = rubberband(-40, 300, 0.55);
  const large = rubberband(-400, 300, 0.55);
  assert.ok(small < 0 && Math.abs(small) < 40);
  assert.ok(Math.abs(large) > Math.abs(small));
  assert.ok(Math.abs(large) < 300);
});

test("shouldDismissSheet projects velocity to decide snap-back vs dismiss", () => {
  // Small drag with zero velocity stays open
  assert.equal(
    shouldDismissSheet({ offsetY: 48, velocityY: 0, sheetHeight: 420 }),
    false,
  );
  // Moderate drag past threshold dismisses
  assert.equal(
    shouldDismissSheet({ offsetY: 180, velocityY: 0, sheetHeight: 420 }),
    true,
  );
  // Small drag with crisp downward flick projects past threshold and dismisses
  assert.equal(
    shouldDismissSheet({ offsetY: 42, velocityY: 850, sheetHeight: 420 }),
    true,
  );
  // Dragging partway down then flicking back up stays open
  assert.equal(
    shouldDismissSheet({ offsetY: 160, velocityY: -550, sheetHeight: 420 }),
    false,
  );
});

test("resolveFloatingHeaderState handles scroll hide, reveal, negative bounce, and focus pinning", () => {
  // Negative iOS overscroll bounce never hides header
  assert.deepEqual(
    resolveFloatingHeaderState({
      scrollY: -24,
      prevScrollY: 0,
      prevVisible: true,
    }),
    { visible: true, scrolled: false, clampedScrollY: 0 },
  );

  // Scrolling down past threshold hides floating header
  assert.deepEqual(
    resolveFloatingHeaderState({
      scrollY: 120,
      prevScrollY: 80,
      prevVisible: true,
    }),
    { visible: false, scrolled: true, clampedScrollY: 120 },
  );

  // Micro-jitter under deadzone preserves current visibility
  assert.deepEqual(
    resolveFloatingHeaderState({
      scrollY: 124,
      prevScrollY: 120,
      prevVisible: false,
    }),
    { visible: false, scrolled: true, clampedScrollY: 124 },
  );

  // Scrolling back up reveals header immediately
  assert.deepEqual(
    resolveFloatingHeaderState({
      scrollY: 96,
      prevScrollY: 124,
      prevVisible: false,
    }),
    { visible: true, scrolled: true, clampedScrollY: 96 },
  );

  // Focus pin keeps header visible even when scrolled down
  assert.deepEqual(
    resolveFloatingHeaderState({
      scrollY: 220,
      prevScrollY: 120,
      prevVisible: true,
      isPinnedOpen: true,
    }),
    { visible: true, scrolled: true, clampedScrollY: 220 },
  );
});
