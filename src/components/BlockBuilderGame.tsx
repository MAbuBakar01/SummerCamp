import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Trash2, Home, Star, Sparkles, Sliders, RefreshCw } from 'lucide-react';
import { playSound } from '../lib/sounds';

interface BlockBuilderProps {
  onBack: () => void;
}

interface ToyBlock {
  id: string;
  type: 'square' | 'triangle' | 'circle' | 'star' | 'tree' | 'window' | 'heart';
  emoji: string;
  label: string;
  color: string;
  size: number; // 60, 90, 120
  x: number;
  y: number;
}

const SHAPES: { type: ToyBlock['type']; emoji: string; label: string }[] = [
  { type: 'square', emoji: '🧱', label: 'Wall Block' },
  { type: 'triangle', emoji: '📐', label: 'Roof Top' },
  { type: 'window', emoji: '🪟', label: 'Cozy Window' },
  { type: 'circle', emoji: '🟡', label: 'Round Pillar' },
  { type: 'tree', emoji: '🌳', label: 'Garden Tree' },
  { type: 'star', emoji: '⭐', label: 'Magic Star' },
  { type: 'heart', emoji: '💖', label: 'Heart Block' },
];

const COLORS = [
  { value: 'bg-rose-400 border-rose-500 shadow-rose-300/50', name: 'Rose' },
  { value: 'bg-amber-400 border-amber-500 shadow-amber-300/50', name: 'Amber' },
  { value: 'bg-sky-400 border-sky-500 shadow-sky-300/50', name: 'Sky Blue' },
  { value: 'bg-emerald-400 border-emerald-500 shadow-emerald-300/50', name: 'Emerald' },
  { value: 'bg-purple-400 border-purple-500 shadow-purple-300/50', name: 'Grape' },
];

export default function BlockBuilderGame({ onBack }: BlockBuilderProps) {
  const [blocks, setBlocks] = useState<ToyBlock[]>([]);
  const [selectedColor, setSelectedColor] = useState(COLORS[2].value);
  const [selectedSize, setSelectedSize] = useState<number>(90);
  const [bunnyAnimate, setBunnyAnimate] = useState(false);

  const addBlock = (type: ToyBlock['type'], emoji: string, label: string) => {
    playSound.pop();
    setBunnyAnimate(true);
    setTimeout(() => setBunnyAnimate(false), 500);

    const newBlock: ToyBlock = {
      id: `block-${Date.now()}-${Math.random()}`,
      type,
      emoji,
      label,
      color: selectedColor,
      size: selectedSize,
      // Spawn near the center with a bit of random offset
      x: 150 + Math.random() * 80,
      y: 100 + Math.random() * 60,
    };

    setBlocks((prev) => [...prev, newBlock]);
  };

  const removeBlock = (id: string) => {
    playSound.chime(180, 'sawtooth');
    setBlocks((prev) => prev.filter((b) => b.id !== id));
  };

  const clearMeadow = () => {
    playSound.win();
    setBlocks([]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 to-emerald-100 p-6 flex flex-col justify-between select-none relative overflow-hidden">
      {/* Decorative environment */}
      <div className="absolute inset-0 bg-[radial-gradient(#a7f3d0_1.5px,transparent_1.5px)] [background-size:32px_32px] opacity-40 pointer-events-none"></div>

      {/* Header */}
      <header className="relative z-10 flex flex-col md:flex-row items-center justify-between max-w-5xl w-full mx-auto gap-3">
        <button
          onClick={onBack}
          className="bg-white/90 hover:bg-white border-2 border-sky-200 text-sky-800 font-display font-bold py-2 px-4 rounded-xl shadow-sm flex items-center gap-2 cursor-pointer transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Map</span>
        </button>

        <div className="text-center">
          <h1 className="text-2xl font-display font-bold text-sky-900 tracking-wide text-stroke">
            Floppy's Block Builder
          </h1>
          <p className="text-xs font-semibold text-sky-700/80 mt-0.5">
            Stack and build fairytale houses, towers, and gardens with Floppy the Bunny! 🏠🐰
          </p>
        </div>

        <button
          onClick={clearMeadow}
          className="bg-white/95 hover:bg-red-50 border-2 border-red-100 text-red-600 text-xs font-bold px-4 py-2 rounded-xl shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
          <span>Clear Meadow</span>
        </button>
      </header>

      {/* Main Sandbox Workspace */}
      <main className="flex-1 w-full max-w-5xl mx-auto my-4 flex flex-col md:flex-row gap-4 items-stretch justify-center relative">
        
        {/* Left Side: Blocks Shelf */}
        <div className="bg-white/90 border-3 border-sky-200 rounded-3xl p-4 shadow-md w-full md:w-60 shrink-0 flex flex-col justify-between gap-4">
          <div>
            <h3 className="text-xs font-extrabold text-sky-950 mb-2 flex items-center gap-1">
              <span>🎨 Customize Block</span>
            </h3>
            
            {/* Color selector */}
            <div className="flex gap-2 mb-4">
              {COLORS.map((c) => (
                <button
                  key={c.name}
                  onClick={() => { setSelectedColor(c.value); playSound.chime(293); }}
                  className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform ${c.value} ${
                    selectedColor === c.value ? 'ring-2 ring-sky-600 scale-110 border-white' : 'border-sky-100'
                  }`}
                  title={c.name}
                />
              ))}
            </div>

            {/* Size selector */}
            <div className="mb-4">
              <h4 className="text-[10px] font-black uppercase text-sky-700/80 mb-1.5">Size / Scale</h4>
              <div className="flex gap-1.5">
                {[60, 90, 120].map((s) => (
                  <button
                    key={s}
                    onClick={() => { setSelectedSize(s); playSound.chime(329); }}
                    className={`flex-1 py-1 rounded-lg text-[10px] font-bold border ${
                      selectedSize === s
                        ? 'bg-sky-500 text-white border-sky-600'
                        : 'bg-white hover:bg-sky-50 text-sky-950 border-sky-100'
                    }`}
                  >
                    {s === 60 ? 'Small' : s === 90 ? 'Medium' : 'Big'}
                  </button>
                ))}
              </div>
            </div>

            <h3 className="text-xs font-extrabold text-sky-950 mb-2 border-t border-sky-100 pt-3">
              🧱 Spawn Toy Blocks
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {SHAPES.map((shape) => (
                <button
                  key={shape.type}
                  onClick={() => addBlock(shape.type, shape.emoji, shape.label)}
                  className="bg-sky-50/50 hover:bg-sky-100/80 border border-sky-100 p-2.5 rounded-xl flex flex-col items-center justify-center transition-all cursor-pointer group"
                >
                  <span className="text-2xl group-hover:scale-120 transition-transform duration-200">
                    {shape.emoji}
                  </span>
                  <span className="text-[9px] font-bold text-sky-900 mt-1">{shape.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Floppy bunny encouragement coach */}
          <div className="bg-sky-50 p-3 rounded-2xl border border-sky-100/50 flex items-center gap-3 mt-4 md:mt-0">
            <motion.span
              className="text-4xl shrink-0"
              animate={bunnyAnimate ? { y: [-15, 0], scale: [1.2, 1] } : { y: [0, -4, 0] }}
              transition={bunnyAnimate ? { duration: 0.4 } : { repeat: Infinity, duration: 2.5, ease: 'easeInOut' }}
            >
              🐰
            </motion.span>
            <div className="text-[10px] font-medium text-sky-950 leading-relaxed">
              <b>Floppy says:</b> "Let's build a fairytale house! Drag blocks around to stack them high!" ⭐
            </div>
          </div>
        </div>

        {/* Center: Open Meadow Canvas with Dragging Blocks */}
        <div className="flex-1 bg-gradient-to-b from-sky-200/50 via-sky-100/30 to-emerald-200/80 rounded-3xl border-4 border-white shadow-lg relative overflow-hidden min-h-[400px]">
          
          {/* Grassy ground bar */}
          <div className="absolute bottom-0 inset-x-0 h-16 bg-gradient-to-t from-emerald-500 to-emerald-400 border-t border-emerald-600/20 z-0"></div>
          
          {/* Little instruction watermark */}
          {blocks.length === 0 && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 pointer-events-none select-none z-0">
              <span className="text-6xl animate-bounce" style={{ animationDuration: '4s' }}>🏡🎨🔨</span>
              <h3 className="text-lg font-display font-bold text-sky-900 mt-3">The Building Meadow is Empty</h3>
              <p className="text-xs font-medium text-sky-700/80 max-w-xs mt-1">
                Tap the block buttons on the left shelf to spawn colorful pieces. Then drag and stack them to create your fairytale land!
              </p>
            </div>
          )}

          {/* Render Active Blocks */}
          <div className="absolute inset-0 z-10 overflow-hidden">
            <AnimatePresence>
              {blocks.map((block) => (
                <motion.div
                  key={block.id}
                  drag
                  dragMomentum={false}
                  dragElastic={0}
                  dragConstraints={{ left: 10, right: 650, top: 10, bottom: 350 }}
                  initial={{ scale: 0.2, opacity: 0, x: block.x, y: block.y }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.2, opacity: 0 }}
                  whileDrag={{ scale: 1.1, zIndex: 50, rotate: 2 }}
                  className={`absolute cursor-grab active:cursor-grabbing rounded-2xl border-2 flex items-center justify-center shadow-md select-none ${block.color}`}
                  style={{
                    width: block.size,
                    height: block.size,
                  }}
                  onDragStart={() => playSound.flutter()}
                >
                  <span style={{ fontSize: `${block.size / 2.2}px` }}>{block.emoji}</span>
                  
                  {/* Delete button on individual block */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeBlock(block.id);
                    }}
                    className="absolute -top-2 -right-2 w-5 h-5 bg-white hover:bg-red-50 text-red-600 border border-red-100 rounded-full flex items-center justify-center text-[9px] font-bold shadow-xs cursor-pointer z-20"
                    title="Remove Block"
                  >
                    ✕
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

      </main>

      {/* Footer controls */}
      <footer className="relative z-10 max-w-5xl w-full mx-auto text-center py-2">
        <p className="text-xs font-bold text-sky-800/60">
          Tip: Grab any spawned shape on the meadow with your mouse or finger to move it. Build anything you can imagine!
        </p>
      </footer>
    </div>
  );
}
