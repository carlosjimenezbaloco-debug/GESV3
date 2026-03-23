import dotenv from 'dotenv';

dotenv.config();

export const env = {
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  DATABASE_URL: process.env.DATABASE_URL,

  // Database
  DB_HOST: process.env.DB_HOST || 'localhost',
  DB_PORT: process.env.DB_PORT || 5432,
  DB_NAME: process.env.DB_NAME || 'gestion_aprendices',
  DB_USER: process.env.DB_USER || 'postgres',
  DB_PASSWORD: process.env.DB_PASSWORD,

  // JWT
  JWT_SECRET: process.env.JWT_SECRET || 'tu_super_secreto_jwt_aqui',
  JWT_EXPIRATION: process.env.JWT_EXPIRATION || '24h',

  // CORS
  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:5173',

  // PDF
  PDF_TEMP_DIR: process.env.PDF_TEMP_DIR || './temp/pdfs'
};

// Validar variables críticas
const requiredEnvVars = ['JWT_SECRET'];
const missing = requiredEnvVars.filter(v => !process.env[v]);

if (missing.length > 0 && process.env.NODE_ENV === 'production') {
  throw new Error(`Variables de entorno faltantes: ${missing.join(', ')}`);
}
