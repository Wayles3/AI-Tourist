
import { useState, useRef, useCallback, useEffect } from 'react';

// Helper functions for decoding, defined outside the hook
function decode(base64: string): Uint8Array {
  const binaryString = window.atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// Fix: Updated decodeAudioData to accept sampleRate and numChannels to align with best practices.
async function decodeAudioData(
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


export const useAudioPlayer = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const audioBufferRef = useRef<AudioBuffer | null>(null);

  useEffect(() => {
    // Initialize AudioContext. It must be created after a user interaction on some browsers.
    // We create it here and resume it on play.
    if (!audioContextRef.current) {
        // Fix: Cast window to `any` to address TypeScript error for `webkitAudioContext`.
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        if(AudioContext) {
            // Fix: Initialize AudioContext with the sample rate of the TTS model output to prevent resampling.
            audioContextRef.current = new AudioContext({ sampleRate: 24000 });
        }
    }

    return () => {
      sourceNodeRef.current?.stop();
      audioContextRef.current?.close();
    };
  }, []);

  const loadAudio = useCallback(async (base64Audio: string) => {
    if (!audioContextRef.current) return;
    setIsReady(false);
    try {
      const decodedBytes = decode(base64Audio);
      // Fix: Pass the correct sample rate and number of channels for decoding.
      const buffer = await decodeAudioData(decodedBytes, audioContextRef.current, 24000, 1);
      audioBufferRef.current = buffer;
      setIsReady(true);
    } catch (error) {
      console.error("Error decoding audio data:", error);
      setIsReady(false);
    }
  }, []);

  const play = useCallback(() => {
    if (!audioBufferRef.current || isPlaying || !audioContextRef.current) return;
    
    // Resume context on user interaction
    if (audioContextRef.current.state === 'suspended') {
        audioContextRef.current.resume();
    }

    const source = audioContextRef.current.createBufferSource();
    source.buffer = audioBufferRef.current;
    source.connect(audioContextRef.current.destination);
    source.start();
    source.onended = () => {
      setIsPlaying(false);
      sourceNodeRef.current = null;
    };
    sourceNodeRef.current = source;
    setIsPlaying(true);
  }, [isPlaying]);

  const pause = useCallback(() => {
    if (!isPlaying || !sourceNodeRef.current) return;
    sourceNodeRef.current.stop();
    setIsPlaying(false);
    sourceNodeRef.current = null;
  }, [isPlaying]);

  return { play, pause, isPlaying, isReady, loadAudio };
};
