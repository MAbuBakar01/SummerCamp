import { useState, useEffect, MouseEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Trash2, Sparkles, Heart } from 'lucide-react';
import { playSound } from '../lib/sounds';

interface YarnChaseProps {
  onBack: () => void;
}

interface Kitten {
  id: string;
  name: string;
  emoji: string;
  x: number; // percentage coordinate on field
  y: number;
  mood: 'idle' | 'pouncing' | 'playing';
}

interface YarnBall {
  id: string;
  emoji: string;
  x: number; // percentage
  y: number;
  color: string;
}

interface Butterfly {
  id: string;
  x: number;
  y: number;
  scale: number;
}

const YARN_EMOJIS = ['🧶', '🥎', '🏀', '⚽'];
const KITTENS_INIT: Kitten[] = [
  { id: 'whiskers', name: 'Whiskers', emoji: '🐱', x: 20, y: 40, mood: 'idle' },
  { id: 'socks', name: 'Socks', emoji: '🐈', x: 50, y: 70, mood: 'idle' },
  { id: 'tiger', name: 'Tiger', emoji: '🦁', x: 80, y: 30, mood: 'idle' }, // Tiger baby kitten
];

export default function YarnChaseGame({ onBack }: YarnChaseProps) {
  const [kittens, setKittens] = useState<Kitten[]>(KITTENS_INIT);
  const [yarns, setYarns] = useState<YarnBall[]>([]);
  const [butterflies, setButterflies] = useState<Butterfly[]>([]);
  const [kittenSpeak, setKittenSpeak] = useState('Tap the meadow to roll a soft yarn ball!');

  // Spawn initial butterflies
  useEffect(() => {
    const initialButterflies = Array.from({ length: 4 }).map((_, i) => ({
      id: `bf-${i}-${Date.now()}`,
      x: Math.random() * 80 + 10,
      y: Math.random() * 60 + 10,
      scale: Math.random() * 0.4 + 0.8,
    }));
    setButterflies(initialButterflies);

    // Make butterflies flutter periodically
    const interval = setInterval(() => {
      setButterflies((prev) =>
        prev.map((bf) => ({
          ...bf,
          x: Math.max(10, Math.min(90, bf.x + (Math.random() * 12 - 6))),
          y: Math.max(10, Math.min(80, bf.y + (Math.random() * 12 - 6))),
        }))
      );
    }, 1200);

    return () => clearInterval(interval);
  }, []);

  // Spawn a yarn ball on click/tap of the meadow
  const handleMeadowClick = (e: MouseEvent<HTMLDivElement>) => {
    // Determine relative coordinates
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    // Guard bottom grass margin
    if (y > 90 || y < 10) return;

    playSound.pop();
    const newYarn: YarnBall = {
      id: `yarn-${Date.now()}-${Math.random()}`,
      emoji: YARN_EMOJIS[Math.floor(Math.random() * YARN_EMOJIS.length)],
      x,
      y,
      color: ['pink', 'blue', 'yellow', 'lime'][Math.floor(Math.random() * 4)],
    };

    setYarns((prev) => [...prev, newYarn]);

    // Command nearest kitten to pounce
    setKittens((prevKittens) => {
      let nearestIdx = 0;
      let minDist = 9999;

      prevKittens.forEach((kit, idx) => {
        const dist = Math.hypot(kit.x - x, kit.y - y);
        if (dist < minDist) {
          minDist = dist;
          nearestIdx = idx;
        }
      });

      const updated = [...prevKittens];
      const targetKit = updated[nearestIdx];
      targetKit.mood = 'pouncing';

      // Animate movement over a brief interval
      setTimeout(() => {
        playSound.flutter();
        setKittens((latest) => {
          const fresh = [...latest];
          const kit = fresh[nearestIdx];
          kit.x = x + (Math.random() * 4 - 2); // Land near yarn
          kit.y = y + (Math.random() * 4 - 2);
          kit.mood = 'playing';
          return fresh;
        });

        setKittenSpeak(`🐱 ${targetKit.name} caught the yarn and is purring happily!`);

        // Revert to idle and remove yarn after playing
        setTimeout(() => {
          setKittens((latest) => {
            const fresh = [...latest];
            fresh[nearestIdx].mood = 'idle';
            return fresh;
          });
          setYarns((latestYarns) => latestYarns.filter((y) => y.id !== newYarn.id));
        }, 1500);

      }, 600);

      return updated;
    });
  };

  const clearYarns = () => {
    playSound.win();
    setYarns([]);
    setKittens(KITTENS_INIT);
    setKittenSpeak('Meadow cleared! Roll some new yarn balls!');
  };

  const tapButterfly = (id: string) => {
    playSound.sparkle();
    setKittenSpeak('🦋 Swish! A beautiful butterfly fluttered up high!');
    setButterflies((prev) =>
      prev.map((bf) => {
        if (bf.id !== id) return bf;
        return {
          ...bf,
          x: Math.random() * 80 + 10,
          y: Math.random() * 30 + 10,
        };
      })
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50 to-rose-100 p-6 flex flex-col justify-between select-none relative overflow-hidden">
      
      {/* Whimsical flower background shapes */}
      <div className="absolute inset-0 bg-[radial-gradient(#fecdd3_1.5px,transparent_1.5px)] [background-size:28px_28px] opacity-45 pointer-events-none"></div>

      {/* Header */}
      <header className="relative z-10 flex flex-col md:flex-row items-center justify-between max-w-4xl w-full mx-auto gap-3">
        <button
          onClick={onBack}
          className="bg-white/90 hover:bg-white border-2 border-rose-200 text-rose-800 font-display font-bold py-2 px-4 rounded-xl shadow-sm flex items-center gap-2 cursor-pointer transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Map</span>
        </button>

        <div className="text-center">
          <h1 className="text-2xl font-display font-bold text-rose-950 tracking-wide text-stroke">
            Kittens' Yarn Chase
          </h1>
          <p className="text-xs font-semibold text-rose-800/80 mt-0.5">
            Fling bouncy yarn balls to watch Whiskers Kittens leap, pounce, and play! 🐱🧶
          </p>
        </div>

        <button
          onClick={clearYarns}
          className="bg-white/95 hover:bg-red-50 border-2 border-red-100 text-red-600 text-xs font-bold px-4 py-2 rounded-xl shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
          <span>Reset Meadow</span>
        </button>
      </header>

      {/* Main Sandbox Stage */}
      <main className="flex-1 max-w-3xl w-full mx-auto my-4 relative flex flex-col gap-4">
        
        {/* Playroom bubble tip */}
        <div className="bg-white/90 border border-rose-200 rounded-2xl px-4 py-2.5 shadow-xs text-xs font-bold text-rose-950 text-center flex items-center justify-center gap-2">
          <Heart className="w-4 h-4 text-rose-500 fill-rose-500 animate-pulse shrink-0" />
          <span>{kittenSpeak}</span>
        </div>

        {/* Grassy field canvas */}
        <div 
          onClick={handleMeadowClick}
          className="flex-1 relative rounded-3xl border-4 border-white shadow-xl bg-gradient-to-b from-emerald-100 via-green-100/40 to-emerald-200/80 overflow-hidden min-h-[380px] cursor-pointer"
        >
          
          {/* Garden fence graphic */}
          <div className="absolute top-0 inset-x-0 h-8 border-b-2 border-dashed border-white/20 bg-green-200/20 z-0 flex justify-around items-center px-4">
            <span className="text-sm opacity-20">🪵</span>
            <span className="text-sm opacity-20">🪵</span>
            <span className="text-sm opacity-20">🪵</span>
          </div>

          {/* Render Butterflies */}
          {butterflies.map((bf) => (
            <motion.button
              key={bf.id}
              onClick={(e) => {
                e.stopPropagation();
                tapButterfly(bf.id);
              }}
              animate={{
                y: [0, -4, 0, 4, 0],
                rotate: [0, -10, 10, 0],
              }}
              transition={{
                repeat: Infinity,
                duration: 1.5,
                ease: 'easeInOut',
              }}
              className="absolute text-2xl cursor-pointer p-1 z-20 select-none filter drop-shadow-xs"
              style={{
                left: `${bf.x}%`,
                top: `${bf.y}%`,
                transform: `scale(${bf.scale})`,
              }}
            >
              🦋
            </motion.button>
          ))}

          {/* Render Yarn Balls */}
          {yarns.map((yarn) => (
            <motion.div
              key={yarn.id}
              initial={{ scale: 0.1, rotate: 0 }}
              animate={{ scale: 1, rotate: 360 }}
              className="absolute text-4xl z-10 select-none filter drop-shadow-md"
              style={{
                left: `${yarn.x}%`,
                top: `${yarn.y}%`,
                transform: 'translate(-50%, -50%)',
              }}
            >
              {yarn.emoji}
            </motion.div>
          ))}

          {/* Render Kittens */}
          {kittens.map((kit) => {
            const isPouncing = kit.mood === 'pouncing';
            const isPlaying = kit.mood === 'playing';

            return (
              <motion.div
                key={kit.id}
                animate={{
                  x: `${kit.x}%`,
                  y: `${kit.y}%`,
                }}
                transition={{
                  type: 'spring',
                  stiffness: isPouncing ? 150 : 80,
                  damping: isPouncing ? 12 : 20,
                }}
                className="absolute z-15 flex flex-col items-center select-none"
                style={{
                  transform: 'translate(-50%, -50%)',
                }}
              >
                {/* Heart balloon if kitten is happy/playing */}
                <AnimatePresence>
                  {isPlaying && (
                    <motion.span
                      initial={{ scale: 0, y: 10 }}
                      animate={{ scale: 1.2, y: -15 }}
                      exit={{ scale: 0 }}
                      className="text-base text-rose-500 fill-rose-100 select-none absolute -top-4"
                    >
                      💖
                    </motion.span>
                  )}
                </AnimatePresence>

                {/* Main Kitten Avatar with dynamic animations */}
                <motion.div
                  className="text-5xl md:text-6xl filter drop-shadow-md"
                  animate={
                    isPouncing
                      ? { scale: [1, 1.3, 1], rotate: [0, -15, 15, 0] }
                      : isPlaying
                      ? { y: [-10, 0, -10, 0], rotate: [5, -5, 5, 0] }
                      : { y: [0, -3, 0] }
                  }
                  transition={
                    isPouncing || isPlaying
                      ? { duration: 0.6 }
                      : { repeat: Infinity, duration: 3 + Math.random() * 2, ease: 'easeInOut' }
                  }
                >
                  {kit.emoji}
                </motion.div>

                {/* Small named tag */}
                <span className="bg-white/80 border border-rose-100 text-[8px] md:text-[9px] font-bold text-rose-950 px-1.5 py-0.5 rounded-full shadow-xs mt-0.5 whitespace-nowrap">
                  {kit.name}
                </span>
              </motion.div>
            );
          })}

          {/* Decorative Flowers */}
          <div className="absolute bottom-4 left-6 pointer-events-none text-xl opacity-60">🌸</div>
          <div className="absolute bottom-6 right-8 pointer-events-none text-xl opacity-60">🌻</div>
          <div className="absolute top-1/2 left-10 pointer-events-none text-lg opacity-40">🌼</div>

        </div>

      </main>

      {/* Footer controls */}
      <footer className="relative z-10 max-w-4xl w-full mx-auto text-center py-2">
        <p className="text-xs font-bold text-rose-800/60">
          Tip: Click or tap anywhere in the green grass to throw a yarn. Watch the closest kitten run over to catch it!
        </p>
      </footer>
    </div>
  );
}
