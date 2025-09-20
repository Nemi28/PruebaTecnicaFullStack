'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Character } from '@/lib/types';
import { getCharacters } from '@/lib/api';
import CharacterCard from './components/characterCard';
import FavoriteCharacterCard from './components/favoriteCharacterCard';
import CharacterModal from './components/characterModal';
import LoadingSpinner from './components/loadingSpinner';
import SearchAndFilter from './components/searchAndFilter';
import Toast from './components/toast';
import { useFavoritesStore } from '@/store/favoritesStore';
import Image from 'next/image';

// Interfaces para tipado
interface SearchParams {
  name?: string;
  species?: string;
  status?: string;
}

interface FilterParams {
  species?: string;
  status?: string;
}

export default function Home() {
  // Estados principales
  const [characters, setCharacters] = useState<Character[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [hoveredCharacter, setHoveredCharacter] = useState<Character | null>(null);
  
  // Estados para búsqueda y filtro
  const [searchQuery, setSearchQuery] = useState('');
  const [filterParams, setFilterParams] = useState<FilterParams>({});
  
  // Estados para toasts
  const [toasts, setToasts] = useState<Array<{
    id: number; 
    message: string; 
    type: 'success' | 'error' | 'warning'
  }>>([]);

  // Store de favoritos - usando selectores individuales para evitar problemas de hydratación
  const favorites = useFavoritesStore(state => state.favorites);
  const favError = useFavoritesStore(state => state.error);
  const favSuccess = useFavoritesStore(state => state.success);
  const favIsLoading = useFavoritesStore(state => state.isLoading);
  
  // Acciones del store
  const clearMessages = useFavoritesStore(state => state.clearMessages);
  const getFavorites = useFavoritesStore(state => state.getFavorites);

  // Función para agregar toasts
  const addToast = useCallback((message: string, type: 'success' | 'error' | 'warning') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
  }, []);

  // Función para remover toasts
  const removeToast = useCallback((id: number) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  }, []);

  // Cargar personajes con manejo de errores mejorado
  const loadCharacters = useCallback(async (searchName?: string, filters?: FilterParams) => {
    try {
      setLoading(true);
      setError(null);
      
      const params: SearchParams = {};
      if (searchName) params.name = searchName;
      if (filters?.species) params.species = filters.species;
      if (filters?.status) params.status = filters.status;
      
      const response = await getCharacters(params);
      
      if (response.success) {
        const allResults = response.data.results;
        
        if (allResults.length === 0) {
          setCharacters([]);
          let message = 'No se encontraron personajes';
          if (searchName) message += ` que coincidan con "${searchName}"`;
          if (filters?.species) message += ` de especie "${filters.species}"`;
          if (filters?.status) message += ` con estado "${filters.status}"`;
          
          addToast(message, 'warning');
          setError(message);
          return;
        }
        
        const first9Results = allResults.slice(0, 9);
        setCharacters(first9Results);
        
        if (searchName || filters?.species || filters?.status) {
          const totalFound = allResults.length;
          const message = `Se encontraron ${totalFound} personaje(s) en total, mostrando los primeros 9`;
          addToast(message, 'success');
        }
        
      } else {
        const errorMsg = 'Error al cargar personajes desde el servidor';
        setError(errorMsg);
        addToast(errorMsg, 'error');
        setCharacters([]);
      }
    } catch (err) {
      console.error('Error cargando personajes:', err);
      let errorMsg = 'Error de conexión al cargar personajes';
      
      // Manejo específico de errores de red
      if (err instanceof Error) {
        if (err.message.includes('500')) {
          errorMsg = 'Error del servidor. Verifica que el backend esté funcionando correctamente.';
        } else if (err.message.includes('Failed to fetch')) {
          errorMsg = 'Error de conexión. Verifica que el backend esté ejecutándose en el puerto 5000.';
        }
      }
      
      setError(errorMsg);
      addToast(errorMsg, 'error');
      setCharacters([]);
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  // Cargar datos iniciales - solo una vez
  useEffect(() => {
    loadCharacters();
  }, [loadCharacters]);

  // Cargar favoritos solo una vez al montar el componente
  useEffect(() => {
    let mounted = true;
    
    const loadFavs = async () => {
      try {
        if (mounted) {
          await getFavorites();
        }
      } catch (error) {
        console.error('Error loading favorites:', error);
      }
    };
    
    loadFavs();
    
    return () => {
      mounted = false;
    };
  }, []);

  // Manejar mensajes de error de favoritos
  useEffect(() => {
    if (favError) {
      addToast(favError, 'error');
      // Usar setTimeout para evitar bucles
      const timer = setTimeout(() => {
        clearMessages();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [favError]);

  // Manejar mensajes de éxito de favoritos
  useEffect(() => {
    if (favSuccess) {
      addToast(favSuccess, 'success');
      // Usar setTimeout para evitar bucles
      const timer = setTimeout(() => {
        clearMessages();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [favSuccess]);

  // Handlers estabilizados
  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);
    loadCharacters(query, filterParams);
  }, [filterParams, loadCharacters]);

  const handleFilterChange = useCallback((filters: FilterParams) => {
    setFilterParams(filters);
    loadCharacters(searchQuery, filters);
  }, [searchQuery, loadCharacters]);

  const handleClearAll = useCallback(() => {
    setSearchQuery('');
    setFilterParams({});
    setError(null);
    loadCharacters();
  }, [loadCharacters]);

  const handleInfoClick = useCallback((character: Character) => {
    setSelectedCharacter(character);
    setIsModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setSelectedCharacter(null);
  }, []);

  const handleCharacterHover = useCallback((character: Character | null) => {
    setHoveredCharacter(character);
  }, []);

  const handleRetry = useCallback(() => {
    loadCharacters(searchQuery, filterParams);
  }, [loadCharacters, searchQuery, filterParams]);

  // Memoizar cálculos para evitar re-renders innecesarios
  const { firstRow, secondRow } = useMemo(() => ({
    firstRow: characters.slice(0, 5),
    secondRow: characters.slice(5, 9)
  }), [characters]);

  const limitedFavorites = useMemo(() => 
    Array.isArray(favorites) ? favorites.slice(0, 3) : []
  , [favorites]);

  const favoritesCount = useMemo(() => 
    Array.isArray(favorites) ? favorites.length : 0
  , [favorites]);

  // Personaje para mobile (toma el primero disponible)
  const mobileCharacter = useMemo(() => characters[0] || null, [characters]);



  // Estado de carga inicial
  if (loading && characters.length === 0) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner />
          <p className="mt-4 text-gray-600">Cargando personajes...</p>
        </div>
      </div>
    );
  }

  // Estado de error sin personajes
  if (error && characters.length === 0) {
    return (
      <div className="min-h-screen bg-gray-100 p-6">
        {/* Sistema de Toasts */}
        <div className="fixed top-4 right-4 z-50 space-y-2">
          {toasts.map(toast => (
            <Toast
              key={toast.id}
              message={toast.message}
              type={toast.type}
              onClose={() => removeToast(toast.id)}
            />
          ))}
        </div>

        <main className="max-w-6xl mx-auto">
          <div className="mb-8 min-h-[80px] flex items-center">
            <h1 className="text-2xl font-bold text-gray-900">TÍTULO</h1>
          </div>

          <SearchAndFilter
            onSearchChange={handleSearchChange}
            onFilterChange={handleFilterChange}
            isLoading={loading}
          />

          {/* Mensaje de error con botón de reintentar */}
          <div className="text-center py-16 bg-white rounded-lg border-2 border-dashed border-gray-300 mb-16">
            <div className="max-w-md mx-auto">
              <h3 className="text-xl font-medium text-gray-900 mb-4">
                Error de conexión
              </h3>
              <p className="text-gray-500 mb-6">
                {error}
              </p>
              <div className="space-y-3">
                <button
                  onClick={handleRetry}
                  className="bg-cyan-400 hover:bg-cyan-500 text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200 w-full"
                >
                  Reintentar
                </button>
                <button
                  onClick={handleClearAll}
                  className="bg-gray-400 hover:bg-gray-500 text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200 w-full"
                >
                  Limpiar filtros
                </button>
              </div>
            </div>
          </div>

          {/* Sección Favoritos - siempre visible */}
          <div className="mt-16">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">
                FAVORITOS ({favoritesCount})
              </h2>
              {favIsLoading && (
                <div className="flex items-center gap-2 text-gray-500">
                  <div className="w-4 h-4 border-2 border-gray-300 border-t-cyan-400 rounded-full animate-spin"></div>
                  <span className="text-sm">Actualizando...</span>
                </div>
              )}
            </div>
            
            {favoritesCount === 0 ? (
              <div className="text-center py-12 bg-white rounded-lg border-2 border-dashed border-gray-300">
                <div className="max-w-sm mx-auto">
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No tienes favoritos aún
                  </h3>
                  <p className="text-gray-500 text-sm">
                    Haz click en Ver información de cualquier personaje y agrégalo a tus favoritos
                  </p>
                </div>
              </div>
            ) : (
              <>
                {/* Vista móvil: carrusel horizontal */}
                <div className="block md:hidden">
                  <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-hide">
                    {limitedFavorites.map((character) => (
                      <div 
                        key={`fav-mobile-${character.id}`}
                        className="flex-none w-64 snap-start"
                      >
                        <FavoriteCharacterCard
                          character={character}
                          onInfoClick={handleInfoClick}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Vista desktop: 3 columnas */}
                <div className="hidden md:block">
                  <div className="grid grid-cols-3 gap-6 w-full">
                    {limitedFavorites.map((character) => (
                      <FavoriteCharacterCard
                        key={`fav-desktop-${character.id}`}
                        character={character}
                        onInfoClick={handleInfoClick}
                      />
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </main>

        {/* Modal de información */}
        <CharacterModal
          character={selectedCharacter}
          isOpen={isModalOpen}
          onClose={handleCloseModal}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      {/* Sistema de Toasts */}
      <div className="fixed top-4 right-4 z-50 space-y-2">
        {toasts.map(toast => (
          <Toast
            key={toast.id}
            message={toast.message}
            type={toast.type}
            onClose={() => removeToast(toast.id)}
          />
        ))}
      </div>

      <main className="max-w-6xl mx-auto">
        {/* Título con fondo completo de pantalla */}
        <div className="relative -mx-6 mb-8">
          {/* Contenedor de fondo */}
          <div 
            className="relative h-32 md:h-40 bg-cover bg-center overflow-hidden transition-all duration-300 bg-gradient-to-r from-blue-600 to-purple-600 md:bg-gradient-to-r md:from-blue-600 md:to-purple-600"
            style={{
              backgroundImage: hoveredCharacter 
                ? `url(${hoveredCharacter.image})` 
                : (mobileCharacter ? `url(${mobileCharacter.image})` : 'none')
            }}
          >
            {/* Overlay oscuro para mejor legibilidad */}
            <div className="absolute inset-0 bg-black bg-opacity-50 md:bg-opacity-0 md:bg-transparent"></div>
            <div className={`absolute inset-0 bg-black ${hoveredCharacter ? 'bg-opacity-50' : 'bg-opacity-0'} hidden md:block`}></div>
            
            {/* Filtro blur para el fondo */}
            <div className="absolute inset-0 bg-cover bg-center filter blur-sm scale-110 md:hidden"
              style={{
                backgroundImage: mobileCharacter ? `url(${mobileCharacter.image})` : 'none'
              }}>
            </div>
            <div className={`absolute inset-0 bg-cover bg-center filter blur-sm scale-110 hidden md:block ${hoveredCharacter ? 'block' : 'hidden'}`}
              style={{
                backgroundImage: hoveredCharacter ? `url(${hoveredCharacter.image})` : 'none'
              }}>
            </div>
            
            {/* Contenido del título */}
            <div className="relative z-10 h-full flex items-center px-6">
              <div className="max-w-6xl mx-auto w-full">
                {hoveredCharacter ? (
                  <div className="flex items-center gap-4 animate-fade-in">
                    <div className="relative w-16 h-16 md:w-20 md:h-20 rounded-full overflow-hidden border-4 border-cyan-400 shadow-lg">
                      <Image
                        src={hoveredCharacter.image}
                        alt={hoveredCharacter.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <h1 className="text-2xl md:text-3xl font-bold text-white drop-shadow-lg">
                        {hoveredCharacter.name}
                      </h1>
                      <p className="text-cyan-300 text-sm md:text-base">
                        {hoveredCharacter.species} • {hoveredCharacter.status}
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Vista mobile: muestra primer personaje */}
                    <div className="block md:hidden">
                      {mobileCharacter ? (
                        <div className="flex items-center gap-4">
                          <div className="relative w-16 h-16 rounded-full overflow-hidden border-4 border-cyan-400 shadow-lg">
                            <Image
                              src={mobileCharacter.image}
                              alt={mobileCharacter.name}
                              fill
                              className="object-cover"
                            />
                          </div>
                          <div>
                            <h1 className="text-2xl font-bold text-white drop-shadow-lg">
                              {mobileCharacter.name}
                            </h1>
                            <p className="text-cyan-300 text-sm">
                              {mobileCharacter.species} • {mobileCharacter.status}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="text-center">
                          <h1 className="text-2xl font-bold text-white drop-shadow-lg">
                            RICK & MORTY
                          </h1>
                          <p className="text-cyan-300 text-sm">
                            Explora el multiverso de personajes
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Vista desktop: título genérico centrado */}
                    <div className="hidden md:block">
                      <div className="flex items-center justify-center w-full">
                        <div className="text-center">
                          <h1 className="text-3xl md:text-4xl font-bold text-white drop-shadow-lg mb-2">
                            RICK & MORTY
                          </h1>
                          <p className="text-cyan-300 text-lg md:text-xl">
                            Explora el multiverso de personajes
                          </p>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Componente de búsqueda y filtro */}
        <SearchAndFilter
          onSearchChange={handleSearchChange}
          onFilterChange={handleFilterChange}
          isLoading={loading}
        />

        {/* Vista móvil: una columna */}
        <div className="block md:hidden">
          <div className="space-y-4 mb-12">
            {characters.map((character) => (
              <div
                key={character.id}
                onMouseEnter={() => handleCharacterHover(character)}
                onMouseLeave={() => handleCharacterHover(null)}
              >
                <CharacterCard
                  character={character}
                  onInfoClick={handleInfoClick}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Vista desktop: 5 arriba, 4 abajo con patrón alternado */}
        <div className="hidden md:block mb-16">
          {/* Primera fila: 5 personajes - [Arriba] [Abajo] [Arriba] [Abajo] [Arriba] */}
          <div className="grid grid-cols-5 gap-4 mb-6">
            {firstRow.map((character, index) => (
              <div 
                key={character.id}
                className={index % 2 === 1 ? 'mt-8' : ''}
                onMouseEnter={() => handleCharacterHover(character)}
                onMouseLeave={() => handleCharacterHover(null)}
              >
                <CharacterCard
                  character={character}
                  onInfoClick={handleInfoClick}
                />
              </div>
            ))}
          </div>

          {/* Segunda fila: 4 personajes - [arriba] [abajo] [arriba] [abajo] [vacío] */}
          <div className="grid grid-cols-5 gap-4">
            {secondRow.map((character, index) => (
              <div 
                key={character.id}
                className={index % 2 === 1 ? 'mt-8' : ''}
                onMouseEnter={() => handleCharacterHover(character)}
                onMouseLeave={() => handleCharacterHover(null)}
              >
                <CharacterCard
                  character={character}
                  onInfoClick={handleInfoClick}
                />
              </div>
            ))}
            <div></div>
          </div>
        </div>

        {/* Sección Favoritos */}
        <div className="mt-16">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">
              FAVORITOS ({favoritesCount})
            </h2>
            {favIsLoading && (
              <div className="flex items-center gap-2 text-gray-500">
                <div className="w-4 h-4 border-2 border-gray-300 border-t-cyan-400 rounded-full animate-spin"></div>
                <span className="text-sm">Actualizando...</span>
              </div>
            )}
          </div>
          
          {favoritesCount === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg border-2 border-dashed border-gray-300">
              <div className="max-w-sm mx-auto">
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No tienes favoritos aún
                </h3>
                <p className="text-gray-500 text-sm">
                  Haz click en Ver información de cualquier personaje y agrégalo a tus favoritos
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Vista móvil: carrusel horizontal */}
              <div className="block md:hidden">
                <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-hide">
                  {limitedFavorites.map((character) => (
                    <div 
                      key={`fav-mobile-${character.id}`}
                      className="flex-none w-64 snap-start"
                    >
                      <FavoriteCharacterCard
                        character={character}
                        onInfoClick={handleInfoClick}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Vista desktop: 3 columnas */}
              <div className="hidden md:block">
                <div className="grid grid-cols-3 gap-6 w-full">
                  {limitedFavorites.map((character) => (
                    <FavoriteCharacterCard
                      key={`fav-desktop-${character.id}`}
                      character={character}
                      onInfoClick={handleInfoClick}
                    />
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </main>

      {/* Modal de información */}
      <CharacterModal
        character={selectedCharacter}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
    </div>
  );
}