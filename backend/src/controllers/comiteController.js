import Comite from '../models/Comite.js';
import Grupo from '../models/Grupo.js';
import Usuario from '../models/Usuario.js';

// GET /api/comites - Listar
export const listar = async (req, res) => {
  try {
    const { tipo, estado, grupo_id, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const where = {};
    if (tipo) where.tipo = tipo;
    if (estado) where.estado = estado;
    if (grupo_id) where.grupo_id = grupo_id;

    const { count, rows } = await Comite.findAndCountAll({
      where,
      include: [
        { model: Grupo, as: 'grupo' },
        { model: Usuario, as: 'presidenta', attributes: ['id', 'nombre', 'email'] }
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
    console.error('Error en listar comites:', error);
    res.status(500).json({
      success: false,
      message: 'Error al listar comités'
    });
  }
};

// GET /api/comites/:id - Obtener detalle
export const obtener = async (req, res) => {
  try {
    const { id } = req.params;

    const comite = await Comite.findByPk(id, {
      include: [
        { model: Grupo, as: 'grupo' },
        { model: Usuario, as: 'presidenta', attributes: ['id', 'nombre', 'email'] }
      ]
    });

    if (!comite) {
      return res.status(404).json({
        success: false,
        message: 'Comité no encontrado'
      });
    }

    res.json({
      success: true,
      data: comite
    });

  } catch (error) {
    console.error('Error en obtener comite:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener comité'
    });
  }
};

// POST /api/comites - Crear
export const crear = async (req, res) => {
  try {
    const {
      grupo_id,
      tipo,
      fecha,
      presidenta_id,
      lugar,
      hora
    } = req.body;

    // Validar
    if (!grupo_id || !tipo || !fecha) {
      return res.status(400).json({
        success: false,
        message: 'Grupo, tipo y fecha son obligatorios'
      });
    }

    const comite = await Comite.create({
      grupo_id,
      tipo,
      fecha: new Date(fecha),
      presidenta_id,
      lugar,
      hora,
      estado: 'creado'
    });

    const comiteConDatos = await Comite.findByPk(comite.id, {
      include: [
        { model: Grupo, as: 'grupo' },
        { model: Usuario, as: 'presidenta', attributes: ['id', 'nombre', 'email'] }
      ]
    });

    res.status(201).json({
      success: true,
      message: 'Comité creado exitosamente',
      data: comiteConDatos
    });

  } catch (error) {
    console.error('Error en crear comite:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear comité'
    });
  }
};

// PUT /api/comites/:id - Actualizar
export const actualizar = async (req, res) => {
  try {
    const { id } = req.params;
    const actualizaciones = req.body;

    const comite = await Comite.findByPk(id);

    if (!comite) {
      return res.status(404).json({
        success: false,
        message: 'Comité no encontrado'
      });
    }

    await comite.update(actualizaciones);

    const comiteActualizado = await Comite.findByPk(id, {
      include: [
        { model: Grupo, as: 'grupo' },
        { model: Usuario, as: 'presidenta', attributes: ['id', 'nombre', 'email'] }
      ]
    });

    res.json({
      success: true,
      message: 'Comité actualizado exitosamente',
      data: comiteActualizado
    });

  } catch (error) {
    console.error('Error en actualizar comite:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar comité'
    });
  }
};

// PUT /api/comites/:id/ejecutar - Ejecutar comité (cambiar estado a ejecutado)
export const ejecutar = async (req, res) => {
  try {
    const { id } = req.params;
    const { observaciones } = req.body;

    const comite = await Comite.findByPk(id);

    if (!comite) {
      return res.status(404).json({
        success: false,
        message: 'Comité no encontrado'
      });
    }

    await comite.update({
      estado: 'ejecutado',
      observaciones: observaciones || comite.observaciones
    });

    res.json({
      success: true,
      message: 'Comité ejecutado exitosamente',
      data: comite
    });

  } catch (error) {
    console.error('Error en ejecutar comite:', error);
    res.status(500).json({
      success: false,
      message: 'Error al ejecutar comité'
    });
  }
};
