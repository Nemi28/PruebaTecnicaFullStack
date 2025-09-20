
import { Character} from './types';
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

// Interfaces para tipado completo
interface GetCharactersParams {
  page?: number;
  name?: string;
  species?: string;
  status?: string;
}

interface ApiInfo {
  count: number;
  pages: number;
  next: string | null;
  prev: string | null;
}

interface CharactersData {
  results: Character[];
  info: ApiInfo;
}

export async function getCharacters(params: GetCharactersParams = {}): Promise<{ 
  success: boolean; 
  data: CharactersData;
}> {
  try {
    const searchParams = new URLSearchParams();
    
    if (params.page) searchParams.append('page', params.page.toString());
    if (params.name) searchParams.append('name', params.name);
    if (params.species) searchParams.append('species', params.species);
    if (params.status) searchParams.append('status', params.status);

    const url = `${API_URL}/characters?${searchParams.toString()}`;
    
    console.log('🔗 Llamando a:', url);
    
    const response = await fetch(url);
    
    if (!response.ok) {
      console.error('❌ Response status:', response.status);
      console.error('❌ Response statusText:', response.statusText);
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('❌ Error en getCharacters:', error);
    throw error;
  }
}