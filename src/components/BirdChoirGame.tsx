import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Music, Play, Disc, Star } from 'lucide-react';
import { playSound } from '../lib/sounds';

interface BirdChoirProps {
  onBack: () => void;
}

interface SongBird {
  id: string;
  emoji: string;
  name: string;
  color: string;
  note: string;
  frequency: number;
}

const BIRDS_CHOIR: SongBird[] = [
  { id: 'red', emoji: '🐦', name: 'Ruby', color: 'text-red-500 fill-red-100', note: 'C4', frequency: 261.63 },
  { id: 'yellow', emoji: '🐤', name: 'Sunny', color: 'text-yellow-400 fill-yellow-100', note: 'D4', frequency: 293.66 },
  { id: 'green', emoji: '🦜', name: 'Olive', color: 'text-emerald-500 fill-emerald-100', note: 'E4', frequency: 329.63 },
  { id: 'blue', emoji: '🦚', name: 'Indigo', color: 'text-sky-500 fill-sky-100', note: 'G4', frequency: 392.00 },
  { id: 'purple', emoji: '🦉', name: 'Violet', color: 'text-purple-500 fill-purple-100', note: 'A4', frequency: 440.00 },
];

const PRESET_SONGS = [
  {
    name: 'Twinkle Twinkle Little Star ⭐',
    notes: [261.63, 261.63, 392.00, 392.00, 440.00, 440.00, 392.00, 329.63, 329.63, 293.66, 293.66, 261.63],
    tempo: 500,
  },
  {
    name: 'Mary Had a Little Lamb 🐑',
    notes: [329.63, 293.66, 261.63, 293.66, 329.63, 329.63, 329.63, 293.66, 293.66, 293.66, 329.63, 329.63, 329.63],
    tempo: 450,
  },
];

