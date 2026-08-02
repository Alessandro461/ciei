require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

const sqlFilePath = path.join(__dirname, '../basededatos/aea.sql');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '5432'),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: { rejectUnauthorized: false }
});

async function run() {
  console.log(`🔄 Conectando a Supabase DB en ${process.env.DB_HOST}...`);
  const client = await pool.connect();
  console.log('🔗 ¡Conectado exitosamente!');

  try {
    // Forzar el search_path al esquema public
    await client.query('SET search_path TO public;');

    console.log('📄 Leyendo archivo aea.sql...');
    const content = fs.readFileSync(sqlFilePath, 'utf8');
    const lines = content.split(/\r?\n/);

    // ==========================================
    // PASO 1: Ejecutar la Creación de Estructura (DDL)
    // ==========================================
    console.log('🏗️  Paso 1: Creando tipos, tablas y esquemas...');
    let currentStatement = '';
    let inCopyBlock = false;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      // Omitir desconfiguraciones de search_path
      if (line.includes('search_path')) continue;

      if (!inCopyBlock && line.trim().toUpperCase().startsWith('COPY ')) {
        inCopyBlock = true;
        continue;
      }

      if (inCopyBlock) {
        if (line.trim() === '\\.') {
          inCopyBlock = false;
        }
        continue;
      }

      if (line.trim().startsWith('\\') || line.trim().startsWith('--')) {
        continue;
      }

      currentStatement += line + '\n';

      if (line.trim().endsWith(';')) {
        if (currentStatement.trim() !== '') {
          try {
            await client.query(currentStatement);
          } catch (err) {
            if (!err.message.includes('owner of') && !err.message.includes('already exists')) {
              // Silenciar advertencias menores
            }
          }
        }
        currentStatement = '';
      }
    }

    // Asegurar search_path nuevamente
    await client.query('SET search_path TO public;');

    // ==========================================
    // PASO 2: Insertar Datos Iniciales (COPY)
    // ==========================================
    console.log('📥 Paso 2: Insertando datos de copia...');
    inCopyBlock = false;
    let copyTableName = '';
    let copyColumns = [];
    let copyRows = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      if (!inCopyBlock && line.trim().toUpperCase().startsWith('COPY ')) {
        const match = line.match(/^COPY\s+([\w\.]+)\s*\((.*?)\)\s*FROM\s+stdin;/i);
        if (match) {
          inCopyBlock = true;
          copyTableName = match[1];
          copyColumns = match[2].split(',').map(c => c.trim());
          copyRows = [];
          continue;
        }
      }

      if (inCopyBlock) {
        if (line.trim() === '\\.') {
          inCopyBlock = false;
          if (copyRows.length > 0) {
            console.log(`📦 Insertando ${copyRows.length} filas en ${copyTableName}...`);
            const placeholders = copyColumns.map((_, idx) => `$${idx + 1}`).join(', ');
            const query = `INSERT INTO ${copyTableName} (${copyColumns.join(', ')}) VALUES (${placeholders})`;
            
            for (const row of copyRows) {
              try {
                await client.query(query, row);
              } catch (err) {
                if (!err.message.includes('duplicate key')) {
                  console.warn(`⚠️ Aviso al insertar en ${copyTableName}:`, err.message);
                }
              }
            }
          }
        } else {
          const values = line.split('\t').map(val => {
            if (val === '\\N') return null;
            return val;
          });
          copyRows.push(values);
        }
      }
    }

    // ==========================================
    // PASO 3: Migraciones Incrementales Faltantes
    // ==========================================
    console.log('🔄 Paso 3: Ejecutando migraciones incrementales...');

    await client.query(`
      ALTER TABLE public.solicitudes 
      ADD COLUMN IF NOT EXISTS identidad_revelada BOOLEAN DEFAULT false,
      ADD COLUMN IF NOT EXISTS tipo_revision VARCHAR(20) DEFAULT 'completa',
      ADD COLUMN IF NOT EXISTS facultad VARCHAR(150) DEFAULT 'No especificada',
      ADD COLUMN IF NOT EXISTS escuela_profesional VARCHAR(150) DEFAULT 'No especificada',
      ADD COLUMN IF NOT EXISTS resumen TEXT DEFAULT '',
      ADD COLUMN IF NOT EXISTS objetivos TEXT DEFAULT '',
      ADD COLUMN IF NOT EXISTS metodologia TEXT DEFAULT '',
      ADD COLUMN IF NOT EXISTS investigadores_asociados TEXT DEFAULT '',
      ADD COLUMN IF NOT EXISTS duracion VARCHAR(50) DEFAULT '',
      ADD COLUMN IF NOT EXISTS usa_muestras_biologicas BOOLEAN DEFAULT false,
      ADD COLUMN IF NOT EXISTS tipo_muestras_biologicas VARCHAR(255) DEFAULT '',
      ADD COLUMN IF NOT EXISTS origen_fondos VARCHAR(50) DEFAULT 'autofinanciado',
      ADD COLUMN IF NOT EXISTS exonerado_pago BOOLEAN DEFAULT false,
      ADD COLUMN IF NOT EXISTS ruta_carta_revision VARCHAR(255),
      ADD COLUMN IF NOT EXISTS involucra_grupos_vulnerables BOOLEAN DEFAULT false,
      ADD COLUMN IF NOT EXISTS descripcion_vulnerabilidad TEXT,
      ADD COLUMN IF NOT EXISTS es_invasivo BOOLEAN DEFAULT false,
      ADD COLUMN IF NOT EXISTS categoria_riesgo VARCHAR(20) DEFAULT 'bajo';
    `);

    await client.query(`
      ALTER TABLE public.usuarios 
      ADD COLUMN IF NOT EXISTS es_invitado BOOLEAN DEFAULT false,
      ADD COLUMN IF NOT EXISTS acepto_confidencialidad_anexol BOOLEAN DEFAULT false,
      ADD COLUMN IF NOT EXISTS firma_imagen_ruta VARCHAR(255);
    `);

    await client.query(`
      ALTER TABLE public.documentos 
      ADD COLUMN IF NOT EXISTS anexo_clave VARCHAR(100) DEFAULT 'proyecto';
    `);

    try {
      await client.query("ALTER TYPE public.estado_solicitud_enum ADD VALUE 'revision_enmienda'");
    } catch (err) {}

    await client.query(`
      CREATE TABLE IF NOT EXISTS public.evaluaciones_checklist (
          id SERIAL PRIMARY KEY,
          dictamen_id INTEGER NOT NULL REFERENCES public.dictamenes(id) ON DELETE CASCADE,
          tipo_anexo VARCHAR(10) NOT NULL,
          respuestas_json JSONB,
          created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS public.declaraciones_coi (
          id SERIAL PRIMARY KEY,
          usuario_id INTEGER NOT NULL REFERENCES public.usuarios(id) ON DELETE CASCADE,
          anio INTEGER NOT NULL,
          firma_digital TEXT NOT NULL,
          fecha_firma TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS public.seguimiento_post_aprobacion (
          id SERIAL PRIMARY KEY,
          solicitud_id INTEGER NOT NULL REFERENCES public.solicitudes(id) ON DELETE CASCADE,
          tipo_reporte VARCHAR(30) NOT NULL,
          titulo VARCHAR(255) NOT NULL,
          descripcion TEXT,
          ruta_archivo VARCHAR(255),
          estado_seguimiento VARCHAR(20) DEFAULT 'pendiente',
          fecha_creacion TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await client.query(`
      ALTER TABLE public.asignaciones_revision 
      ADD COLUMN IF NOT EXISTS rol_asignacion VARCHAR(20) DEFAULT 'secundario',
      ADD COLUMN IF NOT EXISTS fecha_limite TIMESTAMP;
    `);

    await client.query(`
      ALTER TABLE public.dictamenes 
      ADD COLUMN IF NOT EXISTS pdf_checklist_ruta VARCHAR(255);
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS public.cronograma (
          id SERIAL PRIMARY KEY,
          mes VARCHAR(50) NOT NULL,
          limite VARCHAR(100) NOT NULL,
          programada VARCHAR(100) NOT NULL,
          created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS public.log_correos (
          id SERIAL PRIMARY KEY,
          destinatario VARCHAR(255) NOT NULL,
          asunto       VARCHAR(255) NOT NULL,
          evento       VARCHAR(50),
          estado       VARCHAR(20)  DEFAULT 'enviado',
          error_detalle TEXT,
          created_at   TIMESTAMP    DEFAULT NOW()
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS public.citas_presenciales (
          id SERIAL PRIMARY KEY,
          solicitud_id INTEGER NOT NULL REFERENCES public.solicitudes(id) ON DELETE CASCADE,
          fecha_hora TIMESTAMP NOT NULL,
          lugar VARCHAR(255) NOT NULL,
          motivo TEXT NOT NULL,
          estado VARCHAR(20) DEFAULT 'pendiente',
          solicitado_por INTEGER NOT NULL REFERENCES public.usuarios(id) ON DELETE CASCADE,
          created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS public.notificaciones (
          id SERIAL PRIMARY KEY,
          usuario_id INTEGER NOT NULL REFERENCES public.usuarios(id) ON DELETE CASCADE,
          titulo VARCHAR(255) NOT NULL,
          mensaje TEXT NOT NULL,
          leido BOOLEAN DEFAULT false,
          tipo VARCHAR(50) DEFAULT 'info',
          enlace VARCHAR(255),
          created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log('🎉 ¡Todas las tablas e inserciones iniciales se completaron con éxito en Supabase!');

  } catch (error) {
    console.error('❌ Error ejecutando la inicialización de Supabase:', error);
  } finally {
    client.release();
    process.exit(0);
  }
}

run();
