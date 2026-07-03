import { useRef, useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Trash2, Sparkles, Star, Circle, Heart, HelpCircle } from 'lucide-react';
import { playSound } from '../lib/sounds';

interface ArtGameProps {
  onBack: () => void;
}

interface Stamp {
  id: string;
  emoji: string;
  name: string;
}

const STAMPS: Stamp[] = [
  { id: 'star', emoji: '⭐', name: 'Magic Star' },
  { id: 'heart', emoji: '💖', name: 'Sweet Heart' },
  { id: 'balloon', emoji: '🎈', name: 'Fun Balloon' },
  { id: 'flower', emoji: '🌸', name: 'Pretty Flower' },
  { id: 'cloud', emoji: '☁️', name: 'Soft Cloud' },
  { id: 'fire', emoji: '🔥', name: 'Dragon Fire' },
  { id: 'bubble', emoji: '🫧', name: 'Little Bubble' },
  { id: 'unicorn', emoji: '🦄', name: 'Celeste Stamp' },
];

const COLORS = [
  { value: '#f43f5e', name: 'Rose', bg: 'bg-rose-500' },
  { value: '#f59e0b', name: 'Amber', bg: 'bg-amber-500' },
  { value: '#10b981', name: 'Emerald', bg: 'bg-emerald-500' },
  { value: '#06b6d4', name: 'Cyan', bg: 'bg-cyan-500' },
  { value: '#8b5cf6', name: 'Purple', bg: 'bg-purple-500' },
  { value: '#ec4899', name: 'Pink', bg: 'bg-pink-500' },
  { value: 'rainbow', name: 'Rainbow', bg: 'bg-gradient-to-tr from-pink-500 via-yellow-400 to-cyan-400' },
];

