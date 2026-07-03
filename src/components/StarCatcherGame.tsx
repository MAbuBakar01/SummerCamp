import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Star, Sparkles, RefreshCw, Trophy } from 'lucide-react';
import { playSound } from '../lib/sounds';

interface StarCatcherProps {
  onBack: () => void;
}

interface DriftingStar {
  id: string;
  x: number; // percentage left
  y: number; // percentage top
  size: number;
  speed: number;
  emoji: string;
  colorClass: string;
}

interface Firework {
  id: string;
  x: number;
  y: number;
  emoji: string;
  scale: number;
}

const STAR_TYPES = [
  { emoji: '⭐', color: 'text-yellow-400' },
  { emoji: '✨', color: 'text-amber-300' },
  { emoji: '💖', color: 'text-pink-400' },
  { emoji: '💫', color: 'text-sky-300' },
  { emoji: '🌟', color: 'text-purple-400' },
];

export default function StarCatcherGame({ onBack }: StarCatcherProps) {
  const [driftingStars, setDriftingStars] = useState<DriftingStar[]>([]);
  const [fireworks, setFireworks] = useState<Firework[]>([]);
  const [score, setScore] = useState(0);
  const [sparkyMood, setSparkyMood] = useState<'happy' | 'fire' | 'idle'>('idle');

  // Spawn stars periodically
  useEffect(() => {
    // Initial batch
    const initialStars = Array.from({ length: 6 }).map(() => createNewStar(true));
    setDriftingStars(initialStars);

    const interval = setInterval(() => {
      setDriftingStars((prev) => {
        if (prev.length >= 10) return prev;
        return [...prev, createNewStar(false)];
      });
    }, 1800);

    return () => clearInterval(interval);
  }, []);

  // Animate/drift stars downwards/sideways
  useEffect(() => {
    const driftInterval = setInterval(() => {
      setDriftingStars((prev) =>
        prev
          .map((s) => ({
            ...s,
            y: s.y + s.speed, // Drift down
            x: s.x + (Math.sin(s.y / 15) * 0.4), // Gentle sway left/right
          }))
          // Filter out stars that fell below screen
          .filter((s) => s.y < 100)
      );
    }, 50);

    return () => clearInterval(driftInterval);
  }, []);

  const createNewStar = (randomY: boolean): DriftingStar => {
    const starType = STAR_TYPES[Math.floor(Math.random() * STAR_TYPES.length)];
    return {
      id: `star-${Date.now()}-${Math.random()}`,
      x: Math.random() * 85 + 5, // Keep off margins
      y: randomY ? Math.random() * 50 + 10 : 0, // start at top or random
      size: Math.random() * 20 + 30, // 30px to 50px
      speed: Math.random() * 0.8 + 0.4, // drift speed
      emoji: starType.emoji,
      colorClass: starType.color,
    };
  };

  const handleCatchStar = (star: DriftingStar) => {
    playSound.sparkle();
    setScore((prev) => prev + 1);
    setSparkyMood('fire');

    // Trigger firework explosion
    const newFirework: Firework = {
      id: `fw-${Date.now()}-${Math.random()}`,
      x: star.x,
      y: star.y,
      emoji: star.emoji === '⭐' ? '💥' : star.emoji === '💖' ? '💝' : '✨',
      scale: 1,
    };
    setFireworks((prev) => [...prev, newFirework]);

    // Remove star
    setDriftingStars((prev) => prev.filter((s) => s.id !== star.id));

    // Clear firework after animation
    setTimeout(() => {
      setFireworks((prev) => prev.filter((fw) => fw.id !== newFirework.id));
    }, 1000);

    // Revert sparky to idle
    setTimeout(() => {
      setSparkyMood('idle');
    }, 1200);
  };

  const handleReset = () => {
    playSound.win();
    setScore(0);
    setDriftingStars(Array.from({ length: 6 }).map(() => createNewStar(true)));
    setFireworks([]);
  };

  return (
    <div className="min-h-screen bg-slate-950 p-6 flex flex-col justify-between select-none relative overflow-hidden">
      
      {/* Deep sky cosmic background with twinkling stars */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-950 via-slate-950 to-black"></div>
      <div className="absolute top-20 left-10 w-1.5 h-1.5 bg-white rounded-full animate-ping pointer-events-none" style={{ animationDuration: '3s' }}></div>
      <div className="absolute top-44 right-20 w-2 h-2 bg-white rounded-full animate-ping pointer-events-none" style={{ animationDuration: '4s' }}></div>
      <div className="absolute bottom-32 left-1/3 w-1 h-1 bg-white rounded-full animate-ping pointer-events-none" style={{ animationDuration: '5s' }}></div>

      {/* Header */}
      <header className="relative z-10 flex flex-col md:flex-row items-center justify-between max-w-4xl w-full mx-auto gap-3">
        <button
          onClick={onBack}
          className="bg-white/10 hover:bg-white/20 border-2 border-white/20 text-white font-display font-bold py-2 px-4 rounded-xl shadow-sm flex items-center gap-2 cursor-pointer transition-all"
        >
          <ArrowLeft className="w-5 h-5 text-lime-400" />
          <span>Back to Map</span>
        </button>

        <div className="text-center">
          <h1 className="text-2xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-lime-400 to-emerald-300 tracking-wide text-stroke">
            Sparky's Star Catcher
          </h1>
          <p className="text-xs font-semibold text-lime-400/80 mt-0.5">
            Help Sparky catch glowing stars to light up the magical night sky! 🐉✨
          </p>
        </div>

        <button
          onClick={handleReset}
          className="bg-white/10 hover:bg-lime-950 border-2 border-lime-500/30 text-lime-400 text-xs font-bold px-4 py-2 rounded-xl shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className="w-4 h-4 animate-spin" style={{ animationDuration: '8s' }} />
          <span>Reset Sky</span>
        </button>
      </header>

      {/* Play Stage */}
      <main className="flex-1 max-w-3xl w-full mx-auto my-4 relative rounded-3xl border-4 border-slate-800 bg-slate-900/60 shadow-inner overflow-hidden min-h-[420px]">
        
        {/* Sparky character flying or perched */}
        <div className="absolute bottom-6 right-6 z-20 pointer-events-none select-none flex flex-col items-center">
          <motion.div
            className="text-6xl md:text-7xl"
            animate={
              sparkyMood === 'fire'
                ? { y: [-15, 10, -15, 0], scale: [1, 1.3, 1], rotate: [0, -10, 10, 0] }
                : { y: [0, -10, 0] }
            }
            transition={
              sparkyMood === 'fire'
                ? { duration: 0.6 }
                : { repeat: Infinity, duration: 3, ease: 'easeInOut' }
            }
          >
            🐉
          </motion.div>
          <span className="bg-lime-900/80 text-[9px] font-extrabold text-lime-300 px-3 py-1 rounded-full border border-lime-500/30 shadow-md mt-1.5 backdrop-blur-xs">
            {sparkyMood === 'fire' ? "Sparkle Blast! 🔥✨" : "Tap the stars!"}
          </span>
        </div>

        {/* Floating clouds silhouette */}
        <div className="absolute bottom-0 inset-x-0 h-20 bg-indigo-950/20 backdrop-blur-2xs border-t border-white/5 z-0"></div>

        {/* Score display badge */}
        <div className="absolute top-4 left-4 z-20 bg-slate-950/80 border border-lime-500/40 rounded-full px-5 py-2 flex items-center gap-2 shadow-lg">
          <Star className="w-5 h-5 text-yellow-400 fill-yellow-400 animate-pulse" />
          <span className="text-white text-sm font-extrabold font-mono">Stars Caught: {score}</span>
        </div>

        {/* Render Falling/Drifting Stars */}
        <AnimatePresence>
          {driftingStars.map((star) => (
            <motion.button
              key={star.id}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              whileHover={{ scale: 1.25 }}
              whileTap={{ scale: 0.8 }}
              onClick={() => handleCatchStar(star)}
              className="absolute z-10 cursor-pointer flex items-center justify-center p-2 rounded-full focus:outline-hidden"
              style={{
                left: `${star.x}%`,
                top: `${star.y}%`,
                width: star.size,
                height: star.size,
              }}
            >
              <div className={`text-4xl filter drop-shadow-[0_0_8px_rgba(250,204,21,0.6)] ${star.colorClass}`}>
                {star.emoji}
              </div>
            </motion.button>
          ))}
        </AnimatePresence>

        {/* Render Firework/Explosion effects */}
        {fireworks.map((fw) => (
          <motion.div
            key={fw.id}
            initial={{ scale: 0.3, opacity: 1 }}
            animate={{ scale: [1, 2.5, 3], opacity: [1, 0.8, 0] }}
            className="absolute z-15 text-5xl pointer-events-none"
            style={{
              left: `${fw.x}%`,
              top: `${fw.y}%`,
              transform: 'translate(-50%, -50%)',
            }}
          >
            {fw.emoji}✨🔥
          </motion.div>
        ))}

        {/* Quick hint for toddlers */}
        {driftingStars.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-center">
            <span className="text-white/40 text-xs font-semibold animate-pulse">Wait for stars to fall... 💫</span>
          </div>
        )}

      </main>

      {/* Footer controls */}
      <footer className="relative z-10 max-w-4xl w-full mx-auto text-center py-2">
        <p className="text-xs font-bold text-slate-500">
          Tip: Be fast! Tap each falling star with your finger or mouse before it drifts below the cloud horizon.
        </p>
      </footer>
    </div>
  );
}
