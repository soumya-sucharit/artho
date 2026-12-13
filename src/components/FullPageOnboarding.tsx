import React, { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, PanInfo, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { User } from "firebase/auth";
import { SPRING_UI } from "../utils/motion";
import {
  ONBOARDING_SCENES,
  OnboardingPlaybackState,
  advanceAutoPlay,
  canAutoAdvanceFromScene,
  createInitialOnboardingPlaybackState,
  navigateToSceneManual,
  resolveSwipeNavigation,
  stepSceneManual,
} from "../utils/onboardingState";
import { OnboardingBackdrop } from "./onboarding/OnboardingBackdrop";
import { Scene01Opening } from "./onboarding/Scene01Opening";
import { Scene02Problem } from "./onboarding/Scene02Problem";
import { Scene03Solution } from "./onboarding/Scene03Solution";
import { Scene04Payoff } from "./onboarding/Scene04Payoff";
import { Scene05SignIn } from "./onboarding/Scene05SignIn";

interface FullPageOnboardingProps {
  onComplete: (
    profileName: string,
    startingBalancePoisha: number,
    startingBalanceProvided?: boolean,
  ) => void;
  onSkip: () => void;
  logoUrl?: string;
  initialProfileName?: string;
  hasExistingSetup?: boolean;
  authUser?: User | null;
  signingIn?: boolean;
  authError?: string | null;
  onSignInWithGoogle?: () => void;
}

export const FullPageOnboarding: React.FC<FullPageOnboardingProps> = ({
  onComplete,
  onSkip,
  logoUrl,
  initialProfileName = "",
  hasExistingSetup = false,
  authUser,
  signingIn = false,
  authError,
  onSignInWithGoogle,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [playback, setPlayback] = useState<OnboardingPlaybackState>(() =>
    createInitialOnboardingPlaybackState(prefersReducedMotion),
  );
  const [isTabHidden, setIsTabHidden] = useState(
    typeof document !== "undefined" ? document.hidden : false,
  );

  const currentScene = ONBOARDING_SCENES[playback.sceneIndex];
  const isDarkStage = playback.sceneIndex === 0;

  // Pause autoplay cleanly when browser tab is hidden
  useEffect(() => {
    const handleVisibility = () => {
      setIsTabHidden(document.hidden);
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  // Autoplay timer (Scenes 01-04 only; permanently pauses on any manual interaction or reduced motion)
  useEffect(() => {
    if (isTabHidden || !canAutoAdvanceFromScene(playback)) {
      return;
    }
    const duration = currentScene.durationMs;
    if (!duration) return;

    const timer = window.setTimeout(() => {
      setPlayback((prev) => advanceAutoPlay(prev));
    }, duration);

    return () => window.clearTimeout(timer);
  }, [playback, currentScene.durationMs, isTabHidden]);

  const handleManualStep = useCallback((delta: -1 | 1) => {
    setPlayback((prev) => stepSceneManual(prev, delta));
  }, []);

  const handleManualJump = useCallback((targetIndex: number) => {
    setPlayback((prev) => navigateToSceneManual(prev, targetIndex));
  }, []);

  const handleSkipAll = useCallback(() => {
    onSkip();
  }, [onSkip]);

  const handleCompleteOnboarding = useCallback(
    (
      profileName: string,
      startingBalancePoisha: number,
      startingBalanceProvided = true,
    ) => {
      onComplete(profileName, startingBalancePoisha, startingBalanceProvided);
    },
    [onComplete],
  );

  // Keyboard navigation (ignore when typing inside inputs)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        handleManualStep(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        handleManualStep(-1);
      } else if (e.key === "Escape") {
        e.preventDefault();
        handleSkipAll();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleManualStep, handleSkipAll]);

  // Horizontal swipe gesture (never blocks vertical scrolling)
  const handlePanEnd = (
    _event: PointerEvent | MouseEvent | TouchEvent,
    info: PanInfo,
  ) => {
    if (Math.abs(info.offset.y) > Math.abs(info.offset.x) * 1.15) {
      return;
    }
    const dir = resolveSwipeNavigation(info.offset.x, info.velocity.x);
    if (dir !== 0) {
      handleManualStep(dir);
    }
  };

  return (
    <div
      data-testid="onboarding-shell"
      data-scene={currentScene.id}
      data-autoplay={playback.autoPlayActive ? "active" : "paused"}
      className="relative min-h-[100dvh] w-full flex flex-col justify-between overflow-x-clip transition-colors duration-700 ease-out"
      style={{
        backgroundColor: isDarkStage ? "#060A09" : "var(--bg-page)",
        color: isDarkStage ? "#F7F5EE" : "var(--text-primary)",
      }}
    >
      <OnboardingBackdrop
        sceneIndex={playback.sceneIndex}
        reducedMotion={prefersReducedMotion}
      />

      {/* Minimal Top-Right Skip Control (no top-left logo or audio buttons) */}
      <header className="relative z-30 w-full max-w-6xl mx-auto px-4 tablet:px-8 pt-4 pb-2 min-h-[60px] flex items-center justify-end">
        {playback.sceneIndex < 4 && (
          <button
            type="button"
            onClick={handleSkipAll}
            className={`artho-press min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
              isDarkStage
                ? "text-[#C7D3CE] hover:text-white hover:bg-white/10"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]"
            }`}
          >
            Skip
          </button>
        )}
      </header>

      {/* Main Storyboard Viewport with Horizontal Swipe Support */}
      <motion.main
        aria-live="polite"
        onPanEnd={handlePanEnd}
        style={{ touchAction: "pan-y" }}
        className="relative flex-1 flex items-center justify-center w-full"
      >
        <AnimatePresence mode="wait">
          {playback.sceneIndex === 0 && (
            <motion.section
              key="scene-01"
              aria-label="Scene 1: Cinematic Opening"
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={
                prefersReducedMotion
                  ? undefined
                  : {
                      opacity: 0,
                      scale: 1.015,
                      transition: { duration: 0.15, ease: [0.32, 0.72, 0, 1] },
                    }
              }
              transition={SPRING_UI}
              className="w-full h-full flex-1 self-stretch flex"
            >
              <Scene01Opening
                reducedMotion={prefersReducedMotion}
                logoUrl={logoUrl}
              />
            </motion.section>
          )}

          {playback.sceneIndex === 1 && (
            <motion.section
              key="scene-02"
              aria-label="Scene 2: The Problem"
              initial={
                prefersReducedMotion
                  ? false
                  : { opacity: 0, y: 14, scale: 0.985 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                prefersReducedMotion
                  ? undefined
                  : {
                      opacity: 0,
                      y: -8,
                      scale: 0.99,
                      transition: { duration: 0.15, ease: [0.32, 0.72, 0, 1] },
                    }
              }
              transition={SPRING_UI}
              className="relative z-10 w-full"
            >
              <Scene02Problem reducedMotion={prefersReducedMotion} />
            </motion.section>
          )}

          {playback.sceneIndex === 2 && (
            <motion.section
              key="scene-03"
              aria-label="Scene 3: The Solution"
              initial={
                prefersReducedMotion
                  ? false
                  : { opacity: 0, y: 14, scale: 0.985 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                prefersReducedMotion
                  ? undefined
                  : {
                      opacity: 0,
                      y: -8,
                      scale: 0.99,
                      transition: { duration: 0.15, ease: [0.32, 0.72, 0, 1] },
                    }
              }
              transition={SPRING_UI}
              className="relative z-10 w-full"
            >
              <Scene03Solution reducedMotion={prefersReducedMotion} />
            </motion.section>
          )}

          {playback.sceneIndex === 3 && (
            <motion.section
              key="scene-04"
              aria-label="Scene 4: The Payoff"
              initial={
                prefersReducedMotion
                  ? false
                  : { opacity: 0, y: 14, scale: 0.985 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                prefersReducedMotion
                  ? undefined
                  : {
                      opacity: 0,
                      y: -8,
                      scale: 0.99,
                      transition: { duration: 0.15, ease: [0.32, 0.72, 0, 1] },
                    }
              }
              transition={SPRING_UI}
              className="relative z-10 w-full"
            >
              <Scene04Payoff reducedMotion={prefersReducedMotion} />
            </motion.section>
          )}

          {playback.sceneIndex === 4 && (
            <motion.section
              key="scene-05"
              aria-label="Scene 5: Sign In"
              initial={
                prefersReducedMotion
                  ? false
                  : { opacity: 0, y: 14, scale: 0.985 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                prefersReducedMotion
                  ? undefined
                  : {
                      opacity: 0,
                      transition: { duration: 0.15, ease: [0.32, 0.72, 0, 1] },
                    }
              }
              transition={SPRING_UI}
              className="relative z-10 w-full"
            >
              <Scene05SignIn
                reducedMotion={prefersReducedMotion}
                logoUrl={logoUrl}
                initialProfileName={initialProfileName}
                hasExistingSetup={hasExistingSetup}
                authUser={authUser}
                signingIn={signingIn}
                authError={authError}
                onSignInWithGoogle={onSignInWithGoogle}
                onComplete={handleCompleteOnboarding}
                onSkip={handleSkipAll}
              />
            </motion.section>
          )}
        </AnimatePresence>
      </motion.main>

      {/* Bottom Editorial Progress & Discreet Hybrid Navigation Footer */}
      <footer className="relative z-30 w-full max-w-4xl mx-auto px-4 tablet:px-8 pt-2 pb-[calc(18px+env(safe-area-inset-bottom,0px))]">
        {currentScene.voiceoverLine && (
          <p
            className={`text-center text-xs mb-2.5 transition-opacity ${
              isDarkStage ? "text-emerald-100/80" : "text-[var(--text-muted)]"
            }`}
          >
            “{currentScene.voiceoverLine}”
          </p>
        )}

        <div className="flex items-center justify-between gap-3">
          {/* Discreet Back Button */}
          <div className="w-24 flex justify-start">
            {playback.sceneIndex > 0 && (
              <button
                type="button"
                onClick={() => handleManualStep(-1)}
                aria-label="Previous scene"
                className={`artho-press min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                  isDarkStage
                    ? "text-[#D5DFDA] hover:text-white hover:bg-white/10"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]"
                }`}
              >
                <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Back</span>
              </button>
            )}
          </div>

          {/* 5-Stage Progress Indicator */}
          <nav aria-label="Onboarding scenes" className="flex items-center gap-2">
            {ONBOARDING_SCENES.map((scene) => {
              const isCurrent = scene.index === playback.sceneIndex;
              const isPassed = scene.index < playback.sceneIndex;
              const isFilling =
                isCurrent &&
                playback.autoPlayActive &&
                !isTabHidden &&
                scene.durationMs !== null;

              return (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => handleManualJump(scene.index)}
                  aria-label={`Scene ${scene.index + 1} of 5: ${scene.title}`}
                  aria-current={isCurrent ? "step" : undefined}
                  className="min-h-[44px] px-0.5 flex items-center cursor-pointer group focus-visible:outline-none"
                >
                  <span
                    className={`relative block h-1.5 rounded-full overflow-hidden transition-all duration-300 ${
                      isCurrent ? "w-9" : "w-3.5 group-hover:w-5"
                    } ${
                      isDarkStage
                        ? isPassed
                          ? "bg-emerald-400"
                          : "bg-white/25"
                        : isPassed
                          ? "bg-[var(--accent)]"
                          : "bg-[var(--text-muted)]/25"
                    }`}
                  >
                    {isCurrent && (
                      <motion.span
                        key={`${scene.id}-${isFilling ? "auto" : "static"}`}
                        initial={{ scaleX: isFilling ? 0 : 1 }}
                        animate={{ scaleX: 1 }}
                        transition={{
                          duration:
                            isFilling && scene.durationMs
                              ? scene.durationMs / 1000
                              : 0.25,
                          ease: "linear",
                        }}
                        style={{ transformOrigin: "left center" }}
                        className={`block w-full h-full rounded-full ${
                          isDarkStage ? "bg-emerald-400" : "bg-[var(--accent)]"
                        }`}
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Discreet Next Button */}
          <div className="w-24 flex justify-end">
            {playback.sceneIndex < 4 ? (
              <button
                type="button"
                onClick={() => handleManualStep(1)}
                aria-label="Next scene"
                className="artho-btn-primary artho-press min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            ) : (
              <span className="text-[11px] font-medium text-[var(--text-muted)] whitespace-nowrap">
                Scene 5 / 5
              </span>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
};
