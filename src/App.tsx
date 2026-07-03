import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Character, ActiveScreen } from './types';
import MapScreen from './components/MapScreen';
import PicnicGame from './components/PicnicGame';
import BubbleGame from './components/BubbleGame';
import XylophoneGame from './components/XylophoneGame';
import ArtGame from './components/ArtGame';
import MatchGame from './components/MatchGame';
import StoryTime from './components/StoryTime';
import BlockBuilderGame from './components/BlockBuilderGame';
import RiddlesGame from './components/RiddlesGame';
import StarCatcherGame from './components/StarCatcherGame';
import BirdChoirGame from './components/BirdChoirGame';
import YarnChaseGame from './components/YarnChaseGame';
import { playSound } from './lib/sounds';

export default function App() {
  const [activeScreen, setActiveScreen] = useState<ActiveScreen>('map');
  const [selectedChar, setSelectedChar] = useState<Character | null>(null);

  const handleNavigate = (screen: ActiveScreen) => {
    setActiveScreen(screen);
  };

  const handleBackToMap = () => {
    playSound.chime(392); // Reassuring C4 chime
    setActiveScreen('map');
    setSelectedChar(null);
  };

  const handleSelectCharacter = (char: Character) => {
    setSelectedChar(char);
  };

  return (
    <div className="relative min-h-screen bg-slate-900 overflow-hidden select-none font-sans">
      <AnimatePresence mode="wait">
        <motion.div
          key={activeScreen}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          transition={{ duration: 0.35, ease: "easeInOut" }}
          className="min-h-screen w-full"
        >
          {activeScreen === 'map' && (
            <MapScreen 
              onSelectCharacter={handleSelectCharacter} 
              onNavigate={handleNavigate} 
            />
          )}

          {activeScreen === 'picnic' && (
            <PicnicGame onBack={handleBackToMap} />
          )}

          {activeScreen === 'bubbles' && (
            <BubbleGame onBack={handleBackToMap} />
          )}

          {activeScreen === 'xylophone' && (
            <XylophoneGame onBack={handleBackToMap} />
          )}

          {activeScreen === 'paint' && (
            <ArtGame onBack={handleBackToMap} />
          )}

          {activeScreen === 'match' && (
            <MatchGame onBack={handleBackToMap} />
          )}

          {activeScreen === 'story' && (
            <StoryTime 
              onBack={handleBackToMap} 
              selectedChar={selectedChar} 
            />
          )}

          {activeScreen === 'blocks' && (
            <BlockBuilderGame onBack={handleBackToMap} />
          )}

          {activeScreen === 'riddles' && (
            <RiddlesGame onBack={handleBackToMap} />
          )}

          {activeScreen === 'sparkler' && (
            <StarCatcherGame onBack={handleBackToMap} />
          )}

          {activeScreen === 'choir' && (
            <BirdChoirGame onBack={handleBackToMap} />
          )}

          {activeScreen === 'kittens' && (
            <YarnChaseGame onBack={handleBackToMap} />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
