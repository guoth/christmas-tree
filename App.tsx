import React, { useState, useRef, useEffect } from 'react';
import { Upload, Music, Volume2, VolumeX, Sparkles, Plus, Heart, X, Star, Gift } from 'lucide-react';
import MagicTreeCanvas from './components/MagicTreeCanvas';
import Snowfall from './components/Snowfall';
import { Photo } from './types';
import { MUSIC_URL, DEFAULT_PHOTOS } from './constants';

const RomanticAtmosphere: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
      {/* Vignette Overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_40%,rgba(50,0,20,0.5)_100%)]" />

      {/* Top Left Corner */}
      <div className="absolute -top-4 -left-4 w-48 h-48 opacity-80">
        <div className="absolute top-8 left-8 text-pink-400 animate-pulse delay-700">
          <Star className="w-8 h-8 drop-shadow-[0_0_10px_rgba(255,105,180,0.8)]" />
        </div>
        <div className="absolute top-20 left-12 text-pink-300/60 animate-bounce duration-[3000ms]">
          <Heart className="w-5 h-5" fill="currentColor" />
        </div>
      </div>

      {/* Top Right Corner */}
      <div className="absolute -top-4 -right-4 w-48 h-48 opacity-80">
        <div className="absolute top-8 right-8 text-rose-400 animate-pulse">
          <Gift className="w-8 h-8 drop-shadow-[0_0_10px_rgba(255,105,180,0.8)]" />
        </div>
        <div className="absolute top-24 right-16 text-pink-300/60 animate-bounce duration-[4000ms]">
          <Star className="w-4 h-4" fill="currentColor" />
        </div>
      </div>

      {/* Floating Hearts Background */}
      <style>{`
        @keyframes floatUp {
          0% { transform: translateY(100vh) scale(0.5); opacity: 0; }
          20% { opacity: 0.6; }
          80% { opacity: 0.6; }
          100% { transform: translateY(-10vh) scale(1.2); opacity: 0; }
        }
        .floating-heart {
          position: absolute;
          animation: floatUp linear infinite;
          color: rgba(255, 192, 203, 0.3);
        }
      `}</style>

      {[...Array(8)].map((_, i) => (
        <div
          key={i}
          className="floating-heart"
          style={{
            left: `${Math.random() * 100}%`,
            animationDuration: `${15 + Math.random() * 20}s`,
            animationDelay: `${Math.random() * 15}s`,
            fontSize: `${20 + Math.random() * 30}px`,
          }}
        >
          <Heart fill="currentColor" />
        </div>
      ))}
    </div>
  );
};

