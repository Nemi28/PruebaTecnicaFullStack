require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

// Importar rutas
const charactersRoutes = require('./src/routes/characters');
const favoritesRoutes = require('./src/routes/favorites');

const app = express();
const PORT = process.env.PORT || 5000;

// CORS
const corsOptions = {
  origin: [
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    process.env.FRONTEND_URL
  ].filter(Boolean),
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
};
app.use(cors(corsOptions));

// Seguridad
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// Logging
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('combined'));
}

// Parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Validación Content-Type
app.use((req, res, next) => {
  if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
    const contentType = req.get('Content-Type');
    if (!contentType || !contentType.includes('application/json')) {
      return res.status(400).json({
        success: false,
        error: 'Content-Type debe ser application/json'
      });
    }
  }
  next();
});

// Ruta de salud
app.get('/', (req, res) => {
  res.json({ 
    success: true,
    message: '🚀 API de Rick and Morty funcionando!',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    endpoints: {
      characters: 'GET /characters - Obtener personajes de Rick and Morty',
      favorites_get: 'GET /favorites - Obtener personajes favoritos', 
      favorites_post: 'POST /favorites - Agregar personaje a favoritos',
      favorites_delete: 'DELETE /favorites/:id - Eliminar personaje de favoritos'
    }
  });
});

// Rutas principales
app.use('/characters', charactersRoutes);
app.use('/favorites', favoritesRoutes);

// Rutas con prefijo /api para compatibilidad
app.use('/api/characters', charactersRoutes);
app.use('/api/favorites', favoritesRoutes);

// Timeout global
app.use((req, res, next) => {
  res.setTimeout(30000, () => {
    console.log('⏰ Request timeout');
    res.status(408).json({
      success: false,
      error: 'Request timeout - La petición tardó demasiado'
    });
  });
  next();
});

// Manejo de rutas no encontradas
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    error: `Ruta no encontrada: ${req.originalUrl}`,
    method: req.method,
    availableEndpoints: [
      'GET /',
      'GET /characters',
      'GET /favorites', 
      'POST /favorites',
      'DELETE /favorites/:id'
    ]
  });
});

// Manejo global de errores
app.use((err, req, res, next) => {
  console.error('Error Stack:', err.stack);
  
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      error: 'JSON inválido en el cuerpo de la petición'
    });
  }

  if (err.code === 'ETIMEDOUT' || err.code === 'ECONNRESET') {
    return res.status(504).json({
      success: false,
      error: 'Error de conectividad - Timeout al conectar con la API externa'
    });
  }

  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Error interno del servidor',
    details: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

// Iniciar servidor
const server = app.listen(PORT, () => {
  console.log('='.repeat(60));
  console.log('🚀 SERVIDOR RICK AND MORTY API INICIADO');
  console.log('='.repeat(60));
  console.log(`🌍 Entorno: ${process.env.NODE_ENV || 'development'}`);
  console.log(`📍 Puerto: ${PORT}`);
  console.log(`🔗 URL: http://localhost:${PORT}`);
  console.log(`🛡️  CORS configurado para: ${corsOptions.origin.join(', ')}`);
  console.log('='.repeat(60));
  console.log('📋 Endpoints disponibles:');
  console.log('   GET  /              - Info de la API');
  console.log('   GET  /characters    - Obtener personajes');
  console.log('   GET  /favorites     - Obtener favoritos');
  console.log('   POST /favorites     - Agregar favorito');
  console.log('   DELETE /favorites/:id - Eliminar favorito');
  console.log('='.repeat(60));
});

// Manejo graceful del cierre
process.on('SIGTERM', () => {
  console.log('\n🛑 Cerrando servidor gracefully...');
  server.close(() => {
    console.log('✅ Servidor cerrado correctamente');
    process.exit(0);
  });
});

process.on('uncaughtException', (err) => {
  console.error('💥 Uncaught Exception:', err);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('💥 Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

module.exports = app;