import React from 'react';
import { Settings, X, Trash2 } from 'lucide-react';
import { PERSONAS } from '../types';

interface SettingsModalProps {
  userName: string;
  setUserName: (name: string) => void;
  personaId: string;
  setPersonaId: (id: string) => void;
  onClose: () => void;
  onReset: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  userName, setUserName, personaId, setPersonaId, onClose, onReset
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in p-4">
      <div className="bg-[#121214] w-full max-w-md rounded-2xl border border-[#27272a] shadow-2xl overflow-hidden animate-scale-in">
        <div className="p-4 border-b border-[#27272a] flex justify-between items-center bg-[#18181b]">
          <h3 className="font-bold text-white flex items-center gap-2"><Settings size={18} /> System Settings</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X size={20}/>
          </button>
        </div>
        <div className="p-6 space-y-5">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Display Name</label>
            <input 
              type="text" 
              value={userName} 
              onChange={(e) => setUserName(e.target.value)}
              className="w-full bg-[#09090b] border border-[#27272a] text-white p-3 rounded-xl focus:border-purple-500 outline-none transition-colors"
            />
          </div>
          
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">AI Persona (Mode)</label>
            <div className="grid grid-cols-3 gap-2">
              {Object.entries(PERSONAS).map(([key, p]) => (
                <button 
                  key={key} 
                  onClick={() => setPersonaId(key)}
                  className={`p-2 rounded-lg text-xs font-medium border transition-all ${personaId === key ? 'bg-purple-500/10 border-purple-500 text-purple-400' : 'bg-[#09090b] border-[#27272a] text-gray-400 hover:border-gray-600'}`}
                >
                  {p.name}
                </button>
              ))}
            </div>
            <p className="text-[10px] text-gray-500 mt-2 italic">
              {PERSONAS[personaId as keyof typeof PERSONAS]?.description}
            </p>
          </div>
          
          <div className="pt-2">
            <button onClick={onReset} className="w-full py-3 rounded-xl border border-red-500/20 text-red-400 hover:bg-red-500/10 transition-colors flex items-center justify-center gap-2 text-sm font-medium">
              <Trash2 size={16} /> Reset Memory
            </button>
          </div>
        </div>
        <div className="p-4 bg-[#09090b] border-t border-[#27272a] text-center">
          <button onClick={onClose} className="bg-white text-black px-6 py-2 rounded-lg font-bold text-sm hover:bg-gray-200 transition-colors shadow-lg shadow-white/10">Save Configuration</button>
        </div>
      </div>
    </div>
  );
};