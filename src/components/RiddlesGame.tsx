import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Star, HelpCircle, Trophy, RefreshCw, CheckCircle2 } from 'lucide-react';
import { playSound } from '../lib/sounds';

interface RiddlesGameProps {
  onBack: () => void;
}

interface Riddle {
  id: number;
  question: string;
  hint: string;
  options: { emoji: string; text: string; isCorrect: boolean }[];
  celebrationEmoji: string;
}

const FAIRYTALE_RIDDLES: Riddle[] = [
  {
    id: 1,
    question: "I paint the sky with colorful stripes of pink, yellow, and blue after a rainy afternoon. What am I? ⛈️",
    hint: "I live atop Celeste's Peak and have seven beautiful colors!",
    options: [
      { emoji: '🌈', text: 'Rainbow', isCorrect: true },
      { emoji: '☁️', text: 'Cloud', isCorrect: false },
      { emoji: '⭐', text: 'Star', isCorrect: false },
    ],
    celebrationEmoji: '🌈✨🌈',
  },
  {
    id: 2,
    question: "I am a magical horse with a spiraling horn on my forehead, and I paint starry cloud art. Who am I? 🌸",
    hint: "My name is Celeste, and I love pink and purple stardust!",
    options: [
      { emoji: '🦁', text: 'Rory Lion', isCorrect: false },
      { emoji: '🦄', text: 'Celeste Unicorn', isCorrect: true },
      { emoji: '🐼', text: 'Momo Panda', isCorrect: false },
    ],
    celebrationEmoji: '🦄🌟🦄',
  },
  {
    id: 3,
    question: "I float in the cozy summer breeze like a soft piece of cotton candy. Birds fly right through me! What am I? 🕊️",
    hint: "I am soft, white, and look like a pillow in the sky.",
    options: [
      { emoji: '🌳', text: 'Garden Tree', isCorrect: false },
      { emoji: '🎈', text: 'Balloon', isCorrect: false },
      { emoji: '☁️', text: 'Soft Cloud', isCorrect: true },
    ],
    celebrationEmoji: '☁️🎈☁️',
  },
  {
    id: 4,
    question: "I have giant floppy ears, a long bendy trunk, and I love blowing sparkly starlight bubbles! Who am I? 💦",
    hint: "My name is Pip, and my color is lovely indigo-blue!",
    options: [
      { emoji: '🐘', text: 'Pip Elephant', isCorrect: true },
      { emoji: '🧸', text: 'Barnaby Bear', isCorrect: false },
      { emoji: '🦊', text: 'Roxy Fox', isCorrect: false },
    ],
    celebrationEmoji: '🐘💦🐘',
  },
  {
    id: 5,
    question: "I love sweet picnics, soft honey combs, and warm fuzzy bear hugs! Who am I? 🍯",
    hint: "My name is Barnaby, and I am a smiling brown teddy bear!",
    options: [
      { emoji: '🐱', text: 'Kitten', isCorrect: false },
      { emoji: '🧸', text: 'Barnaby Bear', isCorrect: true },
      { emoji: '🐦', text: 'Melody Bird', isCorrect: false },
    ],
    celebrationEmoji: '🧸🍪🧸',
  },
];