const App: React.FC = () => {
  const [started, setStarted] = useState(false);
  const [photos, setPhotos] = useState<Photo[]>(() =>
    DEFAULT_PHOTOS.map(filename => ({
      id: Math.random().toString(36).substr(2, 9),
      url: `./${filename}`
    }))
  );
  const [isMuted, setIsMuted] = useState(false);
  const [customAudio, setCustomAudio] = useState<string | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (started && audioRef.current) {
      audioRef.current.volume = 0.5;
      const playPromise = audioRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch(error => {
          console.log("Audio play was prevented or interrupted:", error);
        });
      }
    }
  }, [started, customAudio]);

  const toggleMute = () => {
    if (audioRef.current) {
      audioRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleAudioUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      const url = URL.createObjectURL(file);
      setCustomAudio(url);
      setIsMenuOpen(false);
    }
  };

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const newPhotos: Photo[] = [];
      Array.from(event.target.files).forEach((file: File) => {
        const url = URL.createObjectURL(file);
        newPhotos.push({
          id: Math.random().toString(36).substr(2, 9),
          url,
        });
      });
      setPhotos((prev) => [...prev, ...newPhotos]);
      setIsMenuOpen(false);
    }
  };

  const handlePhotoClick = (photo: Photo) => {
    setSelectedPhoto(photo);
  };

  if (!started) {
    return (
      <div className="relative w-full h-screen overflow-hidden flex items-center justify-center bg-[#2D0A12]">
        {/* Intro Background - Deep Romantic Red */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-pink-700 via-[#4A0E1C] to-[#1a0505] opacity-90" />
        <Snowfall />

        <div className="relative z-10 text-center space-y-12 p-6 max-w-md animate-fade-in-up">
          <div className="mb-4 flex justify-center">
            <Heart className="w-24 h-24 text-pink-500 fill-pink-500/30 animate-pulse drop-shadow-[0_0_25px_rgba(255,20,147,0.6)]" />
          </div>
          <h1 className="text-5xl md:text-7xl font-serif italic font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-200 via-rose-300 to-red-200 drop-shadow-[0_0_10px_rgba(255,105,180,0.8)]">
            圣诞快乐乖乖
          </h1>
          <p className="text-pink-100/90 text-xl font-light tracking-widest drop-shadow-md">
            属于我们的浪漫时刻...
          </p>

          <button
            onClick={() => setStarted(true)}
            className="group relative px-12 py-4 bg-transparent overflow-hidden rounded-full transition-all duration-300 hover:scale-105 active:scale-95 shadow-[0_0_25px_rgba(255,20,147,0.4)]"
          >
            <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-pink-600 to-rose-600 opacity-80 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative flex items-center gap-3 text-white font-bold tracking-[0.2em] uppercase text-sm">
              <span>开启惊喜</span>
              <Sparkles className="w-5 h-5" />
            </div>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#1a0505]">
      {/* Background Gradient - Warm Romantic Atmosphere */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom,_var(--tw-gradient-stops))] from-[#9d174d] via-[#4c0519] to-[#0f0204] z-0" />

      {/* Visual Layers */}
      <Snowfall />
      <RomanticAtmosphere />
      <MagicTreeCanvas photos={photos} onPhotoClick={handlePhotoClick} />

      {/* Photo Modal Overlay */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in"
          onClick={() => setSelectedPhoto(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh] p-1 animate-scale-in" onClick={e => e.stopPropagation()}>
            <button
              onClick={() => setSelectedPhoto(null)}
              className="absolute -top-12 right-0 md:-right-12 text-white hover:text-pink-400 transition-colors"
            >
              <X className="w-8 h-8" />
            </button>
            <img
              src={selectedPhoto.url}
              alt="Memory"
              className="max-w-full max-h-[85vh] rounded-lg shadow-[0_0_50px_rgba(255,105,180,0.6)] border-4 border-pink-500/20"
            />
          </div>
        </div>
      )}

      {/* Corner Menu Container */}
      <div className="absolute bottom-6 right-6 z-50 flex flex-col items-end gap-4 pointer-events-none">

        <div className={`flex flex-col gap-4 transition-all duration-300 origin-bottom-right pointer-events-auto ${isMenuOpen ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-75 translate-y-8 pointer-events-none'}`}>

          {/* Add Photos */}
          <label className="flex items-center gap-3 group cursor-pointer relative">
            <span className="text-white/90 text-sm font-medium bg-black/40 px-3 py-1.5 rounded-lg backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity shadow-sm">添加照片</span>
            <div className="w-12 h-12 rounded-full bg-pink-600 text-white flex items-center justify-center hover:bg-pink-500 transition-all shadow-lg shadow-pink-900/40 hover:scale-110 active:scale-95 border border-pink-400/30">
              <Upload className="w-5 h-5" />
            </div>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handlePhotoUpload}
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              title="Upload Photos"
            />
          </label>

          {/* Change Music */}
          <label className="flex items-center gap-3 group cursor-pointer relative">
            <span className="text-white/90 text-sm font-medium bg-black/40 px-3 py-1.5 rounded-lg backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity shadow-sm">更换音乐</span>
            <div className="w-12 h-12 rounded-full bg-rose-600 text-white flex items-center justify-center hover:bg-rose-500 transition-all shadow-lg shadow-rose-900/40 hover:scale-110 active:scale-95 border border-rose-400/30">
              <Music className="w-5 h-5" />
            </div>
            <input
              type="file"
              accept="audio/*"
              onChange={handleAudioUpload}
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              title="Change Music"
            />
          </label>

          {/* Mute Toggle */}
          <button onClick={toggleMute} className="flex items-center gap-3 group relative">
            <span className="text-white/90 text-sm font-medium bg-black/40 px-3 py-1.5 rounded-lg backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity shadow-sm">{isMuted ? '播放' : '静音'}</span>
            <div className="w-12 h-12 rounded-full bg-red-600 text-white flex items-center justify-center hover:bg-red-500 transition-all shadow-lg shadow-red-900/40 hover:scale-110 active:scale-95 border border-red-400/30">
              {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </div>
          </button>
        </div>

        {/* Main Toggle Button */}
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className={`pointer-events-auto w-14 h-14 rounded-full bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center shadow-[0_0_20px_rgba(244,63,94,0.5)] transition-all duration-300 hover:scale-110 active:scale-95 z-50 border-2 border-pink-400/30 ${isMenuOpen ? 'rotate-45 bg-rose-600' : 'rotate-0'}`}
        >
          <Plus className="w-8 h-8 text-white" />
        </button>
      </div>

      <audio ref={audioRef} loop src={customAudio || MUSIC_URL} />

      <div className="absolute top-12 left-0 right-0 text-center pointer-events-none z-10">
        <h2 className="text-4xl md:text-6xl font-serif italic font-bold text-transparent bg-clip-text bg-gradient-to-br from-pink-200 via-rose-300 to-pink-400 tracking-[0.1em] drop-shadow-[0_0_25px_rgba(255,20,147,0.9)]">
          圣诞快乐乖乖
        </h2>
      </div>
    </div>
  );
};

export default App;