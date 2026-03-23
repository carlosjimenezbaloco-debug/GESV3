import express from 'express';
import * as grupoController from '../controllers/grupoController.js';
import { authenticateToken, authorize } from '../middleware/auth.js';

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(authenticateToken);

// GET /api/grupos - Listar
router.get('/', grupoController.listar);

// GET /api/grupos/:id - Obtener detalle
router.get('/:id', grupoController.obtener);

// GET /api/grupos/:id/dashboard - KPIs del grupo
router.get('/:id/dashboard', grupoController.dashboard);

// POST /api/grupos - Crear (solo admin, coordinador)
router.post('/',
  authorize('admin', 'coordinador'),
  grupoController.crear
);

// PUT /api/grupos/:id - Actualizar
router.put('/:id',
  authorize('admin', 'coordinador', 'lider_ficha'),
  grupoController.actualizar
);

export default router;
