import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import {
  SPRING_FLICK,
  SPRING_UI,
  rubberband,
  shouldDismissSheet,
} from "../utils/motion";

/* -------------------------------------------------------------------------- */
/*  Global Open Sheet Store (enables Apple background push-back depth)        */
/* -------------------------------------------------------------------------- */
let openSheetCount = 0;
const listeners = new Set<() => void>();

function notifySheetListeners() {
  listeners.forEach((fn) => fn());
}

export function useRegisterOpenSheet(active = true): void {
  useEffect(() => {
    if (!active) return;
    openSheetCount += 1;
    notifySheetListeners();
    return () => {
      openSheetCount = Math.max(0, openSheetCount - 1);
      notifySheetListeners();
    };
  }, [active]);
}

export function useHasOpenSheet(): boolean {
  const [hasOpen, setHasOpen] = useState(() => openSheetCount > 0);
  useEffect(() => {
    const sync = () => setHasOpen(openSheetCount > 0);
    listeners.add(sync);
    sync();
    return () => {
      listeners.delete(sync);
    };
  }, []);
  return hasOpen;
}

function useIsMobileViewport(): boolean {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < 600 : false,
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 599px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return isMobile;
}

/* -------------------------------------------------------------------------- */
/*  Unified Apple ModalShell (Mobile 1:1 Drag Sheet + Desktop Crystal Dialog) */
/* -------------------------------------------------------------------------- */
export interface ModalShellProps {
  titleId?: string;
  ariaLabel?: string;
  onClose?: () => void;
  maxWidthClass?: string;
  children: React.ReactNode;
}

interface VelocitySample {
  y: number;
  t: number;
}

