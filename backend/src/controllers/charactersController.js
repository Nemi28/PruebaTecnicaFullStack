const { fetchCharacters } = require('../services/service');

// Controlador para obtener personajes
const getCharacters = async (req, res) => {
  try {
    console.log('🔍 Consultando API de Rick and Morty...');
    
    // Extraer parámetros de consulta
    const { name, species, status, page } = req.query;
    
    // Llamar al servicio
    const data = await fetchCharacters({ name, species, status, page });
    
    console.log(`✅ Personajes obtenidos: ${data.results?.length || 0}`);
    
    res.json({
      success: true,
      data: data,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Error en getCharacters:', error.message);
    
    // Manejo de diferentes tipos de error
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

    if (error.message === 'NO_RESULTS') {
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

    // Error genérico
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : 'Error al obtener personajes'
    });
  }
};

module.exports = {
  getCharacters
};