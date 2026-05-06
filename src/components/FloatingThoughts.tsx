import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';

const THOUGHT_WORDS = [
  "截止日期", "焦虑", "回邮件", "太赶了", "犯错",
  "如果...", "昨天的事", "明天的计划", "别人的目光", "期望",
  "压力好大", "迟到", "没时间", "必须完美", "自我怀疑", "担忧"
];

const FONT_STYLES = [
  "font-serif",
  "font-sans font-light",
  "font-serif italic",
  "font-sans font-thin tracking-widest",
];

const TEXT_SIZES = [
  "text-[10px] md:text-sm",
  "text-xs md:text-base",
  "text-[11px] md:text-[13px]"
];

interface Thought {
  id: string;
  text: string;
  top: number;
  direction: 1 | -1;
  duration: number;
  initialX: string;
  targetX: string;
  fontClass: string;
  sizeClass: string;
}

export function FloatingThoughts({ onClear }: { onClear: () => void }) {
  const [thoughts, setThoughts] = useState<Thought[]>([]);
  const idCounter = useRef(0);

  useEffect(() => {
    // Spawn thoughts periodically
    const spawnThought = () => {
      setThoughts(prev => {
        if (prev.length >= 6) return prev; // Limit active thoughts

        const text = THOUGHT_WORDS[Math.floor(Math.random() * THOUGHT_WORDS.length)];
        const top = 15 + Math.random() * 70; // 15% to 85%
        const direction = Math.random() > 0.5 ? 1 : -1;
        const duration = 20 + Math.random() * 20; // 20s to 40s to cross screen
        const fontStyle = FONT_STYLES[Math.floor(Math.random() * FONT_STYLES.length)];
        const sizeStyle = TEXT_SIZES[Math.floor(Math.random() * TEXT_SIZES.length)];
        
        idCounter.current += 1;
        
        return [...prev, {
          id: `thought-${idCounter.current}`,
          text,
          top,
          direction,
          duration,
          initialX: direction === 1 ? '-20vw' : '120vw',
          targetX: direction === 1 ? '120vw' : '-20vw',
          fontClass: fontStyle,
          sizeClass: sizeStyle,
        }];
      });
    };

    const interval = setInterval(spawnThought, 4000);
    spawnThought(); // Initial spawn
    
    return () => clearInterval(interval);
  }, []);

  const handleDismiss = (id: string) => {
    if ('vibrate' in navigator) {
      try { navigator.vibrate(20); } catch(e) {}
    }
    setThoughts(prev => prev.filter(t => t.id !== id));
    onClear();
  };

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
      <AnimatePresence>
        {thoughts.map(thought => (
          <motion.div
            key={thought.id}
            initial={{ x: thought.initialX, y: `${thought.top}vh`, opacity: 0, scale: 0.9 }}
            animate={{ 
              x: thought.targetX, 
              opacity: [0, 0.6, 0.6, 0],
              scale: 1,
            }}
            exit={{ opacity: 0, scale: 1.5, filter: "blur(10px)", transition: { duration: 1.5 } }}
            transition={{
              x: { duration: thought.duration, ease: "linear" },
              opacity: { duration: thought.duration, times: [0, 0.1, 0.9, 1], ease: "linear" },
            }}
            className="absolute pointer-events-auto cursor-pointer flex items-center justify-center p-4 md:p-6"
            onClick={() => handleDismiss(thought.id)}
            onAnimationComplete={() => handleDismiss(thought.id)}
          >
            <span className={`text-white/40 hover:text-white hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.8)] transition-all duration-500 whitespace-nowrap opacity-60 hover:opacity-100 ${thought.fontClass} ${thought.sizeClass}`}>
              {thought.text}
            </span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
