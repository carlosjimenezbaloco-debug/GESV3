import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import Programa from './Programa.js';
import Grupo from './Grupo.js';

const Aprendiz = sequelize.define('Aprendiz', {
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
  email: DataTypes.STRING(255),
  telefono: DataTypes.STRING(20),
  fecha_nacimiento: DataTypes.DATE,
  programa_id: {
    type: DataTypes.INTEGER,
    references: { model: Programa, key: 'id' }
  },
  grupo_id: {
    type: DataTypes.INTEGER,
    references: { model: Grupo, key: 'id' }
  },
  fecha_inscripcion: {
    type: DataTypes.DATE,
    allowNull: false
  },
  estado: {
    type: DataTypes.ENUM('activo', 'inactivo', 'desertado', 'completado', 'suspendido'),
    defaultValue: 'activo'
  },
  genero: DataTypes.STRING(20),
  direccion: DataTypes.TEXT,
  ciudad: DataTypes.STRING(255),
  tutor_nombre: DataTypes.STRING(255),
  tutor_telefono: DataTypes.STRING(20),
  fecha_creacion: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  fecha_actualizacion: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'aprendices',
  timestamps: false,
  underscored: true
});

// Asociaciones
Aprendiz.belongsTo(Programa, { foreignKey: 'programa_id', as: 'programa' });
Aprendiz.belongsTo(Grupo, { foreignKey: 'grupo_id', as: 'grupo' });

export default Aprendiz;
