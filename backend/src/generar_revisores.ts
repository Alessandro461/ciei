import bcrypt from 'bcrypt';
import { pool } from './db';

async function main() {
  const hash = await bcrypt.hash('12345678', 10);
  
  const revisor1 = await pool.query(
    `INSERT INTO usuarios (dni, nombres, apellidos, correo_institucional, password_hash, rol, facultad, estado)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     ON CONFLICT (correo_institucional) DO UPDATE SET rol = 'revisor', password_hash = $5
     RETURNING id, nombres, apellidos, correo_institucional, rol`,
    ['44556677', 'Dr. Roberto', 'Mendoza Vargas', 'revisor1@unap.edu.pe', hash, 'revisor', 'Facultad de Medicina Humana', 'activo']
  );

  const revisor2 = await pool.query(
    `INSERT INTO usuarios (dni, nombres, apellidos, correo_institucional, password_hash, rol, facultad, estado)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     ON CONFLICT (correo_institucional) DO UPDATE SET rol = 'revisor', password_hash = $5
     RETURNING id, nombres, apellidos, correo_institucional, rol`,
    ['55667788', 'Dra. Elena', 'Salazar Flores', 'revisor2@unap.edu.pe', hash, 'revisor', 'Facultad de Ciencias Biológicas', 'activo']
  );

  console.log('✅ REVISORES CREADOS EN SUPABASE CON ÉXITO:');
  console.log('1.', revisor1.rows[0]);
  console.log('2.', revisor2.rows[0]);
  process.exit(0);
}

main().catch(console.error);
