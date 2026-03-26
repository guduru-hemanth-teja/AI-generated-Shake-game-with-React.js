import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Music, Star } from 'lucide-react';

const TRACKS = [
  { id: 1, title: 'Butta Bomma', artist: 'Ala Vaikunthapurramuloo', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { id: 2, title: 'Naatu Naatu', artist: 'RRR', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { id: 3, title: 'Srivalli', artist: 'Pushpa', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
  { id: 4, title: 'Samajavaragamana', artist: 'Ala Vaikunthapurramuloo', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3' },
  { id: 5, title: 'Oo Antava', artist: 'Pushpa', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3' },
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [favorites, setFavorites] = useState<number[]>([]);

  const waveHeights = useMemo(() => Array.from({ length: 30 }, () => Math.random() * 80 + 20), []);

  const audioRef = useRef<HTMLAudioElement>(null);
  const currentTrack = TRACKS[currentTrackIndex];

  const toggleFavorite = (id: number) => {
    setFavorites(prev => prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]);
  };

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isPlaying) {
      audioRef.current?.play().catch(() => setIsPlaying(false));
    } else {
      audioRef.current?.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const nextTrack = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const prevTrack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration) {
        setProgress((current / duration) * 100);
      }
    }
  };

  const handleTrackEnd = () => {
    nextTrack();
  };

  return (
    <div className="w-full bg-black p-6 border-4 border-[#ff00ff] glitch-border shadow-[-8px_8px_0px_#00ffff] relative z-10">
      
      <div className="flex items-center justify-between gap-3 mb-8 border-b-2 border-[#00ffff] pb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-[#00ffff] flex items-center justify-center border-2 border-white shadow-[2px_2px_0px_#ff00ff]">
            <Music className="text-black w-6 h-6" />
          </div>
          <div>
            <h2 className="text-white text-xl uppercase tracking-widest">
              {currentTrack.title}
            </h2>
            <p className="text-[#ff00ff] text-sm tracking-widest uppercase">{currentTrack.artist}</p>
          </div>
        </div>
        <button 
          onClick={() => toggleFavorite(currentTrack.id)}
          className="p-2 border-2 border-transparent hover:border-[#ff00ff] transition-none cursor-pointer bg-black"
        >
          <Star className={`w-6 h-6 ${favorites.includes(currentTrack.id) ? 'fill-[#00ffff] text-[#00ffff]' : 'text-white'}`} />
        </button>
      </div>

      {/* Waveform Progress Bar */}
      <div 
        className="w-full h-16 flex items-end justify-between gap-1 mb-8 cursor-pointer group border-b-2 border-[#ff00ff] pb-2"
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const clickX = e.clientX - rect.left;
          const percentage = clickX / rect.width;
          if (audioRef.current && audioRef.current.duration) {
            audioRef.current.currentTime = percentage * audioRef.current.duration;
            setProgress(percentage * 100);
          }
        }}
      >
        {waveHeights.map((h, i) => {
          const isActive = (i / 30) * 100 <= progress;
          return (
            <div
              key={i}
              className={`w-full transition-none ${
                isActive ? 'bg-[#00ffff]' : 'bg-[#333333]'
              }`}
              style={{
                height: isPlaying ? `${h}%` : '10%',
                animation: isPlaying ? `wave-bar ${0.2 + (i % 3) * 0.1}s steps(3) infinite alternate` : 'none',
                animationDelay: `${i * 0.05}s`
              }}
            />
          )
        })}
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between mb-8">
        <button onClick={prevTrack} className="text-white hover:text-[#00ffff] hover:bg-[#ff00ff] p-2 border-2 border-transparent hover:border-white transition-none cursor-pointer">
          <SkipBack className="w-8 h-8" />
        </button>

        <button
          onClick={togglePlay}
          className="w-16 h-16 bg-black flex items-center justify-center border-4 border-[#00ffff] text-[#00ffff] hover:bg-[#00ffff] hover:text-black transition-none shadow-[4px_4px_0px_#ff00ff] active:translate-x-1 active:translate-y-1 active:shadow-none cursor-pointer"
        >
          {isPlaying ? <Pause className="w-8 h-8 fill-current" /> : <Play className="w-8 h-8 fill-current ml-1" />}
        </button>

        <button onClick={nextTrack} className="text-white hover:text-[#00ffff] hover:bg-[#ff00ff] p-2 border-2 border-transparent hover:border-white transition-none cursor-pointer">
          <SkipForward className="w-8 h-8" />
        </button>
      </div>

      {/* Volume */}
      <div className="flex items-center gap-3 text-white mb-4 border-2 border-[#333] p-2">
        <button onClick={() => setIsMuted(!isMuted)} className="hover:text-[#ff00ff] transition-none cursor-pointer">
          {isMuted || volume === 0 ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
        </button>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={isMuted ? 0 : volume}
          onChange={(e) => {
            setVolume(parseFloat(e.target.value));
            setIsMuted(false);
          }}
          className="w-full h-2 bg-[#333] appearance-none cursor-pointer accent-[#00ffff]"
        />
      </div>

      {/* Tracklist */}
      <div className="mt-6 space-y-2">
        <h3 className="text-sm text-[#ff00ff] uppercase tracking-widest mb-2 border-b-2 border-[#ff00ff] inline-block">DIR:/PLAYLIST</h3>
        {TRACKS.map((track, idx) => {
          const isActive = idx === currentTrackIndex;
          return (
            <button
              key={track.id}
              onClick={() => {
                setCurrentTrackIndex(idx);
                setIsPlaying(true);
              }}
              className={`w-full text-left px-4 py-2 flex items-center justify-between transition-none cursor-pointer border-2 ${
                isActive
                  ? 'bg-[#00ffff] text-black border-white shadow-[2px_2px_0px_#ff00ff]'
                  : 'bg-black text-white border-transparent hover:border-[#00ffff] hover:text-[#00ffff]'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-sm uppercase tracking-widest">
                  {isActive ? '> ' : '  '}{track.title}
                </span>
                {favorites.includes(track.id) && <Star className={`w-4 h-4 ${isActive ? 'fill-black text-black' : 'fill-[#00ffff] text-[#00ffff]'}`} />}
              </div>
              {isActive && isPlaying && (
                <span className="animate-pulse font-bold">PLAYING</span>
              )}
            </button>
          );
        })}
      </div>

      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleTrackEnd}
        crossOrigin="anonymous"
      />
    </div>
  );
}
