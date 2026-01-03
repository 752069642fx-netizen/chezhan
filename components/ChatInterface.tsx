import React, { useState, useRef, useEffect } from 'react';
import { Message, ScheduleItem, PresetRoute, AutoTerm, Hall, VRCar, ChatMode } from '../types';
import { AUTO_TERMS, PRESET_ROUTES, HALL_DATA, VR_CARS, CHAT_MODES } from '../data';

interface ChatInterfaceProps {
  messages: Message[];
  isLoading: boolean;
  onSendMessage: (text: string) => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ messages, isLoading, onSendMessage }) => {
  const [inputText, setInputText] = useState('');
  
  // Side Panel States: 'none' | 'dict' | 'schedule' | 'route' | 'brand' | 'vr'
  const [activePanel, setActivePanel] = useState<'none' | 'dict' | 'schedule' | 'route' | 'brand' | 'vr'>('none');
  const [routeTab, setRouteTab] = useState<'indoor' | 'outdoor' | 'custom'>('indoor');
  
  // Custom Route State
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  
  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
  const [processedMsgIds, setProcessedMsgIds] = useState<Set<string>>(new Set());
  
  // Track current mode for UI display
  const [currentMode, setCurrentMode] = useState<ChatMode | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Effect to parse incoming messages for Schedule Cards
  useEffect(() => {
    const lastMsg = messages[messages.length - 1];
    if (
      lastMsg && 
      lastMsg.role === 'model' && 
      !processedMsgIds.has(lastMsg.id) &&
      lastMsg.text.includes('### 📅 日程添加')
    ) {
      // Parse Schedule Data
      const lines = lastMsg.text.split('\n');
      const titleLine = lines.find(l => l.includes('**事项：**')) || '';
      const timeLine = lines.find(l => l.includes('**时间：**')) || '';
      const locLine = lines.find(l => l.includes('**地点：**')) || '';

      const newItem: ScheduleItem = {
        id: Date.now().toString(),
        title: titleLine.replace('**事项：**', '').trim() || 'New Event',
        time: timeLine.replace('**时间：**', '').trim() || 'TBD',
        location: locLine.replace('**地点：**', '').trim() || 'Exhibition Center',
        type: titleLine.includes('试驾') || titleLine.includes('Test Drive') ? 'test-drive' : 'event'
      };

      setSchedule(prev => [...prev, newItem]);
      setProcessedMsgIds(prev => new Set(prev).add(lastMsg.id));
      setActivePanel('schedule');
    }
  }, [messages, processedMsgIds]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputText.trim()) {
      onSendMessage(inputText);
      setInputText('');
      setActivePanel('none');
    }
  };

  const handleTermClick = (term: AutoTerm) => {
    onSendMessage(`请帮我解读一下术语：${term.term}`);
    setActivePanel('none');
  };

  const handleModeClick = (mode: ChatMode) => {
    setCurrentMode(mode);
    onSendMessage(mode.prompt);
    setActivePanel('none');
  };

  const handleRouteClick = (route: PresetRoute) => {
    onSendMessage(`请帮我规划"${route.name}"的观展路线`);
    setActivePanel('none');
  };

  const handleOutdoorQuery = (location: string) => {
    onSendMessage(`我从${location}出发，怎么去会展中心？`);
    setActivePanel('none');
  };
  
  const handleBrandClick = (brand: string, hallName: string) => {
    onSendMessage(`请介绍一下${hallName}的${brand}品牌有哪些亮点？`);
    setActivePanel('none');
  };

  const toggleBrandSelection = (brand: string) => {
    setSelectedBrands(prev => 
      prev.includes(brand) 
        ? prev.filter(b => b !== brand)
        : [...prev, brand]
    );
  };

  const handleGenerateCustomRoute = () => {
    if (selectedBrands.length === 0) return;
    const brandListStr = selectedBrands.join('、');
    onSendMessage(`请帮我规划一条个性化观展路线，我想重点看以下品牌：${brandListStr}。请按最优路径排序展馆（不需要所有展馆都去，只去有这些品牌的展馆），并生成路线标签。`);
    setActivePanel('none');
  };

  const clearSelection = () => {
    setSelectedBrands([]);
  }

  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'zh-CN';
      utterance.rate = 1.1;
      window.speechSynthesis.speak(utterance);
    } else {
      alert("TTS not supported in this browser");
    }
  };

  const deleteScheduleItem = (id: string) => {
    setSchedule(prev => prev.filter(item => item.id !== id));
  };

  // --- Render Helpers ---

  const renderMessageContent = (text: string) => {
    // 1. Terminology Card
    if (text.includes('### 📖 术语百科')) {
      const lines = text.split('\n');
      const titleLine = lines.find(l => l.includes('### 📖')) || '';
      const definitionLine = lines.find(l => l.includes('💡 通俗解读：')) || '';
      const actionLine = lines.find(l => l.includes('🚗 展台实战：')) || '';
      
      const title = titleLine.replace('### 📖 术语百科：', '').trim();
      const definition = definitionLine.replace('**💡 通俗解读：**', '').trim();
      const action = actionLine.replace('**🚗 展台实战：**', '').trim();

      if (!definition && !action) return <div className="whitespace-pre-wrap">{text}</div>;

      const speakContent = `${title}。通俗解读：${definition}。展台实战：${action}`;

      return (
        <div className="bg-white rounded-lg overflow-hidden border border-blue-100 shadow-sm mt-1">
          <div className="bg-blue-50 px-4 py-3 flex items-center justify-between border-b border-blue-100">
             <div className="flex items-center gap-2 font-bold text-blue-900">
               <span>📖</span>
               <span>{title || '术语百科'}</span>
             </div>
             <button 
               onClick={() => speakText(speakContent)}
               className="text-xs bg-white text-blue-600 px-2 py-1 rounded border border-blue-200 hover:bg-blue-50 flex items-center gap-1 transition-colors"
             >
               <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
               </svg>
               语音解读
             </button>
          </div>
          <div className="p-4 space-y-3">
             {definition && (
               <div>
                 <p className="text-xs font-bold text-slate-500 mb-1">💡 通俗解读</p>
                 <p className="text-slate-800">{definition}</p>
               </div>
             )}
             {action && (
               <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                 <p className="text-xs font-bold text-slate-500 mb-1">🚗 展台实战</p>
                 <p className="text-slate-700 text-sm">{action}</p>
               </div>
             )}
          </div>
        </div>
      );
    }
    
    // 2. Schedule Confirmation Card
    if (text.includes('### 📅 日程添加')) {
      const lines = text.split('\n');
      const title = (lines.find(l => l.includes('**事项：**')) || '').replace('**事项：**', '').trim();
      const time = (lines.find(l => l.includes('**时间：**')) || '').replace('**时间：**', '').trim();
      const loc = (lines.find(l => l.includes('**地点：**')) || '').replace('**地点：**', '').trim();
      
      return (
        <div className="mt-2">
           <div className="bg-green-50 border border-green-200 rounded-xl p-4 relative overflow-hidden">
              <div className="relative z-10">
                 <div className="flex items-center gap-2 text-green-800 font-bold mb-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    已添加到日程
                 </div>
                 <h4 className="text-lg font-bold text-slate-800">{title}</h4>
                 <div className="flex gap-4 mt-2 text-sm text-slate-600">
                    <span className="flex items-center gap-1">🕒 {time}</span>
                    <span className="flex items-center gap-1">📍 {loc}</span>
                 </div>
              </div>
           </div>
           <div className="whitespace-pre-wrap mt-2 text-slate-600 text-xs">
             {lines.filter(l => !l.includes('###') && !l.includes('**')).join('\n').trim()}
           </div>
        </div>
      );
    }

    return <div className="whitespace-pre-wrap">{text}</div>;
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100 relative">
      
      {/* 1. DICTIONARY PANEL */}
      {activePanel === 'dict' && (
        <div className="absolute inset-0 z-20 bg-white/95 backdrop-blur-sm flex flex-col animate-fadeIn">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white shadow-sm">
            <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
              <span className="bg-blue-100 p-1.5 rounded-lg text-xl">📖</span> 百科 & 模式
            </h3>
            <button onClick={() => setActivePanel('none')} className="p-2 hover:bg-slate-100 rounded-full text-slate-500">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 bg-slate-50/50">
            
            {/* Modes Section */}
            <div className="mb-6">
               <h4 className="font-bold text-slate-500 mb-3 text-xs uppercase tracking-wider">切换助手模式</h4>
               <div className="grid gap-3">
                 {CHAT_MODES.map(mode => (
                   <div 
                     key={mode.id}
                     className={`relative p-4 rounded-xl border border-transparent shadow-sm hover:shadow-md transition-all flex items-center justify-between gap-3 ${mode.color}`}
                   >
                     {/* Main Click Area */}
                     <div 
                        onClick={() => handleModeClick(mode)}
                        className="flex items-center gap-3 flex-1 cursor-pointer"
                     >
                        <span className="text-2xl">{mode.icon}</span>
                        <div>
                          <h5 className="font-bold">{mode.name}</h5>
                          <p className="text-xs opacity-90">{mode.description}</p>
                        </div>
                     </div>

                     {/* Speak Button */}
                     <button
                        onClick={(e) => {
                          e.stopPropagation();
                          speakText(mode.sampleText);
                        }}
                        className="p-2 rounded-full bg-white/20 hover:bg-white/30 text-inherit backdrop-blur-sm transition-all shrink-0"
                        title="试听语音"
                     >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                        </svg>
                     </button>
                   </div>
                 ))}
               </div>
            </div>

            <div className="border-t border-slate-200 my-4"></div>

            {/* Terms Section */}
            <div>
              <h4 className="font-bold text-slate-500 mb-3 text-xs uppercase tracking-wider">常用汽车术语</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {AUTO_TERMS.map((item) => (
                  <button
                    key={item.term}
                    onClick={() => handleTermClick(item)}
                    className="text-left p-4 rounded-xl bg-white border border-slate-200 hover:border-blue-400 hover:shadow-md transition-all group shadow-sm"
                  >
                    <div className="flex justify-between items-start">
                      <span className="font-bold text-slate-800 group-hover:text-blue-700">{item.term}</span>
                      <span className="text-[10px] px-2 py-1 bg-slate-100 text-slate-500 rounded-full group-hover:bg-blue-100 group-hover:text-blue-800 font-medium">
                        {item.category}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-2 line-clamp-2">
                      {item.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. SCHEDULE PANEL */}
      {activePanel === 'schedule' && (
        <div className="absolute inset-0 z-20 bg-white/95 backdrop-blur-sm flex flex-col animate-fadeIn">
           <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white shadow-sm">
            <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
              <span className="bg-green-100 p-1.5 rounded-lg text-xl">📅</span> 我的观展日程
            </h3>
            <button onClick={() => setActivePanel('none')} className="p-2 hover:bg-slate-100 rounded-full text-slate-500">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 bg-slate-50/50">
            {schedule.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <p>暂无行程安排</p>
                <p className="text-xs mt-2">试试对 AI 说：<br/>"预约下午3点试驾小米汽车"</p>
              </div>
            ) : (
              <div className="space-y-3">
                {schedule.map(item => (
                  <div key={item.id} className="bg-white rounded-xl p-4 border-l-4 border-green-500 shadow-sm flex justify-between items-start group">
                    <div>
                      <h4 className="font-bold text-slate-800">{item.title}</h4>
                      <div className="flex flex-wrap gap-3 mt-2 text-sm text-slate-600">
                         <span className="flex items-center gap-1 bg-slate-100 px-2 py-1 rounded">
                           🕒 {item.time}
                         </span>
                         <span className="flex items-center gap-1 bg-slate-100 px-2 py-1 rounded">
                           📍 {item.location}
                         </span>
                      </div>
                    </div>
                    <button 
                      onClick={() => deleteScheduleItem(item.id)}
                      className="text-slate-300 hover:text-red-500 transition-colors p-1"
                      title="Delete"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. ROUTE PANEL */}
      {activePanel === 'route' && (
        <div className="absolute inset-0 z-20 bg-white/95 backdrop-blur-sm flex flex-col animate-fadeIn">
           <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white shadow-sm">
            <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
              <span className="bg-indigo-100 p-1.5 rounded-lg text-xl">🗺️</span> 路线规划
            </h3>
            <button onClick={() => setActivePanel('none')} className="p-2 hover:bg-slate-100 rounded-full text-slate-500">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          {/* Route Tabs */}
          <div className="flex border-b border-slate-200">
            <button 
              onClick={() => setRouteTab('indoor')}
              className={`flex-1 py-3 text-sm font-medium transition-colors ${routeTab === 'indoor' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
            >
              🏢 官方路线
            </button>
            <button 
              onClick={() => setRouteTab('custom')}
              className={`flex-1 py-3 text-sm font-medium transition-colors ${routeTab === 'custom' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
            >
              ✨ 个性定制
            </button>
            <button 
              onClick={() => setRouteTab('outdoor')}
              className={`flex-1 py-3 text-sm font-medium transition-colors ${routeTab === 'outdoor' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
            >
              🚗 交通导航
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 bg-slate-50/50">
            {/* INDOOR TAB */}
            {routeTab === 'indoor' && (
              <div className="space-y-4">
                 <p className="text-xs text-slate-500 mb-2">为您推荐官方精选观展路线，点击即可生成。</p>
                 {PRESET_ROUTES.map(route => (
                   <button 
                     key={route.id}
                     onClick={() => handleRouteClick(route)}
                     className="w-full bg-white p-4 rounded-xl border border-slate-200 hover:border-indigo-400 hover:shadow-md transition-all text-left flex items-start gap-4 group"
                   >
                     <div className="bg-indigo-50 text-indigo-600 w-10 h-10 rounded-full flex items-center justify-center font-bold shrink-0">
                       {route.halls.length}
                     </div>
                     <div>
                       <h4 className="font-bold text-slate-800 group-hover:text-indigo-700">{route.name}</h4>
                       <p className="text-xs text-slate-500 mt-1">{route.description}</p>
                       <div className="flex gap-1 mt-2">
                         {route.halls.map(hall => (
                           <span key={hall} className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded text-slate-600">{hall}</span>
                         ))}
                       </div>
                     </div>
                   </button>
                 ))}
              </div>
            )}

            {/* CUSTOM TAB */}
            {routeTab === 'custom' && (
              <div className="flex flex-col h-full">
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <p className="text-xs text-slate-500">请选择您感兴趣的品牌（可多选）：</p>
                    <div className="flex items-center gap-2">
                      <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-bold">
                         已选: {selectedBrands.length}
                      </span>
                      {selectedBrands.length > 0 && (
                        <button onClick={clearSelection} className="text-xs text-slate-400 hover:text-red-500">
                          清空
                        </button>
                      )}
                    </div>
                  </div>
                  
                  <div className="space-y-4 pb-20">
                    {HALL_DATA.map((hall) => (
                      <div key={hall.id} className="bg-white rounded-xl p-3 border border-slate-200">
                        <div className="flex items-center gap-2 mb-2 border-b border-slate-100 pb-2">
                          <span className={`text-[10px] font-bold text-white px-1.5 py-0.5 rounded ${hall.color}`}>
                            {hall.id}
                          </span>
                          <span className="text-xs font-bold text-slate-700 truncate">{hall.description}</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {hall.brands.map((brand) => {
                            const isSelected = selectedBrands.includes(brand);
                            return (
                              <button
                                key={brand}
                                onClick={() => toggleBrandSelection(brand)}
                                className={`text-[11px] px-2.5 py-1.5 rounded-lg border transition-all ${
                                  isSelected 
                                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-md transform scale-105' 
                                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-indigo-300'
                                }`}
                              >
                                {brand}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Floating Generate Button */}
                <div className="absolute bottom-4 left-4 right-4 z-10">
                   <button
                     onClick={handleGenerateCustomRoute}
                     disabled={selectedBrands.length === 0}
                     className={`w-full py-3.5 rounded-xl font-bold shadow-lg flex items-center justify-center gap-2 transition-all ${
                       selectedBrands.length > 0
                         ? 'bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-indigo-500/30'
                         : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                     }`}
                   >
                     <span>✨ 生成专属路线</span>
                     {selectedBrands.length > 0 && (
                        <span className="bg-white/20 text-[10px] px-1.5 rounded text-white">
                          {selectedBrands.length}
                        </span>
                     )}
                   </button>
                </div>
              </div>
            )}

            {/* OUTDOOR TAB */}
            {routeTab === 'outdoor' && (
              <div className="space-y-4">
                <p className="text-xs text-slate-500 mb-2">请选择您的出发方式或地点：</p>
                <div className="grid grid-cols-2 gap-3">
                   <button onClick={() => handleOutdoorQuery("长沙火车站")} className="bg-white p-4 rounded-xl border border-slate-200 hover:border-blue-400 text-center">
                      <span className="text-2xl block mb-2">🚄</span>
                      <span className="text-sm font-bold text-slate-700">长沙南站</span>
                   </button>
                   <button onClick={() => handleOutdoorQuery("黄花机场")} className="bg-white p-4 rounded-xl border border-slate-200 hover:border-blue-400 text-center">
                      <span className="text-2xl block mb-2">✈️</span>
                      <span className="text-sm font-bold text-slate-700">黄花机场</span>
                   </button>
                   <button onClick={() => handleOutdoorQuery("五一广场")} className="bg-white p-4 rounded-xl border border-slate-200 hover:border-blue-400 text-center">
                      <span className="text-2xl block mb-2">🌆</span>
                      <span className="text-sm font-bold text-slate-700">五一广场</span>
                   </button>
                   <button onClick={() => handleOutdoorQuery("我的位置")} className="bg-white p-4 rounded-xl border border-slate-200 hover:border-blue-400 text-center">
                      <span className="text-2xl block mb-2">📍</span>
                      <span className="text-sm font-bold text-slate-700">自驾/导航</span>
                   </button>

                   <a 
                     href="#" 
                     target="_blank" 
                     rel="noopener noreferrer"
                     className="col-span-2 bg-gradient-to-r from-yellow-400 to-yellow-500 p-4 rounded-xl shadow-md hover:shadow-lg hover:from-yellow-500 hover:to-yellow-600 transition-all text-center flex items-center justify-center gap-3 group text-white"
                   >
                      <span className="text-2xl bg-white/20 p-2 rounded-full">🚖</span>
                      <div className="text-left">
                        <span className="block font-bold text-lg leading-none">打车方案</span>
                        <span className="text-xs text-yellow-50 opacity-90">一键跳转约车平台</span>
                      </div>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-auto opacity-70 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                      </svg>
                   </a>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. BRAND PANEL */}
      {activePanel === 'brand' && (
        <div className="absolute inset-0 z-20 bg-white/95 backdrop-blur-sm flex flex-col animate-fadeIn">
           <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white shadow-sm">
            <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
              <span className="bg-purple-100 p-1.5 rounded-lg text-xl">🚘</span> 展厅品牌指南
            </h3>
            <button onClick={() => setActivePanel('none')} className="p-2 hover:bg-slate-100 rounded-full text-slate-500">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 bg-slate-50/50">
             <div className="space-y-6">
               {HALL_DATA.map((hall) => (
                 <div key={hall.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                    {/* Header with Image */}
                    <div className="h-32 bg-slate-200 relative">
                       <img 
                         src={hall.image} 
                         alt={hall.name}
                         className="w-full h-full object-cover"
                       />
                       <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex flex-col justify-end p-4">
                         <div className="flex items-center gap-2">
                            <span className="bg-white/20 backdrop-blur-md text-white px-2 py-0.5 rounded text-sm font-bold border border-white/30">
                              {hall.id}
                            </span>
                            <h3 className="text-white font-bold text-lg shadow-black drop-shadow-md">
                              {hall.name.split(' ')[1] || hall.name}
                            </h3>
                         </div>
                         <p className="text-white/80 text-xs mt-1 truncate">{hall.description}</p>
                       </div>
                    </div>
                    
                    {/* Brands Grid */}
                    <div className="p-4">
                      <div className="flex flex-wrap gap-2">
                        {hall.brands.map(brand => (
                          <button 
                            key={brand}
                            onClick={() => handleBrandClick(brand, hall.id)}
                            className="text-xs bg-slate-50 hover:bg-purple-50 text-slate-600 hover:text-purple-700 px-3 py-1.5 rounded-full border border-slate-200 hover:border-purple-200 transition-all"
                          >
                            {brand}
                          </button>
                        ))}
                      </div>
                    </div>
                 </div>
               ))}
             </div>
          </div>
        </div>
      )}

      {/* 5. VR PANEL */}
      {activePanel === 'vr' && (
        <div className="absolute inset-0 z-20 bg-white/95 backdrop-blur-sm flex flex-col animate-fadeIn">
           <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white shadow-sm">
            <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
              <span className="bg-black text-white p-1.5 rounded-lg text-xl">🕶️</span> VR 沉浸试驾
            </h3>
            <button onClick={() => setActivePanel('none')} className="p-2 hover:bg-slate-100 rounded-full text-slate-500">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 bg-slate-50/50">
             <div className="grid grid-cols-1 gap-4">
               {VR_CARS.map((car) => (
                 <div key={car.id} className="bg-white rounded-2xl shadow-lg overflow-hidden border border-slate-100 group">
                    <div className="h-48 relative overflow-hidden">
                       <img 
                         src={car.image} 
                         alt={car.name}
                         className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                       />
                       <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-5">
                          <span className="text-white/80 text-xs font-bold uppercase tracking-wider mb-1">{car.brand}</span>
                          <h3 className="text-white font-bold text-2xl">{car.name}</h3>
                       </div>
                       <div className="absolute top-3 right-3 bg-black/50 backdrop-blur-md text-white text-[10px] px-2 py-1 rounded-full border border-white/20 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span>
                          VR Ready
                       </div>
                    </div>
                    <div className="p-4 flex items-center justify-between">
                       <p className="text-xs text-slate-500">
                         360° 全景内饰体验，身临其境感受豪华座舱。
                       </p>
                       <a 
                         href={car.url} 
                         target="_blank" 
                         rel="noopener noreferrer"
                         className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-all ${car.url !== '#' ? 'bg-black text-white hover:bg-slate-800 shadow-md hover:shadow-lg' : 'bg-slate-100 text-slate-400 cursor-not-allowed'}`}
                       >
                         <span>进入体验</span>
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                         </svg>
                       </a>
                    </div>
                 </div>
               ))}
             </div>
          </div>
        </div>
      )}

      {/* Main Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-4 text-white flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <div>
            <h2 className="font-bold text-lg leading-tight">Auto Show AI</h2>
            <div className="flex items-center gap-2">
               <p className="text-xs text-blue-100 flex items-center gap-1">
                 <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                 Online
               </p>
               {currentMode && (
                 <span className={`text-[10px] px-1.5 py-0.5 rounded-full flex items-center gap-1 ${currentMode.id === 'xiang' ? 'bg-red-500 text-white' : 'bg-white/20 text-white'}`}>
                   {currentMode.icon} {currentMode.name}
                 </span>
               )}
            </div>
          </div>
        </div>
        
        {/* Tools Buttons */}
        <div className="flex gap-2">
           <button 
            onClick={() => setActivePanel(activePanel === 'vr' ? 'none' : 'vr')}
            className={`p-2 rounded-lg transition-all flex flex-col items-center justify-center gap-0.5 min-w-[3rem] ${activePanel === 'vr' ? 'bg-white text-blue-600' : 'bg-white/10 hover:bg-white/20 text-white'}`}
            title="VR Experience"
          >
            <span className="text-xl">🕶️</span>
            <span className="text-[10px] font-medium">VR试驾</span>
          </button>
           <button 
            onClick={() => setActivePanel(activePanel === 'brand' ? 'none' : 'brand')}
            className={`p-2 rounded-lg transition-all flex flex-col items-center justify-center gap-0.5 min-w-[3rem] ${activePanel === 'brand' ? 'bg-white text-blue-600' : 'bg-white/10 hover:bg-white/20 text-white'}`}
            title="Brand Guide"
          >
            <span className="text-xl">🚘</span>
            <span className="text-[10px] font-medium">品牌</span>
          </button>
          <button 
            onClick={() => setActivePanel(activePanel === 'route' ? 'none' : 'route')}
            className={`p-2 rounded-lg transition-all flex flex-col items-center justify-center gap-0.5 min-w-[3rem] ${activePanel === 'route' ? 'bg-white text-blue-600' : 'bg-white/10 hover:bg-white/20 text-white'}`}
            title="Route Planning"
          >
            <span className="text-xl">🗺️</span>
            <span className="text-[10px] font-medium">路线</span>
          </button>
          <button 
            onClick={() => setActivePanel(activePanel === 'schedule' ? 'none' : 'schedule')}
            className={`p-2 rounded-lg transition-all flex flex-col items-center justify-center gap-0.5 min-w-[3rem] relative ${activePanel === 'schedule' ? 'bg-white text-blue-600' : 'bg-white/10 hover:bg-white/20 text-white'}`}
          >
            <span className="text-xl">📅</span>
            <span className="text-[10px] font-medium">日程</span>
            {schedule.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] flex items-center justify-center border border-white">
                {schedule.length}
              </span>
            )}
          </button>
          <button 
            onClick={() => setActivePanel(activePanel === 'dict' ? 'none' : 'dict')}
            className={`p-2 rounded-lg transition-all flex flex-col items-center justify-center gap-0.5 min-w-[3rem] ${activePanel === 'dict' ? 'bg-white text-blue-600' : 'bg-white/10 hover:bg-white/20 text-white'}`}
          >
            <span className="text-xl">📖</span>
            <span className="text-[10px] font-medium">词典</span>
          </button>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 scrollbar-hide">
        {messages.length === 0 && (
          <div className="text-center mt-10 text-slate-400 px-4">
            <p className="mb-2 text-4xl">👋</p>
            <p>Welcome to the Changsha Auto Show!</p>
            <p className="text-sm mt-2 mb-6">Explore the map, plan your route, or book a test drive.</p>
            <div className="flex flex-wrap justify-center gap-2">
              <button onClick={() => setActivePanel('brand')} className="text-xs bg-white border border-slate-200 px-3 py-2 rounded-full hover:bg-blue-50 text-slate-600">
                🚘 展厅品牌 (Brands)
              </button>
              <button onClick={() => setActivePanel('vr')} className="text-xs bg-white border border-slate-200 px-3 py-2 rounded-full hover:bg-blue-50 text-slate-600">
                🕶️ VR 试驾 (VR)
              </button>
              <button onClick={() => setActivePanel('route')} className="text-xs bg-white border border-slate-200 px-3 py-2 rounded-full hover:bg-blue-50 text-slate-600">
                🗺️ 推荐路线 (Routes)
              </button>
              <button onClick={() => onSendMessage("预约下午3点比亚迪试驾")} className="text-xs bg-white border border-slate-200 px-3 py-2 rounded-full hover:bg-blue-50 text-slate-600">
                📅 预约试驾 (Book)
              </button>
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[90%] rounded-2xl p-4 shadow-sm text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white rounded-br-none'
                  : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'
              }`}
            >
              {msg.role === 'model' ? renderMessageContent(msg.text) : msg.text}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-none p-4 shadow-sm">
              <div className="flex space-x-2">
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-slate-100 shrink-0">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="问展位、查路线、约试驾..."
            className="flex-1 px-4 py-3 bg-slate-100 border border-transparent rounded-xl focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500 transition-all text-sm"
          />
          <button
            type="submit"
            disabled={isLoading || !inputText.trim()}
            className={`p-3 rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-500/30 transition-all ${
              isLoading || !inputText.trim() ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-700 active:scale-95'
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 transform rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatInterface;