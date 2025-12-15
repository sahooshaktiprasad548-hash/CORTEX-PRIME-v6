export interface Message {
  id: string;
  role: 'user' | 'ai';
  content: string;
  timestamp: number;
  type: 'text' | 'image';
  src?: string; // For images
  attachment?: {
    url: string;
  };
}

export interface Session {
  id: string;
  title: string;
  messages: Message[];
  timestamp: number;
}

export interface Persona {
  id: string;
  name: string;
  description: string;
  prompt: string;
}

export const PERSONAS: Record<string, Persona> = {
  default: { 
    id: "default", 
    name: "Cortex Assistant", 
    description: "Helpful and precise AI assistant",
    prompt: "You are Cortex Prime, an intelligent and helpful AI assistant. Be concise, precise, and friendly." 
  },
  dev: { 
    id: "dev", 
    name: "Dev Mode", 
    description: "Expert software engineer",
    prompt: "You are Cortex Dev, an expert software engineer. Focus on code, algorithms, and technical accuracy. Use best practices. Be terse." 
  },
  creative: { 
    id: "creative", 
    name: "Creative Spark", 
    description: "Writer and storyteller",
    prompt: "You are Cortex Muse, a creative writer and storyteller. Use vivid language, metaphors, and imagination. Be expressive." 
  }
};