import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import Aprendiz from './Aprendiz.js';

const Alerta = sequelize.define('Alerta', {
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
  tipo: {
    type: DataTypes.ENUM('inasistencia_consecutiva', 'inasistencia_discontinua', 'bajo_rendimiento', 'riesgo_desercion', 'evaluacion_pendiente'),
    allowNull: false
  },
  nivel: {
    type: DataTypes.ENUM('verde', 'amarilla', 'roja'),
    defaultValue: 'amarilla'
  },
  descripcion: DataTypes.TEXT,
  fecha_creacion: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  resuelta: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  fecha_resolucion: DataTypes.DATE,
  notas: DataTypes.TEXT
}, {
  tableName: 'alertas',
  timestamps: false,
  underscored: true,
  indexes: [
    { fields: ['aprendiz_id', 'resuelta'] }
  ]
});

Alerta.belongsTo(Aprendiz, { foreignKey: 'aprendiz_id', as: 'aprendiz' });

export default Alerta;
