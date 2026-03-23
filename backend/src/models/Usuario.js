import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import bcrypt from 'bcryptjs';

const Usuario = sequelize.define('Usuario', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  email: {
    type: DataTypes.STRING(255),
    unique: true,
    allowNull: false,
    validate: {
      isEmail: true
    }
  },
  password_hash: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  nombre: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  rol: {
    type: DataTypes.ENUM('admin', 'coordinador', 'lider_ficha', 'instructor', 'bienestar'),
    allowNull: false,
    defaultValue: 'instructor'
  },
  activo: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  fecha_creacion: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  fecha_actualizacion: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'usuarios',
  timestamps: false,
  underscored: true
});

// Hook: Hashear contraseña antes de guardar
Usuario.beforeCreate(async (usuario) => {
  if (usuario.password_hash) {
    const salt = await bcrypt.genSalt(10);
    usuario.password_hash = await bcrypt.hash(usuario.password_hash, salt);
  }
});

Usuario.beforeUpdate(async (usuario) => {
  if (usuario.changed('password_hash')) {
    const salt = await bcrypt.genSalt(10);
    usuario.password_hash = await bcrypt.hash(usuario.password_hash, salt);
  }
});

// Método: Validar contraseña
Usuario.prototype.validarPassword = async function(passwordIngresada) {
  return await bcrypt.compare(passwordIngresada, this.password_hash);
};

// Método: Retornar usuario sin password
Usuario.prototype.toJSON = function() {
  const values = { ...this.dataValues };
  delete values.password_hash;
  return values;
};

export default Usuario;
