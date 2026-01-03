import React, { useState } from 'react';
import MapVisualizer from './components/MapVisualizer';
import ChatInterface from './components/ChatInterface';
import { sendMessageToGemini } from './services/geminiService';
import { Message, Hall } from './types';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  
  // Highlighting State
  const [highlightedHall, setHighlightedHall] = useState<string | undefined>(undefined);
  const [activeRoute, setActiveRoute] = useState<string[] | undefined>(undefined);

  const handleSendMessage = async (text: string) => {
    // Add user message
    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text,
      timestamp: Date.now()
    };
    
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);
    
    // Reset highlights/routes on new search to avoid confusion
    setHighlightedHall(undefined); 
    setActiveRoute(undefined);

    // Call Gemini
    const response = await sendMessageToGemini(messages, text);

    const modelMsg: Message = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      text: response.text,
      timestamp: Date.now(),
      highlightedHallId: response.hallId,
      routeSequence: response.routeSequence
    };

    setMessages(prev => [...prev, modelMsg]);
    setIsLoading(false);

    // Update map based on response logic
    // 1. If Route Sequence exists, prefer that
    if (response.routeSequence && response.routeSequence.length > 0) {
       setActiveRoute(response.routeSequence);
    } 
    // 2. Otherwise fall back to single Hall ID
    else if (response.hallId) {
      setHighlightedHall(response.hallId);
    }
  };

  const handleHallClick = (hall: Hall) => {
    // Clicking a hall inspects it, overriding current view
    setHighlightedHall(hall.id);
    setActiveRoute(undefined);
    
    // Optional: Add a system message or hint when clicking a hall
    const infoMsg: Message = {
        id: Date.now().toString(),
        role: 'model',
        text: `${hall.id} (${hall.name}) contains: ${hall.brands.slice(0, 5).join(', ')} and more.`,
        timestamp: Date.now(),
        highlightedHallId: hall.id
    };
    setMessages(prev => [...prev, infoMsg]);
  };

  return (
    <div className="flex flex-col lg:flex-row h-screen bg-slate-100 p-4 gap-4">
      {/* Left Panel: Map */}
      <div className="flex-1 lg:flex-[3] h-1/2 lg:h-full min-h-[400px]">
        <MapVisualizer 
          highlightedHallId={highlightedHall}
          activeRoute={activeRoute}
          onHallClick={handleHallClick}
        />
      </div>

      {/* Right Panel: Chat */}
      <div className="flex-1 lg:flex-[2] h-1/2 lg:h-full min-h-[400px]">
        <ChatInterface 
          messages={messages} 
          isLoading={isLoading} 
          onSendMessage={handleSendMessage} 
        />
      </div>
    </div>
  );
};

export default App;