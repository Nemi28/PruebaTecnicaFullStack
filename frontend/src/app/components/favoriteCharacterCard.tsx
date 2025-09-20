'use client';

import Image from 'next/image';
import { Character } from '@/lib/types';
import { useFavoritesStore } from '@/store/favoritesStore';
import { X } from 'lucide-react';

interface FavoriteCharacterCardProps {
  character: Character;
  onInfoClick: (character: Character) => void;
}

export default function FavoriteCharacterCard({ character, onInfoClick }: FavoriteCharacterCardProps) {
  const { removeFavorite, isLoading } = useFavoritesStore();

  const handleRemoveFromFavorites = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await removeFavorite(character.id);
  };

  return (
    <div className="relative bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow duration-300">
      {/* Botón eliminar de favoritos */}
      <button
        onClick={handleRemoveFromFavorites}
        disabled={isLoading}
        className="absolute top-2 right-2 z-10 w-6 h-6 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center text-white transition-colors duration-200"
        title="Eliminar de favoritos"
      >
        <X size={14} />
      </button>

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
        
        {/* Botón Ver información */}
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