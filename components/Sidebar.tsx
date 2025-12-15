import React from 'react';
import { Plus, X, MessageSquare, Trash2, Settings } from 'lucide-react';
import { Session } from '../types';

interface SidebarProps {
  isOpen: boolean;
  sessions: Session[];
  currentSessionId: string;
  onSelectSession: (id: string) => void;
  onDeleteSession: (id: string) => void;
  onNewSession: () => void;
  onCloseMobile: () => void;
  userName: string;
  personaName: string;
  onOpenSettings: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen, sessions, currentSessionId, onSelectSession, onDeleteSession, 
  onNewSession, onCloseMobile, userName, personaName, onOpenSettings
}) => {
  return (
    <aside 
      className={`fixed md:relative z-30 w-72 h-full bg-[#09090b] border-r border-[#27272a] flex flex-col transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0 md:w-0 md:border-none overflow-hidden'}`}
    >
      <div className="p-4 flex items-center justify-between">
        <button onClick={onNewSession} className="flex-1 bg-[#27272a] hover:bg-[#3f3f46] text-white py-3 px-4 rounded-xl flex items-center gap-2 transition-colors border border-white/5 shadow-sm">
          <Plus className="text-purple-400" size={18} />
          <span className="font-medium text-sm">New Chat</span>
        </button>
        <button onClick={onCloseMobile} className="md:hidden ml-2 p-2 text-gray-500 hover:text-white">
          <X size={20}/>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar px-3 pb-4">
        <div className="text-[10px] font-bold text-gray-500 mb-3 px-2 uppercase tracking-widest">History</div>
        <div className="space-y-1">
          {sessions.map(s => (
            <div 
              key={s.id} 
              onClick={() => onSelectSession(s.id)} 
              className={`group relative p-3 rounded-lg cursor-pointer flex items-center gap-3 transition-all ${s.id === currentSessionId ? 'bg-[#27272a] text-white border border-white/5' : 'text-gray-400 hover:bg-[#18181b] hover:text-gray-200'}`}
            >
              <MessageSquare size={16} className={s.id === currentSessionId ? "text-purple-400" : "text-gray-600"} />
              <span className="text-sm truncate flex-1">{s.title}</span>
              <button 
                onClick={(e) => { e.stopPropagation(); onDeleteSession(s.id); }} 
                className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 transition-opacity"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="p-4 border-t border-[#27272a] bg-[#0c0c0e]">
        <div 
          className="flex items-center gap-3 cursor-pointer hover:bg-[#27272a] p-2 rounded-lg transition-colors"
          onClick={onOpenSettings}
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-xs font-bold text-white shadow-lg shadow-purple-900/40">
            {userName.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium truncate text-gray-200">{userName}</div>
            <div className="text-xs text-purple-400 flex items-center gap-1">
              {personaName}
            </div>
          </div>
          <Settings size={16} className="text-gray-500" />
        </div>
      </div>
    </aside>
  );
};