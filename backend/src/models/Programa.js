import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Programa = sequelize.define('Programa', {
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
  nombre: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  duracion_horas: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: { min: 1 }
  },
  nivel: {
    type: DataTypes.ENUM('tecnico', 'tecnologia', 'especializacion'),
    allowNull: false
  },
  descripcion: DataTypes.TEXT,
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
  tableName: 'programas',
  timestamps: false,
  underscored: true
});

export default Programa;
