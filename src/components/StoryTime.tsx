import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, BookOpen, Sparkles, Wand2, Star, CheckCircle2, ChevronRight, ChevronLeft, RefreshCw, PenTool } from 'lucide-react';
import { Character, StoryPage } from '../types';
import { CHARACTERS } from '../lib/characters';
import { playSound } from '../lib/sounds';

interface StoryTimeProps {
  onBack: () => void;
  selectedChar: Character | null;
}

const QUEST_THEMES = [
  { id: 'rainbow', name: 'The Missing Rainbow Piece', emoji: '🌈' },
  { id: 'bubble', name: 'The Giant Bubble Adventure', emoji: '🫧' },
  { id: 'kite', name: 'The Great Kite Contest', emoji: '🪁' },
  { id: 'picnic', name: 'The Secret Treehouse Picnic', emoji: '🧺' },
  { id: 'star', name: 'The Star that Forgot to Shine', emoji: '⭐' },
];

const LESSONS = [
  { id: 'sharing', name: 'Sharing is Caring 💖' },
  { id: 'bravery', name: 'Being Brave & Trying New Things 🦁' },
  { id: 'helping', name: 'Helping a Friend in Need 🤝' },
  { id: 'wonder', name: 'Finding Wonder in Nature 🌸' },
  { id: 'curiosity', name: 'Learning & Asking Questions 🦊' },
];

