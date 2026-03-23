import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import Usuario from './Usuario.js';

const Instructor = sequelize.define('Instructor', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  documento: {
    type: DataTypes.STRING(50),
    unique: true,
    allowNull: false
  },
  nombre: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  telefono: DataTypes.STRING(20),
  especialidad: DataTypes.STRING(255),
  usuario_id: {
    type: DataTypes.INTEGER,
    unique: true,
    references: { model: Usuario, key: 'id' }
  },
  activo: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  fecha_contratacion: DataTypes.DATE,
  fecha_creacion: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  fecha_actualizacion: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'instructores',
  timestamps: false,
  underscored: true
});

// Asociaciones
Instructor.belongsTo(Usuario, { foreignKey: 'usuario_id', as: 'usuario' });

export default Instructor;
