import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Music, BookOpen, CircleHelp, ArrowRight } from 'lucide-react';
import { Character, ActiveScreen } from '../types';
import { CHARACTERS } from '../lib/characters';
import { playSound } from '../lib/sounds';

interface MapScreenProps {
  onSelectCharacter: (char: Character) => void;
  onNavigate: (screen: ActiveScreen) => void;
}

export default function MapScreen({ onSelectCharacter, onNavigate }: MapScreenProps) {
  const [selectedPin, setSelectedPin] = useState<Character | null>(null);
  const [bubbleText, setBubbleText] = useState("Tap any animal on the map to play with them!");

  // Rotate greeting bubbles for a lively magical feel
  useEffect(() => {
    const greetings = [
      "Welcome to the Joyful World! 🌟",
      "Barnaby is hungry! Want to feed him some cookies? 🧸",
      "Celeste's magic horn is painting a beautiful rainbow! 🦄",
      "Help Floppy fly his magical kites! 🐰",
      "Pip wants to blow colorful starlight bubbles! 🐘",
      "Tap Rexy to test your memory matching skills! 🦕",
      "Let's write a fairytale together with Rory & Roxy! 🦁",
      "Play a lovely bamboo xylophone song with Momo! 🐼"
    ];
    let index = 0;
    const interval = setInterval(() => {
      index = (index + 1) % greetings.length;
      setBubbleText(greetings[index]);
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  const handlePinClick = (char: Character) => {
    playSound.chime(523.25, 'sine'); // C5 chime
    setSelectedPin(char);
    setBubbleText(`You found ${char.name} the ${char.species}! ✨`);
  };

  const handleLaunchActivity = (char: Character) => {
    playSound.sparkle();
    onSelectCharacter(char);
    
    // Route to corresponding activity screen
    if (char.id === 'teddy') onNavigate('picnic');
    else if (char.id === 'bunny') onNavigate('blocks');
    else if (char.id === 'lion') onNavigate('story');
    else if (char.id === 'fox') onNavigate('riddles');
    else if (char.id === 'elephant') onNavigate('bubbles');
    else if (char.id === 'dinosaur') onNavigate('match');
    else if (char.id === 'unicorn') onNavigate('paint');
    else if (char.id === 'panda') onNavigate('xylophone');
    else if (char.id === 'dragon') onNavigate('sparkler');
    else if (char.id === 'birds') onNavigate('choir');
    else if (char.id === 'kittens') onNavigate('kittens');
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-sky-100 to-indigo-100 overflow-hidden flex flex-col select-none">
      
      {/* Decorative Floating Background Clouds */}
      <div className="absolute top-8 left-12 w-32 h-16 bg-white/60 rounded-full blur-md animate-pulse"></div>
      <div className="absolute top-24 right-20 w-44 h-20 bg-white/50 rounded-full blur-md animate-pulse delay-1000"></div>
      
      {/* Upper Whimsical Header */}
      <header className="relative z-10 w-full max-w-5xl mx-auto px-6 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-yellow-300 to-pink-400 flex items-center justify-center border-3 border-white shadow-md animate-bounce">
            <span className="text-3xl">🌈</span>
          </div>
          <div>
            <h1 className="text-4xl md:text-5xl font-display font-bold text-indigo-900 tracking-wide text-stroke select-none">
              Joyful World
            </h1>
            <p className="text-sm font-medium text-indigo-700/80 tracking-wide font-sans mt-0.5">
              Kids' Magical Fairytale Playroom
            </p>
          </div>
        </div>

        {/* Tutorial / Help Box */}
        <motion.div 
          className="bg-white/95 border-2 border-indigo-200 rounded-2xl px-5 py-3 shadow-sm max-w-sm flex items-center gap-3"
          animate={{ scale: [1, 1.02, 1] }}
          transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
        >
          <Sparkles className="text-amber-400 w-6 h-6 shrink-0 animate-spin" style={{ animationDuration: '6s' }} />
          <div className="text-xs font-semibold text-indigo-950">
            {bubbleText}
          </div>
        </motion.div>
      </header>

      {/* Main Map Stage */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6 relative flex items-center justify-center">
        <div className="relative w-full aspect-[16/9] max-h-[75vh] rounded-3xl overflow-hidden border-6 border-white shadow-2xl bg-sky-200">
          
          {/* Hand-painted Masterpiece Artwork Background */}
          <img 
            src="/src/assets/images/joyful_world_masterpiece_1782975709840.jpg"
            alt="Joyful World Magical Fairytale Masterpiece"
            className="w-full h-full object-cover select-none"
            referrerPolicy="no-referrer"
          />

          {/* Interactive Sparkle Overlay and Vignette */}
          <div className="absolute inset-0 bg-gradient-to-t from-indigo-900/15 via-transparent to-sky-300/10 pointer-events-none"></div>

          {/* Character Interactive Pins */}
          {CHARACTERS.map((char) => {
            const isSelected = selectedPin?.id === char.id;
            return (
              <div
                key={char.id}
                className="absolute transition-transform"
                style={{
                  left: `${char.mapCoords.x}%`,
                  top: `${char.mapCoords.y}%`,
                  transform: 'translate(-50%, -50%)',
                }}
              >
                {/* Ping animation effect on active hotspots */}
                <div className="absolute -inset-4 rounded-full bg-white/20 animate-ping pointer-events-none"></div>

                <motion.button
                  whileHover={{ scale: 1.25, zIndex: 30 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => handlePinClick(char)}
                  className={`relative z-20 w-12 h-12 md:w-16 md:h-16 rounded-full ${char.color.split(' ')[0]} border-3 border-white shadow-xl flex items-center justify-center text-3xl md:text-4xl cursor-pointer transition-all duration-300 ${
                    isSelected ? 'ring-4 ring-pink-400 scale-120' : ''
                  }`}
                  id={`pin-${char.id}`}
                >
                  {char.emoji}
                  
                  {/* Small floating name banner */}
                  <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-white/95 border border-indigo-200 text-[10px] md:text-xs font-bold text-indigo-900 px-2 py-0.5 rounded-full whitespace-nowrap shadow-sm pointer-events-none">
                    {char.name}
                  </div>
                </motion.button>
              </div>
            );
          })}

          {/* Quick shortcuts drawer */}
          <div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
            <button 
              onClick={() => { playSound.sparkle(); onNavigate('story'); }} 
              className="bg-white/95 hover:bg-white border-2 border-indigo-100 p-2 rounded-xl shadow-md text-indigo-900 flex items-center gap-2 text-xs font-bold transition-all"
            >
              <BookOpen className="w-4 h-4 text-pink-500 animate-pulse" />
              <span>AI Storyteller</span>
            </button>
            <button 
              onClick={() => { playSound.chime(392); onNavigate('xylophone'); }} 
              className="bg-white/95 hover:bg-white border-2 border-indigo-100 p-2 rounded-xl shadow-md text-indigo-900 flex items-center gap-2 text-xs font-bold transition-all"
            >
              <Music className="w-4 h-4 text-teal-500" />
              <span>Bamboo Beats</span>
            </button>
          </div>
        </div>
      </main>

      {/* Pop-up Info Drawer for Selected Character */}
      <AnimatePresence>
        {selectedPin && (
          <motion.div
            initial={{ y: 150, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 150, opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 120 }}
            className="fixed bottom-0 inset-x-0 bg-white border-t-4 border-indigo-300 rounded-t-3xl shadow-[0_-10px_30px_rgba(0,0,0,0.1)] p-6 z-40 max-w-xl mx-auto"
          >
            <div className="flex items-start gap-5">
              {/* Massive Emoji Avatar */}
              <div className="w-20 h-20 rounded-2xl bg-indigo-50 border-2 border-indigo-100 flex items-center justify-center text-5xl shadow-inner shrink-0 relative">
                <span>{selectedPin.emoji}</span>
                <span className="absolute -bottom-2 -right-2 text-2xl animate-spin" style={{ animationDuration: '8s' }}>🌸</span>
              </div>

              {/* Character Details & Fun activities info */}
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-2xl font-display font-bold text-indigo-900">
                    {selectedPin.name}
                  </h3>
                  <span className="text-xs font-semibold bg-indigo-50 border border-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">
                    {selectedPin.species}
                  </span>
                </div>
                
                <p className="text-sm font-bold text-amber-600/90 italic mt-0.5">
                  "{selectedPin.tagline}"
                </p>

                <p className="text-xs text-indigo-950/70 mt-2 font-medium leading-relaxed">
                  {selectedPin.description}
                </p>

                {/* Buttons row */}
                <div className="flex gap-2.5 mt-4">
                  <button
                    onClick={() => handleLaunchActivity(selectedPin)}
                    className="flex-1 bg-gradient-to-r from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500 text-white font-display font-bold py-2.5 px-4 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 text-sm"
                  >
                    <span>Play {selectedPin.activityName}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setSelectedPin(null)}
                    className="bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 text-xs font-bold px-4 rounded-xl transition-all"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Footer Credit */}
      <footer className="py-4 text-center text-xs font-semibold text-indigo-900/40">
        Let your imagination run wild in the magical Joyful World! ✨ Created for Playtime & Bedtime stories
      </footer>
    </div>
  );
}
