import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft } from 'lucide-react';

export function EdgeSwipeHint() {
  const [dragProgress, setDragProgress] = useState(0);
  const [showHintPulse, setShowHintPulse] = useState(true);
  const [activeEdge, setActiveEdge] = useState<'left' | 'right'>('left');

  useEffect(() => {
    const timer = setTimeout(() => setShowHintPulse(false), 6000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    let startX = 0;
    let isEdgeSwipe = false;
    let currentEdge: 'left' | 'right' | null = null;

    const handleTouchStart = (e: TouchEvent) => {
      startX = e.touches[0].clientX;
      if (startX < 40) {
        isEdgeSwipe = true;
        currentEdge = 'left';
        setActiveEdge('left');
        setShowHintPulse(false);
      } else if (startX > window.innerWidth - 40) {
        isEdgeSwipe = true;
        currentEdge = 'right';
        setActiveEdge('right');
        setShowHintPulse(false);
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isEdgeSwipe) return;
      const currentX = e.touches[0].clientX;
      let progress = 0;
      if (currentEdge === 'left') {
        progress = Math.min(Math.max((currentX - startX) / 100, 0), 1);
      } else if (currentEdge === 'right') {
        progress = Math.min(Math.max((startX - currentX) / 100, 0), 1);
      }
      setDragProgress(progress);
      
      // Haptic feedback as user hits the threshold
      if (progress > 0.8 && 'vibrate' in navigator) {
        try {
          navigator.vibrate(10);
        } catch (err) {}
      }
    };

    const handleTouchEnd = () => {
      if (!isEdgeSwipe) return;
      isEdgeSwipe = false;
      currentEdge = null;
      setDragProgress(0);
    };

    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, []);

  return (
    <>
      {/* Subtle initial pulse hint to educate the user */}
      <AnimatePresence>
        {showHintPulse && (
          <>
            <motion.div
              initial={{ opacity: 0, x: -5 }}
              animate={{ opacity: [0, 0.4, 0], x: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.5 } }}
              transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-24 bg-white/40 rounded-r-full z-40 pointer-events-none"
            />
            <motion.div
              initial={{ opacity: 0, x: 5 }}
              animate={{ opacity: [0, 0.4, 0], x: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.5 } }}
              transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
              className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-24 bg-white/40 rounded-l-full z-40 pointer-events-none"
            />
          </>
        )}
      </AnimatePresence>

      {/* The actual fluid back gesture arrow */}
      <motion.div
        className={`absolute ${activeEdge === 'right' ? 'right-0' : 'left-0'} top-1/2 -translate-y-1/2 z-50 pointer-events-none flex items-center ${activeEdge === 'right' ? 'justify-end origin-right' : 'justify-start origin-left'} overflow-hidden`}
        initial={{ width: 0, opacity: 0 }}
        animate={{ 
          width: dragProgress > 0 ? 30 + dragProgress * 40 : 0, 
          opacity: dragProgress > 0 ? 0.3 + dragProgress * 0.7 : 0 
        }}
        transition={{ type: "spring", stiffness: 400, damping: 25 }}
      >
        <div 
          className={`bg-white/10 backdrop-blur-xl ${activeEdge === 'right' ? 'rounded-l-full justify-start pl-2 md:pl-3 shadow-[-4px_0_20px_rgba(255,255,255,0.05)]' : 'rounded-r-full justify-end pr-2 md:pr-3 shadow-[4px_0_20px_rgba(255,255,255,0.05)]'} h-20 w-full flex items-center border border-white/20`}
        >
          <motion.div animate={{ scale: 0.8 + dragProgress * 0.2 }}>
            <ChevronLeft className="text-white w-5 h-5 md:w-6 md:h-6" strokeWidth={2} />
          </motion.div>
        </div>
      </motion.div>
    </>
  );
}
