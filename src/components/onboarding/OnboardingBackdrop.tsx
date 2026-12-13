import React from "react";
import { motion } from "framer-motion";
import type { OnboardingSceneIndex } from "../../utils/onboardingState";

interface OnboardingBackdropProps {
  sceneIndex: OnboardingSceneIndex;
  reducedMotion: boolean;
}

const SCENE_ORB_PALETTES: Record<
  Exclude<OnboardingSceneIndex, 0>,
  {
    primary: string;
    secondary: string;
    accent: string;
  }
> = {
  1: {
    // Scene 02: Warm crimson-amber friction drifting against muted emerald sage
    primary:
      "radial-gradient(circle, rgba(201, 50, 68, 0.12) 0%, rgba(217, 160, 102, 0.11) 44%, transparent 72%)",
    secondary:
      "radial-gradient(circle, rgba(11, 93, 70, 0.14) 0%, rgba(16, 185, 129, 0.05) 48%, transparent 74%)",
    accent:
      "radial-gradient(circle, rgba(217, 180, 104, 0.17) 0%, transparent 70%)",
  },
  2: {
    // Scene 03: Forest emerald clarity & champagne gold harmony
    primary:
      "radial-gradient(circle, rgba(11, 125, 95, 0.18) 0%, rgba(16, 185, 129, 0.07) 46%, transparent 74%)",
    secondary:
      "radial-gradient(circle, rgba(11, 93, 70, 0.13) 0%, rgba(16, 185, 129, 0.04) 50%, transparent 74%)",
    accent:
      "radial-gradient(circle, rgba(217, 180, 104, 0.16) 0%, transparent 70%)",
  },
  3: {
    // Scene 04: Vibrant emerald + warm champagne goal growth
    primary:
      "radial-gradient(circle, rgba(16, 185, 129, 0.19) 0%, rgba(11, 93, 70, 0.08) 48%, transparent 74%)",
    secondary:
      "radial-gradient(circle, rgba(11, 93, 70, 0.14) 0%, rgba(13, 122, 92, 0.05) 50%, transparent 74%)",
    accent:
      "radial-gradient(circle, rgba(217, 180, 104, 0.18) 0%, transparent 72%)",
  },
  4: {
    // Scene 05: Serene emerald & warm champagne sanctuary
    primary:
      "radial-gradient(circle, rgba(11, 93, 70, 0.16) 0%, rgba(16, 185, 129, 0.07) 48%, transparent 74%)",
    secondary:
      "radial-gradient(circle, rgba(217, 180, 104, 0.19) 0%, rgba(240, 224, 188, 0.08) 52%, transparent 76%)",
    accent:
      "radial-gradient(circle, rgba(11, 125, 95, 0.11) 0%, transparent 72%)",
  },
};

export const OnboardingBackdrop: React.FC<OnboardingBackdropProps> = ({
  sceneIndex,
  reducedMotion,
}) => {
  const isDarkStage = sceneIndex === 0;
  const palette =
    sceneIndex === 0 ? SCENE_ORB_PALETTES[1] : SCENE_ORB_PALETTES[sceneIndex];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Living Emerald & Champagne atmospheric gradient field for Scenes 02-05 */}
      {!isDarkStage && (
        <>
          <div
            className="absolute inset-0 transition-opacity duration-700"
            style={{
              background:
                "linear-gradient(135deg, var(--bg-page) 0%, var(--bg-page-alt) 100%)",
            }}
          />

          {/* Drifting ambient light wash 1 (top-right / center-right behind cards) */}
          <motion.div
            className="absolute -top-32 -right-24 w-[680px] h-[680px] tablet:w-[860px] tablet:h-[860px] rounded-full"
            style={{ background: palette.primary }}
            animate={
              reducedMotion
                ? undefined
                : {
                    x: [0, -48, 22, 0],
                    y: [0, 36, -18, 0],
                    scale: [1, 1.08, 0.96, 1],
                  }
            }
            transition={{
              duration: 16,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />

          {/* Drifting ambient light wash 2 (bottom-left) */}
          <motion.div
            className="absolute -bottom-44 -left-32 w-[640px] h-[640px] tablet:w-[820px] tablet:h-[820px] rounded-full"
            style={{ background: palette.secondary }}
            animate={
              reducedMotion
                ? undefined
                : {
                    x: [0, 56, -24, 0],
                    y: [0, -40, 20, 0],
                    scale: [1, 0.95, 1.07, 1],
                  }
            }
            transition={{
              duration: 19,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />

          {/* Drifting soft gold horizon highlight in middle field */}
          <motion.div
            className="absolute top-1/3 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full"
            style={{ background: palette.accent }}
            animate={
              reducedMotion
                ? undefined
                : {
                    x: [0, 70, -45, 0],
                    y: [0, -28, 34, 0],
                  }
            }
            transition={{
              duration: 22,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />

          {/* Subtle living architectural compass / orbital ledger rings in background */}
          <div className="absolute inset-0 flex items-center justify-center opacity-[0.42] dark:opacity-[0.26]">
            <motion.svg
              viewBox="0 0 900 900"
              className="w-[1150px] h-[1150px] max-w-none text-[#0B5D46] dark:text-emerald-400"
              animate={reducedMotion ? undefined : { rotate: 360 }}
              transition={{ duration: 72, repeat: Infinity, ease: "linear" }}
            >
              <circle
                cx="450"
                cy="450"
                r="410"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.09"
                strokeWidth="1"
                strokeDasharray="6 14"
              />
              <circle
                cx="450"
                cy="450"
                r="315"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.11"
                strokeWidth="1"
              />
              <circle
                cx="450"
                cy="25"
                r="3.5"
                fill="currentColor"
                fillOpacity="0.22"
              />
              <circle
                cx="765"
                cy="450"
                r="3"
                fill="#0B7D5F"
                fillOpacity="0.25"
              />
            </motion.svg>

            <motion.svg
              viewBox="0 0 700 700"
              className="absolute w-[760px] h-[760px] max-w-none text-[#8A6D3B]"
              animate={reducedMotion ? undefined : { rotate: -360 }}
              transition={{ duration: 54, repeat: Infinity, ease: "linear" }}
            >
              <circle
                cx="350"
                cy="350"
                r="260"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.09"
                strokeWidth="1"
                strokeDasharray="2 10"
              />
              <path
                d="M350 74 L350 94 M350 606 L350 626 M74 350 L94 350 M606 350 L626 350"
                stroke="currentColor"
                strokeOpacity="0.18"
                strokeWidth="1.2"
              />
            </motion.svg>
          </div>
        </>
      )}

      {/* Unified subtle tactile grain is provided by body::after without duplicate SVG compositing */}
    </div>
  );
};