export default function RiddlesGame({ onBack }: RiddlesGameProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [starsWon, setStarsWon] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [roxyAnimate, setRoxyAnimate] = useState(false);
  const [resultMessage, setResultMessage] = useState<string | null>(null);

  const currentRiddle = FAIRYTALE_RIDDLES[currentIdx];

  const handleOptionClick = (optionIdx: number, isCorrect: boolean) => {
    if (selectedOption !== null) return; // Guard double clicks
    setSelectedOption(optionIdx);

    if (isCorrect) {
      playSound.win();
      setStarsWon((prev) => prev + 1);
      setRoxyAnimate(true);
      setResultMessage(`🎉 You got it! Roxy is hopping with joy!`);

      setTimeout(() => {
        setRoxyAnimate(false);
        setResultMessage(null);
        setSelectedOption(null);
        setShowHint(false);

        if (currentIdx < FAIRYTALE_RIDDLES.length - 1) {
          setCurrentIdx((prev) => prev + 1);
        } else {
          setIsCompleted(true);
        }
      }, 2500);

    } else {
      playSound.chime(180, 'sawtooth');
      setResultMessage(`❌ Oh, so close! Roxy says, "Let's try again!"`);
      setTimeout(() => {
        setResultMessage(null);
        setSelectedOption(null);
      }, 1800);
    }
  };

  const restartGame = () => {
    playSound.sparkle();
    setCurrentIdx(0);
    setStarsWon(0);
    setSelectedOption(null);
    setShowHint(false);
    setIsCompleted(false);
    setResultMessage(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50 to-red-100 p-6 flex flex-col justify-between select-none relative overflow-hidden">
      {/* Fall leaf background textures */}
      <div className="absolute inset-0 bg-[radial-gradient(#fecaca_1.5px,transparent_1.5px)] [background-size:24px_24px] opacity-40 pointer-events-none"></div>

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between max-w-4xl w-full mx-auto">
        <button
          onClick={onBack}
          className="bg-white/90 hover:bg-white border-2 border-red-200 text-red-800 font-display font-bold py-2 px-4 rounded-xl shadow-sm flex items-center gap-2 cursor-pointer transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Map</span>
        </button>

        <div className="bg-white/95 border-2 border-red-200 rounded-full px-4 py-1.5 shadow-sm text-xs font-bold text-red-900 flex items-center gap-1.5">
          <Star className="w-4 h-4 text-amber-500 fill-amber-100 animate-pulse" />
          <span>Stars: {starsWon} / {FAIRYTALE_RIDDLES.length}</span>
        </div>
      </header>

      {/* Main Play Stage */}
      <main className="flex-1 max-w-2xl w-full mx-auto my-6 flex flex-col justify-center items-center relative">
        <AnimatePresence mode="wait">
          {!isCompleted ? (
            <motion.div
              key={currentIdx}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white border-4 border-red-200 rounded-3xl p-6 md:p-8 shadow-xl w-full relative flex flex-col gap-6"
            >
              {/* Roxy the Fox banner */}
              <div className="flex items-center gap-4 bg-red-50 p-4 rounded-2xl border border-red-100">
                <motion.div
                  className="text-5xl md:text-6xl shrink-0"
                  animate={roxyAnimate ? { y: [-20, 0, -20, 0], rotate: [0, -10, 10, 0] } : { y: [0, -3, 0] }}
                  transition={{ duration: 0.6, repeat: roxyAnimate ? 3 : 0 }}
                >
                  🦊
                </motion.div>
                <div>
                  <h3 className="text-sm font-black uppercase text-red-600 tracking-wider">
                    Roxy's Fairytale Riddle #{currentRiddle.id}
                  </h3>
                  <p className="text-xs font-semibold text-red-950 mt-0.5">
                    "Can you solve my secret forest riddle? Pick the correct picture below!"
                  </p>
                </div>
              </div>

              {/* Question bubble */}
              <div className="bg-rose-50/50 rounded-2xl p-5 border border-rose-100 shadow-inner">
                <p className="text-base md:text-lg font-bold text-indigo-950 leading-relaxed text-center">
                  {currentRiddle.question}
                </p>
              </div>

              {/* Feedback messages */}
              {resultMessage && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`text-center py-2 px-4 rounded-xl text-xs font-extrabold shadow-xs ${
                    resultMessage.includes('❌') ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-800'
                  }`}
                >
                  {resultMessage}
                </motion.div>
              )}

              {/* Riddle Options buttons */}
              <div className="grid grid-cols-3 gap-3">
                {currentRiddle.options.map((option, idx) => {
                  const isSelected = selectedOption === idx;
                  return (
                    <button
                      key={idx}
                      disabled={selectedOption !== null}
                      onClick={() => handleOptionClick(idx, option.isCorrect)}
                      className={`py-5 px-3 rounded-2xl border-3 flex flex-col items-center justify-center cursor-pointer transition-all ${
                        isSelected
                          ? option.isCorrect
                            ? 'bg-emerald-100 border-emerald-400 text-emerald-950 scale-105'
                            : 'bg-red-100 border-red-400 text-red-950'
                          : 'bg-white hover:bg-rose-50/50 border-rose-100 text-indigo-950'
                      }`}
                    >
                      <span className="text-4xl md:text-5xl block animate-pulse">{option.emoji}</span>
                      <span className="text-[10px] md:text-xs font-extrabold mt-2 text-center truncate w-full">
                        {option.text}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Hint button */}
              <div className="flex flex-col items-center gap-2 border-t border-rose-100 pt-4">
                {!showHint ? (
                  <button
                    onClick={() => { playSound.chime(329); setShowHint(true); }}
                    className="text-xs font-extrabold text-red-600 hover:underline flex items-center gap-1.5 cursor-pointer"
                  >
                    <HelpCircle className="w-4 h-4" />
                    <span>Need a secret hint from Roxy?</span>
                  </button>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="bg-amber-50 text-amber-900 border border-amber-200 text-xs font-bold px-4 py-2.5 rounded-xl text-center max-w-md"
                  >
                    💡 Roxy whispers: <i>"{currentRiddle.hint}"</i>
                  </motion.div>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="victory"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white border-4 border-red-300 rounded-3xl p-8 shadow-xl text-center max-w-md w-full relative z-20"
            >
              {/* Sparkles celebration */}
              <span className="text-6xl block mb-2 animate-bounce">🥇✨🦊</span>
              
              <h2 className="text-3xl font-display font-bold text-red-950 flex items-center justify-center gap-1">
                <Trophy className="w-8 h-8 text-yellow-400 fill-yellow-100" />
                <span>Riddle Master!</span>
              </h2>
              
              <p className="text-sm font-semibold text-red-700 mt-2 font-sans">
                You successfully solved all of Roxy's forest riddles and found all <b>{starsWon} star badges</b>! Roxy is very proud of your clever brainpower!
              </p>

              {/* Celebrating Roxy */}
              <div className="text-6xl my-6 animate-pulse">
                🦊🌟🦊
              </div>

              <button
                onClick={restartGame}
                className="w-full bg-gradient-to-r from-red-400 to-rose-500 hover:from-red-500 hover:to-rose-600 text-white font-display font-bold py-3.5 px-6 rounded-2xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer text-sm"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Play Again!</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer controls */}
      <footer className="relative z-10 text-center max-w-4xl w-full mx-auto py-2">
        <p className="text-xs font-bold text-red-800/60">
          Listen to the descriptions carefully and match them with the correct pictures to learn about nature!
        </p>
      </footer>
    </div>
  );
}
