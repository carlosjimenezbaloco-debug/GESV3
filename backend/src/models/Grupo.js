import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import Programa from './Programa.js';
import Usuario from './Usuario.js';

const Grupo = sequelize.define('Grupo', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  codigo: {
    type: DataTypes.STRING(50),
    unique: true,
    allowNull: false
  },
  programa_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: Programa, key: 'id' }
  },
  lider_id: {
    type: DataTypes.INTEGER,
    references: { model: Usuario, key: 'id' }
  },
  fecha_inicio: {
    type: DataTypes.DATE,
    allowNull: false
  },
  fecha_fin_estimada: {
    type: DataTypes.DATE,
    allowNull: false
  },
  estado: {
    type: DataTypes.ENUM('activo', 'inactivo', 'cerrado', 'proxima_productiva'),
    defaultValue: 'activo'
  },
  semestre: {
    type: DataTypes.INTEGER,
    validate: { min: 1 }
  },
  observaciones: DataTypes.TEXT,
  fecha_creacion: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  fecha_actualizacion: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'grupos',
  timestamps: false,
  underscored: true
});

// Asociaciones
Grupo.belongsTo(Programa, { foreignKey: 'programa_id', as: 'programa' });
Grupo.belongsTo(Usuario, { foreignKey: 'lider_id', as: 'lider' });

export default Grupo;
