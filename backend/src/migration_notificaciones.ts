import { pool } from './db';

async function runMigration() {
  const client = await pool.connect();
  try {
    console.log('🏁 Iniciando migración de base de datos para Centro de Notificaciones...');

    await client.query(`
      CREATE TABLE IF NOT EXISTS public.notificaciones (
          id SERIAL PRIMARY KEY,
          usuario_id INTEGER NOT NULL REFERENCES public.usuarios(id) ON DELETE CASCADE,
          titulo VARCHAR(255) NOT NULL,
          mensaje TEXT NOT NULL,
          leido BOOLEAN DEFAULT false,
          tipo VARCHAR(50) DEFAULT 'info', -- 'cita', 'dictamen', 'asignacion', 'subsanacion'
          enlace VARCHAR(255), -- Ruta de redirección (ej: '/expediente/12')
          created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log('🎉 Migración de Centro de Notificaciones finalizada con éxito.');
  } catch (error) {
    console.error('❌ Error ejecutando la migración de Notificaciones:', error);
  } finally {
    client.release();
    process.exit(0);
  }
}

runMigration();
