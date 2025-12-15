import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, MicOff, Plus, Image as ImageIcon, X } from 'lucide-react';
import { blobToBase64 } from '../utils/helpers';

interface InputAreaProps {
  onSendMessage: (text: string, attachment?: { type: 'image', data: string, mimeType: string }) => void;
  isLoading: boolean;
}

export const InputArea: React.FC<InputAreaProps> = ({ onSendMessage, isLoading }) => {
  const [input, setInput] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [attachment, setAttachment] = useState<{ url: string, file: File } | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Setup Speech Recognition
    if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(prev => prev ? prev + " " + transcript : transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error("Speech Error:", event.error);
        setIsListening(false);
      };
      
      recognitionRef.current.onend = () => setIsListening(false);
    }
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) return alert("Speech recognition not supported.");
    
    if (isListening) {
      recognitionRef.current.stop();
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (e) {
        recognitionRef.current.stop();
        setIsListening(false);
      }
    }
  };

  const handleSend = async () => {
    if ((!input.trim() && !attachment) || isLoading) return;
    
    let attachData;
    if (attachment) {
      const base64 = await blobToBase64(attachment.file);
      attachData = { type: 'image' as const, data: base64, mimeType: attachment.file.type };
    }

    onSendMessage(input, attachData);
    setInput("");
    setAttachment(null);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setAttachment({ url, file });
    }
  };

  return (
    <div className="absolute bottom-0 w-full px-4 pb-6 pt-10 bg-gradient-to-t from-[#050505] via-[#050505] to-transparent z-20">
      <div className="max-w-3xl mx-auto relative glass-panel rounded-[24px] p-2 flex flex-col shadow-2xl shadow-black/50 border border-[#27272a] transition-colors focus-within:border-purple-500/50 bg-[#121214]/85 backdrop-blur-xl">
        
        {/* Attachment Preview */}
        {attachment && (
          <div className="px-4 pt-2 pb-0 flex items-center gap-2">
            <div className="relative group">
              <img src={attachment.url} alt="Preview" className="h-12 w-12 rounded object-cover border border-white/10" />
              <button 
                onClick={() => setAttachment(null)}
                className="absolute -top-2 -right-2 bg-red-500 rounded-full p-0.5 text-white shadow-md hover:bg-red-600"
              >
                <X size={12} />
              </button>
            </div>
          </div>
        )}

        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => { 
            setInput(e.target.value); 
            e.target.style.height = 'auto'; 
            e.target.style.height = Math.min(e.target.scrollHeight, 160) + 'px'; 
          }}
          onKeyDown={(e) => { if(e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
          placeholder={isListening ? "Listening..." : "Message Cortex Prime..."}
          rows={1}
          className="w-full bg-transparent text-white placeholder-gray-500 px-4 py-3 outline-none resize-none no-scrollbar max-h-[160px] min-h-[50px] text-[15px]"
        />
        
        <div className="flex justify-between items-center px-2 pb-1">
          <div className="flex gap-1">
            <button className="p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-colors">
              <Plus size={20}/>
            </button>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-colors"
            >
              <ImageIcon size={20}/>
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*" 
              onChange={handleFileSelect}
            />
          </div>
          <div className="flex gap-2">
            <button 
              onClick={toggleListening}
              className={`p-2 rounded-full transition-all duration-300 ${isListening ? 'bg-red-500/20 text-red-400 animate-pulse' : 'hover:bg-white/5 text-gray-400 hover:text-white'}`}
            >
              {isListening ? <MicOff size={20} /> : <Mic size={20} />}
            </button>
            <button 
              onClick={handleSend}
              disabled={(!input.trim() && !attachment) || isLoading}
              className={`p-2 rounded-xl transition-all duration-200 ${input.trim() || attachment ? 'bg-white text-black translate-x-0 shadow-[0_0_15px_rgba(255,255,255,0.3)]' : 'bg-[#27272a] text-gray-600 cursor-not-allowed'}`}
            >
              <Send size={20} className={input.trim() || attachment ? "translate-x-0.5" : ""} />
            </button>
          </div>
        </div>
        {isListening && <div className="absolute -top-8 left-1/2 -translate-x-1/2 text-xs text-red-400 font-bold tracking-widest uppercase animate-pulse">Recording Audio...</div>}
      </div>
    </div>
  );
};