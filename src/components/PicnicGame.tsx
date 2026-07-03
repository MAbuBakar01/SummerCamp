import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, RefreshCw, Star, Heart } from 'lucide-react';
import { playSound } from '../lib/sounds';

interface PicnicGameProps {
  onBack: () => void;
}

interface Snack {
  id: string;
  emoji: string;
  name: string;
  color: string;
}

const SNACKS: Snack[] = [
  { id: 'cookie', emoji: '🍪', name: 'Cookie', color: 'from-amber-200 to-amber-300' },
  { id: 'apple', emoji: '🍎', name: 'Apple', color: 'from-rose-200 to-rose-300' },
  { id: 'strawberry', emoji: '🍓', name: 'Strawberry', color: 'from-pink-200 to-pink-300' },
  { id: 'cake', emoji: '🍰', name: 'Sweet Cake', color: 'from-fuchsia-200 to-fuchsia-300' },
  { id: 'banana', emoji: '🍌', name: 'Banana', color: 'from-yellow-200 to-yellow-300' },
  { id: 'watermelon', emoji: '🍉', name: 'Watermelon', color: 'from-emerald-200 to-emerald-300' },
];

export default function PicnicGame({ onBack }: PicnicGameProps) {
  const [fedCount, setFedCount] = useState(0);
  const [teddyState, setTeddyState] = useState<'idle' | 'chewing' | 'happy'>('idle');
  const [bubbleText, setBubbleText] = useState("Hi! I'm Barnaby. I'm so hungry for our picnic! Can you feed me a sweet treat?");
  const [hearts, setHearts] = useState<{ id: number; x: number; y: number }[]>([]);
  const [currentWanted, setCurrentWanted] = useState<string>("sweet treat");

  // Choose a random snack Barnaby wants next
  const requestNewSnack = () => {
    const randomSnack = SNACKS[Math.floor(Math.random() * SNACKS.length)];
    setCurrentWanted(randomSnack.name);
    const phrases = [
      `Mmm, that was delicious! Can I have a yummy ${randomSnack.name} next?`,
      `Ooh, my tummy loved that! Could I please try a ${randomSnack.name}?`,
      `Delicious! A ${randomSnack.name} would make me dance with joy!`,
      `So good! Let's eat a juicy ${randomSnack.name} next!`,
    ];
    setBubbleText(phrases[Math.floor(Math.random() * phrases.length)]);
  };

  const handleFeed = (snack: Snack) => {
    if (teddyState === 'chewing') return;

    // Crunch sound & chew state
    playSound.crunch();
    setTeddyState('chewing');
    setFedCount(prev => prev + 1);

    // Add floating hearts/stars around teddy
    const newHearts = Array.from({ length: 4 }).map((_, i) => ({
      id: Date.now() + i,
      x: Math.random() * 120 - 60, // scatter horizontally
      y: Math.random() * -100 - 40, // float upwards
    }));
    setHearts(prev => [...prev, ...newHearts]);

    // Check if it's what he wanted
    const isWanted = currentWanted === "sweet treat" || snack.name === currentWanted;

    setTimeout(() => {
      setTeddyState('happy');
      if (isWanted) {
        playSound.win();
        setBubbleText(`YUM! A ${snack.name} is exactly what I wanted! Thank you! 💖`);
      } else {
        setBubbleText(`Munch munch! This ${snack.name} tastes amazing! Thank you!`);
      }

      // Cleanup hearts
      setTimeout(() => {
        setHearts([]);
      }, 1500);

      // Revert to idle after happiness and request new snack
      setTimeout(() => {
        setTeddyState('idle');
        requestNewSnack();
      }, 2500);

    }, 1200);
  };

  const resetGame = () => {
    setFedCount(0);
    setTeddyState('idle');
    setBubbleText("Let's start our picnic again! What snack shall we feed Barnaby first?");
    setCurrentWanted("sweet treat");
    playSound.chime(392);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-orange-100 p-6 flex flex-col justify-between select-none relative">
      
      {/* Decorative picnic blanket background style */}
      <div className="absolute inset-0 bg-[radial-gradient(#fed7aa_1.5px,transparent_1.5px)] [background-size:24px_24px] opacity-40 pointer-events-none"></div>

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between max-w-4xl w-full mx-auto">
        <button
          onClick={onBack}
          className="bg-white/90 hover:bg-white border-2 border-amber-200 text-amber-800 font-display font-bold py-2 px-4 rounded-xl shadow-sm flex items-center gap-2 cursor-pointer transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Map</span>
        </button>

        <div className="flex items-center gap-2 bg-white/95 border-2 border-amber-200 rounded-full px-4 py-1.5 shadow-sm text-sm font-bold text-amber-900">
          <Star className="w-4 h-4 text-amber-500 fill-amber-500 animate-pulse" />
          <span>Barnaby Fed: {fedCount} times</span>
        </div>
      </header>

      {/* Picnic Meadow Area */}
      <main className="flex-1 max-w-4xl w-full mx-auto flex flex-col items-center justify-center my-6 relative">
        
        {/* Storybook Bubble Talk */}
        <div className="relative mb-6 max-w-md bg-white border-3 border-amber-300 rounded-2xl p-4 shadow-md text-center">
          <div className="absolute bottom-[-14px] left-1/2 -translate-x-1/2 w-0 h-0 border-l-12 border-l-transparent border-r-12 border-r-transparent border-t-12 border-t-white"></div>
          <div className="absolute bottom-[-18px] left-1/2 -translate-x-1/2 w-0 h-0 border-l-14 border-l-transparent border-r-14 border-r-transparent border-t-14 border-t-amber-300 -z-10"></div>
          
          <p className="text-sm font-bold text-indigo-950 leading-relaxed font-sans">
            {bubbleText}
          </p>
          {currentWanted !== "sweet treat" && teddyState === 'idle' && (
            <div className="mt-2 text-xs font-extrabold text-pink-600 bg-pink-50 border border-pink-100 rounded-full px-3 py-1 inline-flex items-center gap-1">
              <span>Next Wanted: {currentWanted}</span>
            </div>
          )}
        </div>

        {/* Barnaby the Teddy Bear Container */}
        <div className="relative w-72 h-72 md:w-80 md:h-80 flex items-center justify-center">
          
          {/* Heart & Star particles floating on feed */}
          <AnimatePresence>
            {hearts.map((h) => (
              <motion.div
                key={h.id}
                initial={{ x: 0, y: 0, scale: 0.5, opacity: 1 }}
                animate={{ x: h.x, y: h.y, scale: 1.5, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.4, ease: "easeOut" }}
                className="absolute z-30 pointer-events-none text-red-500"
              >
                {h.id % 2 === 0 ? <Heart className="w-6 h-6 fill-red-500" /> : <Star className="w-6 h-6 fill-yellow-400 text-yellow-400" />}
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Teddy Body Graphic using animated HTML shapes */}
          <motion.div
            className="w-full h-full flex flex-col items-center justify-center relative cursor-pointer"
            animate={
              teddyState === 'chewing' 
                ? { y: [0, -10, 0, -10, 0], scale: [1, 1.05, 1, 1.05, 1] } 
                : teddyState === 'happy'
                ? { rotate: [0, -8, 8, -8, 8, 0], scale: 1.1 }
                : { y: [0, -4, 0] }
            }
            transition={
              teddyState === 'chewing'
                ? { duration: 1.2, ease: "easeInOut" }
                : teddyState === 'happy'
                ? { duration: 1.5 }
                : { repeat: Infinity, duration: 3.5, ease: "easeInOut" }
            }
          >
            {/* Big Bear Ears */}
            <div className="absolute top-8 left-10 w-16 h-16 rounded-full bg-amber-700 border-4 border-amber-900 flex items-center justify-center shadow-inner">
              <div className="w-8 h-8 rounded-full bg-amber-200"></div>
            </div>
            <div className="absolute top-8 right-10 w-16 h-16 rounded-full bg-amber-700 border-4 border-amber-900 flex items-center justify-center shadow-inner">
              <div className="w-8 h-8 rounded-full bg-amber-200"></div>
            </div>

            {/* Bear Head */}
            <div className="w-56 h-52 rounded-[100px] bg-amber-600 border-5 border-amber-800 flex flex-col items-center justify-center relative shadow-md">
              
              {/* Cute Eyes */}
              <div className="absolute top-16 left-12 flex flex-col items-center">
                <motion.div 
                  className="w-6 h-6 rounded-full bg-amber-950 flex items-center justify-center relative"
                  animate={teddyState === 'happy' ? { scaleY: 0.2, scaleX: 1.1 } : {}}
                >
                  {teddyState !== 'happy' && <div className="absolute top-1 left-1 w-2 h-2 rounded-full bg-white"></div>}
                </motion.div>
                <span className="text-xs font-bold text-amber-900/60 mt-1 select-none">👁️</span>
              </div>

              <div className="absolute top-16 right-12 flex flex-col items-center">
                <motion.div 
                  className="w-6 h-6 rounded-full bg-amber-950 flex items-center justify-center relative"
                  animate={teddyState === 'happy' ? { scaleY: 0.2, scaleX: 1.1 } : {}}
                >
                  {teddyState !== 'happy' && <div className="absolute top-1 left-1 w-2 h-2 rounded-full bg-white"></div>}
                </motion.div>
                <span className="text-xs font-bold text-amber-900/60 mt-1 select-none">👁️</span>
              </div>

              {/* Cute Rosy Cheeks */}
              <div className="absolute top-24 left-6 w-8 h-5 rounded-full bg-pink-400/40 blur-xs"></div>
              <div className="absolute top-24 right-6 w-8 h-5 rounded-full bg-pink-400/40 blur-xs"></div>

              {/* Muzzle */}
              <div className="w-32 h-24 rounded-[50px] bg-amber-100 border-3 border-amber-800/40 mt-16 flex flex-col items-center justify-start pt-3 relative shadow-inner">
                {/* Triangular Nose */}
                <div className="w-8 h-5 bg-amber-950 rounded-b-xl relative">
                  <div className="absolute top-0.5 left-1 w-2 h-1 bg-white/40 rounded-full"></div>
                </div>

                {/* Mouth state based on feeding */}
                {teddyState === 'idle' && (
                  <div className="w-10 h-6 border-b-4 border-amber-950 rounded-b-full mt-2"></div>
                )}
                {teddyState === 'chewing' && (
                  <motion.div 
                    className="w-8 h-8 bg-amber-950 rounded-full mt-2"
                    animate={{ scaleY: [0.2, 1, 0.2, 1, 0.2] }}
                    transition={{ repeat: Infinity, duration: 0.3 }}
                  ></motion.div>
                )}
                {teddyState === 'happy' && (
                  <div className="w-14 h-10 bg-rose-500 border-2 border-amber-950 rounded-b-[40px] mt-1 flex items-end justify-center pb-1 overflow-hidden">
                    <div className="w-8 h-4 bg-pink-300 rounded-t-full"></div>
                  </div>
                )}
              </div>
            </div>

            {/* Bear Belly/Body */}
            <div className="w-48 h-20 bg-amber-600 border-x-5 border-b-5 border-amber-800 rounded-b-3xl -mt-4 shadow-sm z-[-1]"></div>
          </motion.div>

        </div>
      </main>

      {/* Plate of Snacks for kids to select and tap */}
      <footer className="relative z-10 max-w-4xl w-full mx-auto bg-white/95 border-3 border-amber-200 rounded-3xl p-5 shadow-lg flex flex-col items-center gap-4">
        <div>
          <h2 className="text-lg font-display font-bold text-amber-950 text-center">
            Tap a picnic snack to feed Barnaby! 🧺
          </h2>
          <p className="text-xs text-amber-800/80 text-center font-sans">
            Give Barnaby his favorite treats. Watch him chew and happy dance!
          </p>
        </div>

        {/* Snack items list */}
        <div className="grid grid-cols-3 md:grid-cols-6 gap-3 w-full">
          {SNACKS.map((snack) => {
            const isWanted = snack.name === currentWanted;
            return (
              <motion.button
                key={snack.id}
                whileHover={{ scale: 1.1, y: -4 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => handleFeed(snack)}
                disabled={teddyState === 'chewing'}
                className={`relative bg-gradient-to-br ${snack.color} border-2 border-amber-300/60 rounded-2xl p-3 flex flex-col items-center justify-center gap-1 shadow-sm hover:shadow-md transition-all cursor-pointer ${
                  teddyState === 'chewing' ? 'opacity-50 cursor-not-allowed' : ''
                } ${isWanted ? 'ring-3 ring-pink-400 animate-pulse' : ''}`}
              >
                {/* Floating Ribbon for Next Wanted */}
                {isWanted && teddyState === 'idle' && (
                  <span className="absolute -top-2.5 -right-1 bg-pink-500 text-white text-[8px] font-extrabold px-1.5 py-0.5 rounded-full shadow-sm uppercase">
                    Pick Me!
                  </span>
                )}
                
                <span className="text-3xl md:text-4xl">{snack.emoji}</span>
                <span className="text-xs font-bold text-amber-950/90">{snack.name}</span>
              </motion.button>
            );
          })}
        </div>

        {/* Reset / Clean up picnic button */}
        <button
          onClick={resetGame}
          className="bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-800 text-xs font-bold px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Reset Picnic</span>
        </button>
      </footer>
    </div>
  );
}
