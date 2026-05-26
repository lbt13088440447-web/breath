import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

// 4-7-8 Breathing Technique
const PHASES = [
  { text: '吸气', duration: 4000, scale: 1.3, opacity: 1.0, detail: '感受腹部缓缓隆起', ease: "easeInOut" },
  { text: '屏息', duration: 7000, scale: 1.35, opacity: 0.9, detail: '静静感受气息停留', ease: "linear" },
  { text: '呼气', duration: 8000, scale: 0.8, opacity: 0.7, detail: '体会腹部自然回落', ease: "easeInOut" },
];

export function BreathingVisualizer({ isRewarded = false }: { isRewarded?: boolean }) {
  const [phaseIndex, setPhaseIndex] = useState(0);

  useEffect(() => {
    const currentPhase = PHASES[phaseIndex];
    
    // Plant rhythm vibration (Haptic feedback)
    if ('vibrate' in navigator) {
      try {
        if (phaseIndex === 0) {
           navigator.vibrate(50); // Light tap for inhale
        } else if (phaseIndex === 1) {
           navigator.vibrate([30, 50, 30]); // Double tap for hold
        } else if (phaseIndex === 2) {
           navigator.vibrate(100); // Longer tap for exhale
        }
      } catch (e) {
        // ignore
      }
    }

    const timer = setTimeout(() => {
      setPhaseIndex((prev) => (prev + 1) % PHASES.length);
    }, currentPhase.duration);

    return () => clearTimeout(timer);
  }, [phaseIndex]);

  const phase = PHASES[phaseIndex];

  // Dynamic classes based on reward state
  const ring1Class = isRewarded ? "border-rose-400/30" : "border-teal-400/20";
  const ring2Class = isRewarded ? "border-rose-400/20" : "border-teal-400/10";
  const coreClass = isRewarded 
    ? "from-rose-600/40 to-rose-400/40 shadow-[0_0_80px_rgba(244,63,94,0.4)]" 
    : "from-teal-600/30 to-emerald-400/30 shadow-[0_0_80px_rgba(45,212,191,0.3)]";
  const detailTextClass = isRewarded ? "text-rose-200/60" : "text-teal-200/50";

  return (
    <div className="flex flex-col items-center justify-center w-full">
      {/* Central Breathing Orb */}
      <div className="relative w-[240px] h-[240px] md:w-[320px] md:h-[320px] flex items-center justify-center">
        {/* Outer Ring / Plant aura */}
        <motion.div
           className={`absolute inset-0 rounded-full border transition-colors duration-1000 ${ring1Class}`}
           animate={{ 
             scale: phase.scale * 1.25,
             rotate: phaseIndex === 0 ? 45 : (phaseIndex === 1 ? 90 : 0),
             borderRadius: phaseIndex === 0 ? "45%" : (phaseIndex === 1 ? "40%" : "50%")
           }}
           transition={{ duration: phase.duration / 1000, ease: phase.ease }}
        />
        <motion.div
           className={`absolute inset-0 rounded-full border transition-colors duration-1000 ${ring2Class}`}
           animate={{ 
             scale: phase.scale * 1.5,
             rotate: phaseIndex === 0 ? -45 : (phaseIndex === 1 ? -90 : 0),
             borderRadius: phaseIndex === 0 ? "40%" : (phaseIndex === 1 ? "45%" : "50%")
           }}
           transition={{ duration: phase.duration / 1000, ease: phase.ease }}
        />
        
        {/* Glowing Core / Seed */}
        <motion.div
          className={`w-36 h-36 md:w-48 md:h-48 rounded-full bg-gradient-to-tr backdrop-blur-xl border border-white/20 flex items-center justify-center transition-all duration-1000 ${coreClass}`}
          animate={{ scale: phase.scale }}
          transition={{ duration: phase.duration / 1000, ease: phase.ease }}
        >
          <motion.div 
            className="w-3 h-3 md:w-4 md:h-4 rounded-full bg-white shadow-[0_0_20px_rgba(255,255,255,0.9)]"
            animate={{ 
              scale: phaseIndex === 1 ? 1.5 : 1,
              opacity: phaseIndex === 2 ? 0.6 : 1
            }}
            transition={{ duration: phase.duration / 1000, ease: phase.ease }}
          />
        </motion.div>

        {/* Interactive Nodes / Stem line */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 md:-translate-y-4">
          <motion.div 
            className="w-[1px] bg-gradient-to-b from-transparent to-white/40"
            animate={{ height: phaseIndex === 0 ? 60 : (phaseIndex === 1 ? 80 : 40) }}
            transition={{ duration: phase.duration / 1000, ease: phase.ease }}
          />
        </div>
      </div>

      {/* Dynamic Instruction Text */}
      <div className="mt-16 md:mt-20 text-center h-[100px] md:h-[120px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={phase.text}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.8 }}
            className="flex flex-col items-center"
          >
            <h1 className="text-4xl md:text-7xl font-light text-white/90 tracking-widest leading-none mb-3 md:mb-4 font-serif">
              {phase.text}
            </h1>
            <p className={`font-sans text-[10px] md:text-xs uppercase tracking-[0.3em] md:tracking-[0.5em] transition-colors duration-1000 ${detailTextClass}`}>
              {phase.detail}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
