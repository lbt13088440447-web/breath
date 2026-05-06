import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Leaf, Maximize2 } from 'lucide-react';
import { BreathingVisualizer } from './components/BreathingVisualizer';
import { FloatingThoughts } from './components/FloatingThoughts';

export default function App() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [thoughtsCleared, setThoughtsCleared] = useState(0);
  const [timeSpent, setTimeSpent] = useState(0);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isPlaying) {
      interval = setInterval(() => {
        setTimeSpent((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden flex flex-col font-serif select-none text-white touch-none">
      <div className="absolute inset-0 atmosphere z-0" />
      
      <AnimatePresence mode="wait">
        {!isPlaying ? (
          <motion.div
            key="start"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 1.5 } }}
            className="absolute inset-0 z-30 flex flex-col items-center justify-center pointer-events-auto px-4"
          >
            <div className="flex flex-col items-center text-center max-w-sm mx-auto w-full">
              <Leaf className="w-8 h-8 md:w-10 md:h-10 text-teal-400 mb-8 opacity-80" />
              <h1 className="text-4xl md:text-5xl mb-6 tracking-widest font-light">放下</h1>
              <p className="text-white/50 mb-12 font-sans tracking-widest text-[10px] md:text-xs leading-loose font-light">
                跟随呼吸，轻触思绪<br/>
                让一切自然消散
              </p>
              
              <button
                onClick={() => setIsPlaying(true)}
                className="px-8 py-3 rounded-full text-white/80 text-[10px] md:text-xs tracking-[0.4em] hover:text-white hover:bg-white/5 transition-all duration-500 ease-out font-sans uppercase"
              >
                开始
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="game"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 2, delay: 0.5 } }}
            className="absolute inset-0 z-10 flex flex-col"
          >
            {/* Top Navigation Bar */}
            <nav className="flex justify-between items-center px-6 md:px-12 py-8 md:py-10 z-30 pointer-events-auto">
              <div className="flex flex-col">
                <span className="text-[9px] md:text-[10px] tracking-[0.2em] text-teal-300 opacity-60 mb-1 font-sans">当前路径</span>
                <span className="text-lg md:text-xl font-light text-white italic">宁静之海</span>
              </div>
              <div className="flex items-center space-x-4 md:space-x-8">
                <div className="flex flex-col items-end">
                  <span className="text-[9px] md:text-[10px] tracking-[0.2em] text-teal-300 opacity-60 mb-1 font-sans">已释放思绪</span>
                  <span className="text-lg md:text-xl font-light text-white tabular-nums">{thoughtsCleared}</span>
                </div>
                <button 
                  onClick={toggleFullscreen}
                  className="w-10 h-10 md:w-12 md:h-12 rounded-full border border-white/20 flex items-center justify-center text-white/80 hover:bg-white/5 transition-colors hidden sm:flex"
                  title="全屏"
                >
                  <Maximize2 className="w-4 h-4 md:w-5 md:h-5" />
                </button>
              </div>
            </nav>

            {/* Peripheral Artistic Details */}
            <div className="absolute top-1/2 right-4 md:right-12 -translate-y-1/2 flex-col items-center space-y-4 md:space-y-8 opacity-20 hidden md:flex z-0">
              <div className="w-px h-16 md:h-24 bg-white/40"></div>
              <span className="text-[9px] tracking-[0.8em] text-white font-sans" style={{ writingMode: 'vertical-rl' }}>正念</span>
              <div className="w-px h-16 md:h-24 bg-white/40"></div>
            </div>
            
            <div className="absolute top-1/2 left-4 md:left-12 -translate-y-1/2 flex-col items-center space-y-4 md:space-y-8 opacity-20 hidden md:flex z-0">
              <div className="w-px h-16 md:h-24 bg-white/40"></div>
              <span className="text-[9px] tracking-[0.8em] text-white font-sans" style={{ writingMode: 'vertical-rl' }}>呼吸</span>
              <div className="w-px h-16 md:h-24 bg-white/40"></div>
            </div>

            {/* Main Interactive Area */}
            <main className="flex-1 flex flex-col items-center justify-center relative z-20 px-4 md:px-24 w-full">
              <BreathingVisualizer />
              <FloatingThoughts onClear={() => setThoughtsCleared(prev => prev + 1)} />
            </main>
            
            {/* Bottom Session Controls */}
            <footer className="grid grid-cols-2 md:grid-cols-3 items-end px-6 md:px-12 pb-8 md:pb-12 z-30 pointer-events-auto gap-4">
              <div className="flex-col space-y-2 md:space-y-4 hidden md:flex">
                <div className="text-[9px] md:text-[10px] tracking-[0.2em] text-white/40 font-sans">当前音景</div>
                <div className="text-xs md:text-sm text-white/80 font-light flex items-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400 mr-2 md:mr-3 shadow-[0_0_8px_#2dd4bf]"></span>
                  午夜雨声
                </div>
              </div>

              <div className="flex justify-start md:justify-center items-end col-span-1">
                <button 
                  onClick={() => setIsPlaying(false)}
                  className="px-6 py-3 md:px-10 md:py-4 rounded-full bg-white/5 border border-white/10 text-white text-[10px] md:text-xs tracking-[0.2em] md:tracking-[0.3em] hover:bg-white/10 backdrop-blur-md transition-all duration-300 whitespace-nowrap"
                >
                  结束冥想
                </button>
              </div>

              <div className="flex flex-col items-end space-y-2 md:space-y-4 col-span-1">
                <div className="text-[9px] md:text-[10px] tracking-[0.2em] text-white/40 font-sans">经过时间</div>
                <div className="text-lg md:text-xl font-light tabular-nums text-white/80 tracking-widest font-sans">{formatTime(timeSpent)}</div>
              </div>
            </footer>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
