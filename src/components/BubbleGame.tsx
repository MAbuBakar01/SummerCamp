import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, RefreshCw, Star, Info, Award } from 'lucide-react';
import { playSound } from '../lib/sounds';

interface BubbleGameProps {
  onBack: () => void;
}

interface Bubble {
  id: number;
  x: number; // percentage width
  y: number; // starts near bottom (percentage)
  size: number; // width/height in px
  speed: number;
  delay: number;
  color: string;
  type: 'standard' | 'star' | 'kitten' | 'rainbow';
}

interface Collectible {
  id: number;
  emoji: string;
  x: number;
  y: number;
}

const BUBBLE_COLORS = [
  'bg-sky-400/30 border-sky-200 shadow-[inset_0_4px_8px_rgba(255,255,255,0.6)]',
  'bg-pink-400/30 border-pink-200 shadow-[inset_0_4px_8px_rgba(255,255,255,0.6)]',
  'bg-purple-400/30 border-purple-200 shadow-[inset_0_4px_8px_rgba(255,255,255,0.6)]',
  'bg-yellow-400/30 border-yellow-200 shadow-[inset_0_4px_8px_rgba(255,255,255,0.6)]',
  'bg-teal-400/30 border-teal-200 shadow-[inset_0_4px_8px_rgba(255,255,255,0.6)]',
];

const SURPRISE_EMOJIS = ['⭐', '🍬', '🎁', '🎈', '🍪', '🌸', '💎', '🎨'];

