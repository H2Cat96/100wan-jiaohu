import React, { useRef, useState, useEffect } from 'react';
import { PolaroidData } from '../types';
import { getDriveUrl } from '../constants';

interface PolaroidProps {
  data: PolaroidData;
  revealOpacity: number; // 0 to 1
  feedbackStatus: 'idle' | 'correct' | 'wrong'; // New prop for feedback
  onSelect: (id: number, isCorrect: boolean) => void;
  className?: string;
}

export const Polaroid: React.FC<PolaroidProps> = ({ data, revealOpacity, feedbackStatus, onSelect, className = '' }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  
  const playVideo = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(e => console.log("Video play failed", e));
      setIsPlaying(true);
    }
  };

  const stopVideo = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const handleMouseEnter = () => {
    // Cannot trigger animation if not fully revealed (threshold 0.9)
    if (revealOpacity < 0.9) return;

    // Wait 1 second then play (changed from 2s)
    hoverTimerRef.current = setTimeout(() => {
      playVideo();
    }, 1000);
  };

  const handleMouseLeave = () => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
    }
    stopVideo();
  };

  // Interaction now happens ONLY on the media div
  const handleMediaClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    
    // Cannot trigger interaction if not fully revealed
    if (revealOpacity < 0.9) return;

    playVideo();
    
    // Allow selection only if game logic permits and not already processing
    if (feedbackStatus === 'idle') {
        onSelect(data.id, data.isCorrect);
    }
  };

  useEffect(() => {
    const video = videoRef.current;
    const onEnd = () => setIsPlaying(false);
    if (video) {
      video.addEventListener('ended', onEnd);
    }
    return () => {
      if (video) video.removeEventListener('ended', onEnd);
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    };
  }, []);

  return (
    <div 
      className={`relative p-2 shadow-[4px_4px_10px_rgba(0,0,0,0.3)] transform transition-transform duration-300 ${feedbackStatus === 'idle' ? 'hover:scale-110 hover:z-20' : ''} ${data.rotation} rounded-lg border border-gray-200 ${className}`}
      style={{ 
        width: '180px', 
        height: '252px',
        backgroundColor: '#fdfbf7',
        backgroundImage: 'radial-gradient(#e5e7eb 1px, transparent 1px)',
        backgroundSize: '10px 10px'
      }} 
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      // Outer div no longer handles click
    >
      {/* Cartoon "Tape" effect */}
      <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-8 h-5 bg-yellow-400/80 rotate-1 shadow-sm z-30 opacity-90 backdrop-blur-[1px] mask-tape pointer-events-none"></div>

      {/* Media Area - Maximized height within container. */}
      <div 
        className="bg-gray-800 w-full h-[210px] relative overflow-hidden rounded-sm border border-gray-300 shadow-inner cursor-pointer"
        onClick={handleMediaClick}
      >
        
        {/* Static Image Layer */}
        <img 
          src={getDriveUrl(data.imageId, 'image')} 
          alt="Clue" 
          referrerPolicy="no-referrer"
          className={`w-full h-full object-cover absolute top-0 left-0 transition-opacity duration-300 ${isPlaying ? 'opacity-0' : 'opacity-100'}`}
        />
        
        {/* Black Reveal Overlay */}
        {!isPlaying && (
          <div 
            className="absolute top-0 left-0 w-full h-full bg-black pointer-events-none transition-opacity duration-100 z-10"
            style={{ opacity: 1 - revealOpacity }}
          ></div>
        )}

        {/* Video Layer */}
        <video
          ref={videoRef}
          src={data.videoId}
          className={`w-full h-full object-cover absolute top-0 left-0 transition-opacity duration-300 bg-black ${isPlaying ? 'opacity-100 z-20' : 'opacity-0 pointer-events-none'}`}
          playsInline
          muted={false} 
        />

        {/* Feedback Overlay: Correct (Green Check) - MOVED TO TOP RIGHT */}
        {feedbackStatus === 'correct' && (
          <div className="absolute top-1.5 right-1.5 z-50 animate-bounce-in">
            <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center shadow-lg border-2 border-white">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path>
              </svg>
            </div>
          </div>
        )}

        {/* Feedback Overlay: Wrong (Red Cross) - MOVED TO TOP RIGHT */}
        {feedbackStatus === 'wrong' && (
          <div className="absolute top-1.5 right-1.5 z-50 animate-shake">
             <div className="w-10 h-10 rounded-full bg-red-500 flex items-center justify-center shadow-lg border-2 border-white">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </div>
          </div>
        )}

        {/* Question Mark Placeholder - Only show if very dark */}
        {!isPlaying && revealOpacity < 0.1 && feedbackStatus === 'idle' && (
            <div className="absolute inset-0 flex items-center justify-center text-white/20 text-5xl font-handwritten select-none z-10 pointer-events-none">?</div>
        )}
      </div>
      
      {/* Caption - Reduced height area */}
      <div className="flex items-center justify-center h-8 mt-1 pointer-events-none">
        <div className="font-handwritten text-gray-700 text-base tracking-widest font-bold" style={{ textShadow: '1px 1px 0px rgba(0,0,0,0.05)' }}>
          {isPlaying ? "播放中..." : `NO.0${data.id}`}
        </div>
      </div>
    </div>
  );
};