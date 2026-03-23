import app from './src/app.js';
import { connectDB } from './src/config/database.js';
import { env } from './src/config/env.js';

async function startServer() {
  try {
    // Conectar a BD
    await connectDB();

    // Iniciar servidor
    const server = app.listen(env.PORT, () => {
      console.log(`\n✓ Servidor iniciado en http://localhost:${env.PORT}`);
      console.log(`✓ Entorno: ${env.NODE_ENV}`);
      console.log(`✓ API disponible en http://localhost:${env.PORT}/api\n`);
    });

    // Graceful shutdown
    process.on('SIGTERM', () => {
      console.log('\nSIGTERM recibido, cerrando servidor...');
      server.close(() => {
        console.log('Servidor cerrado');
        process.exit(0);
      });
    });

  } catch (error) {
    console.error('Error al iniciar servidor:', error);
    process.exit(1);
  }
}

startServer();
