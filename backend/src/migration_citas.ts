import { pool } from './db';

async function runMigration() {
  const client = await pool.connect();
  try {
    console.log('🏁 Iniciando migración de base de datos para Citas Presenciales...');

    await client.query(`
      CREATE TABLE IF NOT EXISTS public.citas_presenciales (
          id SERIAL PRIMARY KEY,
          solicitud_id INTEGER NOT NULL REFERENCES public.solicitudes(id) ON DELETE CASCADE,
          fecha_hora TIMESTAMP NOT NULL,
          lugar VARCHAR(255) NOT NULL,
          motivo TEXT NOT NULL,
          estado VARCHAR(20) DEFAULT 'pendiente', -- 'pendiente', 'realizada', 'cancelada'
          solicitado_por INTEGER NOT NULL REFERENCES public.usuarios(id) ON DELETE CASCADE,
          created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log('🎉 Migración de Citas Presenciales finalizada con éxito.');
  } catch (error) {
    console.error('❌ Error ejecutando la migración de Citas:', error);
  } finally {
    client.release();
    process.exit(0);
  }
}

runMigration();
