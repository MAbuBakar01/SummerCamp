import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Music, Star, RefreshCw, Volume2, Award } from 'lucide-react';
import { playSound } from '../lib/sounds';

interface XylophoneGameProps {
  onBack: () => void;
}

interface XylophoneKey {
  note: string;
  name: string;
  frequency: number;
  color: string;
  emoji: string;
}

const KEYS: XylophoneKey[] = [
  { note: 'C', name: 'Do', frequency: 261.63, color: 'bg-rose-400 text-white border-rose-600 shadow-rose-500/50', emoji: '🍓' },
  { note: 'D', name: 'Re', frequency: 293.66, color: 'bg-orange-400 text-white border-orange-600 shadow-orange-500/50', emoji: '🍊' },
  { note: 'E', name: 'Mi', frequency: 329.63, color: 'bg-amber-400 text-amber-950 border-amber-600 shadow-amber-500/50', emoji: '🍌' },
  { note: 'F', name: 'Fa', frequency: 349.23, color: 'bg-emerald-400 text-white border-emerald-600 shadow-emerald-500/50', emoji: '🍏' },
  { note: 'G', name: 'Sol', frequency: 392.00, color: 'bg-teal-400 text-white border-teal-600 shadow-teal-500/50', emoji: '🫐' },
  { note: 'A', name: 'La', frequency: 440.00, color: 'bg-sky-400 text-white border-sky-600 shadow-sky-500/50', emoji: '🍇' },
  { note: 'B', name: 'Si', frequency: 493.88, color: 'bg-purple-400 text-white border-purple-600 shadow-purple-500/50', emoji: '🟣' },
  { note: 'C5', name: 'Do', frequency: 523.25, color: 'bg-pink-400 text-white border-pink-600 shadow-pink-500/50', emoji: '💖' },
];

interface Song {
  title: string;
  emoji: string;
  notes: string[]; // sequence of notes to tap
}

const SONGS: Song[] = [
  {
    title: "Twinkle Twinkle Little Star",
    emoji: "⭐",
    notes: ['C', 'C', 'G', 'G', 'A', 'A', 'G', 'F', 'F', 'E', 'E', 'D', 'D', 'C']
  },
  {
    title: "Mary Had a Little Lamb",
    emoji: "🐑",
    notes: ['E', 'D', 'C', 'D', 'E', 'E', 'E', 'D', 'D', 'D', 'E', 'G', 'G']
  },
  {
    title: "Row, Row, Row Your Boat",
    emoji: "🛶",
    notes: ['C', 'C', 'C', 'D', 'E', 'E', 'D', 'E', 'F', 'G']
  }
];