export default function BubbleGame({ onBack }: BubbleGameProps) {
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [collectibles, setCollectibles] = useState<Collectible[]>([]);
  const [popCount, setPopCount] = useState(0);
  const [pipAnimate, setPipAnimate] = useState(false);
  const nextId = useRef(0);

  // Automatically blow a few bubbles on load
  useEffect(() => {
    handleBlowBubbles(6);
    // Periodically blow tiny bubbles automatically
    const interval = setInterval(() => {
      handleBlowBubbles(2);
    }, 4500);

    return () => clearInterval(interval);
  }, []);

  // Update bubble upward movement using state frame loops
  useEffect(() => {
    const timer = setInterval(() => {
      setBubbles((prevBubbles) => {
        return prevBubbles
          .map((b) => ({
            ...b,
            y: b.y - b.speed,
            // wobble horizontally a little bit
            x: b.x + Math.sin(b.y / 8) * 0.4
          }))
          // Keep bubbles that are still on screen
          .filter((b) => b.y > -20);
      });

      setCollectibles((prev) => {
        return prev
          .map((c) => ({ ...c, y: c.y + 2.5 })) // fall down
          .filter((c) => c.y < 110); // keep until offscreen
      });
    }, 50);

    return () => clearInterval(timer);
  }, []);

  const handleBlowBubbles = (count: number = 4) => {
    playSound.blow();
    setPipAnimate(true);
    setTimeout(() => setPipAnimate(false), 800);

    const newBubbles: Bubble[] = [];
    for (let i = 0; i < count; i++) {
      const size = Math.floor(Math.random() * 45) + 40; // 40px to 85px
      const x = Math.floor(Math.random() * 60) + 20; // 20% to 80% range
      const speed = Math.random() * 1.5 + 1.0; // speed up
      const color = BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)];
      
      // Determine bubble type
      const rand = Math.random();
      const type = rand > 0.85 ? 'rainbow' : rand > 0.7 ? 'star' : 'standard';

      newBubbles.push({
        id: nextId.current++,
        x,
        y: 90, // starts near bottom near Pip
        size,
        speed,
        delay: i * 0.1,
        color,
        type,
      });
    }

    setBubbles((prev) => [...prev, ...newBubbles]);
  };

  const handlePop = (id: number, x: number, y: number, type: string) => {
    playSound.pop();
    setPopCount((prev) => prev + 1);

    // Filter out popped bubble
    setBubbles((prev) => prev.filter((b) => b.id !== id));

    // Sometimes spawn a falling collectible from the popped bubble!
    if (Math.random() > 0.5 || type !== 'standard') {
      const emoji = type === 'star' ? '⭐' : type === 'rainbow' ? '👑' : SURPRISE_EMOJIS[Math.floor(Math.random() * SURPRISE_EMOJIS.length)];
      setCollectibles((prev) => [
        ...prev,
        {
          id: Date.now() + Math.random(),
          emoji,
          x,
          y
        }
      ]);
    }
  };

  const handleCollect = (id: number) => {
    playSound.sparkle();
    setPopCount((prev) => prev + 5); // bonus points!
    setCollectibles((prev) => prev.filter((c) => c.id !== id));
  };

  const resetGame = () => {
    setBubbles([]);
    setCollectibles([]);
    setPopCount(0);
    playSound.win();
    handleBlowBubbles(6);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 to-blue-200 p-6 flex flex-col justify-between select-none relative overflow-hidden">
      
      {/* Sparkles / Watery elements floating in back */}
      <div className="absolute inset-0 bg-[radial-gradient(#93c5fd_1px,transparent_1px)] [background-size:32px_32px] opacity-35 pointer-events-none"></div>

      {/* Header */}
      <header className="relative z-20 flex items-center justify-between max-w-4xl w-full mx-auto">
        <button
          onClick={onBack}
          className="bg-white/90 hover:bg-white border-2 border-indigo-200 text-indigo-800 font-display font-bold py-2 px-4 rounded-xl shadow-sm flex items-center gap-2 cursor-pointer transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Map</span>
        </button>

        <div className="flex items-center gap-2 bg-white/95 border-2 border-indigo-200 rounded-full px-4 py-1.5 shadow-sm text-sm font-bold text-indigo-900">
          <Award className="w-4 h-4 text-sky-500 fill-sky-100 animate-bounce" />
          <span>Bubble Score: {popCount}</span>
        </div>
      </header>

      {/* Bubble Stage */}
      <main className="flex-1 w-full max-w-4xl mx-auto my-4 relative rounded-3xl border-4 border-white/60 bg-sky-200/40 shadow-inner overflow-hidden">
        
        {/* Floating Clouds Background */}
        <div className="absolute top-4 left-6 bg-white/40 text-[10px] md:text-xs font-bold text-indigo-950/70 px-3.5 py-1.5 rounded-full border border-white/40 flex items-center gap-1">
          <Info className="w-3.5 h-3.5" />
          <span>Tap bubbles to POP them! Catch falling sweets!</span>
        </div>

        {/* Dynamic Bubble Renderer */}
        <AnimatePresence>
          {bubbles.map((b) => (
            <motion.button
              key={b.id}
              onClick={() => handlePop(b.id, b.x, b.y, b.type)}
              style={{
                position: 'absolute',
                left: `${b.x}%`,
                top: `${b.y}%`,
                width: `${b.size}px`,
                height: `${b.size}px`,
                transform: 'translate(-50%, -50%)',
              }}
              className={`rounded-full border-2 ${b.color} cursor-pointer hover:scale-105 active:scale-95 transition-transform flex items-center justify-center`}
              initial={{ scale: 0.1, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.4, opacity: 0 }}
              transition={{ type: "spring", damping: 10, stiffness: 100 }}
            >
              {/* Highlight shine reflection */}
              <div className="absolute top-1.5 left-1.5 w-3.5 h-2 bg-white/80 rounded-full rotate-[-30deg]"></div>
              
              {/* Specialized bubble internal graphics */}
              {b.type === 'star' && <span className="text-sm select-none">⭐</span>}
              {b.type === 'rainbow' && <span className="text-base select-none">🌈</span>}
            </motion.button>
          ))}
        </AnimatePresence>

        {/* Falling Collectibles (Surprises dropped from popped bubbles) */}
        <AnimatePresence>
          {collectibles.map((c) => (
            <motion.button
              key={c.id}
              onClick={() => handleCollect(c.id)}
              style={{
                position: 'absolute',
                left: `${c.x}%`,
                top: `${c.y}%`,
                transform: 'translate(-50%, -50%)',
              }}
              className="text-3xl md:text-4xl filter drop-shadow-md cursor-pointer hover:scale-120 active:scale-90 transition-all absolute z-10"
              initial={{ scale: 0 }}
              animate={{ scale: [1, 1.2, 1], rotate: [0, 360] }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="relative">
                <span className="absolute -inset-1 rounded-full bg-yellow-300/30 blur-xs animate-ping pointer-events-none"></span>
                {c.emoji}
              </div>
            </motion.button>
          ))}
        </AnimatePresence>

        {/* Characters graphics positioned at bottom corners */}
        {/* Left corner: Whiskers Kittens looking excited */}
        <div className="absolute bottom-4 left-6 flex items-end gap-1.5 pointer-events-none select-none">
          <div className="flex flex-col items-center">
            <span className="bg-white/85 text-[10px] font-bold text-indigo-900 px-2 py-0.5 rounded-full border border-indigo-100 mb-1">
              Jump! 🐾
            </span>
            <div className="text-4xl md:text-5xl animate-bounce" style={{ animationDuration: '2s' }}>🐱</div>
          </div>
          <div className="text-3xl md:text-4xl animate-bounce hidden sm:block" style={{ animationDuration: '3s', animationDelay: '0.4s' }}>🐱</div>
        </div>

        {/* Right corner: Pip the Elephant blowing bubbles */}
        <div className="absolute bottom-4 right-6 flex flex-col items-center pointer-events-none select-none">
          <span className="bg-white/85 text-[10px] font-bold text-indigo-900 px-2.5 py-0.5 rounded-full border border-indigo-100 mb-1.5 shadow-sm text-center max-w-[120px]">
            Pip blowing!
          </span>
          <motion.div
            className="text-5xl md:text-7xl origin-bottom-right"
            animate={pipAnimate ? { rotate: [-10, 15, -10, 15, 0] } : {}}
            transition={{ duration: 0.8 }}
          >
            🐘
          </motion.div>
        </div>

      </main>

      {/* Bubble Blower Button Controls */}
      <footer className="relative z-10 max-w-4xl w-full mx-auto bg-white/95 border-3 border-indigo-200 rounded-3xl p-5 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-center sm:text-left">
          <h2 className="text-lg font-display font-bold text-indigo-950">
            Blow magical bubbles! 🎈
          </h2>
          <p className="text-xs text-indigo-800/80 font-sans mt-0.5">
            Help Pip blow bubbles and pop them before they float out of the storybook sky!
          </p>
        </div>

        <div className="flex gap-2 w-full sm:w-auto shrink-0">
          <button
            onClick={() => handleBlowBubbles(6)}
            className="flex-1 sm:flex-initial bg-gradient-to-r from-sky-400 to-indigo-500 hover:from-sky-500 hover:to-indigo-600 text-white font-display font-bold py-3 px-6 rounded-2xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer text-sm"
          >
            <span>Blow Bubbles! 🐘💨</span>
          </button>
          
          <button
            onClick={resetGame}
            className="bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 font-bold px-4 rounded-2xl transition-all flex items-center justify-center cursor-pointer"
            title="Reset score"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </footer>
    </div>
  );
}
