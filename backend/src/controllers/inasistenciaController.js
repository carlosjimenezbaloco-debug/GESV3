import Inasistencia from '../models/Inasistencia.js';
import Aprendiz from '../models/Aprendiz.js';
import Alerta from '../models/Alerta.js';
import { Op } from 'sequelize';

// Función auxiliar: crear alerta automática
async function verificarYCrearAlerta(aprendizId, fecha) {
  try {
    // Obtener todas las inasistencias del aprendiz
    const inasistencias = await Inasistencia.findAll({
      where: { aprendiz_id: aprendizId },
      order: [['fecha', 'DESC']]
    });

    if (inasistencias.length === 0) return;

    // Contar consecutivas (últimas fechas seguidas)
    let consecutivas = 0;
    let ultimaFecha = new Date(inasistencias[0].fecha);

    for (const ina of inasistencias) {
      const diaActual = new Date(ina.fecha);
      const diferenciaDias = (ultimaFecha - diaActual) / (1000 * 60 * 60 * 24);

      if (diferenciaDias <= 1) {
        consecutivas++;
        ultimaFecha = diaActual;
      } else {
        break;
      }
    }

    // ALERTA: 3 consecutivas
    if (consecutivas >= 3) {
      const existeAlerta = await Alerta.findOne({
        where: {
          aprendiz_id: aprendizId,
          tipo: 'inasistencia_consecutiva',
          resuelta: false
        }
      });

      if (!existeAlerta) {
        await Alerta.create({
          aprendiz_id: aprendizId,
          tipo: 'inasistencia_consecutiva',
          nivel: 'roja',
          descripcion: `${consecutivas} inasistencias consecutivas registradas`,
          resuelta: false
        });
      }
    }

    // Contar discontinuas (no consecutivas, últimos 30 días)
    const hace30Dias = new Date();
    hace30Dias.setDate(hace30Dias.getDate() - 30);

    const discontinuas = inasistencias.filter(
      i => new Date(i.fecha) >= hace30Dias
    ).length;

    // ALERTA: 5 discontinuas
    if (discontinuas >= 5) {
      const existeAlerta = await Alerta.findOne({
        where: {
          aprendiz_id: aprendizId,
          tipo: 'inasistencia_discontinua',
          resuelta: false
        }
      });

      if (!existeAlerta) {
        await Alerta.create({
          aprendiz_id: aprendizId,
          tipo: 'inasistencia_discontinua',
          nivel: 'roja',
          descripcion: `${discontinuas} inasistencias en los últimos 30 días`,
          resuelta: false
        });
      }
    }

  } catch (error) {
    console.error('Error al verificar alertas:', error);
  }
}

// GET /api/inasistencias - Listar
export const listar = async (req, res) => {
  try {
    const { aprendiz_id, grupo_id, fecha_desde, fecha_hasta, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const where = {};
    if (aprendiz_id) where.aprendiz_id = aprendiz_id;
    if (fecha_desde || fecha_hasta) {
      where.fecha = {};
      if (fecha_desde) where.fecha[Op.gte] = new Date(fecha_desde);
      if (fecha_hasta) where.fecha[Op.lte] = new Date(fecha_hasta);
    }

    const { count, rows } = await Inasistencia.findAndCountAll({
      where,
      include: [
        { model: Aprendiz, as: 'aprendiz' }
      ],
      offset,
      limit: parseInt(limit),
      order: [['fecha', 'DESC']]
    });

    res.json({
      success: true,
      data: rows,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(count / limit)
      }
    });

  } catch (error) {
    console.error('Error en listar inasistencias:', error);
    res.status(500).json({
      success: false,
      message: 'Error al listar inasistencias'
    });
  }
};

// POST /api/inasistencias - Registrar
export const registrar = async (req, res) => {
  try {
    const {
      aprendiz_id,
      fecha,
      instructor_id,
      justificada,
      razon_justificacion
    } = req.body;

    // Validar
    if (!aprendiz_id || !fecha) {
      return res.status(400).json({
        success: false,
        message: 'Aprendiz y fecha son obligatorios'
      });
    }

    // Verificar si ya existe
    const existe = await Inasistencia.findOne({
      where: {
        aprendiz_id,
        fecha: new Date(fecha)
      }
    });

    if (existe) {
      return res.status(400).json({
        success: false,
        message: 'Ya existe una inasistencia registrada para este aprendiz en esa fecha'
      });
    }

    const inasistencia = await Inasistencia.create({
      aprendiz_id,
      fecha: new Date(fecha),
      instructor_id,
      justificada: justificada || false,
      razon_justificacion
    });

    // Verificar y crear alertas automáticas
    await verificarYCrearAlerta(aprendiz_id, fecha);

    const inasistenciaConDatos = await Inasistencia.findByPk(inasistencia.id, {
      include: [{ model: Aprendiz, as: 'aprendiz' }]
    });

    res.status(201).json({
      success: true,
      message: 'Inasistencia registrada exitosamente',
      data: inasistenciaConDatos
    });

  } catch (error) {
    console.error('Error en registrar inasistencia:', error);
    res.status(500).json({
      success: false,
      message: 'Error al registrar inasistencia'
    });
  }
};

// GET /api/inasistencias/alertas - Aprendices con alertas
export const obtenerAlertas = async (req, res) => {
  try {
    const { grupo_id, nivel } = req.query;

    const where = { resuelta: false };
    if (nivel) where.nivel = nivel;

    const alertas = await Alerta.findAll({
      where,
      include: [
        {
          model: Aprendiz,
          as: 'aprendiz',
          where: grupo_id ? { grupo_id } : undefined
        }
      ],
      order: [['fecha_creacion', 'DESC']]
    });

    res.json({
      success: true,
      data: alertas,
      total: alertas.length
    });

  } catch (error) {
    console.error('Error en obtenerAlertas:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener alertas'
    });
  }
};

// PUT /api/inasistencias/:id/justificar - Justificar
export const justificar = async (req, res) => {
  try {
    const { id } = req.params;
    const { razon } = req.body;

    const inasistencia = await Inasistencia.findByPk(id);

    if (!inasistencia) {
      return res.status(404).json({
        success: false,
        message: 'Inasistencia no encontrada'
      });
    }

    await inasistencia.update({
      justificada: true,
      razon_justificacion: razon
    });

    // Reexaminar alertas (podría que se resuelvan)
    // Por ahora solo se marca como justificada

    res.json({
      success: true,
      message: 'Inasistencia justificada exitosamente',
      data: inasistencia
    });

  } catch (error) {
    console.error('Error en justificar:', error);
    res.status(500).json({
      success: false,
      message: 'Error al justificar inasistencia'
    });
  }
};
