import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import Grupo from './Grupo.js';
import Usuario from './Usuario.js';

const Comite = sequelize.define('Comite', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  grupo_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: Grupo, key: 'id' }
  },
  tipo: {
    type: DataTypes.ENUM('academico', 'disciplinario'),
    allowNull: false
  },
  fecha: {
    type: DataTypes.DATE,
    allowNull: false
  },
  estado: {
    type: DataTypes.ENUM('creado', 'citado', 'ejecutado', 'cerrado', 'cancelado'),
    defaultValue: 'creado'
  },
  presidenta_id: {
    type: DataTypes.INTEGER,
    references: { model: Usuario, key: 'id' }
  },
  lugar: DataTypes.STRING(255),
  hora: DataTypes.TIME,
  acta_url: DataTypes.STRING(500),
  observaciones: DataTypes.TEXT,
  fecha_creacion: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'comites',
  timestamps: false,
  underscored: true
});

Comite.belongsTo(Grupo, { foreignKey: 'grupo_id', as: 'grupo' });
Comite.belongsTo(Usuario, { foreignKey: 'presidenta_id', as: 'presidenta' });

export default Comite;
