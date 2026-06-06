import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cosmicSynth } from '../utils/audio';

// 4-7-8 Breathing Technique
const PHASES = [
  { text: '吸气', duration: 4000, scale: 1.3, opacity: 1.0, detail: '感受腹部缓缓隆起', haptic: '「 进气渐强：微振徐徐爬升 」', ease: "easeInOut" },
  { text: '屏息', duration: 7000, scale: 1.35, opacity: 0.9, detail: '静静感受气息停留', haptic: '「 沉静心跳：双击律动，余而归于绝对静止 」', ease: "linear" },
  { text: '呼气', duration: 8000, scale: 0.8, opacity: 0.7, detail: '体会腹部自然回落', haptic: '「 放下消融：长振由强渐弱，直至完美隐退 」', ease: "easeInOut" },
];

interface BreathingSphereProps {
  phaseIndex: number;
  phase: typeof PHASES[number];
  isRewarded: boolean;
  vibrateEnabled: boolean;
}

// Sub-component that encapsulates the high-frequency tick states (1Hz tick).
// Isolated here to ensure only the central orb and its immediate ripples re-render,
// completely protecting parent/text layers from layout shifts, reflows, and redraw jitters.
function BreathingSphere({ phaseIndex, phase, isRewarded, vibrateEnabled }: BreathingSphereProps) {
  const [secondTick, setSecondTick] = useState(0);

  // Second-by-second ultra-differentiated micro-vibration algorithm
  useEffect(() => {
    setSecondTick(0);

    const interval = setInterval(() => {
      setSecondTick((prev) => {
        const nextTick = prev + 1;
        
        // Trigger breathing physical haptic feedback synchronously
        if (vibrateEnabled && 'vibrate' in navigator) {
          try {
            if (phaseIndex === 0) {
              // 1. 吸气 (Inhale, 4s)：肺部充气，微振幅度和时间呈线性阶梯型增强
              // Feeling of expanding volume: 15ms -> 30ms -> 55ms -> 85ms
              const intensities = [15, 30, 55, 85];
              const index = Math.min(prev, intensities.length - 1);
              navigator.vibrate(intensities[index]);
            } else if (phaseIndex === 1) {
              // 2. 屏息 (Hold, 7s)：空灵沉寂，每逢偶数秒呈现慢心跳 (Resting heartbeat) 的轻柔双击
              // 奇数秒则保持完全静默 (No vibration) 以构筑空寂感
              if (prev % 2 === 0) {
                navigator.vibrate([12, 60, 12]); // Crisp, subtle cardiac double pulse
              } else {
                navigator.vibrate(0); // Perfect stillness on alternate seconds
              }
            } else if (phaseIndex === 2) {
              // 3. 呼气 (Exhale, 8s)：气息泄出消融，时间呈指数型减弱
              // 初始有长达 100ms 的顺畅长振动以承接呼出的那一刻，随后秒数递增时迅速弱化，终至虚无
              // 100ms -> 75ms -> 55ms -> 35ms -> 20ms -> 12ms -> 5ms -> 0ms
              const intensities = [100, 75, 55, 35, 20, 12, 5, 0];
              const index = Math.min(prev, intensities.length - 1);
              navigator.vibrate(intensities[index]);
            }
          } catch (e) {
            // ignore
          }
        }
        return nextTick;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [phaseIndex, vibrateEnabled]);

  // Dynamic classes based on reward state
  const ring1Class = isRewarded ? "border-sky-400/30" : "border-teal-400/20";
  const ring2Class = isRewarded ? "border-sky-400/20" : "border-teal-400/10";
  const coreClass = isRewarded 
    ? "from-blue-600/40 to-sky-400/40 shadow-[0_0_80px_rgba(56,189,248,0.4)]" 
    : "from-teal-600/30 to-emerald-400/30 shadow-[0_0_80px_rgba(45,212,191,0.3)]";

  return (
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
          key={`seed-${secondTick}`}
          className="w-3 h-3 md:w-4 md:h-4 rounded-full bg-white shadow-[0_0_20px_rgba(255,255,255,0.9)]"
          initial={{ scale: (phaseIndex === 1 ? 1.5 : 1) * 0.85 }}
          animate={{ 
            scale: phaseIndex === 1 ? 1.5 : 1,
            opacity: phaseIndex === 2 ? 0.6 : 1
          }}
          transition={{ type: "spring", stiffness: 400, damping: 12 }}
        />
      </motion.div>

      {/* Ethereal second-by-second ripple pulse */}
      <AnimatePresence>
        <motion.div
          key={`ripple-${secondTick}`}
          className={`absolute w-36 h-36 md:w-48 md:h-48 rounded-full border pointer-events-none transition-colors duration-1000 ${
            isRewarded ? "border-sky-400/25 shadow-[0_0_20px_rgba(56,189,248,0.1)] bg-sky-400/2" : "border-teal-400/25 shadow-[0_0_20px_rgba(45,212,191,0.08)] bg-teal-400/2"
          }`}
          initial={{ scale: phase.scale * 0.9, opacity: 0.7 }}
          animate={{ scale: phase.scale * 1.25, opacity: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: "easeOut" }}
        />
      </AnimatePresence>

      {/* Interactive Nodes / Stem line */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 md:-translate-y-4">
        <motion.div 
          className="w-[1px] bg-gradient-to-b from-transparent to-white/40"
          animate={{ height: phaseIndex === 0 ? 60 : (phaseIndex === 1 ? 80 : 40) }}
          transition={{ duration: phase.duration / 1000, ease: phase.ease }}
        />
      </div>
    </div>
  );
}

export function BreathingVisualizer({ isRewarded = false, vibrateEnabled = false }: { isRewarded?: boolean, vibrateEnabled?: boolean }) {
  const [phaseIndex, setPhaseIndex] = useState(0);

  useEffect(() => {
    const currentPhase = PHASES[phaseIndex];
    
    // Play melodic audio cue for this specific breathing phase
    cosmicSynth.playPhaseSound(phaseIndex);
    
    // Distinct Phase Transition Signature Vibration
    if (vibrateEnabled && 'vibrate' in navigator) {
      try {
        if (phaseIndex === 0) {
           // 吸气开始：清爽的一记快速上升点按 (A crisp, clear entry tap to awaken the lung expansion)
           navigator.vibrate(35); 
        } else if (phaseIndex === 1) {
           // 屏息开始：深沉宽厚的沉浸式双击，感觉气息被锁定 (A soft wide double-vibe representing holding full air)
           navigator.vibrate([40, 100, 40]); 
        } else if (phaseIndex === 2) {
           // 呼气开始：舒缓柔和且较长的双振动，代表释放的开始 (A soothing wave signaling a long release)
           navigator.vibrate([70, 70, 70]); 
        }
      } catch (e) {
        // ignore
      }
    }

    const timer = setTimeout(() => {
      setPhaseIndex((prev) => (prev + 1) % PHASES.length);
    }, currentPhase.duration);

    return () => clearTimeout(timer);
  }, [phaseIndex, vibrateEnabled]);

  const phase = PHASES[phaseIndex];
  const detailTextClass = isRewarded ? "text-sky-200/60" : "text-teal-200/50";

  return (
    <div className="flex flex-col items-center justify-center w-full">
      {/* Central Breathing Orb */}
      <BreathingSphere phaseIndex={phaseIndex} phase={phase} isRewarded={isRewarded} vibrateEnabled={vibrateEnabled} />

      {/* Dynamic Instruction Text */}
      <div className="mt-16 md:mt-20 text-center h-[120px] md:h-[140px]">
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
            <p className={`font-sans text-[10px] md:text-xs uppercase tracking-[0.3em] md:tracking-[0.5em] transition-colors duration-1000 ${detailTextClass} mb-2`}>
              {phase.detail}
            </p>
            {/* Haptic / Vibration Sensation Descriptor */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.45 }}
              transition={{ delay: 0.3, duration: 0.8 }}
              className="font-sans text-[9px] md:text-[10px] tracking-widest text-white/50 font-light mt-1"
            >
              {phase.haptic}
            </motion.p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
