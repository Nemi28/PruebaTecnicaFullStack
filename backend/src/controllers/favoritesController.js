const { readFavorites, saveFavorites, validateCharacter } = require('../services/service');

// Obtener todos los favoritos
const getFavorites = async (req, res) => {
  try {
    console.log('📋 Obteniendo lista de favoritos...');
    
    const favorites = await readFavorites();
    
    console.log(`✅ Favoritos encontrados: ${favorites.length}`);
    
    res.json({
      success: true,
      data: favorites,  // Array directo para compatibilidad con frontend
      count: favorites.length,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('❌ Error obteniendo favoritos:', error.message);
    
    res.status(500).json({
      success: false,
      error: 'Error al obtener favoritos',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Agregar personaje a favoritos
const addFavorite = async (req, res) => {
  try {
    const character = req.body;
    
    console.log(`➕ Agregando personaje a favoritos: ${character?.name || 'Desconocido'}`);
    
    // Validar datos del personaje
    if (!character) {
      return res.status(400).json({
        success: false,
        error: 'Datos del personaje son requeridos'
      });
    }
    
    validateCharacter(character);
    
    // Leer favoritos actuales
    const favorites = await readFavorites();
    
    // Verificar si ya existe
    const existingIndex = favorites.findIndex(fav => fav.id === character.id);
    
    if (existingIndex !== -1) {
      return res.status(409).json({
        success: false,
        error: 'El personaje ya está en favoritos',
        data: favorites[existingIndex]
      });
    }
    
    // Estructurar datos del personaje
    const newFavorite = {
      id: character.id,
      name: character.name,
      status: character.status,
      species: character.species,
      type: character.type || '',
      gender: character.gender,
      origin: {
        name: character.origin?.name || 'Desconocido',
        url: character.origin?.url || ''
      },
      location: {
        name: character.location?.name || 'Desconocido',
        url: character.location?.url || ''
      },
      image: character.image,
      episode: character.episode || [],
      url: character.url || '',
      created: character.created || new Date().toISOString(),
      addedToFavorites: new Date().toISOString()
    };
    
    // Agregar a favoritos
    favorites.push(newFavorite);
    
    // Guardar
    await saveFavorites(favorites);
    
    console.log(`✅ Personaje agregado a favoritos: ${newFavorite.name}`);
    
    res.status(201).json({
      success: true,
      message: 'Personaje agregado a favoritos exitosamente',
      data: newFavorite,
      totalFavorites: favorites.length,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('❌ Error agregando a favoritos:', error.message);
    
    if (error.message.includes('Campos requeridos') || error.message.includes('ID debe ser')) {
      return res.status(400).json({
        success: false,
        error: 'Datos inválidos',
        details: error.message
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Error al agregar personaje a favoritos',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Eliminar personaje de favoritos
const removeFavorite = async (req, res) => {
  try {
    const characterId = parseInt(req.params.id);
    
    console.log(`🗑️ Eliminando personaje de favoritos: ID ${characterId}`);
    
    // Validar ID
    if (isNaN(characterId) || characterId <= 0) {
      return res.status(400).json({
        success: false,
        error: 'ID de personaje inválido'
      });
    }
    
    // Leer favoritos actuales
    const favorites = await readFavorites();
    
    // Buscar el personaje
    const characterIndex = favorites.findIndex(fav => fav.id === characterId);
    
    if (characterIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Personaje no encontrado en favoritos'
      });
    }
    
    // Obtener datos del personaje antes de eliminarlo
    const removedCharacter = favorites[characterIndex];
    
    // Eliminar de favoritos
    favorites.splice(characterIndex, 1);
    
    // Guardar cambios
    await saveFavorites(favorites);
    
    console.log(`✅ Personaje eliminado de favoritos: ${removedCharacter.name}`);
    
    res.json({
      success: true,
      message: 'Personaje eliminado de favoritos exitosamente',
      data: removedCharacter,
      totalFavorites: favorites.length,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('❌ Error eliminando de favoritos:', error.message);
    
    res.status(500).json({
      success: false,
      error: 'Error al eliminar personaje de favoritos',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = {
  getFavorites,
  addFavorite,
  removeFavorite
};