export default function ArtGame({ onBack }: ArtGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [selectedColor, setSelectedColor] = useState<string>('#ec4899');
  const [brushSize, setBrushSize] = useState<number>(12);
  const [activeTool, setActiveTool] = useState<'brush' | 'sparkle' | 'stamp'>('brush');
  const [selectedStamp, setSelectedStamp] = useState<Stamp | null>(STAMPS[0]);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [celesteAnimate, setCelesteAnimate] = useState(false);
  const [sparklePoints, setSparklePoints] = useState<{ x: number; y: number; id: number }[]>([]);

  // Setup canvas high-DPI scaling
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Get parent dimensions
    const rect = canvas.parentElement?.getBoundingClientRect();
    canvas.width = (rect?.width || 800);
    canvas.height = (rect?.height || 450);

    // Draw dreamy cloud background on load
    ctx.fillStyle = '#faf5ff'; // light lavender-white
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  const getCoordinates = (e: any) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();

    // Check if touch or mouse event
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;

    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  const startDrawing = (e: any) => {
    e.preventDefault();
    const { x, y } = getCoordinates(e);
    setIsDrawing(true);

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (activeTool === 'stamp' && selectedStamp) {
      playSound.pop();
      setCelesteAnimate(true);
      setTimeout(() => setCelesteAnimate(false), 500);

      // Draw stamp emoji on canvas
      ctx.font = `${brushSize * 4}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(selectedStamp.emoji, x, y);
      setIsDrawing(false); // only stamp once on tap
      return;
    }

    ctx.beginPath();
    ctx.moveTo(x, y);
    playSound.flutter();
  };

  const draw = (e: any) => {
    if (!isDrawing) return;
    e.preventDefault();
    const { x, y } = getCoordinates(e);

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (activeTool === 'brush' || activeTool === 'sparkle') {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = brushSize;

      if (selectedColor === 'rainbow') {
        // Create a gorgeous rainbow gradient on the fly based on current point
        const grad = ctx.createLinearGradient(x - 20, y - 20, x + 20, y + 20);
        grad.addColorStop(0, '#ec4899'); // pink
        grad.addColorStop(0.5, '#eab308'); // yellow
        grad.addColorStop(1, '#06b6d4'); // cyan
        ctx.strokeStyle = grad;
      } else {
        ctx.strokeStyle = selectedColor;
      }

      ctx.lineTo(x, y);
      ctx.stroke();

      if (activeTool === 'sparkle' && Math.random() > 0.6) {
        playSound.sparkle();
        setSparklePoints((prev) => [
          ...prev,
          { x, y, id: Date.now() + Math.random() }
        ]);
        // Draw stardust star
        ctx.fillStyle = '#fef08a'; // pale star yellow
        ctx.font = '16px serif';
        ctx.fillText('⭐', x + (Math.random() * 20 - 10), y + (Math.random() * 20 - 10));
      }
    }
  };

  const endDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    playSound.win();
    ctx.fillStyle = '#faf5ff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setSparklePoints([]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-pink-100 p-6 flex flex-col justify-between select-none relative overflow-hidden">
      
      {/* Decorative sky details */}
      <div className="absolute top-24 left-1/2 -translate-x-1/2 w-[80%] h-44 bg-gradient-to-r from-pink-300/10 via-purple-300/15 to-sky-300/10 rounded-full blur-2xl pointer-events-none"></div>

      {/* Header */}
      <header className="relative z-10 flex flex-col md:flex-row items-center justify-between max-w-4xl w-full mx-auto gap-3">
        <button
          onClick={onBack}
          className="bg-white/90 hover:bg-white border-2 border-purple-200 text-purple-800 font-display font-bold py-2 px-4 rounded-xl shadow-sm flex items-center gap-2 cursor-pointer transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Map</span>
        </button>

        <div className="text-center">
          <h1 className="text-2xl font-display font-bold text-purple-900 tracking-wide text-stroke">
            Celeste's Rainbow Peak
          </h1>
          <p className="text-xs font-semibold text-purple-700/80 mt-0.5">
            Paint magical cloud art with Celeste the Unicorn & Sparky the Dragon!
          </p>
        </div>

        <button
          onClick={clearCanvas}
          className="bg-white/95 hover:bg-red-50 border-2 border-red-100 text-red-600 text-xs font-bold px-4 py-2 rounded-xl shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
          <span>Clear Board</span>
        </button>
      </header>

      {/* Drawing Canvas Area */}
      <main className="flex-1 w-full max-w-4xl mx-auto my-4 relative flex flex-col md:flex-row gap-4 items-stretch justify-center">
        
        {/* Left column: Drawing Tools Palette */}
        <div className="bg-white/90 border-3 border-purple-200 rounded-3xl p-4 shadow-md w-full md:w-56 shrink-0 flex flex-row md:flex-col justify-between gap-3 overflow-y-auto">
          
          {/* Tool Modes Selection */}
          <div className="flex-1 flex flex-col gap-2.5">
            <h3 className="text-xs font-extrabold text-purple-900 mb-1 hidden md:block">
              🖌️ Tool Box
            </h3>
            <div className="flex md:flex-col gap-2 w-full">
              <button
                onClick={() => { setActiveTool('brush'); playSound.chime(329.63); }}
                className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold border-2 flex items-center gap-2 justify-center md:justify-start cursor-pointer transition-all ${
                  activeTool === 'brush'
                    ? 'bg-purple-600 text-white border-purple-700 shadow-sm'
                    : 'bg-white hover:bg-purple-50 text-purple-950 border-purple-100'
                }`}
              >
                <Circle className="w-4 h-4" />
                <span>Magic Pen</span>
              </button>

              <button
                onClick={() => { setActiveTool('sparkle'); playSound.sparkle(); }}
                className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold border-2 flex items-center gap-2 justify-center md:justify-start cursor-pointer transition-all ${
                  activeTool === 'sparkle'
                    ? 'bg-gradient-to-r from-yellow-500 to-amber-500 text-white border-yellow-600 shadow-sm'
                    : 'bg-white hover:bg-amber-50 text-amber-950 border-amber-100'
                }`}
              >
                <Sparkles className="w-4 h-4 animate-spin" style={{ animationDuration: '4s' }} />
                <span>Stardust Sparkle</span>
              </button>

              <button
                onClick={() => { setActiveTool('stamp'); playSound.chime(523.25); }}
                className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold border-2 flex items-center gap-2 justify-center md:justify-start cursor-pointer transition-all ${
                  activeTool === 'stamp'
                    ? 'bg-pink-500 text-white border-pink-600 shadow-sm'
                    : 'bg-white hover:bg-pink-50 text-pink-950 border-pink-100'
                }`}
              >
                <Star className="w-4 h-4" />
                <span>Magic Stamp</span>
              </button>
            </div>
          </div>

          {/* Stamp selector if stamp tool is active */}
          {activeTool === 'stamp' && (
            <div className="flex-1 flex flex-col gap-1.5 md:mt-3">
              <h3 className="text-xs font-extrabold text-pink-600 hidden md:block">
                Choose Stamp:
              </h3>
              <div className="grid grid-cols-4 md:grid-cols-3 gap-1.5 w-full">
                {STAMPS.map((stamp) => (
                  <button
                    key={stamp.id}
                    onClick={() => { setSelectedStamp(stamp); playSound.chime(440); }}
                    className={`p-2 rounded-xl border flex flex-col items-center justify-center cursor-pointer transition-all ${
                      selectedStamp?.id === stamp.id
                        ? 'bg-pink-100 border-pink-400 text-2xl scale-110'
                        : 'bg-white hover:bg-pink-50 border-pink-100 text-xl'
                    }`}
                    title={stamp.name}
                  >
                    {stamp.emoji}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Brush sizes */}
          {activeTool !== 'stamp' && (
            <div className="flex-1 flex flex-col gap-1.5 md:mt-3">
              <h3 className="text-xs font-extrabold text-purple-900 hidden md:block">
                Brush Thickness:
              </h3>
              <div className="flex items-center gap-2.5 w-full">
                <span className="text-[10px] font-bold text-purple-700">Small</span>
                <input
                  type="range"
                  min="6"
                  max="35"
                  value={brushSize}
                  onChange={(e) => setBrushSize(Number(e.target.value))}
                  className="w-full accent-purple-600"
                />
                <span className="text-[10px] font-bold text-purple-700">Big</span>
              </div>
            </div>
          )}
        </div>

        {/* Center: Interactive Canvas Canvas board */}
        <div className="flex-1 relative rounded-3xl border-4 border-white shadow-lg bg-white overflow-hidden min-h-[300px]">
          <canvas
            ref={canvasRef}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={endDrawing}
            onMouseLeave={endDrawing}
            onTouchStart={startDrawing}
            onTouchMove={draw}
            onTouchEnd={endDrawing}
            className="w-full h-full block cursor-crosshair relative z-10"
          />

          {/* Ambient characters hovering in canvas margins */}
          {/* Celeste the Unicorn */}
          <div className="absolute top-4 right-4 pointer-events-none select-none z-20 flex flex-col items-center">
            <span className="bg-white/85 text-[8px] font-extrabold text-purple-950 px-2 py-0.5 rounded-full border border-purple-100 shadow-sm">
              Cast Magic! ✨
            </span>
            <motion.div
              className="text-4xl md:text-5xl"
              animate={celesteAnimate ? { y: [-10, 10, -10, 0], rotate: [0, -15, 15, 0] } : {}}
              transition={{ duration: 0.6 }}
            >
              🦄
            </motion.div>
          </div>

          {/* Sparky the Tiny Dragon */}
          <div className="absolute bottom-4 left-4 pointer-events-none select-none z-20 flex flex-col items-center">
            <span className="bg-white/85 text-[8px] font-extrabold text-lime-950 px-2 py-0.5 rounded-full border border-lime-100 shadow-sm">
              Draw along! 🔥
            </span>
            <motion.div
              className="text-3xl md:text-4xl"
              animate={{ y: [0, -8, 0] }}
              transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
            >
              🐉
            </motion.div>
          </div>
        </div>

      </main>

      {/* Colors tray selection at bottom */}
      <footer className="relative z-10 max-w-4xl w-full mx-auto bg-white/95 border-3 border-purple-200 rounded-3xl p-5 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-display font-bold text-purple-950 text-center sm:text-left">
            Choose your paint color! 🎨
          </h2>
          <p className="text-[10px] md:text-xs text-purple-800/80 font-sans mt-0.5 text-center sm:text-left">
            Draw with starry sky gradients, rainbow trails, and magical stamps!
          </p>
        </div>

        {/* Colors Row */}
        <div className="flex gap-2 shrink-0">
          {COLORS.map((color) => (
            <motion.button
              key={color.name}
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => { setSelectedColor(color.value); playSound.chime(293); }}
              className={`w-9 h-9 rounded-full border-2 cursor-pointer relative shadow-sm ${color.bg} ${
                selectedColor === color.value ? 'ring-3 ring-purple-600 border-white' : 'border-purple-200'
              }`}
              title={color.name}
            >
              {color.value === 'rainbow' && (
                <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white shadow-inner">
                  🌈
                </span>
              )}
            </motion.button>
          ))}
        </div>
      </footer>
    </div>
  );
}
