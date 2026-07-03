import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, RefreshCw, Star, Trophy } from 'lucide-react';
import { playSound } from '../lib/sounds';

interface MatchGameProps {
  onBack: () => void;
}

interface Card {
  id: number;
  emoji: string;
  name: string;
  isFlipped: boolean;
  isMatched: boolean;
  color: string;
}

const MEMORY_FRIENDS = [
  { emoji: '🧸', name: 'Barnaby', color: 'bg-amber-100 border-amber-300' },
  { emoji: '🐰', name: 'Floppy', color: 'bg-sky-100 border-sky-300' },
  { emoji: '🦁', name: 'Rory', color: 'bg-orange-100 border-orange-300' },
  { emoji: '🐘', name: 'Pip', color: 'bg-indigo-100 border-indigo-300' },
  { emoji: '🦄', name: 'Celeste', color: 'bg-purple-100 border-purple-300' },
  { emoji: '🐼', name: 'Momo', color: 'bg-teal-100 border-teal-300' },
];

export default function MatchGame({ onBack }: MatchGameProps) {
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [isVictory, setIsVictory] = useState(false);
  const [rexyAnimate, setRexyAnimate] = useState(false);

  // Initialize cards on mount
  useEffect(() => {
    initializeCards();
  }, []);

  const initializeCards = () => {
    // Duplicate memory friends to make pairs
    const deck = [...MEMORY_FRIENDS, ...MEMORY_FRIENDS]
      .map((friend, idx) => ({
        id: idx,
        emoji: friend.emoji,
        name: friend.name,
        isFlipped: false,
        isMatched: false,
        color: friend.color
      }))
      // Shuffle the deck
      .sort(() => Math.random() - 0.5);

    setCards(deck);
    setFlippedIndices([]);
    setMoves(0);
    setIsVictory(false);
    setRexyAnimate(false);
  };

  const handleCardClick = (clickedIdx: number) => {
    // Guard constraints
    if (cards[clickedIdx].isFlipped || cards[clickedIdx].isMatched || flippedIndices.length >= 2) {
      return;
    }

    // Flap sound
    playSound.flutter();

    // Flip card up
    const updatedCards = [...cards];
    updatedCards[clickedIdx].isFlipped = true;
    setCards(updatedCards);

    const newFlipped = [...flippedIndices, clickedIdx];
    setFlippedIndices(newFlipped);

    // If we have two cards flipped, check for a match
    if (newFlipped.length === 2) {
      setMoves((prev) => prev + 1);
      const [firstIdx, secondIdx] = newFlipped;

      if (cards[firstIdx].name === cards[secondIdx].name) {
        // MATCH found!
        setTimeout(() => {
          playSound.pop();
          setRexyAnimate(true);
          
          const matchedDeck = [...cards];
          matchedDeck[firstIdx].isMatched = true;
          matchedDeck[secondIdx].isMatched = true;
          setCards(matchedDeck);
          setFlippedIndices([]);
          
          setTimeout(() => setRexyAnimate(false), 800);

          // Check if all are matched
          if (matchedDeck.every((c) => c.isMatched)) {
            setTimeout(() => {
              playSound.win();
              setIsVictory(true);
            }, 500);
          }
        }, 500);

      } else {
        // MISMATCH, flip them back down after brief delay
        setTimeout(() => {
          playSound.chime(180, 'sawtooth'); // low flat noise
          const flippedDownDeck = [...cards];
          flippedDownDeck[firstIdx].isFlipped = false;
          flippedDownDeck[secondIdx].isFlipped = false;
          setCards(flippedDownDeck);
          setFlippedIndices([]);
        }, 1200);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-green-100 p-6 flex flex-col justify-between select-none relative overflow-hidden">
      
      {/* Decorative leaf shapes */}
      <div className="absolute inset-0 bg-[radial-gradient(#86efac_1.5px,transparent_1.5px)] [background-size:28px_28px] opacity-45 pointer-events-none"></div>

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between max-w-4xl w-full mx-auto">
        <button
          onClick={onBack}
          className="bg-white/90 hover:bg-white border-2 border-emerald-200 text-emerald-800 font-display font-bold py-2 px-4 rounded-xl shadow-sm flex items-center gap-2 cursor-pointer transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Map</span>
        </button>

        <div className="flex gap-2">
          <div className="bg-white/95 border-2 border-emerald-200 rounded-full px-4 py-1.5 shadow-sm text-xs font-bold text-emerald-900 flex items-center gap-1.5">
            <Star className="w-4 h-4 text-emerald-500 fill-emerald-100 animate-spin" style={{ animationDuration: '6s' }} />
            <span>Flips: {moves}</span>
          </div>
        </div>
      </header>

      {/* Play Stage */}
      <main className="flex-1 max-w-2xl w-full mx-auto my-6 flex flex-col justify-center items-center relative">
        
        {/* Memory Grid */}
        {!isVictory && (
          <div className="grid grid-cols-3 md:grid-cols-4 gap-3.5 w-full">
            {cards.map((card, idx) => {
              const isRevealed = card.isFlipped || card.isMatched;

              return (
                <motion.button
                  key={card.id}
                  onClick={() => handleCardClick(idx)}
                  className={`aspect-square rounded-2xl border-3 flex items-center justify-center text-3xl md:text-5xl cursor-pointer shadow-md select-none relative overflow-hidden h-24 md:h-32 w-full transition-all duration-300 ${
                    isRevealed
                      ? `${card.color} border-white bg-gradient-to-br`
                      : 'bg-emerald-600 border-emerald-700 hover:bg-emerald-500 shadow-[inset_0_-4px_8px_rgba(0,0,0,0.2)]'
                  }`}
                  whileHover={!isRevealed ? { scale: 1.05 } : {}}
                  whileTap={{ scale: 0.92 }}
                >
                  <AnimatePresence mode="wait">
                    {isRevealed ? (
                      <motion.span
                        key="front"
                        initial={{ rotateY: -90, opacity: 0 }}
                        animate={{ rotateY: 0, opacity: 1 }}
                        exit={{ rotateY: 90, opacity: 0 }}
                        className="font-sans select-none"
                      >
                        {card.emoji}
                      </motion.span>
                    ) : (
                      <motion.span
                        key="back"
                        initial={{ rotateY: 90, opacity: 0 }}
                        animate={{ rotateY: 0, opacity: 1 }}
                        exit={{ rotateY: -90, opacity: 0 }}
                        className="text-white text-2xl font-display font-extrabold text-stroke select-none"
                      >
                        ❓
                      </motion.span>
                    )}
                  </AnimatePresence>

                  {/* Little matched check indicator */}
                  {card.isMatched && (
                    <span className="absolute bottom-1 right-2 text-xs font-black text-emerald-600 select-none">
                      matched! ⭐
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>
        )}

        {/* Victory Celebration Overlay */}
        {isVictory && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white border-4 border-emerald-300 rounded-3xl p-8 shadow-xl text-center max-w-md w-full relative z-20"
          >
            {/* Balloons emoji */}
            <span className="text-6xl block mb-2 animate-bounce">🎈✨🎉</span>
            
            <h2 className="text-3xl font-display font-bold text-emerald-900 flex items-center justify-center gap-1">
              <Trophy className="w-8 h-8 text-yellow-400 fill-yellow-100" />
              <span>Great Job!</span>
            </h2>
            
            <p className="text-sm font-semibold text-emerald-700 mt-2 font-sans">
              You matched all of the fairytale friends in only <b>{moves} flips</b>! Rexy the Dinosaur is dancing with joy!
            </p>

            {/* Rexy dancing */}
            <div className="text-6xl my-6 animate-bounce" style={{ animationDuration: '1.2s' }}>
              🦕🦖
            </div>

            <button
              onClick={initializeCards}
              className="w-full bg-gradient-to-r from-emerald-400 to-green-500 hover:from-emerald-500 hover:to-green-600 text-white font-display font-bold py-3.5 px-6 rounded-2xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer text-sm"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Play Again!</span>
            </button>
          </motion.div>
        )}

        {/* Host Rexy cheering in matching screen bottom */}
        {!isVictory && (
          <div className="mt-8 flex items-center gap-3 bg-white/70 border border-emerald-200 p-3 rounded-2xl pointer-events-none select-none">
            <motion.div
              className="text-4xl"
              animate={rexyAnimate ? { y: [-15, 0, -15, 0], scale: [1, 1.2, 1] } : {}}
              transition={{ duration: 0.6 }}
            >
              🦕
            </motion.div>
            <div className="text-xs font-semibold text-emerald-950">
              Rexy: "Yay! Let's match. Can you find where Momo is?" 🐼
            </div>
          </div>
        )}

      </main>

      {/* Footer control */}
      <footer className="relative z-10 text-center max-w-4xl w-full mx-auto py-2">
        <p className="text-xs font-bold text-emerald-800/60">
          Flip cards to discover animal pairs and exercise your brainpower!
        </p>
      </footer>
    </div>
  );
}
