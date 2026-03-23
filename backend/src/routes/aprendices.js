import express from 'express';
import * as aprendizController from '../controllers/aprendizController.js';
import { authenticateToken, authorize } from '../middleware/auth.js';

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(authenticateToken);

// GET /api/aprendices - Listar (todos los roles pueden ver)
router.get('/', aprendizController.listar);

// GET /api/aprendices/:id - Obtener uno
router.get('/:id', aprendizController.obtener);

// POST /api/aprendices - Crear (solo admin, coordinador)
router.post('/',
  authorize('admin', 'coordinador'),
  aprendizController.crear
);

// PUT /api/aprendices/:id - Actualizar
router.put('/:id',
  authorize('admin', 'coordinador', 'lider_ficha'),
  aprendizController.actualizar
);

// DELETE /api/aprendices/:id - Eliminar (solo admin)
router.delete('/:id',
  authorize('admin'),
  aprendizController.eliminar
);

export default router;
