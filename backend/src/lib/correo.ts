import nodemailer from "nodemailer";
import { env } from "../config/env.js";

/**
 * Envía el enlace de recuperación por SMTP si está configurado; en desarrollo local
 * sin SMTP imprime el enlace en consola para permitir pruebas sin bloqueo.
 */
export async function enviarCorreoRecuperacion(correo: string, enlace: string): Promise<void> {
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) {
    console.log(`[SMTP local] Enlace de recuperación para ${correo}: ${enlace}`);
    return;
  }

  const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: env.SMTP_FROM,
    to: correo,
    subject: "Recuperación de contraseña — Mejor Sueño",
    text: `Solicitaste restablecer tu contraseña en Mejor Sueño.\n\nAbre el siguiente enlace (válido por 30 minutos):\n${enlace}\n\nSi no hiciste esta solicitud, ignora este mensaje.`,
    html: `
      <div style="font-family: Arial, sans-serif; color: #1E293B; max-width: 520px;">
        <h2 style="color: #1E3A5F;">Mejor Sueño</h2>
        <p>Solicitaste restablecer tu contraseña. Este enlace es válido durante <strong>30 minutos</strong> y de un solo uso:</p>
        <p style="margin: 20px 0;">
          <a href="${enlace}" style="background: #1E3A5F; color: #FFFFFF; padding: 12px 20px; border-radius: 999px; text-decoration: none; font-weight: 600;">
            Restablecer contraseña
          </a>
        </p>
        <p style="font-size: 12px; color: #6B7280;">Si no solicitaste este cambio, puedes ignorar este correo.</p>
      </div>
    `,
  });
}
