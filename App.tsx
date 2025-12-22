import React, { useState, useEffect, useRef } from 'react';
import { GameState } from './types';
import { ASSETS, getDriveUrl, POLAROIDS } from './constants';
import { useMicrophone } from './hooks/useMicrophone';
import { Polaroid } from './components/Polaroid';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.START);
  const [notebookVisible, setNotebookVisible] = useState(false);
  const [wrongId, setWrongId] = useState<number | null>(null);
  
  // New state for mouse rubbing interaction
  const [mouseRevealLevel, setMouseRevealLevel] = useState(0);
  
  // Audio Refs
  const bgmRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const { volume, revealLevel: micRevealLevel } = useMicrophone(gameState === GameState.PLAYING);

  // Calculate total reveal level (max of mic or mouse input)
  const totalRevealLevel = Math.min(Math.max(micRevealLevel, mouseRevealLevel), 1);

  // Initialize Audio Context for SFX
  useEffect(() => {
    audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    return () => {
      audioCtxRef.current?.close();
    };
  }, []);

  // BGM Management
  useEffect(() => {
    if (gameState !== GameState.START && !bgmRef.current) {
      const audio = new Audio(ASSETS.bgm);
      audio.loop = true;
      audio.volume = 0.3; // Lower volume for background
      audio.play().catch(e => console.log("BGM autoplay prevented", e));
      bgmRef.current = audio;
    }
  }, [gameState]);

  // Notebook Animation Logic & State Reset
  useEffect(() => {
    if (gameState === GameState.PLAYING) {
      setMouseRevealLevel(0); // Reset mouse reveal on start
      setTimeout(() => setNotebookVisible(true), 100);
    } else {
      setNotebookVisible(false);
    }
  }, [gameState]);

  // Sound Effect Helpers
  const playSound = (type: 'correct' | 'wrong') => {
    const ctx = audioCtxRef.current;
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'correct') {
      // Ding sound (High pitch sine)
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.5, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    } else {
      // Wrong sound (Low pitch sawtooth/buzz)
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(100, ctx.currentTime + 0.3);
      gain.gain.setValueAtTime(0.5, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    }
  };

  const handleStartGame = () => {
    setGameState(GameState.PLAYING);
  };

  const handlePolaroidSelect = (id: number, isCorrect: boolean) => {
    if (wrongId !== null) return; // Prevent clicking while error animation plays

    if (isCorrect) {
      playSound('correct');
      // Delay victory slightly to show the checkmark
      setTimeout(() => {
         setGameState(GameState.VICTORY);
      }, 500);
    } else {
      playSound('wrong');
      setWrongId(id);
      // Reset error state after animation
      setTimeout(() => {
        setWrongId(null);
      }, 1500);
    }
  };

  const handleRetry = () => {
      setGameState(GameState.START);
  }

  // Handle rubbing interaction
  const handleRubbing = () => {
    if (gameState === GameState.PLAYING && mouseRevealLevel < 1) {
      setMouseRevealLevel(prev => Math.min(prev + 0.005, 1));
    }
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-black font-sans">
      
      {/* Background Video Loop */}
      <div className="absolute inset-0 z-0 w-full h-full overflow-hidden">
        <video 
          autoPlay 
          loop 
          muted 
          playsInline
          className={`w-full h-full object-cover transition-all duration-1000 ${gameState !== GameState.START ? 'blur-md brightness-[0.4]' : ''}`}
        >
          <source src={getDriveUrl(ASSETS.bgVideo, 'video')} type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-b from-blue-900/20 to-black/40 pointer-events-none"></div>
      </div>

      {/* --- START SCREEN --- */}
      {gameState === GameState.START && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center animate-fade-in">
          <img 
            src={getDriveUrl(ASSETS.titleImg, 'image')} 
            alt="侦探入职挑战" 
            referrerPolicy="no-referrer"
            className="w-3/4 max-w-2xl mb-8 animate-float drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)]"
          />
          <button 
            onClick={handleStartGame}
            className="transform transition-transform hover:scale-105 active:scale-95 focus:outline-none"
          >
            <img 
              src={getDriveUrl(ASSETS.startBtn, 'image')} 
              alt="开始游戏" 
              referrerPolicy="no-referrer"
              className="h-24 md:h-32 drop-shadow-xl"
            />
          </button>
        </div>
      )}

      {/* --- GAME SCREEN (Notebook + Controls) --- */}
      <div 
        className={`absolute inset-0 z-20 flex flex-col items-center justify-center transition-transform duration-1000 ease-out ${
          gameState !== GameState.START && notebookVisible ? 'translate-y-0' : '-translate-y-[150%]'
        }`}
      >
        
        {/* Top Section: Mission Briefing - MOVED TO TOP RIGHT */}
        <div className="absolute top-[4%] right-[4%] z-30 max-w-sm flex flex-col items-end pointer-events-none">
          <div className="bg-white/90 backdrop-blur-md px-6 py-4 rounded-xl shadow-lg transform rotate-2 pointer-events-auto border border-amber-100/50">
            <h2 className="text-3xl font-bold text-amber-600 font-handwritten mb-1 drop-shadow-sm">
              任务简报
            </h2>
            <div className="text-gray-800 text-xl font-handwritten leading-relaxed text-right">
              <p className="mb-1 font-bold">线索隐藏在照片中。</p>
              <p>
                <span className="text-blue-500 font-bold text-2xl mx-1">吹气/摩擦</span> 显影
              </p>
              <p>
                <span className="text-amber-500 font-bold text-2xl mx-1">点击</span> 播放
              </p>
            </div>

            {/* Visualizer (Combined Mic + Mouse) */}
            <div className="mt-2 w-full flex justify-end">
              <div className="w-32 h-3 bg-gray-200 rounded-full overflow-hidden border border-gray-300">
                <div 
                  className="h-full bg-gradient-to-r from-blue-400 to-indigo-500 transition-all duration-200"
                  style={{ width: `${totalRevealLevel * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section: Notebook & Polaroids */}
        <div className="relative w-full h-full flex items-center justify-center mt-4 md:mt-0"> 
          {/* Notebook Container */}
          <div className="relative w-[95%] max-w-[1600px] aspect-[16/9] drop-shadow-2xl transform scale-110 md:scale-110">
            
            {/* Notebook Image Background */}
            <img 
              src={getDriveUrl(ASSETS.notebookImg, 'image')} 
              alt="Detective Notebook" 
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-contain"
            />

            {/* Notebook Content Grid - Adjusted Left Position & Added Interaction */}
            {/* Moved from left-[48%] to left-[40%] to shift overall grid left */}
            <div 
                className="absolute top-[12%] bottom-[12%] left-[40%] right-[8%] flex items-center justify-center cursor-crosshair"
                onMouseMove={handleRubbing}
            >
                <div className="grid grid-cols-2 gap-x-1 gap-y-1 w-full h-full place-items-center content-center">
                    {POLAROIDS.map((polaroid) => {
                      let feedback: 'idle' | 'correct' | 'wrong' = 'idle';
                      if (gameState === GameState.VICTORY && polaroid.isCorrect) feedback = 'correct';
                      if (wrongId === polaroid.id) feedback = 'wrong';

                      // Apply extra left shift for 2nd column (id 2 and 4)
                      // Increased from -translate-x-16 to -translate-x-28 to move them much closer to column 1
                      const isRightColumn = polaroid.id === 2 || polaroid.id === 4;
                      
                      // Apply extra down shift for 2nd row (id 3 and 4)
                      const isBottomRow = polaroid.id === 3 || polaroid.id === 4;

                      let extraClass = '';
                      if (isRightColumn) extraClass += ' -translate-x-28';
                      if (isBottomRow) extraClass += ' translate-y-12';

                      return (
                        <Polaroid 
                          key={polaroid.id} 
                          data={polaroid} 
                          revealOpacity={totalRevealLevel}
                          feedbackStatus={feedback}
                          onSelect={handlePolaroidSelect}
                          className={extraClass}
                        />
                      );
                    })}
                </div>
            </div>
          </div>
        </div>

      </div>

      {/* --- VICTORY OVERLAY (VIDEO) --- */}
      {gameState === GameState.VICTORY && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/30 backdrop-blur-sm animate-fade-in">
          
          <div 
             className="relative w-full max-w-5xl aspect-video animate-bounce-in cursor-pointer transition-transform hover:scale-105 active:scale-95"
             onClick={handleRetry}
          >
             <img 
               src={ASSETS.victoryVideo} 
               alt="Victory Animation"
               className="w-full h-full object-contain drop-shadow-2xl"
             />
          </div>
          
        </div>
      )}

    </div>
  );
};

export default App;