export default function BirdChoirGame({ onBack }: BirdChoirProps) {
  const [activeBirdId, setActiveBirdId] = useState<string | null>(null);
  const [isPlayingSong, setIsPlayingSong] = useState(false);
  const [currentSongName, setCurrentSongName] = useState<string | null>(null);
  const [notesSpawn, setNotesSpawn] = useState<{ id: number; x: number; char: string }[]>([]);

  const handleSing = (bird: SongBird) => {
    setActiveBirdId(bird.id);
    playSound.chime(bird.frequency, 'sine');

    // Spawn floating music notes
    setNotesSpawn((prev) => [
      ...prev,
      {
        id: Date.now() + Math.random(),
        x: Math.random() * 80 + 10,
        char: ['🎵', '🎶', '♩', '♪'][Math.floor(Math.random() * 4)],
      },
    ]);

    // Revert animation
    setTimeout(() => {
      setActiveBirdId(null);
    }, 450);
  };

  // Play preset auto tune song
  const handlePlaySong = async (song: typeof PRESET_SONGS[0]) => {
    if (isPlayingSong) return;
    setIsPlayingSong(true);
    setCurrentSongName(song.name);

    for (let i = 0; i < song.notes.length; i++) {
      const freq = song.notes[i];
      // Find matching bird, if any, to light them up
      const bird = BIRDS_CHOIR.find((b) => Math.abs(b.frequency - freq) < 10) || BIRDS_CHOIR[i % BIRDS_CHOIR.length];
      
      setActiveBirdId(bird.id);
      playSound.chime(freq, 'sine');
      
      // Spawn floating note
      setNotesSpawn((prev) => [
        ...prev,
        {
          id: Date.now() + Math.random(),
          x: Math.random() * 80 + 10,
          char: '🎵',
        },
      ]);

      await new Promise((resolve) => setTimeout(resolve, song.tempo));
      setActiveBirdId(null);
      await new Promise((resolve) => setTimeout(resolve, 80));
    }

    setIsPlayingSong(false);
    setCurrentSongName(null);
    playSound.win();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 to-cyan-100 p-6 flex flex-col justify-between select-none relative overflow-hidden">
      
      {/* Decorative environment */}
      <div className="absolute inset-0 bg-[radial-gradient(#a5f3fc_1.5px,transparent_1.5px)] [background-size:28px_28px] opacity-45 pointer-events-none"></div>

      {/* Header */}
      <header className="relative z-10 flex flex-col md:flex-row items-center justify-between max-w-4xl w-full mx-auto gap-3">
        <button
          onClick={onBack}
          className="bg-white/90 hover:bg-white border-2 border-cyan-200 text-cyan-800 font-display font-bold py-2 px-4 rounded-xl shadow-sm flex items-center gap-2 cursor-pointer transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Map</span>
        </button>

        <div className="text-center">
          <h1 className="text-2xl font-display font-bold text-cyan-900 tracking-wide text-stroke">
            Melody Birds Choir
          </h1>
          <p className="text-xs font-semibold text-cyan-700/80 mt-0.5">
            Conduct your own fairytale chorus with color-coded forest songbirds! 🐦🎶
          </p>
        </div>

        <div className="bg-white border border-cyan-100 px-4 py-2 rounded-xl text-xs font-extrabold text-cyan-950 flex items-center gap-1.5 shadow-xs">
          <Music className="w-4 h-4 text-cyan-500 fill-cyan-50 animate-pulse" />
          <span>Tap birds or play songs</span>
        </div>
      </header>

      {/* Main Play Stage */}
      <main className="flex-1 max-w-3xl w-full mx-auto my-4 flex flex-col justify-center items-center relative gap-6">
        
        {/* Floating notes container */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
          <AnimatePresence>
            {notesSpawn.map((note) => (
              <motion.div
                key={note.id}
                initial={{ y: 250, opacity: 1, scale: 0.8 }}
                animate={{ y: 0, opacity: 0, scale: 1.5, rotate: [0, -30, 30, 0] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 2.2, ease: 'easeOut' }}
                className="absolute text-3xl font-bold select-none text-cyan-600/60"
                style={{ left: `${note.x}%` }}
              >
                {note.char}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Tree Branch with 5 Birds perched on it */}
        <div className="bg-gradient-to-b from-sky-200/40 via-sky-100/30 to-cyan-100/40 rounded-3xl border-4 border-white shadow-xl relative w-full h-80 flex flex-col justify-end p-6 overflow-hidden">
          
          {/* Main brown branch bar */}
          <div className="absolute bottom-16 inset-x-12 h-6 bg-amber-800 rounded-full border-b-4 border-amber-950 shadow-md z-0 flex items-center justify-between px-6">
            <span className="text-xs">🍃</span>
            <span className="text-xs">🍃</span>
            <span className="text-xs">🍃</span>
          </div>

          {/* Birds Row perched on the branch */}
          <div className="relative z-10 flex justify-around items-end w-full pb-16 h-full">
            {BIRDS_CHOIR.map((bird) => {
              const isActive = activeBirdId === bird.id;
              return (
                <div key={bird.id} className="flex flex-col items-center">
                  
                  {/* Music note visual cue if singing */}
                  <AnimatePresence>
                    {isActive && (
                      <motion.span
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: -20 }}
                        exit={{ opacity: 0 }}
                        className="text-base font-extrabold text-cyan-600 select-none"
                      >
                        🎶
                      </motion.span>
                    )}
                  </AnimatePresence>

                  <motion.button
                    onClick={() => handleSing(bird)}
                    disabled={isPlayingSong}
                    whileHover={{ scale: 1.2, y: -10 }}
                    whileTap={{ scale: 0.9 }}
                    animate={isActive ? { y: [-25, 0], scale: [1.25, 1], rotate: [0, -10, 10, 0] } : {}}
                    transition={{ duration: 0.4 }}
                    className={`text-6xl md:text-7xl p-3 filter drop-shadow-md select-none cursor-pointer focus:outline-hidden relative ${
                      isActive ? 'filter brightness-110 drop-shadow-[0_0_12px_rgba(34,211,238,0.5)]' : ''
                    }`}
                  >
                    {bird.emoji}
                  </motion.button>

                  <span className="bg-white/90 border border-cyan-100 text-[9px] font-black uppercase text-cyan-900 px-2 py-0.5 rounded-full mt-1">
                    {bird.name} ({bird.note})
                  </span>
                </div>
              );
            })}
          </div>

          {/* Cute forest details */}
          <div className="absolute top-4 left-4 pointer-events-none text-2xl">☀️</div>
          <div className="absolute top-6 right-6 pointer-events-none text-2xl animate-pulse">☁️</div>
        </div>

        {/* Prescription Nursery Rhymes panel */}
        <div className="bg-white/95 border-3 border-cyan-200 rounded-3xl p-5 shadow-lg w-full max-w-xl flex flex-col md:flex-row items-center justify-between gap-4 relative z-20">
          <div>
            <h3 className="text-xs font-black uppercase text-cyan-900 tracking-wider">
              💿 Auto-Choir Nursery Rhymes
            </h3>
            <p className="text-[10px] md:text-xs text-cyan-700 font-sans mt-0.5">
              {isPlayingSong
                ? `Playing: "${currentSongName}"... 🎶`
                : "Select a song to hear the fairytale birds sing the full melody in harmony!"}
            </p>
          </div>

          <div className="flex gap-2 w-full md:w-auto shrink-0">
            {PRESET_SONGS.map((song, i) => (
              <button
                key={i}
                disabled={isPlayingSong}
                onClick={() => handlePlaySong(song)}
                className="flex-1 md:flex-none bg-gradient-to-r from-cyan-400 to-sky-500 hover:from-cyan-500 hover:to-sky-600 disabled:opacity-40 disabled:cursor-not-allowed text-white font-display font-extrabold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{song.name.split(' ')[0]}</span>
              </button>
            ))}
          </div>
        </div>

      </main>

      {/* Footer controls */}
      <footer className="relative z-10 max-w-4xl w-full mx-auto text-center py-2">
        <p className="text-xs font-bold text-cyan-800/60">
          Tap each color-coded bird to compose your own sweet melodies. Practice hearing high and low sounds!
        </p>
      </footer>
    </div>
  );
}
