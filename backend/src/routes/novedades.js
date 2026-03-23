import express from 'express';
import * as novedadController from '../controllers/novedadController.js';
import { authenticateToken, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticateToken);

// GET /api/novedades - Listar
router.get('/', novedadController.listar);

// POST /api/novedades - Crear
router.post('/',
  authorize('instructor', 'coordinador', 'bienestar'),
  novedadController.crear
);

// GET /api/aprendices/:id/novedades - Novedades del aprendiz
router.get('/aprendiz/:id', novedadController.obtenerPorAprendiz);

// PUT /api/novedades/:id - Actualizar
router.put('/:id',
  authorize('coordinador', 'bienestar'),
  novedadController.actualizar
);

export default router;
