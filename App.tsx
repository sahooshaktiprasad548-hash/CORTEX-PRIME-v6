import React, { useState, useEffect, useCallback } from 'react';
import { 
  Menu, Plus, MessageSquare, Settings, Trash2, X, Download, 
  BrainCircuit, Check, Image as ImageIcon, Volume2, Mic, MicOff, Send
} from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { ChatArea } from './components/ChatArea';
import { InputArea } from './components/InputArea';
import { SettingsModal } from './components/SettingsModal';
import { Session, Message, Persona, PERSONAS } from './types';
import { generateId } from './utils/helpers';
import { GeminiService } from './services/gemini';

const App: React.FC = () => {
  // State
  const [sessions, setSessions] = useState<Session[]>(() => {
    const saved = localStorage.getItem("cortex_sessions");
    return saved ? JSON.parse(saved) : [{ id: generateId(), title: "New Chat", messages: [], timestamp: Date.now() }];
  });
  const [currentSessionId, setCurrentSessionId] = useState<string>(sessions[0].id);
  const [userName, setUserName] = useState<string>(localStorage.getItem("cortex_username") || "User");
  const [personaId, setPersonaId] = useState<string>(localStorage.getItem("cortex_persona") || "default");
  
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(window.innerWidth > 768);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null);

  // Derived
  const currentSession = sessions.find(s => s.id === currentSessionId) || sessions[0];
  const currentPersona = PERSONAS[personaId as keyof typeof PERSONAS] || PERSONAS.default;

  // Persistence
  useEffect(() => { localStorage.setItem("cortex_sessions", JSON.stringify(sessions)); }, [sessions]);
  useEffect(() => { localStorage.setItem("cortex_username", userName); }, [userName]);
  useEffect(() => { localStorage.setItem("cortex_persona", personaId); }, [personaId]);

  // Session Management
  const createNewSession = useCallback(() => {
    const newSession: Session = { id: generateId(), title: "New Chat", messages: [], timestamp: Date.now() };
    setSessions(prev => [newSession, ...prev]);
    setCurrentSessionId(newSession.id);
    if (window.innerWidth < 768) setSidebarOpen(false);
  }, []);

  const deleteSession = useCallback((id: string) => {
    setSessions(prev => {
      const filtered = prev.filter(s => s.id !== id);
      if (filtered.length === 0) {
        return [{ id: generateId(), title: "New Chat", messages: [], timestamp: Date.now() }];
      }
      return filtered;
    });
    if (currentSessionId === id) {
      setCurrentSessionId(prev => {
        const remaining = sessions.filter(s => s.id !== id);
        return remaining.length > 0 ? remaining[0].id : prev;
      });
    }
  }, [sessions, currentSessionId]);

  const updateSessionMessages = useCallback((id: string, newMessages: Message[]) => {
    setSessions(prev => prev.map(s => {
      if (s.id === id) {
        // Auto-generate title from first user message if it's "New Chat"
        let title = s.title;
        if (s.title === "New Chat" && newMessages.length > 0) {
          const firstUserMsg = newMessages.find(m => m.role === 'user');
          if (firstUserMsg) {
            title = firstUserMsg.content.slice(0, 30) + (firstUserMsg.content.length > 30 ? "..." : "");
          }
        }
        return { ...s, messages: newMessages, title };
      }
      return s;
    }));
  }, []);

  // Handlers
  const handleSendMessage = async (text: string, attachment?: { type: 'image', data: string, mimeType: string }) => {
    if (!text.trim() && !attachment) return;

    const userMsg: Message = {
      id: generateId(),
      role: 'user',
      content: text,
      timestamp: Date.now(),
      type: 'text',
      attachment: attachment ? { url: `data:${attachment.mimeType};base64,${attachment.data}` } : undefined
    };

    const updatedMessages = [...currentSession.messages, userMsg];
    updateSessionMessages(currentSessionId, updatedMessages);
    setIsLoading(true);

    try {
      // Determine if image generation is requested
      const lowerText = text.toLowerCase();
      const isImageRequest = lowerText.startsWith("generate image") || lowerText.startsWith("create an image") || lowerText.startsWith("draw");

      let aiMsg: Message;

      if (isImageRequest) {
        const prompt = text.replace(/generate image|create an image|draw/gi, "").trim();
        const imageUrl = await GeminiService.generateImage(prompt);
        aiMsg = {
          id: generateId(),
          role: 'ai',
          content: `Generated image for: **${prompt}**`,
          timestamp: Date.now(),
          type: 'image',
          src: imageUrl
        };
      } else {
        // Text generation
        const responseText = await GeminiService.generateText(
          text, 
          currentPersona.prompt, 
          attachment ? { inlineData: { data: attachment.data, mimeType: attachment.mimeType } } : undefined
        );
        
        aiMsg = {
          id: generateId(),
          role: 'ai',
          content: responseText,
          timestamp: Date.now(),
          type: 'text'
        };
      }

      updateSessionMessages(currentSessionId, [...updatedMessages, aiMsg]);
    } catch (error: any) {
      const errorMsg: Message = {
        id: generateId(),
        role: 'ai',
        content: `**Error:** ${error.message || "Something went wrong."}`,
        timestamp: Date.now(),
        type: 'text'
      };
      updateSessionMessages(currentSessionId, [...updatedMessages, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportChat = () => {
    const text = currentSession.messages.map(m => `${m.role.toUpperCase()}: ${m.content}`).join("\n\n");
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cortex-chat-${currentSession.title.replace(/\s+/g, '-').toLowerCase()}.txt`;
    a.click();
  };

  return (
    <div className="flex h-[100dvh] bg-[#050505] text-white overflow-hidden relative">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-20 md:hidden backdrop-blur-sm animate-fade-in"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <Sidebar 
        isOpen={sidebarOpen}
        sessions={sessions}
        currentSessionId={currentSessionId}
        onSelectSession={(id) => { setCurrentSessionId(id); if (window.innerWidth < 768) setSidebarOpen(false); }}
        onDeleteSession={deleteSession}
        onNewSession={createNewSession}
        onCloseMobile={() => setSidebarOpen(false)}
        userName={userName}
        personaName={currentPersona.name}
        onOpenSettings={() => setShowSettings(true)}
      />

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full relative w-full bg-[#050505]">
        {/* Header */}
        <header className="h-14 border-b border-[#27272a] flex items-center px-4 justify-between bg-[#050505]/80 backdrop-blur-md z-10 absolute top-0 w-full">
          <div className="flex items-center gap-3">
            {!sidebarOpen && (
              <button onClick={() => setSidebarOpen(true)} className="p-2 hover:bg-[#27272a] rounded-lg text-gray-400 transition-colors">
                <Menu size={20} />
              </button>
            )}
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-indigo-400">
                Cortex Prime
              </span>
              <span className="text-[10px] bg-[#27272a] text-gray-400 px-1.5 py-0.5 rounded border border-white/5">v6.0</span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={handleExportChat} className="p-2 text-gray-500 hover:text-white hover:bg-[#27272a] rounded-lg transition-colors" title="Export Chat">
              <Download size={18} />
            </button>
          </div>
        </header>

        {/* Chat Area */}
        <ChatArea 
          messages={currentSession.messages} 
          isLoading={isLoading} 
          userName={userName}
          onImageClick={setFullscreenImage}
          onSuggestionClick={handleSendMessage}
        />

        {/* Input Area - Sticky Bottom */}
        <InputArea 
          onSendMessage={handleSendMessage}
          isLoading={isLoading}
        />
      </main>

      {/* Settings Modal */}
      {showSettings && (
        <SettingsModal 
          userName={userName}
          setUserName={setUserName}
          personaId={personaId}
          setPersonaId={setPersonaId}
          onClose={() => setShowSettings(false)}
          onReset={() => {
            if (confirm("Clear all chat history?")) {
              setSessions([{ id: generateId(), title: "New Chat", messages: [], timestamp: Date.now() }]);
              setShowSettings(false);
            }
          }}
        />
      )}

      {/* Fullscreen Image */}
      {fullscreenImage && (
        <div 
          className="fixed inset-0 z-[60] bg-black/95 backdrop-blur-xl flex items-center justify-center p-4 animate-fade-in" 
          onClick={() => setFullscreenImage(null)}
        >
          <button className="absolute top-4 right-4 text-white/50 hover:text-white">
            <X size={32}/>
          </button>
          <img 
            src={fullscreenImage} 
            className="max-w-full max-h-screen rounded-lg shadow-2xl animate-scale-in" 
            onClick={(e) => e.stopPropagation()} 
            alt="Fullscreen"
          />
        </div>
      )}
    </div>
  );
};

export default App;