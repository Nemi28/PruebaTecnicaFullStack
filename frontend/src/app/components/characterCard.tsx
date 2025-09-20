'use client';

import Image from 'next/image';
import { Character } from '@/lib/types';

interface CharacterCardProps {
  character: Character;
  onInfoClick: (character: Character) => void;
}

export default function CharacterCard({ character, onInfoClick }: CharacterCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow duration-300">
      {/* Imagen del personaje */}
      <div className="relative aspect-[4/3] w-full bg-gray-200">
        <Image
          src={character.image}
          alt={character.name}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 20vw"
        />
      </div>
      
      {/* Información del personaje */}
      <div className="p-3">
        {/* Nombre */}
        <h3 className="font-medium text-sm text-gray-800 mb-1 truncate">
          {character.name}
        </h3>
        
        {/* Especie */}
        <p className="text-xs text-gray-600 mb-3 truncate">
          {character.species}
        </p>
        
        {/* Botón Información */}
        <button
          onClick={() => onInfoClick(character)}
          className="w-full bg-cyan-400 hover:bg-cyan-500 text-white text-xs font-medium py-2 px-3 rounded transition-colors duration-200"
        >
          Ver información
        </button>
      </div>
    </div>
  );
}