export default function XylophoneGame({ onBack }: XylophoneGameProps) {
  const [activeNote, setActiveNote] = useState<string | null>(null);
  const [notesList, setNotesList] = useState<{ id: number; char: string; x: number; y: number }[]>([]);
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [songStep, setSongStep] = useState(0);
  const [pandaAnimate, setPandaAnimate] = useState(false);
  const [birdAnimate, setBirdAnimate] = useState(false);

  // Periodic floating note cleanup
  useEffect(() => {
    if (notesList.length > 15) {
      setNotesList((prev) => prev.slice(5));
    }
  }, [notesList]);

  const handlePlayKey = (key: XylophoneKey) => {
    playSound.chime(key.frequency, 'triangle');
    setActiveNote(key.note);
    setPandaAnimate(true);
    setBirdAnimate(true);
    setTimeout(() => setActiveNote(null), 180);
    setTimeout(() => {
      setPandaAnimate(false);
      setBirdAnimate(false);
    }, 600);

    // Create a floating musical note particle
    const noteEmojis = ['🎵', '🎶', '✨', '🎈'];
    const newNote = {
      id: Date.now() + Math.random(),
      char: noteEmojis[Math.floor(Math.random() * noteEmojis.length)],
      x: Math.floor(Math.random() * 60) + 20, // percentage range
      y: 60
    };
    setNotesList((prev) => [...prev, newNote]);

    // Check if playing a song, advance step
    if (selectedSong) {
      const expectedNote = selectedSong.notes[songStep];
      if (key.note === expectedNote) {
        if (songStep + 1 >= selectedSong.notes.length) {
          // Song Completed!
          setTimeout(() => {
            playSound.win();
            setSelectedSong(null);
            setSongStep(0);
            alert(`💖 Wonderful! You played "${selectedSong.title}" beautifully!`);
          }, 300);
        } else {
          setSongStep((prev) => prev + 1);
        }
      } else {
        // Tapped wrong note, reset step or keep steady
        setSongStep(0);
      }
    }
  };

  const handleStartSong = (song: Song) => {
    setSelectedSong(song);
    setSongStep(0);
    playSound.sparkle();
  };

  const stopSong = () => {
    setSelectedSong(null);
    setSongStep(0);
    playSound.chime(261);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-teal-50 to-emerald-100 p-6 flex flex-col justify-between select-none relative overflow-hidden">
      
      {/* Bamboo background leaf style */}
      <div className="absolute inset-0 bg-[radial-gradient(#a7f3d0_1px,transparent_1px)] [background-size:24px_24px] opacity-40 pointer-events-none"></div>

      {/* Header */}
      <header className="relative z-10 flex flex-col md:flex-row items-center justify-between max-w-4xl w-full mx-auto gap-3">
        <button
          onClick={onBack}
          className="bg-white/90 hover:bg-white border-2 border-emerald-200 text-emerald-800 font-display font-bold py-2 px-4 rounded-xl shadow-sm flex items-center gap-2 cursor-pointer transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Map</span>
        </button>

        <div className="text-center">
          <h1 className="text-2xl font-display font-bold text-emerald-900 tracking-wide text-stroke">
            Momo's Bamboo Beats
          </h1>
          <p className="text-[10px] md:text-xs font-semibold text-emerald-700/80 mt-0.5">
            Play lovely melodies with Momo the Cute Panda!
          </p>
        </div>

        <div className="flex gap-2">
          {selectedSong ? (
            <button
              onClick={stopSong}
              className="bg-red-500 hover:bg-red-600 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-sm transition-all flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Stop Song</span>
            </button>
          ) : (
            <div className="bg-white/95 border-2 border-emerald-200 rounded-full px-4 py-1.5 shadow-sm text-xs font-bold text-emerald-900 flex items-center gap-1.5">
              <Music className="w-4 h-4 text-emerald-500 animate-spin" style={{ animationDuration: '8s' }} />
              <span>Tap blocks to compose!</span>
            </div>
          )}
        </div>
      </header>

      {/* Music Stage */}
      <main className="flex-1 max-w-4xl w-full mx-auto flex flex-col justify-center my-6 relative">
        
        {/* Floating notes particles renderer */}
        <AnimatePresence>
          {notesList.map((n) => (
            <motion.div
              key={n.id}
              initial={{ y: 150, x: `${n.x}%`, opacity: 1, scale: 0.5 }}
              animate={{ y: -200, x: `${n.x + (Math.random() * 20 - 10)}%`, opacity: 0, scale: 1.5, rotate: 360 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 3, ease: "easeOut" }}
              className="absolute z-10 pointer-events-none text-4xl select-none"
            >
              {n.char}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Nursery song book choice row */}
        {!selectedSong && (
          <div className="bg-white/80 border-2 border-emerald-100 rounded-2xl p-3 shadow-sm mb-6 max-w-2xl mx-auto w-full">
            <h3 className="text-xs font-bold text-emerald-800 text-center mb-2 flex items-center justify-center gap-1">
              📖 Play a popular song! Learn notes step-by-step:
            </h3>
            <div className="flex flex-wrap justify-center gap-2">
              {SONGS.map((song) => (
                <button
                  key={song.title}
                  onClick={() => handleStartSong(song)}
                  className="bg-white hover:bg-emerald-50 border border-emerald-200 text-emerald-950 px-3.5 py-1.5 rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5 cursor-pointer transition-all hover:scale-103"
                >
                  <span className="text-base">{song.emoji}</span>
                  <span>{song.title}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Song tutorial helper banner */}
        {selectedSong && (
          <div className="bg-white/95 border-3 border-pink-300 rounded-2xl p-4 shadow-md max-w-xl mx-auto w-full mb-6 text-center">
            <h3 className="text-sm font-extrabold text-pink-600 mb-1 flex items-center justify-center gap-1">
              <span>Playing: {selectedSong.title}</span>
              <span>{selectedSong.emoji}</span>
            </h3>
            
            {/* Song sequence display */}
            <div className="flex flex-wrap justify-center items-center gap-2 mt-2">
              {selectedSong.notes.map((note, index) => {
                const isCurrent = index === songStep;
                const isPast = index < songStep;
                return (
                  <span
                    key={index}
                    className={`text-xs font-extrabold w-7 h-7 rounded-full flex items-center justify-center border transition-all ${
                      isCurrent
                        ? 'bg-pink-500 text-white border-pink-600 scale-120 ring-2 ring-pink-300'
                        : isPast
                        ? 'bg-emerald-100 text-emerald-700 border-emerald-200 opacity-60'
                        : 'bg-indigo-50 text-indigo-800 border-indigo-200'
                    }`}
                  >
                    {note}
                  </span>
                );
              })}
            </div>

            <p className="text-[10px] md:text-xs text-indigo-900/70 font-semibold mt-3 animate-pulse">
              ★ Tap the highlighted keys on the bamboo blocks below!
            </p>
          </div>
        )}

        {/* Animal performance observers */}
        <div className="flex justify-between items-end px-6 mb-2 pointer-events-none select-none">
          {/* Momo the Cute Panda playing */}
          <div className="flex flex-col items-center">
            <span className="bg-white/85 text-[9px] font-bold text-emerald-950 px-2 py-0.5 rounded-full border border-emerald-100 mb-1 shadow-xs">
              Momo! 🎋
            </span>
            <motion.div
              className="text-4xl md:text-5xl"
              animate={pandaAnimate ? { y: [0, -15, 0], rotate: [-10, 10, 0] } : {}}
              transition={{ duration: 0.5 }}
            >
              🐼
            </motion.div>
          </div>

          {/* Melody birds chirping */}
          <div className="flex flex-col items-center">
            <span className="bg-white/85 text-[9px] font-bold text-emerald-950 px-2 py-0.5 rounded-full border border-emerald-100 mb-1 shadow-xs">
              Chirp! 🎵
            </span>
            <motion.div
              className="text-3xl md:text-4xl"
              animate={birdAnimate ? { y: [0, -20, 0], scale: [1, 1.25, 1] } : {}}
              transition={{ duration: 0.4 }}
            >
              🐦
            </motion.div>
          </div>
        </div>

        {/* Xylophone Instrument board */}
        <div className="bg-amber-950/20 border-6 border-amber-950/30 rounded-3xl p-4 md:p-6 shadow-xl flex items-end justify-between gap-1.5 md:gap-3 h-56 md:h-64 max-w-3xl mx-auto w-full relative">
          
          {/* Wooden framing support rails */}
          <div className="absolute top-8 left-2 right-2 h-4 bg-amber-950/20 rounded-full z-0"></div>
          <div className="absolute bottom-12 left-2 right-2 h-4 bg-amber-950/20 rounded-full z-0"></div>

          {/* Render individual keys with height grading */}
          {KEYS.map((key) => {
            const isSongTarget = selectedSong && selectedSong.notes[songStep] === key.note;
            const isTapped = activeNote === key.note;

            // Height scaling calculation (C4 is taller, C5 is shorter)
            const heightClass = key.note === 'C5' ? 'h-36' : key.note === 'B' ? 'h-38' : key.note === 'A' ? 'h-40' : key.note === 'G' ? 'h-42' : key.note === 'F' ? 'h-44' : key.note === 'E' ? 'h-46' : key.note === 'D' ? 'h-48' : 'h-50';

            return (
              <motion.button
                key={key.note}
                onClick={() => handlePlayKey(key)}
                className={`flex-1 flex flex-col justify-between items-center py-4 rounded-2xl border-b-6 shadow-md cursor-pointer transition-all relative z-10 select-none ${heightClass} ${key.color} ${
                  isSongTarget ? 'ring-4 ring-pink-500 ring-offset-2 animate-bounce' : ''
                } ${isTapped ? 'scale-95 translate-y-2 opacity-90' : ''}`}
                whileHover={{ scaleY: 1.03 }}
              >
                {/* Bamboo key screw joint */}
                <div className="w-2 h-2 rounded-full bg-black/20"></div>

                <div className="flex flex-col items-center">
                  <span className="text-base md:text-2xl mb-1">{key.emoji}</span>
                  <span className="text-xs md:text-sm font-extrabold tracking-wide uppercase">{key.note}</span>
                  <span className="text-[10px] opacity-80 font-bold">{key.name}</span>
                </div>

                <div className="w-2 h-2 rounded-full bg-black/20"></div>
              </motion.button>
            );
          })}
        </div>

      </main>

      {/* Footer controls instruction */}
      <footer className="relative z-10 text-center max-w-4xl w-full mx-auto py-2">
        <p className="text-xs font-bold text-emerald-800/60 flex items-center justify-center gap-1">
          <Volume2 className="w-4 h-4 text-emerald-600 animate-pulse" />
          <span>Tap keys slowly to hear individual chimes and make your animals sing!</span>
        </p>
      </footer>
    </div>
  );
}
