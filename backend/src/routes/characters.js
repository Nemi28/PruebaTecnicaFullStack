const express = require('express');
const router = express.Router();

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

// GET /characters - Obtener personajes de Rick and Morty
router.get('/', async (req, res) => {
  try {
    console.log('🔍 Consultando API de Rick and Morty...');
    
    // Construir URL con parámetros de búsqueda
    const baseUrl = 'https://rickandmortyapi.com/api/character/';
    const queryParams = new URLSearchParams();
    
    // Agregar parámetros de filtro si existen
    if (req.query.name) {
      queryParams.append('name', req.query.name);
    }
    if (req.query.species) {
      queryParams.append('species', req.query.species);
    }
    if (req.query.status) {
      queryParams.append('status', req.query.status);
    }
    if (req.query.page) {
      queryParams.append('page', req.query.page);
    }
    if (req.query.gender) {
      queryParams.append('gender', req.query.gender);
    }
    if (req.query.type) {
      queryParams.append('type', req.query.type);
    }
    
    const apiUrl = queryParams.toString() ? `${baseUrl}?${queryParams}` : baseUrl;
    console.log(`🔍 Consultando: ${apiUrl}`);
    
    // Hacer petición a la API
    const response = await fetchWithTimeout(apiUrl);
    
    if (!response.ok) {
      console.error('❌ Response status:', response.status);
      console.error('❌ Response statusText:', response.statusText);
      
      if (response.status === 404) {
        return res.json({
          success: true,
          data: {
            info: {
              count: 0,
              pages: 0,
              next: null,
              prev: null
            },
            results: []
          },
          message: 'No se encontraron personajes con esos criterios'
        });
      }
      
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    
    console.log(`✅ Personajes obtenidos: ${data.results?.length || 0}`);
    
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

    res.json({
      success: true,
      data: transformedData,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Error detallado:', error.message);
    
    // Diferentes tipos de error
    if (error.name === 'AbortError') {
      return res.status(504).json({
        success: false,
        error: 'Timeout al conectar con la API de Rick and Morty',
        details: 'La petición tardó demasiado tiempo'
      });
    }
    
    if (error.code === 'ETIMEDOUT' || error.code === 'ECONNRESET') {
      return res.status(504).json({
        success: false,
        error: 'Error de conectividad con la API externa',
        details: 'No se pudo conectar con la API de Rick and Morty'
      });
    }
    
    if (error.message.includes('Failed to fetch')) {
      return res.status(503).json({
        success: false,
        error: 'Servicio no disponible',
        details: 'La API de Rick and Morty no está disponible temporalmente'
      });
    }

    // Error genérico
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : 'Error al obtener personajes'
    });
  }
});

module.exports = router;