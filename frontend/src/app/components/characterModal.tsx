'use client';

import { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { X, MapPin, User, Heart, Zap, Calendar, Globe } from 'lucide-react';
import Image from 'next/image';
import { Character } from '@/lib/types';
import { useFavoritesStore } from '@/store/favoritesStore';

interface CharacterModalProps {
  character: Character | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function CharacterModal({ character, isOpen, onClose }: CharacterModalProps) {
  const { addFavorite, isFavorite, isLoading } = useFavoritesStore();

  if (!character) return null;

  const handleAddToFavorites = async () => {
    await addFavorite(character);
  };

  const isCharacterFavorite = isFavorite(character.id);

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'alive': return 'bg-emerald-500';
      case 'dead': return 'bg-red-500';
      default: return 'bg-amber-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status.toLowerCase()) {
      case 'alive': return 'Vivo';
      case 'dead': return 'Muerto';
      default: return 'Desconocido';
    }
  };

  const getGenderEmoji = (gender: string) => {
    switch (gender.toLowerCase()) {
      case 'male': return '♂️';
      case 'female': return '♀️';
      default: return '⚧️';
    }
  };

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 sm:p-6">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95 translate-y-4"
              enterTo="opacity-100 scale-100 translate-y-0"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100 translate-y-0"
              leaveTo="opacity-0 scale-95 translate-y-4"
            >
              <Dialog.Panel className="w-full max-w-2xl transform overflow-hidden rounded-3xl bg-white shadow-2xl transition-all">
                
                {/* Header con imagen */}
                <div className="relative">
                  <div className="aspect-[16/9] relative overflow-hidden">
                    <Image
                      src={character.image}
                      alt={character.name}
                      fill
                      className="object-cover object-center"
                    />
                    {/* Overlay gradient más suave */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-transparent to-black/20" />
                  </div>
                  
                  {/* Botón cerrar mejorado */}
                  <button
                    onClick={onClose}
                    className="absolute top-4 right-4 p-3 bg-white/10 hover:bg-white/20 rounded-full text-white transition-all duration-200 backdrop-blur-md border border-white/20 hover:scale-110"
                  >
                    <X size={20} />
                  </button>

                  {/* Status badge mejorado */}
                  <div className="absolute top-4 left-4">
                    <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md rounded-full px-4 py-2 border border-white/20">
                      <div className={`w-3 h-3 rounded-full ${getStatusColor(character.status)} shadow-lg`} />
                      <span className="text-white text-sm font-semibold">
                        {getStatusText(character.status)}
                      </span>
                    </div>
                  </div>

                  {/* Título superpuesto */}
                  <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6">
                    <div className="max-w-2xl">
                      <h1 className="text-2xl sm:text-3xl font-bold text-white mb-1 leading-tight">
                        {character.name}
                      </h1>
                      <p className="text-lg sm:text-xl text-white/90 font-medium">
                        {character.species} {getGenderEmoji(character.gender)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Contenido principal */}
                <div className="p-4 sm:p-6">
                  
                  {/* Grid de información */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
                    
                    {/* Información personal */}
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-4">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-blue-500 rounded-xl">
                          <User size={18} className="text-white" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-800">
                          Información Personal
                        </h3>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 bg-white rounded-xl">
                          <span className="text-sm font-medium text-gray-600">Género</span>
                          <span className="text-base font-semibold text-gray-900">
                            {character.gender} {getGenderEmoji(character.gender)}
                          </span>
                        </div>
                        
                        <div className="flex items-center justify-between p-3 bg-white rounded-xl">
                          <span className="text-sm font-medium text-gray-600">Tipo</span>
                          <span className="text-base font-semibold text-gray-900">
                            {character.type || 'No especificado'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Ubicaciones */}
                    <div className="bg-gradient-to-br from-emerald-50 to-green-50 rounded-2xl p-4">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-emerald-500 rounded-xl">
                          <MapPin size={18} className="text-white" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-800">
                          Ubicaciones
                        </h3>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="p-3 bg-white rounded-xl">
                          <div className="flex items-center gap-2 mb-1">
                            <Globe size={14} className="text-emerald-600" />
                            <span className="text-sm font-medium text-gray-600">Origen</span>
                          </div>
                          <span className="text-base font-semibold text-gray-900 block">
                            {character.origin.name}
                          </span>
                        </div>
                        
                        <div className="p-3 bg-white rounded-xl">
                          <div className="flex items-center gap-2 mb-1">
                            <MapPin size={14} className="text-emerald-600" />
                            <span className="text-sm font-medium text-gray-600">Ubicación actual</span>
                          </div>
                          <span className="text-base font-semibold text-gray-900 block">
                            {character.location.name}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Estadísticas mejoradas */}
                  <div className="bg-gradient-to-r from-purple-50 via-pink-50 to-orange-50 rounded-2xl p-4 mb-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-2 bg-purple-500 rounded-xl">
                        <Zap size={18} className="text-white" />
                      </div>
                      <h3 className="text-lg font-bold text-gray-800">
                        Estadísticas del Personaje
                      </h3>
                    </div>
                    
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      <div className="text-center p-3 bg-white rounded-xl shadow-sm">
                        <div className="text-2xl font-bold text-purple-600 mb-1">
                          {character.episode.length}
                        </div>
                        <div className="text-xs text-gray-600 font-medium">Episodios</div>
                      </div>
                      
                      <div className="text-center p-3 bg-white rounded-xl shadow-sm">
                        <div className="text-2xl font-bold text-blue-600 mb-1">
                          #{character.id}
                        </div>
                        <div className="text-xs text-gray-600 font-medium">ID Personaje</div>
                      </div>
                      
                      <div className="text-center p-3 bg-white rounded-xl shadow-sm col-span-2 sm:col-span-1">
                        <div className="flex items-center justify-center gap-2 mb-1">
                          <Calendar size={14} className="text-orange-600" />
                          <div className="text-lg font-bold text-orange-600">
                            {new Date().getFullYear() - 2013}+
                          </div>
                        </div>
                        <div className="text-xs text-gray-600 font-medium">Años en serie</div>
                      </div>
                    </div>
                  </div>

                  {/* Botón de acción mejorado */}
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      onClick={handleAddToFavorites}
                      disabled={isCharacterFavorite || isLoading}
                      className={`flex-1 py-3 px-5 rounded-2xl font-bold text-base transition-all duration-300 flex items-center justify-center gap-3 transform ${
                        isCharacterFavorite
                          ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
                          : 'bg-gradient-to-r from-pink-500 via-rose-500 to-red-500 hover:from-pink-600 hover:via-rose-600 hover:to-red-600 text-white shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98]'
                      }`}
                    >
                      <Heart 
                        size={20} 
                        className={`transition-all duration-200 ${
                          isCharacterFavorite ? '' : 'fill-current'
                        }`} 
                      />
                      <span>
                        {isLoading 
                          ? 'Agregando...' 
                          : isCharacterFavorite 
                            ? 'Ya está en favoritos' 
                            : 'Agregar a Favoritos'
                        }
                      </span>
                    </button>
                    
                    {/* Botón secundario */}
                    <button
                      onClick={onClose}
                      className="sm:w-auto w-full py-3 px-6 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-2xl font-semibold transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
                    >
                      Cerrar
                    </button>
                  </div>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}