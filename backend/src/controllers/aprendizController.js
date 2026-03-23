import Aprendiz from '../models/Aprendiz.js';
import Programa from '../models/Programa.js';
import Grupo from '../models/Grupo.js';
import { Op } from 'sequelize';

// GET /api/aprendices - Listar con filtros
export const listar = async (req, res) => {
  try {
    const { grupo_id, programa_id, estado, search, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const where = {};
    if (grupo_id) where.grupo_id = grupo_id;
    if (programa_id) where.programa_id = programa_id;
    if (estado) where.estado = estado;
    if (search) {
      where[Op.or] = [
        { nombre: { [Op.iLike]: `%${search}%` } },
        { documento: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const { count, rows } = await Aprendiz.findAndCountAll({
      where,
      include: [
        { model: Programa, as: 'programa' },
        { model: Grupo, as: 'grupo' }
      ],
      offset,
      limit: parseInt(limit),
      order: [['fecha_inscripcion', 'DESC']]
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
    console.error('Error en listar aprendices:', error);
    res.status(500).json({
      success: false,
      message: 'Error al listar aprendices'
    });
  }
};

// GET /api/aprendices/:id - Obtener uno
export const obtener = async (req, res) => {
  try {
    const { id } = req.params;

    const aprendiz = await Aprendiz.findByPk(id, {
      include: [
        { model: Programa, as: 'programa' },
        { model: Grupo, as: 'grupo' }
      ]
    });

    if (!aprendiz) {
      return res.status(404).json({
        success: false,
        message: 'Aprendiz no encontrado'
      });
    }

    res.json({
      success: true,
      data: aprendiz
    });

  } catch (error) {
    console.error('Error en obtener aprendiz:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener aprendiz'
    });
  }
};

// POST /api/aprendices - Crear
export const crear = async (req, res) => {
  try {
    const {
      documento,
      nombre,
      email,
      telefono,
      programa_id,
      grupo_id,
      fecha_inscripcion,
      estado,
      ciudad,
      tutor_nombre,
      tutor_telefono
    } = req.body;

    // Validar campos obligatorios
    if (!documento || !nombre || !fecha_inscripcion) {
      return res.status(400).json({
        success: false,
        message: 'Documento, nombre y fecha de inscripción son obligatorios'
      });
    }

    // Verificar si documento ya existe
    const existe = await Aprendiz.findOne({ where: { documento } });
    if (existe) {
      return res.status(400).json({
        success: false,
        message: 'El documento ya está registrado'
      });
    }

    const aprendiz = await Aprendiz.create({
      documento,
      nombre,
      email,
      telefono,
      programa_id,
      grupo_id,
      fecha_inscripcion,
      estado: estado || 'activo',
      ciudad,
      tutor_nombre,
      tutor_telefono
    });

    const aprendizConRelaciones = await Aprendiz.findByPk(aprendiz.id, {
      include: [
        { model: Programa, as: 'programa' },
        { model: Grupo, as: 'grupo' }
      ]
    });

    res.status(201).json({
      success: true,
      message: 'Aprendiz creado exitosamente',
      data: aprendizConRelaciones
    });

  } catch (error) {
    console.error('Error en crear aprendiz:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear aprendiz'
    });
  }
};

// PUT /api/aprendices/:id - Actualizar
export const actualizar = async (req, res) => {
  try {
    const { id } = req.params;
    const actualizaciones = req.body;

    const aprendiz = await Aprendiz.findByPk(id);

    if (!aprendiz) {
      return res.status(404).json({
        success: false,
        message: 'Aprendiz no encontrado'
      });
    }

    // Validar que no se cambie documento a uno existente
    if (actualizaciones.documento && actualizaciones.documento !== aprendiz.documento) {
      const existe = await Aprendiz.findOne({
        where: { documento: actualizaciones.documento }
      });
      if (existe) {
        return res.status(400).json({
          success: false,
          message: 'El documento ya está registrado'
        });
      }
    }

    await aprendiz.update({
      ...actualizaciones,
      fecha_actualizacion: new Date()
    });

    const aprendizActualizado = await Aprendiz.findByPk(id, {
      include: [
        { model: Programa, as: 'programa' },
        { model: Grupo, as: 'grupo' }
      ]
    });

    res.json({
      success: true,
      message: 'Aprendiz actualizado exitosamente',
      data: aprendizActualizado
    });

  } catch (error) {
    console.error('Error en actualizar aprendiz:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar aprendiz'
    });
  }
};

// DELETE /api/aprendices/:id - Eliminar
export const eliminar = async (req, res) => {
  try {
    const { id } = req.params;

    const aprendiz = await Aprendiz.findByPk(id);

    if (!aprendiz) {
      return res.status(404).json({
        success: false,
        message: 'Aprendiz no encontrado'
      });
    }

    await aprendiz.destroy();

    res.json({
      success: true,
      message: 'Aprendiz eliminado exitosamente'
    });

  } catch (error) {
    console.error('Error en eliminar aprendiz:', error);
    res.status(500).json({
      success: false,
      message: 'Error al eliminar aprendiz'
    });
  }
};
