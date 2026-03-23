import express from 'express';
import * as comiteController from '../controllers/comiteController.js';
import { authenticateToken, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticateToken);

// GET /api/comites - Listar
router.get('/', comiteController.listar);

// GET /api/comites/:id - Obtener
router.get('/:id', comiteController.obtener);

// POST /api/comites - Crear
router.post('/',
  authorize('admin', 'coordinador', 'lider_ficha'),
  comiteController.crear
);

// PUT /api/comites/:id - Actualizar
router.put('/:id',
  authorize('admin', 'coordinador', 'lider_ficha'),
  comiteController.actualizar
);

// PUT /api/comites/:id/ejecutar - Ejecutar comité
router.put('/:id/ejecutar',
  authorize('admin', 'coordinador'),
  comiteController.ejecutar
);

export default router;
