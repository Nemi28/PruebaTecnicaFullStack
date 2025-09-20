const fs = require('fs').promises;
const path = require('path');

// Ruta del archivo de favoritos
const favoritesFilePath = path.join(__dirname, '..', 'data', 'favorites.json');

// Función para hacer peticiones con timeout
const fetchWithTimeout = async (url, options = {}) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 segundos

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'User-Agent': 'Rick-and-Morty-App/1.0',
        ...options.headers
      }
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
};

// Función para obtener personajes de la API externa
const fetchCharacters = async ({ name, species, status, page } = {}) => {
  try {
    // Construir URL con parámetros de búsqueda
    const baseUrl = 'https://rickandmortyapi.com/api/character/';
    const queryParams = new URLSearchParams();
    
    // Agregar parámetros de filtro si existen
    if (name) queryParams.append('name', name);
    if (species) queryParams.append('species', species);
    if (status) queryParams.append('status', status);
    if (page) queryParams.append('page', page);
    
    const apiUrl = queryParams.toString() ? `${baseUrl}?${queryParams}` : baseUrl;
    console.log(`🔍 Consultando: ${apiUrl}`);
    
    // Hacer petición a la API
    const response = await fetchWithTimeout(apiUrl);
    
    if (!response.ok) {
      console.error('❌ Response status:', response.status);
      console.error('❌ Response statusText:', response.statusText);
      
      if (response.status === 404) {
        // No se encontraron personajes con esos criterios
        throw new Error('NO_RESULTS');
      }
      
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    
    // Transformar datos para asegurar consistencia
    const transformedData = {
      info: data.info,
      results: data.results.map(character => ({
        id: character.id,
        name: character.name,
        status: character.status,
        species: character.species,
        type: character.type,
        gender: character.gender,
        origin: {
          name: character.origin.name,
          url: character.origin.url
        },
        location: {
          name: character.location.name,
          url: character.location.url
        },
        image: character.image,
        episode: character.episode,
        url: character.url,
        created: character.created
      }))
    };

    return transformedData;

  } catch (error) {
    console.error('❌ Error en fetchCharacters:', error.message);
    throw error;
  }
};

// Función para leer favoritos del archivo
const readFavorites = async () => {
  try {
    const data = await fs.readFile(favoritesFilePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    if (error.code === 'ENOENT') {
      // Si el archivo no existe, crear uno vacío
      await saveFavorites([]);
      return [];
    }
    throw error;
  }
};

// Función para guardar favoritos al archivo
const saveFavorites = async (favorites) => {
  try {
    // Asegurar que el directorio existe
    await fs.mkdir(path.dirname(favoritesFilePath), { recursive: true });
    await fs.writeFile(favoritesFilePath, JSON.stringify(favorites, null, 2));
  } catch (error) {
    console.error('Error guardando favoritos:', error);
    throw error;
  }
};

// Función para validar estructura de personaje
const validateCharacter = (character) => {
  const requiredFields = ['id', 'name', 'status', 'species', 'image'];
  const missingFields = requiredFields.filter(field => !character[field]);
  
  if (missingFields.length > 0) {
    throw new Error(`Campos requeridos faltantes: ${missingFields.join(', ')}`);
  }
  
  if (typeof character.id !== 'number' || character.id <= 0) {
    throw new Error('El ID debe ser un número positivo');
  }
  
  return true;
};

module.exports = {
  fetchCharacters,
  readFavorites,
  saveFavorites,
  validateCharacter
};