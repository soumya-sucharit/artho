import React from "react";
import { motion } from "framer-motion";

interface Scene01CenterpieceProps {
  reducedMotion: boolean;
}

export const Scene01Centerpiece: React.FC<Scene01CenterpieceProps> = ({
  reducedMotion,
}) => {
  return (
    <div
      data-testid="scene01-stage"
      aria-hidden="true"
      className="relative w-full flex-1 flex items-center justify-center overflow-hidden select-none"
      style={{ perspective: "1100px" }}
    >
      {/* Volumetric Emerald Studio Illumination */}
      <motion.div
        className="pointer-events-none absolute w-[320px] h-[320px] tablet:w-[480px] tablet:h-[480px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(16, 185, 129, 0.28) 0%, rgba(11, 93, 70, 0.16) 42%, rgba(6, 10, 9, 0) 74%)",
        }}
        initial={reducedMotion ? { opacity: 0.9, scale: 1 } : { opacity: 0.45, scale: 0.84 }}
        animate={
          reducedMotion
            ? { opacity: 0.9, scale: 1 }
            : {
                opacity: [0.75, 1, 0.85],
                scale: [0.94, 1.06, 0.98],
              }
        }
        transition={
          reducedMotion
            ? { duration: 0 }
            : { duration: 5.4, repeat: Infinity, ease: "easeInOut" }
        }
      />

      {/* Warm Champagne Horizon Accent Glow */}
      <motion.div
        className="pointer-events-none absolute w-[210px] h-[210px] tablet:w-[300px] tablet:h-[300px] rounded-full translate-x-10 -translate-y-6"
        style={{
          background:
            "radial-gradient(circle, rgba(217, 180, 104, 0.18) 0%, rgba(217, 180, 104, 0) 70%)",
        }}
        animate={
          reducedMotion
            ? undefined
            : { opacity: [0.45, 0.85, 0.45], scale: [0.95, 1.08, 0.95] }
        }
        transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* 3D Perspective Sculpture Stage */}
      <motion.div
        className="relative w-[260px] h-[260px] tablet:w-[340px] tablet:h-[340px] flex items-center justify-center"
        style={{ transformStyle: "preserve-3d" }}
        initial={
          reducedMotion
            ? { opacity: 1, scale: 1, rotateX: 8, rotateY: -8 }
            : { opacity: 0, scale: 0.88, rotateX: 14, rotateY: -22 }
        }
        animate={
          reducedMotion
            ? { opacity: 1, scale: 1, rotateX: 8, rotateY: -8 }
            : {
                opacity: 1,
                scale: 1,
                rotateX: [10, 4, 10],
                rotateY: [-14, 12, -14],
              }
        }
        transition={
          reducedMotion
            ? { duration: 0.2 }
            : {
                opacity: { duration: 0.55, ease: [0.16, 1, 0.3, 1] },
                scale: { duration: 0.85, ease: [0.16, 1, 0.3, 1] },
                rotateX: { duration: 7.5, repeat: Infinity, ease: "easeInOut" },
                rotateY: { duration: 9.0, repeat: Infinity, ease: "easeInOut" },
              }
        }
      >
        {/* Outer Tilted Precision Orbital Ring */}
        <motion.div
          className="absolute inset-0 rounded-full border border-emerald-300/20"
          style={{
            transform: "rotateX(62deg) rotateY(-18deg)",
            boxShadow: "0 0 28px rgba(16, 185, 129, 0.08)",
          }}
          animate={reducedMotion ? undefined : { rotateZ: 360 }}
          transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
        >
          <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-emerald-400/80 shadow-[0_0_10px_rgba(52,211,153,0.8)]" />
        </motion.div>

        {/* Middle Tilted Champagne-Gold Orbital Ring */}
        <motion.div
          className="absolute inset-5 tablet:inset-7 rounded-full border-[1.5px] border-[#D9B468]/35"
          style={{
            transform: "rotateX(-54deg) rotateY(24deg)",
          }}
          animate={reducedMotion ? undefined : { rotateZ: -360 }}
          transition={{ duration: 16, repeat: Infinity, ease: "linear" }}
        >
          <span className="absolute top-1/2 -right-1 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#EBD08A]" />
        </motion.div>

        {/* Inner Architectural Emerald Bevel Ring */}
        <motion.div
          className="absolute inset-11 tablet:inset-14 rounded-full border border-emerald-400/35"
          style={{
            transform: "rotateX(28deg) rotateY(16deg)",
          }}
          animate={reducedMotion ? undefined : { rotateZ: 360 }}
          transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
        />

        {/* Floating Translucent Glass Ledger Plates in Z-depth */}
        <motion.div
          className="absolute -left-2 tablet:-left-6 top-10 w-16 h-10 tablet:w-20 tablet:h-12 rounded-xl border border-emerald-300/25 bg-gradient-to-br from-[#133328]/90 to-[#0B1E18]/90 shadow-[0_12px_28px_rgba(0,0,0,0.45)] flex flex-col justify-between p-2"
          style={{ transform: "translateZ(42px) rotateY(-14deg)" }}
          animate={reducedMotion ? undefined : { y: [-4, 5, -4] }}
          transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
        >
          <div className="w-6 h-1 rounded-full bg-emerald-400/55" />
          <div className="w-10 h-1 rounded-full bg-white/25" />
        </motion.div>

        <motion.div
          className="absolute -right-2 tablet:-right-6 bottom-12 w-16 h-10 tablet:w-20 tablet:h-12 rounded-xl border border-[#D9B468]/30 bg-gradient-to-br from-[#173129]/90 to-[#0E201A]/90 shadow-[0_12px_28px_rgba(0,0,0,0.45)] flex flex-col justify-between p-2"
          style={{ transform: "translateZ(56px) rotateY(16deg)" }}
          animate={reducedMotion ? undefined : { y: [5, -5, 5] }}
          transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut" }}
        >
          <div className="w-7 h-1 rounded-full bg-[#D9B468]/70" />
          <div className="w-9 h-1 rounded-full bg-emerald-300/35" />
        </motion.div>

        {/* Sculpted Brushed-Metal & Optical Glass Taka Medallion Core */}
        <motion.div
          className="relative w-32 h-32 tablet:w-40 tablet:h-40 rounded-full flex items-center justify-center shadow-[0_24px_60px_rgba(0,0,0,0.65),0_0_48px_rgba(16,185,129,0.22)]"
          style={{
            transform: "translateZ(30px)",
            background:
              "linear-gradient(145deg, #17382D 0%, #091813 52%, #0D2A21 100%)",
            border: "1.5px solid rgba(217, 180, 104, 0.5)",
          }}
          animate={reducedMotion ? undefined : { y: [-3, 3, -3] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
        >
          {/* Precision inner chamfer rim */}
          <div
            className="w-[84%] h-[84%] rounded-full flex items-center justify-center relative overflow-hidden"
            style={{
              background:
                "radial-gradient(circle at 32% 28%, rgba(16, 185, 129, 0.28) 0%, rgba(9, 26, 20, 0.94) 68%)",
              border: "1px solid rgba(52, 211, 153, 0.3)",
              boxShadow: "inset 0 2px 12px rgba(255, 255, 255, 0.08)",
            }}
          >
            {/* Subtle diagonal optical glass sheen */}
            <motion.div
              className="pointer-events-none absolute -inset-6 opacity-35"
              style={{
                background:
                  "linear-gradient(115deg, transparent 35%, rgba(255, 255, 255, 0.32) 50%, transparent 65%)",
              }}
              animate={
                reducedMotion
                  ? undefined
                  : { x: [-90, 90, -90] }
              }
              transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
            />

            {/* Crisp Brushed-Gold Vector Taka Monogram */}
            <svg
              viewBox="0 0 80 80"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-14 h-14 tablet:w-18 tablet:h-18 relative z-10 drop-shadow-[0_4px_12px_rgba(217,180,104,0.35)]"
            >
              <defs>
                <linearGradient
                  id="takaGoldCore"
                  x1="16"
                  y1="12"
                  x2="64"
                  y2="68"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#F5E1A4" />
                  <stop offset="50%" stopColor="#D9B468" />
                  <stop offset="100%" stopColor="#9A7630" />
                </linearGradient>
              </defs>
              {/* Top left serif crest */}
              <path
                d="M25 18 C29 14, 36 15, 37 22 L37 52 C37 59, 43 63, 50 61 C56 59, 60 53, 59 46 C58 41, 53 39, 49 41"
                stroke="url(#takaGoldCore)"
                strokeWidth="5.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Precision horizontal crossbar */}
              <path
                d="M23 33 L55 33"
                stroke="url(#takaGoldCore)"
                strokeWidth="5.2"
                strokeLinecap="round"
              />
              {/* Emerald orbital dot */}
              <circle cx="53" cy="21" r="3.2" fill="#34D399" />
            </svg>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};
