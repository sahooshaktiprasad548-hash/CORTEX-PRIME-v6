import React, { useRef, useEffect } from 'react';
import { Message } from '../types';
import { BrainCircuit, Image as ImageIcon, Code, Sparkles, Bot, User, Volume2, Copy } from 'lucide-react';
import { GeminiService } from '../services/gemini';
// We assume 'marked' and 'DOMPurify' are loaded globally from index.html as per legacy request, 
// but using a cleaner implementation for React is better. 
// For this environment, we'll access window.marked or handle simple text.
declare const marked: any;
declare const DOMPurify: any;

interface ChatAreaProps {
  messages: Message[];
  isLoading: boolean;
  userName: string;
  onImageClick: (src: string) => void;
  onSuggestionClick: (text: string) => void;
}

export const ChatArea: React.FC<ChatAreaProps> = ({ messages, isLoading, userName, onImageClick, onSuggestionClick }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const speak = (text: string) => {
    GeminiService.speakText(text.replace(/[*#`]/g, ''));
  };

  const renderContent = (content: string) => {
    if (typeof marked !== 'undefined') {
       return { __html: DOMPurify.sanitize(marked.parse(content)) };
    }
    return { __html: content };
  };

  return (
    <div className="flex-1 overflow-y-auto pt-20 pb-4 px-4 md:px-0 scroll-smooth custom-scrollbar">
      <div className="max-w-3xl mx-auto w-full pb-32"> {/* Added padding bottom to prevent input overlap */}
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4 select-none animate-fade-in">
            <div className="w-20 h-20 bg-gradient-to-tr from-purple-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-purple-900/30 mb-6 relative overflow-hidden group">
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
              <BrainCircuit size={40} className="text-white" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">Welcome back, {userName}</h2>
            <p className="text-gray-500 mb-10 max-w-md">Your advanced AI workspace. Capable of coding, image generation, and complex reasoning.</p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg">
              {[
                {icon: ImageIcon, text: "Generate a futuristic landscape", sub: "Image Generation"},
                {icon: Code, text: "Write a Python script for scraping", sub: "Coding Task"},
                {icon: Sparkles, text: "Explain String Theory simply", sub: "Reasoning"},
                {icon: Bot, text: "Create a workout plan for abs", sub: "Personal Assistant"}
              ].map((s, i) => (
                <button 
                  key={i} 
                  onClick={() => onSuggestionClick(s.text)} 
                  className="flex items-center gap-4 p-4 bg-[#121214] border border-[#27272a] hover:border-purple-500/40 hover:bg-[#18181b] rounded-xl transition-all text-left group"
                >
                  <div className="p-2.5 rounded-lg bg-[#27272a] group-hover:bg-purple-500/20 group-hover:text-purple-400 transition-colors text-gray-400">
                    <s.icon size={18} />
                  </div>
                  <div>
                    <span className="block text-sm text-gray-200 font-medium group-hover:text-white">{s.text}</span>
                    <span className="block text-[10px] text-gray-600 group-hover:text-gray-500">{s.sub}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex gap-4 animate-fade-in ${msg.role === 'user' ? 'justify-end' : ''}`}>
                
                {msg.role === 'ai' && (
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-indigo-600 flex-shrink-0 flex items-center justify-center shadow-lg mt-1">
                    <Bot size={16} className="text-white" />
                  </div>
                )}

                <div className={`flex flex-col max-w-[90%] md:max-w-[80%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                  <div className={`relative px-5 py-4 rounded-2xl shadow-sm overflow-hidden ${msg.role === 'user' ? 'bg-[#27272a] text-white rounded-tr-sm border border-white/5' : 'text-gray-100 min-w-[300px]'}`}>
                    
                    {/* User Image Attachment */}
                    {msg.attachment && (
                      <div className="mb-3 rounded-lg overflow-hidden border border-white/10">
                         <img src={msg.attachment.url} alt="Attachment" className="max-w-full h-auto max-h-[200px]" />
                      </div>
                    )}

                    {/* Text Content */}
                    {msg.type === 'text' && (
                      <div className="markdown-body" dangerouslySetInnerHTML={renderContent(msg.content)} />
                    )}
                    
                    {/* Generated Image Content */}
                    {msg.type === 'image' && msg.src && (
                      <div className="flex flex-col gap-2">
                        <p className="text-sm text-gray-300 mb-1">{msg.content.replace(/\*\*/g, '')}</p>
                        <div className="relative rounded-xl overflow-hidden border border-[#27272a] bg-black group cursor-zoom-in" onClick={() => onImageClick(msg.src!)}>
                          <img 
                            src={msg.src} 
                            alt="Generated" 
                            className="w-full h-auto max-h-[400px] object-cover transition-transform duration-500 group-hover:scale-105" 
                            loading="lazy" 
                          />
                        </div>
                      </div>
                    )}

                    {/* Action Bar (Only for AI) */}
                    {msg.role === 'ai' && (
                      <div className="flex items-center gap-3 mt-3 pt-3 border-t border-white/5">
                        <button onClick={() => speak(msg.content)} className="text-gray-500 hover:text-purple-400 transition-colors" title="Read Aloud">
                          <Volume2 size={14} />
                        </button>
                        <button onClick={() => copyToClipboard(msg.content)} className="text-gray-500 hover:text-purple-400 transition-colors" title="Copy Text">
                          <Copy size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="text-[10px] text-gray-600 mt-1.5 px-1 font-mono">
                    {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </div>
                </div>

                {msg.role === 'user' && (
                  <div className="w-8 h-8 rounded-lg bg-[#18181b] border border-white/10 flex-shrink-0 flex items-center justify-center mt-1">
                    <User size={16} className="text-gray-400" />
                  </div>
                )}
              </div>
            ))}
            
            {isLoading && (
              <div className="flex gap-4 animate-fade-in">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-indigo-600 flex-shrink-0 flex items-center justify-center mt-1">
                  <Bot size={16} className="text-white" />
                </div>
                <div className="flex items-center gap-1 h-10 px-2">
                  <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce"></span>
                  <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{animationDelay: '0.15s'}}></span>
                  <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{animationDelay: '0.3s'}}></span>
                </div>
              </div>
            )}
            <div ref={scrollRef} />
          </div>
        )}
      </div>
    </div>
  );
};