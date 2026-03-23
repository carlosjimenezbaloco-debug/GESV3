import { Sequelize } from 'sequelize';
import { env } from './env.js';

const sequelize = new Sequelize(
  env.DB_NAME,
  env.DB_USER,
  env.DB_PASSWORD,
  {
    host: env.DB_HOST,
    port: env.DB_PORT,
    dialect: 'postgres',
    logging: env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    },
    define: {
      timestamps: false, // Manejamos timestamps manualmente
      underscored: false
    }
  }
);

export async function connectDB() {
  try {
    await sequelize.authenticate();
    console.log('✓ Conexión a BD establecida correctamente');
    return sequelize;
  } catch (error) {
    console.error('✗ Error al conectar a BD:', error.message);
    process.exit(1);
  }
}

export default sequelize;
