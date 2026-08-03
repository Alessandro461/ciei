import bcrypt from 'bcrypt';
import { pool } from './db';

async function main() {
  const hash = await bcrypt.hash('12345678', 10);
  await pool.query('UPDATE usuarios SET password_hash = $1', [hash]);
  console.log('✅ Contraseñas de todos los usuarios de prueba establecidas a: 12345678');
  process.exit(0);
}

main().catch(console.error);
