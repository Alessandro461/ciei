import { pool } from './db';

async function main() {
  try {
    await pool.query(`
      INSERT INTO storage.buckets (id, name, public) 
      VALUES ('documentos', 'documentos', true) 
      ON CONFLICT (id) DO NOTHING;
    `);
    console.log('✅ BUCKET "documentos" EN SUPABASE STORAGE CONFIGURADO CON ÉXITO!');
  } catch (err: any) {
    console.error('⚠️ Error configurando bucket:', err.message);
  } finally {
    process.exit(0);
  }
}

main();
