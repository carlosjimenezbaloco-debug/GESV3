import Grupo from '../models/Grupo.js';
import Programa from '../models/Programa.js';
import Usuario from '../models/Usuario.js';
import Aprendiz from '../models/Aprendiz.js';
import { Op } from 'sequelize';

// GET /api/grupos - Listar
export const listar = async (req, res) => {
  try {
    const { programa_id, estado, search, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const where = {};
    if (programa_id) where.programa_id = programa_id;
    if (estado) where.estado = estado;
    if (search) {
      where[Op.or] = [
        { codigo: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const { count, rows } = await Grupo.findAndCountAll({
      where,
      include: [
        { model: Programa, as: 'programa' },
        { model: Usuario, as: 'lider', attributes: ['id', 'nombre', 'email'] }
      ],
      offset,
      limit: parseInt(limit),
      order: [['fecha_inicio', 'DESC']]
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
    console.error('Error en listar grupos:', error);
    res.status(500).json({
      success: false,
      message: 'Error al listar grupos'
    });
  }
};

// GET /api/grupos/:id - Obtener con aprendices
export const obtener = async (req, res) => {
  try {
    const { id } = req.params;

    const grupo = await Grupo.findByPk(id, {
      include: [
        { model: Programa, as: 'programa' },
        { model: Usuario, as: 'lider', attributes: ['id', 'nombre', 'email'] }
      ]
    });

    if (!grupo) {
      return res.status(404).json({
        success: false,
        message: 'Grupo no encontrado'
      });
    }

    // Obtener aprendices del grupo
    const aprendices = await Aprendiz.findAll({
      where: { grupo_id: id },
      include: [{ model: Programa, as: 'programa' }]
    });

    res.json({
      success: true,
      data: {
        ...grupo.toJSON(),
        aprendices,
        total_aprendices: aprendices.length
      }
    });

  } catch (error) {
    console.error('Error en obtener grupo:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener grupo'
    });
  }
};

// POST /api/grupos - Crear
export const crear = async (req, res) => {
  try {
    const {
      codigo,
      programa_id,
      lider_id,
      fecha_inicio,
      fecha_fin_estimada,
      estado,
      semestre
    } = req.body;

    // Validar campos obligatorios
    if (!codigo || !programa_id || !fecha_inicio || !fecha_fin_estimada) {
      return res.status(400).json({
        success: false,
        message: 'Código, programa, y fechas son obligatorios'
      });
    }

    // Verificar si código ya existe
    const existe = await Grupo.findOne({ where: { codigo } });
    if (existe) {
      return res.status(400).json({
        success: false,
        message: 'El código de grupo ya está registrado'
      });
    }

    const grupo = await Grupo.create({
      codigo,
      programa_id,
      lider_id,
      fecha_inicio,
      fecha_fin_estimada,
      estado: estado || 'activo',
      semestre
    });

    const grupoConRelaciones = await Grupo.findByPk(grupo.id, {
      include: [
        { model: Programa, as: 'programa' },
        { model: Usuario, as: 'lider', attributes: ['id', 'nombre', 'email'] }
      ]
    });

    res.status(201).json({
      success: true,
      message: 'Grupo creado exitosamente',
      data: grupoConRelaciones
    });

  } catch (error) {
    console.error('Error en crear grupo:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear grupo'
    });
  }
};

// PUT /api/grupos/:id - Actualizar
export const actualizar = async (req, res) => {
  try {
    const { id } = req.params;
    const actualizaciones = req.body;

    const grupo = await Grupo.findByPk(id);

    if (!grupo) {
      return res.status(404).json({
        success: false,
        message: 'Grupo no encontrado'
      });
    }

    // Validar que no se cambie código a uno existente
    if (actualizaciones.codigo && actualizaciones.codigo !== grupo.codigo) {
      const existe = await Grupo.findOne({
        where: { codigo: actualizaciones.codigo }
      });
      if (existe) {
        return res.status(400).json({
          success: false,
          message: 'El código de grupo ya está registrado'
        });
      }
    }

    await grupo.update({
      ...actualizaciones,
      fecha_actualizacion: new Date()
    });

    const grupoActualizado = await Grupo.findByPk(id, {
      include: [
        { model: Programa, as: 'programa' },
        { model: Usuario, as: 'lider', attributes: ['id', 'nombre', 'email'] }
      ]
    });

    res.json({
      success: true,
      message: 'Grupo actualizado exitosamente',
      data: grupoActualizado
    });

  } catch (error) {
    console.error('Error en actualizar grupo:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar grupo'
    });
  }
};

// GET /api/grupos/:id/dashboard - KPIs del grupo
export const dashboard = async (req, res) => {
  try {
    const { id } = req.params;

    const grupo = await Grupo.findByPk(id);

    if (!grupo) {
      return res.status(404).json({
        success: false,
        message: 'Grupo no encontrado'
      });
    }

    // Contar aprendices por estado
    const aprendices = await Aprendiz.findAll({ where: { grupo_id: id } });
    const activos = aprendices.filter(a => a.estado === 'activo').length;
    const desertados = aprendices.filter(a => a.estado === 'desertado').length;
    const completados = aprendices.filter(a => a.estado === 'completado').length;

    res.json({
      success: true,
      data: {
        grupo_id: id,
        codigo: grupo.codigo,
        total_aprendices: aprendices.length,
        activos,
        desertados,
        completados,
        tasa_desercion: aprendices.length > 0
          ? ((desertados / aprendices.length) * 100).toFixed(2)
          : 0,
        estado: grupo.estado
      }
    });

  } catch (error) {
    console.error('Error en dashboard grupo:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener dashboard'
    });
  }
};
