import express from 'express';
import * as inasistenciaController from '../controllers/inasistenciaController.js';
import { authenticateToken, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticateToken);

// GET /api/inasistencias - Listar
router.get('/', inasistenciaController.listar);

// GET /api/inasistencias/alertas - Ver aprendices con alertas
router.get('/alertas', inasistenciaController.obtenerAlertas);

// POST /api/inasistencias - Registrar
router.post('/',
  authorize('instructor', 'coordinador', 'lider_ficha'),
  inasistenciaController.registrar
);

// PUT /api/inasistencias/:id/justificar - Justificar
router.put('/:id/justificar',
  authorize('admin', 'coordinador', 'lider_ficha'),
  inasistenciaController.justificar
);

export default router;
