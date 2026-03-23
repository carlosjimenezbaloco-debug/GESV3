import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';

// Importar rutas
import authRoutes from './routes/auth.js';
import aprendicesRoutes from './routes/aprendices.js';
import gruposRoutes from './routes/grupos.js';
import inasistenciasRoutes from './routes/inasistencias.js';
import novedadesRoutes from './routes/novedades.js';
import comitesRoutes from './routes/comites.js';

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(cors({
  origin: env.FRONTEND_URL,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Rutas
app.use('/api/auth', authRoutes);
app.use('/api/aprendices', aprendicesRoutes);
app.use('/api/grupos', gruposRoutes);
app.use('/api/inasistencias', inasistenciasRoutes);
app.use('/api/novedades', novedadesRoutes);
app.use('/api/comites', comitesRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

// Manejo de errores global
app.use((err, req, res, next) => {
  console.error('Error:', err);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Error interno del servidor';

  res.status(statusCode).json({
    success: false,
    message,
    ...(env.NODE_ENV === 'development' && { error: err.stack })
  });
});

// 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Ruta no encontrada'
  });
});

export default app;