export default function StoryTime({ onBack, selectedChar }: StoryTimeProps) {
  // Config state
  const [character, setCharacter] = useState<Character>(selectedChar || CHARACTERS[2]); // Rory default
  const [theme, setTheme] = useState(QUEST_THEMES[0].name);
  const [lesson, setLesson] = useState(LESSONS[0].name);
  const [customTopic, setCustomTopic] = useState('');
  const [useCustomTopic, setUseCustomTopic] = useState(false);

  // Story state
  const [title, setTitle] = useState('');
  const [pages, setPages] = useState<StoryPage[]>([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [taskCompleted, setTaskCompleted] = useState<boolean[]>(Array(5).fill(false));

  // Loading phase messages rotation
  const [loadMessage, setLoadMessage] = useState('Gathering ink from magical flowers... 🌸');

  const startStoryLoading = () => {
    const messages = [
      'Gathering ink from magical flowers... 🌸',
      'Stirring the stardust cauldron... ✨',
      'Scribbling under the fairytale tree... 🦁',
      'Finding the perfect rainbow binding... 🌈',
      'Celeste is whispering inspiration... 🦄',
      'Writing the golden letters... 📖'
    ];
    let i = 0;
    const interval = setInterval(() => {
      i = (i + 1) % messages.length;
      setLoadMessage(messages[i]);
    }, 2000);
    return interval;
  };

  const handleCreateStory = async () => {
    setLoading(true);
    setError(null);
    playSound.sparkle();
    
    const loadInterval = startStoryLoading();

    try {
      const response = await fetch('/api/story/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          characterName: character.name,
          species: character.species,
          theme: useCustomTopic ? customTopic : theme,
          lesson: lesson,
          customTopic: useCustomTopic ? customTopic : undefined
        }),
      });

      const data = await response.json();

      if (!response.ok || data.error) {
        throw new Error(data.error || 'The storyteller ran out of stardust. Please try again!');
      }

      setTitle(data.title);
      setPages(data.pages);
      setCurrentPage(0);
      setTaskCompleted(Array(data.pages.length).fill(false));
      playSound.win();

    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to connect to the Storytelling Treehouse.');
    } finally {
      clearInterval(loadInterval);
      setLoading(false);
    }
  };

  const handleInteractiveTask = () => {
    if (taskCompleted[currentPage]) return;
    
    playSound.sparkle();
    const updated = [...taskCompleted];
    updated[currentPage] = true;
    setTaskCompleted(updated);
  };

  const nextPage = () => {
    if (currentPage < pages.length - 1) {
      playSound.flutter();
      setCurrentPage(prev => prev + 1);
    } else {
      // Completed last page victory celebration!
      playSound.win();
      alert(`🎉 Hurrah! You finished "${title}"! What a wonderful story!`);
      // Reset to main story setup
      setPages([]);
    }
  };

  const prevPage = () => {
    if (currentPage > 0) {
      playSound.flutter();
      setCurrentPage(prev => prev - 1);
    }
  };

  const resetSetup = () => {
    setPages([]);
    setError(null);
    playSound.chime(392);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50 to-pink-100 p-6 flex flex-col justify-between select-none relative overflow-hidden">
      
      {/* Decorative floral backgrounds */}
      <div className="absolute inset-0 bg-[radial-gradient(#fbcfe8_1.5px,transparent_1.5px)] [background-size:32px_32px] opacity-45 pointer-events-none"></div>

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between max-w-4xl w-full mx-auto">
        <button
          onClick={onBack}
          className="bg-white/90 hover:bg-white border-2 border-pink-200 text-pink-800 font-display font-bold py-2 px-4 rounded-xl shadow-sm flex items-center gap-2 cursor-pointer transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Map</span>
        </button>

        <div className="bg-white/95 border-2 border-pink-200 rounded-full px-4 py-1.5 shadow-sm text-xs font-bold text-pink-900 flex items-center gap-1.5">
          <BookOpen className="w-4 h-4 text-pink-500 fill-pink-50 animate-pulse" />
          <span>Storyteller Treehouse</span>
        </div>
      </header>

      {/* Primary Stage */}
      <main className="flex-1 max-w-4xl w-full mx-auto my-6 flex flex-col justify-center relative">
        
        {/* VIEW 1: STORYBOOK GENERATION CONFIGURATION */}
        {pages.length === 0 && !loading && (
          <div className="bg-white/95 border-4 border-pink-200 rounded-3xl p-6 md:p-8 shadow-xl max-w-3xl mx-auto w-full flex flex-col gap-6">
            
            <div className="text-center">
              <span className="text-5xl block animate-bounce" style={{ animationDuration: '3s' }}>📖✨</span>
              <h2 className="text-3xl font-display font-bold text-pink-950 tracking-wide mt-1">
                Make your own Fairytale!
              </h2>
              <p className="text-xs font-semibold text-pink-800/80 font-sans mt-1">
                Select your character, topic, and a happy lesson. Our AI will write a custom storybook book just for you!
              </p>
            </div>

            {/* Error banner */}
            {error && (
              <div className="bg-rose-50 border-2 border-rose-200 text-rose-700 p-4 rounded-2xl text-xs font-bold text-center">
                ⚠️ {error}
              </div>
            )}

            {/* Column Selector */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              
              {/* Left Column: Character Choice */}
              <div className="flex flex-col gap-2">
                <h3 className="text-xs font-extrabold text-pink-900">
                  Step 1: Choose the Main Character 🦊
                </h3>
                
                {/* Character scrolling shelf */}
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-[160px] overflow-y-auto pr-1">
                  {CHARACTERS.map((char) => (
                    <button
                      key={char.id}
                      onClick={() => { setCharacter(char); playSound.chime(392); }}
                      className={`p-2 rounded-xl border-2 flex flex-col items-center justify-center cursor-pointer transition-all ${
                        character.id === char.id
                          ? 'bg-pink-100 border-pink-400 text-pink-950'
                          : 'bg-white hover:bg-pink-50 border-pink-100 text-indigo-900'
                      }`}
                    >
                      <span className="text-3xl">{char.emoji}</span>
                      <span className="text-[10px] font-extrabold mt-1 truncate w-full text-center">{char.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Right Column: Theme & Lesson Choice */}
              <div className="flex flex-col gap-3">
                
                {/* Theme Selector */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-extrabold text-pink-900">
                      Step 2: What is their adventure? 🌈
                    </h3>
                    <button
                      onClick={() => { setUseCustomTopic(!useCustomTopic); playSound.chime(329); }}
                      className="text-[10px] font-extrabold text-pink-500 hover:underline flex items-center gap-1"
                    >
                      <PenTool className="w-3 h-3" />
                      <span>{useCustomTopic ? "Pick theme" : "Write custom"}</span>
                    </button>
                  </div>

                  {!useCustomTopic ? (
                    <select
                      value={theme}
                      onChange={(e) => { setTheme(e.target.value); playSound.chime(329); }}
                      className="bg-pink-50/50 border-2 border-pink-100 text-indigo-950 rounded-xl px-3 py-2 text-xs font-bold outline-hidden focus:border-pink-300 cursor-pointer"
                    >
                      {QUEST_THEMES.map((theme) => (
                        <option key={theme.id} value={theme.name}>
                          {theme.emoji} {theme.name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      placeholder="e.g., A floating cupcake party in the clouds!"
                      value={customTopic}
                      onChange={(e) => setCustomTopic(e.target.value)}
                      maxLength={80}
                      className="bg-pink-50/50 border-2 border-pink-100 text-indigo-950 rounded-xl px-3 py-2 text-xs font-bold outline-hidden focus:border-pink-300 w-full"
                    />
                  )}
                </div>

                {/* Lesson Selector */}
                <div className="flex flex-col gap-1.5">
                  <h3 className="text-xs font-extrabold text-pink-900">
                    Step 3: What is the story lesson? 📖
                  </h3>
                  <select
                    value={lesson}
                    onChange={(e) => { setLesson(e.target.value); playSound.chime(293); }}
                    className="bg-pink-50/50 border-2 border-pink-100 text-indigo-950 rounded-xl px-3 py-2 text-xs font-bold outline-hidden focus:border-pink-300 cursor-pointer"
                  >
                    {LESSONS.map((l) => (
                      <option key={l.id} value={l.name}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                </div>

              </div>
            </div>

            {/* Launch button */}
            <button
              onClick={handleCreateStory}
              disabled={useCustomTopic && !customTopic.trim()}
              className={`w-full bg-gradient-to-r from-pink-400 via-rose-400 to-amber-300 hover:from-pink-500 hover:to-amber-400 text-white font-display font-extrabold text-base py-4 px-6 rounded-2xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
                useCustomTopic && !customTopic.trim() ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              <Wand2 className="w-5 h-5 animate-pulse" />
              <span>Wave Magic Wand & Read! 💫</span>
            </button>
          </div>
        )}

        {/* VIEW 2: LOADING STARDUST BOOK STATE */}
        {loading && (
          <div className="bg-white/95 border-4 border-pink-200 rounded-3xl p-10 shadow-xl max-w-md mx-auto w-full flex flex-col items-center text-center gap-5">
            
            {/* Spinning loading spinner */}
            <div className="relative w-28 h-28 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-4 border-pink-100 border-t-pink-500 animate-spin"></div>
              <span className="text-5xl animate-bounce">🦄</span>
            </div>

            <h2 className="text-xl font-display font-bold text-pink-950">
              Casting Storyteller Magic...
            </h2>
            
            <p className="text-xs font-semibold text-pink-800 animate-pulse">
              {loadMessage}
            </p>

            <span className="text-[10px] text-pink-700/50 italic font-medium">
              (This takes about 10-15 seconds)
            </span>
          </div>
        )}

        {/* VIEW 3: ACTIVE FAIRYTALE STORYBOOK READER */}
        {pages.length > 0 && !loading && (
          <div className="bg-amber-100/10 border-8 border-amber-900/10 rounded-[32px] p-2 max-w-4xl mx-auto w-full">
            <div className="bg-white border-4 border-amber-800/20 rounded-3xl shadow-xl overflow-hidden min-h-[460px] flex flex-col justify-between">
              
              {/* Story Book Title Ribbon */}
              <div className="bg-amber-100/50 border-b-2 border-amber-200 py-3 px-6 text-center">
                <h2 className="text-lg md:text-xl font-display font-bold text-amber-900 italic">
                  📖 {title}
                </h2>
                <div className="text-[9px] uppercase font-extrabold text-amber-700/80 tracking-widest mt-0.5">
                  Page {currentPage + 1} of {pages.length}
                </div>
              </div>

              {/* Book body content split row */}
              <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 p-6 items-center">
                
                {/* Left side: Beautiful Scene painter description */}
                <div className="flex flex-col gap-3 relative h-full justify-center">
                  
                  {/* Decorative frame box */}
                  <div className="bg-sky-50 border-3 border-sky-200 rounded-2xl p-4 flex flex-col items-center justify-center text-center shadow-inner relative h-56">
                    
                    {/* Character giant emoji avatar floating inside picture frame */}
                    <div className="text-7xl mb-3 animate-bounce" style={{ animationDuration: '3s' }}>
                      {character.emoji}
                    </div>

                    <h4 className="text-[10px] uppercase font-black text-sky-600 tracking-wider">
                      Momo's Scene Canvas Description:
                    </h4>
                    
                    <p className="text-[11px] font-semibold text-indigo-900/80 leading-relaxed mt-1 italic max-w-xs">
                      "{pages[currentPage].illustrationPrompt}"
                    </p>

                    {/* Fun sparkles decoration */}
                    <span className="absolute top-2 left-2 text-lg">✨</span>
                    <span className="absolute bottom-2 right-2 text-lg">🌸</span>
                  </div>

                  {/* Whimsical challenge task box */}
                  <div 
                    onClick={handleInteractiveTask}
                    className={`border-2 rounded-xl p-3 flex items-center justify-between cursor-pointer transition-all ${
                      taskCompleted[currentPage]
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-pink-50 border-pink-100 text-pink-800 hover:bg-pink-100/60 animate-pulse'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      {taskCompleted[currentPage] ? (
                        <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-500 fill-emerald-100" />
                      ) : (
                        <Star className="w-5 h-5 shrink-0 text-pink-400 fill-pink-100 animate-spin" style={{ animationDuration: '6s' }} />
                      )}
                      <div>
                        <h4 className="text-[10px] font-black uppercase tracking-wider">
                          Playtime Quest:
                        </h4>
                        <p className="text-xs font-bold">
                          {pages[currentPage].interactivePrompt}
                        </p>
                      </div>
                    </div>
                    
                    {!taskCompleted[currentPage] && (
                      <span className="text-[10px] font-black uppercase bg-pink-100 text-pink-600 px-2 py-0.5 rounded-full shrink-0">
                        Tap To Do!
                      </span>
                    )}
                  </div>
                </div>

                {/* Right side: Sweet descriptive fairytale story text */}
                <div className="flex flex-col gap-4 py-3 px-2">
                  
                  {/* Whimsical first-letter capitalized styled drop-cap fairytale box */}
                  <div className="font-sans text-base md:text-lg font-bold text-indigo-950 leading-relaxed tracking-wide text-left p-4 bg-amber-50/25 border-l-4 border-amber-300 rounded-r-xl">
                    {pages[currentPage].text}
                  </div>

                  {/* Friendly animal audio reading helper */}
                  <div className="flex items-center gap-2 bg-pink-50/40 p-2.5 rounded-xl border border-pink-100/30">
                    <span className="text-2xl">🧸</span>
                    <p className="text-[10px] font-medium text-pink-900/80 leading-snug">
                      <b>Reading tip:</b> Try mimicking the voices of {character.name}! Speak slowly and make big, happy expressive faces.
                    </p>
                  </div>
                </div>

              </div>

              {/* Book footer controls */}
              <div className="border-t-2 border-amber-100 bg-amber-50/30 py-4 px-6 flex items-center justify-between gap-4">
                <button
                  onClick={prevPage}
                  disabled={currentPage === 0}
                  className={`bg-white hover:bg-amber-50 text-amber-800 font-bold border-2 border-amber-200 py-2 px-4 rounded-xl flex items-center gap-1.5 cursor-pointer text-xs transition-all ${
                    currentPage === 0 ? 'opacity-40 cursor-not-allowed' : ''
                  }`}
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                {/* Progress dot indicators */}
                <div className="hidden sm:flex items-center gap-2">
                  {pages.map((_, i) => (
                    <span
                      key={i}
                      className={`w-2.5 h-2.5 rounded-full transition-all ${
                        i === currentPage
                          ? 'bg-amber-600 scale-125'
                          : 'bg-amber-200'
                      }`}
                    ></span>
                  ))}
                </div>

                <button
                  onClick={nextPage}
                  className="bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-amber-950 font-display font-extrabold py-2.5 px-5 rounded-xl shadow-sm flex items-center gap-1.5 cursor-pointer text-xs transition-all"
                >
                  <span>{currentPage === pages.length - 1 ? "Finish Book!" : "Next Page"}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

            </div>
          </div>
        )}

      </main>

      {/* Setup restart controller */}
      <footer className="relative z-10 text-center max-w-4xl w-full mx-auto py-2">
        {pages.length > 0 && !loading && (
          <button
            onClick={resetSetup}
            className="bg-white/80 hover:bg-white border border-pink-200 text-pink-700 text-xs font-bold px-4 py-2 rounded-xl shadow-sm transition-all flex items-center gap-1.5 mx-auto cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Create another Fairytale!</span>
          </button>
        )}
      </footer>
    </div>
  );
}
