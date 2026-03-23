import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import Aprendiz from './Aprendiz.js';
import Instructor from './Instructor.js';

const Inasistencia = sequelize.define('Inasistencia', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  aprendiz_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: Aprendiz, key: 'id' }
  },
  fecha: {
    type: DataTypes.DATE,
    allowNull: false
  },
  instructor_id: {
    type: DataTypes.INTEGER,
    references: { model: Instructor, key: 'id' }
  },
  justificada: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  razon_justificacion: DataTypes.TEXT,
  consecuencia: DataTypes.STRING(255),
  fecha_creacion: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'inasistencias',
  timestamps: false,
  underscored: true,
  indexes: [
    { fields: ['aprendiz_id', 'fecha'] }
  ]
});

Inasistencia.belongsTo(Aprendiz, { foreignKey: 'aprendiz_id', as: 'aprendiz' });
Inasistencia.belongsTo(Instructor, { foreignKey: 'instructor_id', as: 'instructor' });

export default Inasistencia;
