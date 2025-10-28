
import { GoogleGenAI, Modality } from "@google/genai";
import type { GroundingSource } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

async function fileToGenerativePart(file: File) {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result.split(',')[1]);
      } else {
        resolve(''); // Should not happen with readAsDataURL
      }
    };
    reader.readAsDataURL(file);
  });
  const base64EncodedData = await base64EncodedDataPromise;
  return {
    inlineData: {
      data: base64EncodedData,
      mimeType: file.type,
    },
  };
}

export async function analyzeImage(imageFile: File): Promise<string> {
  const imagePart = await fileToGenerativePart(imageFile);
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: {
      parts: [
        imagePart,
        { text: 'Identify the landmark in this photo. Respond with ONLY the name of the landmark and its city/country. Example: "Eiffel Tower, Paris, France".' },
      ],
    },
  });
  return response.text.trim();
}

export async function fetchLandmarkHistory(landmarkName: string): Promise<{ history: string; sources: GroundingSource[] }> {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `Provide a brief, engaging history of ${landmarkName}. Focus on interesting facts suitable for a tourist. Keep it under 150 words.`,
    config: {
      tools: [{ googleSearch: {} }],
    },
  });

  const history = response.text;
  const rawSources = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];

  const sources: GroundingSource[] = rawSources
    .map((chunk: any) => ({
      uri: chunk.web?.uri ?? '',
      title: chunk.web?.title ?? 'Untitled Source',
    }))
    .filter(source => source.uri);

  return { history, sources };
}

export async function generateSpeech(text: string): Promise<string> {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-preview-tts',
    contents: [{ parts: [{ text: `Read this in a clear, engaging, and slightly enthusiastic tour guide voice: ${text}` }] }],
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
  if (!base64Audio) {
    throw new Error('Failed to generate audio from TTS model.');
  }
  return base64Audio;
}
