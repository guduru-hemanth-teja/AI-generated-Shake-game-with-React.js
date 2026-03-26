/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';
import { Music, X } from 'lucide-react';

export default function App() {
  const [isMusicOpen, setIsMusicOpen] = useState(false);

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-4 md:p-8 font-mono relative overflow-hidden selection:bg-[#ff00ff] selection:text-black">
      {/* Noise & Scanlines */}
      <div className="absolute inset-[-50%] bg-noise pointer-events-none z-0 mix-blend-screen" />
      <div className="absolute inset-0 scanlines z-0" />

      <div className="z-10 w-full max-w-4xl flex flex-col items-center">
        <h1 className="text-5xl md:text-7xl mb-2 glitch-text tracking-widest text-white text-center" data-text="SYS.CORE_OVERRIDE">
          SYS.CORE_OVERRIDE
        </h1>
        <p className="text-[#00ffff] mb-10 tracking-widest text-xl uppercase border-b-4 border-[#ff00ff] pb-2 shadow-[0_0_10px_#00ffff] text-center">
          [ STATUS: RECREATIONAL_MODE ]
        </p>

        <div className="w-full flex justify-center">
          <SnakeGame />
        </div>
      </div>

      {/* Floating Music Button */}
      <button
        onClick={() => setIsMusicOpen(!isMusicOpen)}
        className="fixed bottom-8 right-8 z-50 w-16 h-16 bg-black border-4 border-[#00ffff] flex items-center justify-center text-[#00ffff] hover:bg-[#00ffff] hover:text-black transition-none shadow-[4px_4px_0px_#ff00ff] active:translate-x-1 active:translate-y-1 active:shadow-none cursor-pointer glitch-border"
      >
        <Music className="w-8 h-8" />
      </button>

      {/* Sidebar Music Player */}
      <div
        className={`fixed top-0 right-0 h-full w-full sm:w-[400px] bg-black/95 border-l-4 border-[#ff00ff] z-40 transition-transform duration-500 ease-in-out transform ${
          isMusicOpen ? 'translate-x-0' : 'translate-x-full'
        } overflow-y-auto shadow-[-10px_0_30px_rgba(255,0,255,0.2)] backdrop-blur-md`}
      >
        <div className="p-6 pt-8">
          <div className="flex justify-between items-center mb-8 border-b-2 border-[#00ffff] pb-4">
            <h2 className="text-[#00ffff] text-3xl tracking-widest glitch-text" data-text="AUDIO_SYS">AUDIO_SYS</h2>
            <button onClick={() => setIsMusicOpen(false)} className="text-[#ff00ff] hover:text-white cursor-pointer transition-colors">
              <X className="w-8 h-8" />
            </button>
          </div>
          <MusicPlayer />
        </div>
      </div>
    </div>
  );
}
