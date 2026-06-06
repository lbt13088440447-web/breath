import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Leaf, Maximize2, Volume2, VolumeX, Vibrate, VibrateOff } from 'lucide-react';
import { BreathingVisualizer } from './components/BreathingVisualizer';
import { EdgeSwipeHint } from './components/EdgeSwipeHint';
import { cosmicSynth } from './utils/audio';

export default function App() {
  const [timeSpent, setTimeSpent] = useState(0);
  const [rewardAchieved, setRewardAchieved] = useState(false);
  const [showRewardNotification, setShowRewardNotification] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [vibrateEnabled, setVibrateEnabled] = useState(false);

  useEffect(() => {
    if (soundEnabled) {
      cosmicSynth.start();
    } else {
      cosmicSynth.stop();
    }
    return () => cosmicSynth.stop();
  }, [soundEnabled]);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeSpent((prev) => {
        const next = prev + 1;
        // 5分钟 = 300秒
        if (next === 300 && !rewardAchieved) {
          setRewardAchieved(true);
          setShowRewardNotification(true);
          setTimeout(() => setShowRewardNotification(false), 8000);
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [rewardAchieved]);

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
    <div 
      className="relative w-screen h-screen overflow-hidden flex flex-col font-serif select-none text-white cursor-default"
    >
      <div className="absolute inset-0 atmosphere z-0 pointer-events-none" />
      
      <EdgeSwipeHint />
      <AnimatePresence mode="wait">
        <motion.div
          key="game"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 2, delay: 0.5 } }}
          className="absolute inset-0 z-10 flex flex-col"
        >
            {/* Top Navigation Bar */}
            <nav className="flex justify-between items-center px-6 md:px-12 py-8 md:py-10 z-30 pointer-events-auto">
              <div className="flex flex-col">
                <span className={`text-[9px] md:text-[10px] tracking-[0.2em] opacity-60 mb-1 font-sans transition-colors duration-1000 ${rewardAchieved ? 'text-sky-300' : 'text-teal-300'}`}>
                  {rewardAchieved ? '新境界' : '当前路径'}
                </span>
                <span className="text-lg md:text-xl font-light text-white italic transition-colors duration-1000">
                  {rewardAchieved ? '心之绽放' : '宁静之海'}
                </span>
              </div>
              <div className="flex items-center space-x-2 md:space-x-4">
                <button 
                  onClick={() => setVibrateEnabled(!vibrateEnabled)}
                  className="w-10 h-10 md:w-12 md:h-12 rounded-full border border-white/20 flex items-center justify-center text-white/80 hover:bg-white/5 transition-colors"
                  title={vibrateEnabled ? "关闭振动" : "开启振动"}
                >
                  {vibrateEnabled ? <Vibrate className="w-4 h-4 md:w-5 md:h-5" /> : <VibrateOff className="w-4 h-4 md:w-5 md:h-5" />}
                </button>
                <button 
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  className="w-10 h-10 md:w-12 md:h-12 rounded-full border border-white/20 flex items-center justify-center text-white/80 hover:bg-white/5 transition-colors"
                  title={soundEnabled ? "关闭声音" : "开启声音"}
                >
                  {soundEnabled ? <Volume2 className="w-4 h-4 md:w-5 md:h-5" /> : <VolumeX className="w-4 h-4 md:w-5 md:h-5" />}
                </button>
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

            {/* Reward Notification Overlay */}
            <AnimatePresence>
              {showRewardNotification && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 1.05, transition: { duration: 1.5 } }}
                  className="absolute top-1/4 pt-10 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center pointer-events-none text-center w-full"
                >
                  <div className="w-16 h-16 rounded-full bg-sky-500/20 flex items-center justify-center backdrop-blur-md border border-sky-300/30 mb-4 shadow-[0_0_30px_rgba(56,189,248,0.4)]">
                    <Leaf className="w-8 h-8 text-sky-300" />
                  </div>
                  <h2 className="text-2xl md:text-3xl font-light tracking-[0.3em] text-white mb-3 font-serif italic">心之绽放</h2>
                  <p className="text-white/70 tracking-[0.2em] text-[10px] md:text-xs font-sans">五分钟正念达成，全新境界已解锁</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Main Interactive Area */}
            <main className="flex-1 flex flex-col items-center justify-center relative z-20 px-4 md:px-24 w-full">
              <BreathingVisualizer isRewarded={rewardAchieved} vibrateEnabled={vibrateEnabled} />
            </main>
            
            {/* Bottom Session Controls */}
            <footer className="flex justify-between items-end px-6 md:px-12 pb-8 md:pb-12 z-30 pointer-events-auto">
              <div className="flex-col space-y-2 md:space-y-4 hidden md:flex">
                <div className="text-[9px] md:text-[10px] tracking-[0.2em] text-white/40 font-sans">当前音景</div>
                <div className="text-xs md:text-sm text-white/80 font-light flex items-center transition-colors duration-1000">
                  <span className={`w-1.5 h-1.5 rounded-full mr-2 md:mr-3 shadow-[0_0_8px_currentColor] transition-colors duration-1000 ${rewardAchieved ? 'text-sky-400 bg-sky-400' : 'text-teal-400 bg-teal-400'}`}></span>
                  {rewardAchieved ? '超脱之境' : '宇宙共鸣'}
                </div>
              </div>

              <div className="flex flex-col items-end space-y-2 md:space-y-4 ml-auto">
                <div className="text-[9px] md:text-[10px] tracking-[0.2em] text-white/40 font-sans">经过时间</div>
                <div className={`text-lg md:text-xl font-light tabular-nums tracking-widest font-sans transition-colors duration-1000 ${rewardAchieved ? 'text-sky-100/90' : 'text-white/80'}`}>
                  {formatTime(timeSpent)}
                </div>
              </div>
            </footer>
          </motion.div>
      </AnimatePresence>
    </div>
  );
}
