import Novedad from '../models/Novedad.js';
import Aprendiz from '../models/Aprendiz.js';
import Instructor from '../models/Instructor.js';
import { Op } from 'sequelize';

// GET /api/novedades - Listar
export const listar = async (req, res) => {
  try {
    const { aprendiz_id, tipo, estado, search, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const where = {};
    if (aprendiz_id) where.aprendiz_id = aprendiz_id;
    if (tipo) where.tipo = tipo;
    if (estado) where.estado = estado;

    const { count, rows } = await Novedad.findAndCountAll({
      where,
      include: [
        { model: Aprendiz, as: 'aprendiz' },
        { model: Instructor, as: 'instructor' }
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
    console.error('Error en listar novedades:', error);
    res.status(500).json({
      success: false,
      message: 'Error al listar novedades'
    });
  }
};

// POST /api/novedades - Crear
export const crear = async (req, res) => {
  try {
    const {
      aprendiz_id,
      tipo,
      descripcion,
      fecha,
      instructor_id
    } = req.body;

    // Validar
    if (!aprendiz_id || !tipo || !descripcion || !fecha) {
      return res.status(400).json({
        success: false,
        message: 'Campos obligatorios: aprendiz_id, tipo, descripcion, fecha'
      });
    }

    const novedad = await Novedad.create({
      aprendiz_id,
      tipo,
      descripcion,
      fecha: new Date(fecha),
      instructor_id,
      estado: 'registrada'
    });

    const novedadConDatos = await Novedad.findByPk(novedad.id, {
      include: [
        { model: Aprendiz, as: 'aprendiz' },
        { model: Instructor, as: 'instructor' }
      ]
    });

    res.status(201).json({
      success: true,
      message: 'Novedad registrada exitosamente',
      data: novedadConDatos
    });

  } catch (error) {
    console.error('Error en crear novedad:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear novedad'
    });
  }
};

// GET /api/aprendices/:id/novedades - Novedades del aprendiz
export const obtenerPorAprendiz = async (req, res) => {
  try {
    const { id } = req.params;

    const novedades = await Novedad.findAll({
      where: { aprendiz_id: id },
      include: [
        { model: Instructor, as: 'instructor', attributes: ['id', 'nombre'] }
      ],
      order: [['fecha', 'DESC']]
    });

    res.json({
      success: true,
      data: novedades
    });

  } catch (error) {
    console.error('Error en obtenerPorAprendiz:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener novedades'
    });
  }
};

// PUT /api/novedades/:id - Actualizar estado
export const actualizar = async (req, res) => {
  try {
    const { id } = req.params;
    const { estado, observaciones } = req.body;

    const novedad = await Novedad.findByPk(id);

    if (!novedad) {
      return res.status(404).json({
        success: false,
        message: 'Novedad no encontrada'
      });
    }

    await novedad.update({
      estado: estado || novedad.estado,
      observaciones: observaciones || novedad.observaciones
    });

    res.json({
      success: true,
      message: 'Novedad actualizada exitosamente',
      data: novedad
    });

  } catch (error) {
    console.error('Error en actualizar novedad:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar novedad'
    });
  }
};
