import React, { useEffect } from "react";
import { motion } from "framer-motion";
import { ARTHO_LOGO_PRIMARY } from "../../constants/assets";
import { SPRING_UI } from "../../utils/motion";
import { Scene01Centerpiece } from "./Scene01Centerpiece";

interface Scene01OpeningProps {
  reducedMotion: boolean;
  logoUrl?: string;
  onAudioCue?: (cue: "reveal") => void;
}

export const Scene01Opening: React.FC<Scene01OpeningProps> = ({
  reducedMotion,
  logoUrl,
  onAudioCue,
}) => {
  useEffect(() => {
    onAudioCue?.("reveal");
  }, [onAudioCue]);

  return (
    <div
      data-testid="onboarding-scene-opening"
      className="relative w-full flex-1 min-h-[calc(100dvh-148px)] flex flex-col items-center justify-between pt-4 pb-10 tablet:pb-14 px-6 overflow-hidden select-none bg-transparent"
    >
      {/* Subtle radial atmosphere vignette fading cleanly into full-screen obsidian emerald canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 42%, rgba(16, 185, 129, 0.16) 0%, rgba(10, 22, 18, 0.48) 46%, rgba(6, 10, 9, 0) 78%)",
        }}
      />

      {/* Instant-paint GPU 3D Perspective Taka Medallion Stage */}
      <Scene01Centerpiece reducedMotion={reducedMotion} />

      {/* Restrained editorial brand reveal anchored cleanly below the 3D centerpiece */}
      <div className="relative z-10 text-center max-w-xl mx-auto space-y-2.5 pt-2">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 8, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ ...SPRING_UI, delay: 0.08 }}
          className="inline-flex items-center gap-3 px-4 py-1.5 rounded-2xl bg-[#0d1d17]/75 backdrop-blur-xl border border-emerald-300/25 shadow-[0_14px_32px_-12px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.2)]"
        >
          <div className="w-7 h-7 rounded-xl overflow-hidden bg-white p-0.5 shrink-0 flex items-center justify-center">
            <img
              src={logoUrl || ARTHO_LOGO_PRIMARY}
              alt="Artho logo"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain rounded-lg"
            />
          </div>
          <span className="font-display text-base tablet:text-lg font-bold tracking-[0.18em] text-[#f5f3ec]">
            ARTHO
          </span>
        </motion.div>

        <motion.h1
          initial={reducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...SPRING_UI, delay: 0.16 }}
          className="font-display text-3xl tablet:text-5xl font-bold tracking-[-0.025em] text-[#f7f5ee] leading-[1.08] [text-wrap:balance]"
        >
          Clarity for every taka.
        </motion.h1>

        <motion.p
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.28 }}
          className="text-xs tablet:text-sm text-emerald-100/80 tracking-wide"
        >
          From scattered balances to deliberate direction
        </motion.p>
      </div>
    </div>
  );
};
