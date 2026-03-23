import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import Aprendiz from './Aprendiz.js';
import Instructor from './Instructor.js';

const Novedad = sequelize.define('Novedad', {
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
    type: DataTypes.ENUM('academica', 'disciplinaria', 'bienestar'),
    allowNull: false
  },
  descripcion: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  fecha: {
    type: DataTypes.DATE,
    allowNull: false
  },
  instructor_id: {
    type: DataTypes.INTEGER,
    references: { model: Instructor, key: 'id' }
  },
  estado: {
    type: DataTypes.ENUM('registrada', 'procesada', 'archivada'),
    defaultValue: 'registrada'
  },
  observaciones: DataTypes.TEXT,
  fecha_creacion: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'novedades',
  timestamps: false,
  underscored: true
});

Novedad.belongsTo(Aprendiz, { foreignKey: 'aprendiz_id', as: 'aprendiz' });
Novedad.belongsTo(Instructor, { foreignKey: 'instructor_id', as: 'instructor' });

export default Novedad;
