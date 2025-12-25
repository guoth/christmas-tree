import React from 'react';
import { Photo } from '../types';

interface FloatingPhotoProps {
  photo: Photo;
}

const FloatingPhoto: React.FC<FloatingPhotoProps> = ({ photo }) => {
  return (
    <div
      className="absolute group transition-all duration-500 ease-out hover:z-50"
      style={{
        left: `${photo.x}%`,
        top: `${photo.y}%`,
        transform: `translate(-50%, -50%) rotate(${photo.rotation}deg) scale(${photo.scale})`,
      }}
    >
      <div className="relative transition-transform duration-300 group-hover:scale-150 group-hover:rotate-0">
        <div className="absolute -inset-1 bg-gradient-to-r from-pink-400 via-purple-300 to-pink-400 rounded-full blur opacity-50 group-hover:opacity-100 animate-pulse transition duration-500"></div>
        <img
          src={photo.url}
          alt="Memory"
          className="relative w-16 h-16 md:w-24 md:h-24 object-cover rounded-full border-2 border-pink-200/50 shadow-[0_0_15px_rgba(255,105,180,0.5)] group-hover:shadow-[0_0_30px_rgba(255,192,203,0.9)] transition-shadow duration-300"
        />
        {/* Sparkle decoration */}
        <div className="absolute -top-2 -right-2 w-4 h-4 bg-white rounded-full blur-[2px] opacity-0 group-hover:opacity-80 transition-opacity duration-300 animate-ping" />
      </div>
    </div>
  );
};

export default FloatingPhoto;