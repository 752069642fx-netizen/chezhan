export interface Brand {
  name: string;
  category: 'luxury' | 'ev' | 'domestic' | 'joint-venture' | 'tech';
}

export interface Hall {
  id: string;
  name: string;
  description: string;
  brands: string[];
  color: string;
  image: string; // Representative image for the hall
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  highlightedHallId?: string; // Single hall highlight
  routeSequence?: string[];   // Ordered list of hall IDs for a route
}

export interface ChatState {
  messages: Message[];
  isLoading: boolean;
}

export interface ScheduleItem {
  id: string;
  title: string;
  time: string;
  location: string;
  type: 'test-drive' | 'event' | 'other';
}

export interface PresetRoute {
  id: string;
  name: string;
  description: string;
  halls: string[];
  type: 'indoor';
}

export interface AutoTerm {
  term: string;
  category: string;
  description: string;
}

export interface VRCar {
  id: string;
  name: string;
  brand: string;
  image: string;
  url: string;
}

export interface ChatMode {
  id: string;
  name: string;
  description: string;
  prompt: string;
  icon: string;
  color: string;
  sampleText: string;
}