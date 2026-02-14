
import { GoogleGenAI, Modality, Type, GenerateContentResponse } from "@google/genai";

/**
 * Chat with sources using Gemini 3 Pro for complex reasoning.
 * This function uses streaming to provide real-time feedback to the user.
 */
export async function* chatWithSources(
  prompt: string,
  sources: { name: string; content: string; type: string }[],
  history: { role: 'user' | 'model', text: string }[]
) {
  // Always initialize the client inside the function to ensure up-to-date environment access
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Format source materials as context for the model
  const sourceContext = sources.map(s => `[Source: ${s.name}]\n${s.content}`).join('\n\n');
  const systemInstruction = `You are a helpful research assistant. Use the provided research sources to answer the user's questions accurately and professionally.
If the information is not available in the sources, you may supplement with external knowledge but must specify when you are doing so.

SOURCES:
${sourceContext}`;

  // Convert history to the format expected by the API
  const contents = history.map(h => ({
    role: h.role === 'user' ? 'user' : 'model',
    parts: [{ text: h.text }]
  }));
  contents.push({ role: 'user', parts: [{ text: prompt }] });

  // Use the high-performance Gemini 3 Flash model for streaming text tasks
  const response = await ai.models.generateContentStream({
    model: 'gemini-3-flash-preview',
    contents,
    config: {
      systemInstruction,
    }
  });

  // Extract text chunks from the stream
  for await (const chunk of response) {
    if (chunk.text) {
      yield { text: chunk.text };
    }
  }
}

/**
 * Generate a comprehensive summary of all uploaded sources in the notebook.
 */
export async function generateNotebookSummary(sources: { name: string; content: string; type: string }[]) {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  if (sources.length === 0) return "目前没有来源可供总结。";

  const sourceContext = sources.map(s => `[Source: ${s.name}]\n${s.content}`).join('\n\n');
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze and summarize the following materials. Highlight the core themes and unique insights:\n\n${sourceContext}`,
  });

  // Access .text property directly as per SDK guidelines
  return response.text || "无法生成摘要。";
}

/**
 * Convert text overview into professional audio using Gemini's TTS model.
 */
export async function generateAudioOverview(text: string): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `Provide a professional narration of this research overview: ${text}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  // Retrieve the generated raw PCM data in base64 format
  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  return base64Audio || "";
}

/**
 * Decode base64 string to Uint8Array.
 */
export function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

/**
 * Decode raw PCM audio bytes to an AudioBuffer for browser playback.
 */
export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}
