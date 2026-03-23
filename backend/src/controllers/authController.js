import jwt from 'jsonwebtoken';
import Usuario from '../models/Usuario.js';
import { env } from '../config/env.js';

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validar entrada
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email y contraseña son requeridos'
      });
    }

    // Buscar usuario
    const usuario = await Usuario.findOne({ where: { email } });

    if (!usuario) {
      return res.status(401).json({
        success: false,
        message: 'Email o contraseña incorrectos'
      });
    }

    // Validar contraseña
    const esValida = await usuario.validarPassword(password);

    if (!esValida) {
      return res.status(401).json({
        success: false,
        message: 'Email o contraseña incorrectos'
      });
    }

    // Verificar si está activo
    if (!usuario.activo) {
      return res.status(403).json({
        success: false,
        message: 'Usuario desactivado'
      });
    }

    // Generar token
    const token = jwt.sign(
      {
        id: usuario.id,
        email: usuario.email,
        nombre: usuario.nombre,
        rol: usuario.rol
      },
      env.JWT_SECRET,
      { expiresIn: env.JWT_EXPIRATION }
    );

    return res.json({
      success: true,
      message: 'Login exitoso',
      data: {
        token,
        usuario: usuario.toJSON()
      }
    });

  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor'
    });
  }
};

export const me = async (req, res) => {
  try {
    const usuario = await Usuario.findByPk(req.user.id);

    if (!usuario) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    return res.json({
      success: true,
      data: usuario.toJSON()
    });

  } catch (error) {
    console.error('Error en me:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor'
    });
  }
};

export const refresh = async (req, res) => {
  try {
    const usuario = await Usuario.findByPk(req.user.id);

    if (!usuario || !usuario.activo) {
      return res.status(401).json({
        success: false,
        message: 'Usuario no válido'
      });
    }

    const nuevoToken = jwt.sign(
      {
        id: usuario.id,
        email: usuario.email,
        nombre: usuario.nombre,
        rol: usuario.rol
      },
      env.JWT_SECRET,
      { expiresIn: env.JWT_EXPIRATION }
    );

    return res.json({
      success: true,
      data: { token: nuevoToken }
    });

  } catch (error) {
    console.error('Error en refresh:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor'
    });
  }
};
