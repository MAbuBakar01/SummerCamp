export interface Character {
  id: string;
  name: string;
  species: string;
  emoji: string;
  tagline: string;
  color: string; // e.g. "bg-pink-100 border-pink-300"
  accentColor: string; // e.g., "pink"
  activityName: string;
  description: string;
  mapCoords: { x: number; y: number }; // percentage coords on screen
}

export interface StoryState {
  character: Character;
  theme: string;
  lesson: string;
  customTopic?: string;
  pages: StoryPage[];
  currentPageIndex: number;
  loading: boolean;
  error: string | null;
}

export interface StoryPage {
  text: string;
  illustrationPrompt: string; // Description of scene for visualization
  interactivePrompt: string;  // Whimsical child task e.g., "Tap the unicorn to make a wish!"
  completed?: boolean;
}

export type ActiveScreen = 'map' | 'story' | 'picnic' | 'bubbles' | 'xylophone' | 'paint' | 'match' | 'blocks' | 'riddles' | 'sparkler' | 'choir' | 'kittens';
