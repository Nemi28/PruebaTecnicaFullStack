const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const router = express.Router();

// Ruta del archivo de favoritos
const favoritesFilePath = path.join(__dirname, '..', 'data', 'favorites.json');

// Función para leer favoritos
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

// Función para guardar favoritos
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

// GET /favorites - Obtener todos los favoritos
router.get('/', async (req, res) => {
  try {
    console.log('📋 Obteniendo lista de favoritos...');
    
    const favorites = await readFavorites();
    
    // Filtros opcionales
    let filteredFavorites = [...favorites];
    
    // Filtrar por nombre si se proporciona
    if (req.query.name) {
      const searchName = req.query.name.toLowerCase();
      filteredFavorites = filteredFavorites.filter(fav => 
        fav.name.toLowerCase().includes(searchName)
      );
    }
    
    // Filtrar por especie si se proporciona
    if (req.query.species) {
      filteredFavorites = filteredFavorites.filter(fav => 
        fav.species.toLowerCase() === req.query.species.toLowerCase()
      );
    }
    
    // Filtrar por estado si se proporciona
    if (req.query.status) {
      filteredFavorites = filteredFavorites.filter(fav => 
        fav.status.toLowerCase() === req.query.status.toLowerCase()
      );
    }
    
    // Ordenar por fecha de agregado (más recientes primero)
    filteredFavorites.sort((a, b) => {
      const dateA = new Date(a.addedToFavorites || a.created);
      const dateB = new Date(b.addedToFavorites || b.created);
      return dateB - dateA;
    });
    
    // Paginación opcional
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || filteredFavorites.length;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    
    const paginatedFavorites = filteredFavorites.slice(startIndex, endIndex);
    
    console.log(`✅ Favoritos encontrados: ${filteredFavorites.length}, devolviendo: ${paginatedFavorites.length}`);
    
    res.json({
      success: true,
      data: paginatedFavorites,  // Array directo para compatibilidad con frontend
      pagination: {
        currentPage: page,
        totalItems: filteredFavorites.length,
        totalPages: Math.ceil(filteredFavorites.length / limit),
        hasNext: endIndex < filteredFavorites.length,
        hasPrev: page > 1
      },
      count: filteredFavorites.length,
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
});

// POST /favorites - Agregar personaje a favoritos
router.post('/', async (req, res) => {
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
    
    // Estructurar datos del personaje con campos adicionales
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
      addedToFavorites: new Date().toISOString(),
      // Campos adicionales para favoritos
      notes: character.notes || '',
      rating: character.rating || null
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
});

// PUT /favorites/:id - Actualizar notas o rating de favorito
router.put('/:id', async (req, res) => {
  try {
    const characterId = parseInt(req.params.id);
    const { notes, rating } = req.body;
    
    console.log(`📝 Actualizando favorito: ID ${characterId}`);
    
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
    
    // Actualizar campos permitidos
    if (notes !== undefined) {
      favorites[characterIndex].notes = notes;
    }
    
    if (rating !== undefined) {
      if (rating < 1 || rating > 5) {
        return res.status(400).json({
          success: false,
          error: 'El rating debe estar entre 1 y 5'
        });
      }
      favorites[characterIndex].rating = rating;
    }
    
    favorites[characterIndex].updatedAt = new Date().toISOString();
    
    // Guardar cambios
    await saveFavorites(favorites);
    
    console.log(`✅ Favorito actualizado: ${favorites[characterIndex].name}`);
    
    res.json({
      success: true,
      message: 'Favorito actualizado exitosamente',
      data: favorites[characterIndex],
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('❌ Error actualizando favorito:', error.message);
    
    res.status(500).json({
      success: false,
      error: 'Error al actualizar favorito',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// DELETE /favorites/:id - Eliminar personaje de favoritos
router.delete('/:id', async (req, res) => {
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
});

// GET /favorites/stats - Obtener estadísticas de favoritos
router.get('/stats', async (req, res) => {
  try {
    console.log('📊 Obteniendo estadísticas de favoritos...');
    
    const favorites = await readFavorites();
    
    // Calcular estadísticas
    const stats = {
      total: favorites.length,
      bySpecies: {},
      byStatus: {},
      byGender: {},
      averageRating: 0,
      totalWithRating: 0,
      mostRecent: null,
      oldest: null
    };
    
    // Agrupar por especies, estado y género
    favorites.forEach(fav => {
      // Por especie
      stats.bySpecies[fav.species] = (stats.bySpecies[fav.species] || 0) + 1;
      
      // Por estado
      stats.byStatus[fav.status] = (stats.byStatus[fav.status] || 0) + 1;
      
      // Por género
      stats.byGender[fav.gender] = (stats.byGender[fav.gender] || 0) + 1;
      
      // Rating promedio
      if (fav.rating) {
        stats.averageRating += fav.rating;
        stats.totalWithRating++;
      }
    });
    
    // Calcular promedio de rating
    if (stats.totalWithRating > 0) {
      stats.averageRating = (stats.averageRating / stats.totalWithRating).toFixed(2);
    }
    
    // Encontrar más reciente y más antiguo
    if (favorites.length > 0) {
      const sortedByDate = [...favorites].sort((a, b) => 
        new Date(b.addedToFavorites || b.created) - new Date(a.addedToFavorites || a.created)
      );
      
      stats.mostRecent = sortedByDate[0];
      stats.oldest = sortedByDate[sortedByDate.length - 1];
    }
    
    console.log(`✅ Estadísticas calculadas para ${favorites.length} favoritos`);
    
    res.json({
      success: true,
      data: stats,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('❌ Error obteniendo estadísticas:', error.message);
    
    res.status(500).json({
      success: false,
      error: 'Error al obtener estadísticas',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router;