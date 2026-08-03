import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

const supabaseUrl = process.env.SUPABASE_URL || 'https://uygjmnzpdyenebsmtsro.supabase.co';
const supabaseKey = process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV5Z2ptbnpwZHllbmVic210c3JvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU3MDU5NzgsImV4cCI6MjEwMTI4MTk3OH0.WLV2C-kcO1JvFISyZGOtxwW2a1bNkabgCByoRT4ttk8';

export const supabase = createClient(supabaseUrl, supabaseKey);

/**
 * Suba un archivo (desde ruta local o Buffer) a Supabase Storage y retorna la URL pública permanente.
 */
export async function subirArchivoASupabase(
    filePathOrBuffer: string | Buffer,
    fileName: string,
    mimeType: string = 'application/pdf',
    folder: string = 'anexos'
): Promise<string | null> {
    try {
        let buffer: Buffer;
        if (typeof filePathOrBuffer === 'string') {
            if (!fs.existsSync(filePathOrBuffer)) return null;
            buffer = fs.readFileSync(filePathOrBuffer);
        } else {
            buffer = filePathOrBuffer;
        }

        const remotePath = `${folder}/${fileName}`;

        const { data, error } = await supabase.storage
            .from('documentos')
            .upload(remotePath, buffer, {
                contentType: mimeType,
                upsert: true
            });

        if (error) {
            console.error('[SUPABASE STORAGE] Error subiendo archivo:', error.message);
            return null;
        }

        const { data: publicUrlData } = supabase.storage
            .from('documentos')
            .getPublicUrl(remotePath);

        console.log(`☁️ [SUPABASE STORAGE] Archivo disponible en: ${publicUrlData.publicUrl}`);
        return publicUrlData.publicUrl;
    } catch (err: any) {
        console.error('[SUPABASE STORAGE] Excepción:', err.message);
        return null;
    }
}
