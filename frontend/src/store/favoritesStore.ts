import { create } from 'zustand';
import { Character } from '@/lib/types';

interface FavoritesState {
  favorites: Character[];
  isLoading: boolean;
  isAdding: boolean;
  isRemoving: number | null; // ID del personaje que se está eliminando
  error: string | null;
  success: string | null;
  
  addFavorite: (character: Character) => Promise<boolean>;
  removeFavorite: (characterId: number) => Promise<boolean>;
  getFavorites: () => Promise<void>;
  isFavorite: (characterId: number) => boolean;
  clearMessages: () => void;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export const useFavoritesStore = create<FavoritesState>((set, get) => ({
  favorites: [],
  isLoading: false,
  isAdding: false,
  isRemoving: null,
  error: null,
  success: null,

  isFavorite: (characterId: number) => {
    return get().favorites.some(fav => fav.id === characterId);
  },

  clearMessages: () => set({ error: null, success: null }),

  getFavorites: async () => {
    set({ isLoading: true, error: null });
    
    try {
      const response = await fetch(`${API_URL}/favorites`);
      
      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      
      if (data.success) {
        const sortedFavorites = data.data.sort((a: Character, b: Character) => {
          if (a.addedAt && b.addedAt) {
            return new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime();
          }
          return 0;
        });
        set({ favorites: sortedFavorites, isLoading: false });
      } else {
        set({ error: data.error || 'Error al obtener favoritos', isLoading: false });
      }
    } catch (error) {
      console.error('Error obteniendo favoritos:', error);
      set({ 
        error: 'Error de conexión. Verifica tu conexión a internet.', 
        isLoading: false 
      });
    }
  },

  addFavorite: async (character: Character): Promise<boolean> => {
    set({ isAdding: true, error: null, success: null });
    
    try {
      const response = await fetch(`${API_URL}/favorites`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(character),
      });
      
      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      
      if (data.success) {
        set(state => ({
          favorites: [data.data, ...state.favorites],
          isAdding: false,
          success: `${character.name} agregado a favoritos`
        }));
        return true;
      } else {
        set({ 
          error: data.error || 'Error al agregar favorito', 
          isAdding: false 
        });
        return false;
      }
    } catch (error) {
      console.error('Error agregando favorito:', error);
      set({ 
        error: 'Error de conexión. No se pudo agregar a favoritos.', 
        isAdding: false 
      });
      return false;
    }
  },

  removeFavorite: async (characterId: number): Promise<boolean> => {
    set({ isRemoving: characterId, error: null, success: null });
    
    try {
      const response = await fetch(`${API_URL}/favorites/${characterId}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      
      if (data.success) {
        const removedCharacter = get().favorites.find(fav => fav.id === characterId);
        set(state => ({
          favorites: state.favorites.filter(fav => fav.id !== characterId),
          isRemoving: null,
          success: `${removedCharacter?.name || 'Personaje'} eliminado de favoritos`
        }));
        return true;
      } else {
        set({ 
          error: data.error || 'Error al eliminar favorito', 
          isRemoving: null 
        });
        return false;
      }
    } catch (error) {
      console.error('Error eliminando favorito:', error);
      set({ 
        error: 'Error de conexión. No se pudo eliminar de favoritos.', 
        isRemoving: null 
      });
      return false;
    }
  },
}));