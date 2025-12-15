import { GoogleGenAI, Modality } from "@google/genai";

// Initialize Gemini Client
// The API Key is polyfilled in index.tsx via process.env.API_KEY
// strictly adhering to the "obtained exclusively from process.env.API_KEY" rule.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export class GeminiService {
  
  static async generateText(
    prompt: string, 
    systemInstruction: string,
    imagePart?: { inlineData: { data: string, mimeType: string } }
  ): Promise<string> {
    try {
      // Use Pro model for complex reasoning, Flash for speed.
      // Defaulting to Flash for responsiveness unless heavy task implied.
      const modelId = 'gemini-2.5-flash'; 

      const parts: any[] = [{ text: prompt }];
      if (imagePart) {
        parts.unshift(imagePart);
      }

      const response = await ai.models.generateContent({
        model: modelId,
        contents: { parts },
        config: {
          systemInstruction: systemInstruction,
          // Add Google Search grounding if query implies current events (simple heuristic)
          tools: prompt.toLowerCase().includes('news') || prompt.toLowerCase().includes('latest') ? [{ googleSearch: {} }] : undefined
        }
      });

      // Handle grounding metadata if present (append sources)
      let text = response.text || "I couldn't generate a response.";
      
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (chunks && chunks.length > 0) {
        const sources = chunks
          .filter((c: any) => c.web?.uri)
          .map((c: any) => `[${c.web.title}](${c.web.uri})`)
          .join(', ');
        if (sources) {
          text += `\n\n**Sources:** ${sources}`;
        }
      }

      return text;

    } catch (error: any) {
      console.error("Gemini API Error:", error);
      throw new Error(error.message || "Failed to generate content");
    }
  }

  static async generateImage(prompt: string): Promise<string> {
    try {
      // Using Gemini 2.5 Flash Image as requested by new feature spec
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [{ text: prompt }] },
        config: {
          // No responseMimeType for image generation models like nano banana
        }
      });

      // Extract image from response parts
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          const base64String = part.inlineData.data;
          return `data:image/png;base64,${base64String}`;
        }
      }
      
      throw new Error("No image data received from Gemini.");

    } catch (error: any) {
       console.error("Gemini Image Gen Error:", error);
       // Fallback message if image gen fails
       throw new Error("Failed to generate image: " + error.message);
    }
  }

  static async speakText(text: string): Promise<void> {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) throw new Error("No audio data returned");

      // TTS model returns raw PCM at 24kHz
      const sampleRate = 24000;
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({sampleRate});
      
      // Decode raw PCM data
      const audioBuffer = await this.decodePCM(base64Audio, audioContext, sampleRate);
      
      const source = audioContext.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContext.destination);
      source.start();

    } catch (error) {
      console.error("TTS Error:", error);
    }
  }

  // Helper for audio decoding (Raw PCM)
  private static async decodePCM(base64: string, ctx: AudioContext, sampleRate: number): Promise<AudioBuffer> {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    
    // The model returns Int16 PCM data
    const dataInt16 = new Int16Array(bytes.buffer);
    const numChannels = 1; // Assuming mono for TTS
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        // Convert Int16 to Float32 [-1.0, 1.0]
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  }
}