export const ModalShell: React.FC<ModalShellProps> = ({
  titleId,
  ariaLabel,
  onClose,
  maxWidthClass = "max-w-md",
  children,
}) => {
  useRegisterOpenSheet(true);

  const isMobile = useIsMobileViewport();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const dragAreaRef = useRef<HTMLDivElement | null>(null);

  const y = useMotionValue(isMobile && !prefersReducedMotion ? 56 : 0);
  const [isDragging, setIsDragging] = useState(false);

  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startClientY: number;
    startSheetY: number;
    hasMoved: boolean;
    samples: VelocitySample[];
  }>({
    active: false,
    pointerId: null,
    startClientY: 0,
    startSheetY: 0,
    hasMoved: false,
    samples: [],
  });

  // Animate sheet home cleanly on mount when mobile
  useEffect(() => {
    if (prefersReducedMotion) {
      y.set(0);
      return;
    }
    if (isMobile) {
      y.set(72);
      const controls = animate(y, 0, SPRING_UI);
      return () => controls.stop();
    } else {
      y.set(0);
    }
  }, [isMobile, prefersReducedMotion, y]);

  useEffect(() => {
    if (!onClose) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const computeReleaseVelocity = (): number => {
    const samples = dragStateRef.current.samples;
    if (samples.length < 2) return 0;
    const last = samples[samples.length - 1];
    // Look back ~80ms for smooth instantaneous velocity estimate
    let pivot = samples[0];
    for (let i = samples.length - 2; i >= 0; i--) {
      pivot = samples[i];
      if (last.t - pivot.t >= 60) break;
    }
    const dt = (last.t - pivot.t) / 1000;
    if (dt <= 0.002) return 0;
    return (last.y - pivot.y) / dt;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isMobile || !onClose || prefersReducedMotion) return;
    if (e.button !== 0 && e.pointerType === "mouse") return;

    const target = e.target as HTMLElement | null;
    if (
      target &&
      target.closest(
        "input, textarea, select, option, button, label, a, [data-no-sheet-drag]",
      )
    ) {
      return;
    }

    // Only initiate swipe from top grab bar or when sheet scroll container is at top
    const isInHandle = Boolean(target?.closest("[data-sheet-handle]"));
    const scrollTop = sheetRef.current?.scrollTop ?? 0;
    if (!isInHandle && scrollTop > 2) return;

    // Interruptible: read current presentation Y value, stop any in-flight spring
    y.stop();
    const currentY = y.get();

    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startClientY: e.clientY,
      startSheetY: currentY,
      hasMoved: false,
      samples: [{ y: e.clientY, t: performance.now() }],
    };

    try {
      dragAreaRef.current?.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic pointer events in automated browsers without capture
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    if (!st.active || st.pointerId !== e.pointerId) return;

    const rawDelta = e.clientY - st.startClientY;
    if (!st.hasMoved && Math.abs(rawDelta) < 6) {
      return;
    }
    if (!st.hasMoved) {
      st.hasMoved = true;
      setIsDragging(true);
    }

    const nextRawY = st.startSheetY + rawDelta;
    if (nextRawY < 0) {
      y.set(rubberband(nextRawY, 220, 0.52));
    } else {
      y.set(nextRawY);
    }

    const now = performance.now();
    st.samples.push({ y: e.clientY, t: now });
    if (st.samples.length > 6) {
      st.samples.shift();
    }
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    if (!st.active || st.pointerId !== e.pointerId) return;

    st.active = false;
    setIsDragging(false);

    try {
      if (dragAreaRef.current?.hasPointerCapture(e.pointerId)) {
        dragAreaRef.current.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore synthetic cleanup
    }

    if (!st.hasMoved) return;

    const currentY = y.get();
    const velocityY = computeReleaseVelocity();
    const sheetHeight = sheetRef.current?.offsetHeight ?? 440;

    if (
      onClose &&
      shouldDismissSheet({
        offsetY: currentY,
        velocityY,
        sheetHeight,
      })
    ) {
      // Hand off finger velocity cleanly as sheet exits downward
      animate(y, sheetHeight + 40, {
        ...SPRING_UI,
        velocity: Math.max(0, velocityY),
      }).then(() => {
        onClose();
      });
    } else {
      const springConfig =
        Math.abs(velocityY) > 220 ? SPRING_FLICK : SPRING_UI;
      animate(y, 0, {
        ...springConfig,
        velocity: velocityY,
      });
    }
  };

  const sheetNode = (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={prefersReducedMotion ? undefined : { opacity: 0 }}
      transition={{ duration: 0.2 }}
      className={`fixed inset-0 z-50 flex ${
        isMobile
          ? "items-end justify-center p-0"
          : "items-center justify-center p-4 overflow-y-auto"
      } bg-[#050A08]/58 backdrop-blur-[6px]`}
      onMouseDown={(e) => {
        if (onClose && e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <motion.div
        ref={(el) => {
          sheetRef.current = el;
          dragAreaRef.current = el;
        }}
        role="dialog"
        aria-modal="true"
        {...(titleId ? { "aria-labelledby": titleId } : {})}
        {...(!titleId && ariaLabel ? { "aria-label": ariaLabel } : {})}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        style={isMobile ? { y, touchAction: isDragging ? "none" : "pan-y" } : undefined}
        initial={
          isMobile || prefersReducedMotion
            ? prefersReducedMotion
              ? false
              : { opacity: 0.85 }
            : { opacity: 0, scale: 0.96, y: 12 }
        }
        animate={
          isMobile || prefersReducedMotion
            ? { opacity: 1 }
            : { opacity: 1, scale: 1, y: 0 }
        }
        exit={
          isMobile || prefersReducedMotion
            ? undefined
            : { opacity: 0, scale: 0.97, y: 8 }
        }
        transition={SPRING_UI}
        className={`artho-sheet-surface relative w-full overflow-hidden ${
          isMobile
            ? "max-w-none rounded-t-[28px] max-h-[90dvh] overflow-y-auto pb-[env(safe-area-inset-bottom,12px)]"
            : `${maxWidthClass} rounded-[24px] my-auto`
        }`}
      >
        {/* Subtle specular emerald top illumination sheen inside modal */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-white/35 dark:from-white/[0.06] to-transparent"
        />

        {/* Mobile Drag Handle Bar (Apple Sheet Ergonomics) */}
        {isMobile && onClose && (
          <div
            data-sheet-handle="true"
            className="relative z-20 flex justify-center pt-2.5 pb-1 cursor-grab active:cursor-grabbing select-none touch-none"
          >
            <span
              aria-hidden="true"
              className="w-10 h-1 rounded-full bg-[var(--text-muted)]/35"
            />
          </div>
        )}

        <div className="relative z-10">{children}</div>
      </motion.div>
    </motion.div>
  );

  if (typeof document !== "undefined") {
    return createPortal(sheetNode, document.body);
  }
  return sheetNode;
};
