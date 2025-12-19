import { useState, useEffect, useRef } from 'react';

export const useMicrophone = (isActive: boolean) => {
  const [volume, setVolume] = useState(0);
  const [revealLevel, setRevealLevel] = useState(0); // 0 to 1 (100% revealed)
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    // Reset reveal level when game starts (isActive becomes true)
    if (isActive) {
      setRevealLevel(0);
    }
  }, [isActive]);

  useEffect(() => {
    if (!isActive) return;

    const startMic = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        analyserRef.current = audioContextRef.current.createAnalyser();
        sourceRef.current = audioContextRef.current.createMediaStreamSource(stream);
        
        sourceRef.current.connect(analyserRef.current);
        analyserRef.current.fftSize = 256;
        
        const bufferLength = analyserRef.current.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);

        const update = () => {
          if (!analyserRef.current) return;
          
          analyserRef.current.getByteFrequencyData(dataArray);
          
          // Calculate average volume
          let sum = 0;
          for(let i = 0; i < bufferLength; i++) {
            sum += dataArray[i];
          }
          const avg = sum / bufferLength;
          setVolume(avg);

          // Logic for "blowing" detection
          // Blowing usually creates a consistent noise floor. 
          // If volume is above a threshold, we increase reveal level.
          // Increased threshold to 50 to reduce sensitivity (harder to trigger accidentally)
          const BLOW_THRESHOLD = 50; 
          const REVEAL_SPEED = 0.005; // How fast it reveals
          
          if (avg > BLOW_THRESHOLD) {
             setRevealLevel(prev => Math.min(prev + REVEAL_SPEED, 1));
          }

          rafRef.current = requestAnimationFrame(update);
        };

        update();

      } catch (err) {
        console.error("Error accessing microphone", err);
        // Fallback: If mic fails, maybe auto-reveal slowly or show a button (handled in UI)
      }
    };

    startMic();

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (audioContextRef.current) audioContextRef.current.close();
      if (sourceRef.current) sourceRef.current.disconnect();
    };
  }, [isActive]);

  return { volume, revealLevel };
};