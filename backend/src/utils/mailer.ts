import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import { pool } from '../db';

dotenv.config();

// ─── Validación de credenciales al arrancar ────────────────────────────────
const PLACEHOLDER_USER = 'example@gmail.com';
const PLACEHOLDER_PASS = 'abcd1234efgh5678';

export const verificarConfiguracionCorreo = (): void => {
    const user = process.env.EMAIL_USER;
    const pass = process.env.EMAIL_PASS;

    if (!user || !pass) {
        console.warn('⚠️  [MAILER] EMAIL_USER o EMAIL_PASS no están definidos en el archivo .env. El envío de correos NO funcionará.');
        return;
    }

    if (user === PLACEHOLDER_USER || pass === PLACEHOLDER_PASS) {
        console.warn(`⚠️  [MAILER] Las credenciales de correo son valores de EJEMPLO (${user}). Configure una Contraseña de Aplicación de Google real en .env para que el envío funcione en producción.`);
        return;
    }

    console.log(`✅ [MAILER] Servicio de correo configurado correctamente para: ${user}`);
};

// ─── Transporter SMTP ──────────────────────────────────────────────────────
const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// ─── Helper: registrar intento en log_correos ──────────────────────────────
const registrarLogCorreo = async (
    destinatario: string,
    asunto: string,
    evento: string,
    exito: boolean,
    errorDetalle?: string
): Promise<void> => {
    try {
        await pool.query(
            `INSERT INTO log_correos (destinatario, asunto, evento, exito, error_detalle)
             VALUES ($1, $2, $3, $4, $5)`,
            [destinatario, asunto, evento, exito, errorDetalle || null]
        );
    } catch (logError) {
        // No relanzamos: el fallo del log no debe interrumpir el flujo principal
        console.error('[MAILER] No se pudo registrar el log del correo:', logError);
    }
};

// ─── Función principal de envío con reintentos ─────────────────────────────
const MAX_REINTENTOS = 2;
const DELAY_REINTENTO_MS = 2000;

export const enviarCorreo = async (
    destinatario: string,
    asunto: string,
    mensajeHtml: string,
    evento: string = 'generico'
): Promise<boolean> => {
    const mailOptions = {
        from: `"Comité CIEI - UNA Puno" <${process.env.EMAIL_USER}>`,
        to: destinatario,
        subject: asunto,
        html: mensajeHtml
    };

    let ultimoError: unknown = null;

    for (let intento = 1; intento <= MAX_REINTENTOS + 1; intento++) {
        try {
            const info = await transporter.sendMail(mailOptions);
            console.log(`[MAILER] 📧 ÉXITO (intento ${intento}): Correo enviado a ${destinatario} [evento: ${evento}] (ID: ${info.messageId})`);
            await registrarLogCorreo(destinatario, asunto, evento, true);
            return true;
        } catch (error) {
            ultimoError = error;
            if (intento <= MAX_REINTENTOS) {
                console.warn(`[MAILER] ⚠️ Intento ${intento} fallido para ${destinatario}. Reintentando en ${DELAY_REINTENTO_MS / 1000}s...`);
                await new Promise(resolve => setTimeout(resolve, DELAY_REINTENTO_MS));
            }
        }
    }

    const errorMsg = ultimoError instanceof Error ? ultimoError.message : String(ultimoError);
    console.error(`[MAILER] ❌ Error CRÍTICO: No se pudo enviar el correo a ${destinatario} [evento: ${evento}] tras ${MAX_REINTENTOS + 1} intentos.`, ultimoError);
    await registrarLogCorreo(destinatario, asunto, evento, false, errorMsg);
    return false;
};