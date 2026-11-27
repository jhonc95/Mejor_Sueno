import { CalidadSueno, EstadoWearable, OrigenDatos } from "@prisma/client";
import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";
import { cifrarTexto, descifrarTexto } from "../../lib/crypto.js";
import { AppError } from "../../lib/errores.js";
import { aFechaUtc, aHoraUtc, formatearFechaIso, restarDiasUtc } from "../../lib/fechas.js";
import { prisma } from "../../lib/prisma.js";
import { calcularDuracionMinutos } from "../sueno/sueno.reglas.js";
import type { Proveedor } from "./wearables.schema.js";

const PROVEEDORES: Array<{ id: Proveedor; nombre: string }> = [
  { id: "google_fit", nombre: "Google Fit" },
  { id: "fitbit", nombre: "Fitbit" },
];

interface SesionImportada {
  fecha: string;
  horaDormir: string;
  horaDespertar: string;
  frecuenciaCardiaca: number;
  calidadSueno: CalidadSueno;
  observaciones: string;
}

function credencialesOAuth(proveedor: Proveedor) {
  if (proveedor === "google_fit" && env.GOOGLE_FIT_CLIENT_ID && env.GOOGLE_FIT_CLIENT_SECRET) {
    return {
      clientId: env.GOOGLE_FIT_CLIENT_ID,
      clientSecret: env.GOOGLE_FIT_CLIENT_SECRET,
      redirectUri:
        env.GOOGLE_FIT_REDIRECT_URI ??
        `http://localhost:${env.PORT}/api/wearables/google_fit/callback`,
      authUrl: "https://accounts.google.com/o/oauth2/v2/auth",
      tokenUrl: "https://oauth2.googleapis.com/token",
      scope:
        "https://www.googleapis.com/auth/fitness.sleep.read https://www.googleapis.com/auth/fitness.heart_rate.read",
    };
  }
  if (proveedor === "fitbit" && env.FITBIT_CLIENT_ID && env.FITBIT_CLIENT_SECRET) {
    return {
      clientId: env.FITBIT_CLIENT_ID,
      clientSecret: env.FITBIT_CLIENT_SECRET,
      redirectUri:
        env.FITBIT_REDIRECT_URI ?? `http://localhost:${env.PORT}/api/wearables/fitbit/callback`,
      authUrl: "https://www.fitbit.com/oauth2/authorize",
      tokenUrl: "https://api.fitbit.com/oauth2/token",
      scope: "sleep heartrate",
    };
  }
  return null;
}

export async function listarWearables(usuarioId: number) {
  const vinculados = await prisma.dispositivoWearable.findMany({
    where: { usuarioId },
  });
  const mapa = new Map(vinculados.map((d) => [d.proveedor, d]));

  return PROVEEDORES.map((p) => {
    const dispositivo = mapa.get(p.id);
    return {
      proveedor: p.id,
      nombre: p.nombre,
      estado: dispositivo?.estado ?? EstadoWearable.desconectado,
      ultima_sincronizacion: dispositivo?.ultimaSincronizacion?.toISOString() ?? null,
      modo: credencialesOAuth(p.id) ? "oauth" : "sandbox",
    };
  });
}

/**
 * Si existen credenciales OAuth en .env retorna la URL de autorización del proveedor.
 * Sin credenciales en desarrollo, vincula en modo sandbox cifrando tokens con AES-256-GCM.
 */
export async function iniciarConexionWearable(usuarioId: number, proveedor: Proveedor) {
  const oauth = credencialesOAuth(proveedor);

  if (oauth) {
    const state = jwt.sign({ usuarioId, proveedor }, env.JWT_SECRET, { expiresIn: "15m" });
    const params = new URLSearchParams({
      client_id: oauth.clientId,
      redirect_uri: oauth.redirectUri,
      response_type: "code",
      scope: oauth.scope,
      access_type: "offline",
      prompt: "consent",
      state,
    });
    return { modo: "oauth" as const, url_autorizacion: `${oauth.authUrl}?${params.toString()}` };
  }

  // Modo sandbox local para demostración sin cuentas de desarrollador externas
  await prisma.dispositivoWearable.upsert({
    where: { usuarioId_proveedor: { usuarioId, proveedor } },
    update: {
      accessTokenCifrado: cifrarTexto(`sandbox_access_${proveedor}_${usuarioId}`),
      refreshTokenCifrado: cifrarTexto(`sandbox_refresh_${proveedor}_${usuarioId}`),
      tokenExpiraEn: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      estado: EstadoWearable.conectado,
    },
    create: {
      usuarioId,
      proveedor,
      cuentaExternaId: `sandbox-${usuarioId}`,
      accessTokenCifrado: cifrarTexto(`sandbox_access_${proveedor}_${usuarioId}`),
      refreshTokenCifrado: cifrarTexto(`sandbox_refresh_${proveedor}_${usuarioId}`),
      tokenExpiraEn: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      estado: EstadoWearable.conectado,
    },
  });

  return { modo: "sandbox" as const, url_autorizacion: null };
}

export async function procesarCallbackOAuth(proveedor: Proveedor, code: string, state: string) {
  const oauth = credencialesOAuth(proveedor);
  if (!oauth) {
    throw new AppError(400, "Este proveedor no tiene credenciales OAuth configuradas.");
  }

  let payload: { usuarioId: number; proveedor: Proveedor };
  try {
    payload = jwt.verify(state, env.JWT_SECRET) as { usuarioId: number; proveedor: Proveedor };
  } catch {
    throw new AppError(400, "El parámetro state expiró o no es válido.");
  }

  if (payload.proveedor !== proveedor) {
    throw new AppError(400, "El proveedor del callback no coincide.");
  }

  const respuesta = await fetch(oauth.tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      client_id: oauth.clientId,
      client_secret: oauth.clientSecret,
      redirect_uri: oauth.redirectUri,
    }),
  });

  if (!respuesta.ok) {
    throw new AppError(502, "No se pudo completar la autorización con el servicio wearable.");
  }

  const tokens = (await respuesta.json()) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
  };

  if (!tokens.access_token) {
    throw new AppError(502, "El proveedor no devolvió un token de acceso válido.");
  }

  await prisma.dispositivoWearable.upsert({
    where: { usuarioId_proveedor: { usuarioId: payload.usuarioId, proveedor } },
    update: {
      accessTokenCifrado: cifrarTexto(tokens.access_token),
      refreshTokenCifrado: tokens.refresh_token ? cifrarTexto(tokens.refresh_token) : null,
      tokenExpiraEn: tokens.expires_in
        ? new Date(Date.now() + tokens.expires_in * 1000)
        : null,
      estado: EstadoWearable.conectado,
    },
    create: {
      usuarioId: payload.usuarioId,
      proveedor,
      accessTokenCifrado: cifrarTexto(tokens.access_token),
      refreshTokenCifrado: tokens.refresh_token ? cifrarTexto(tokens.refresh_token) : null,
      tokenExpiraEn: tokens.expires_in
        ? new Date(Date.now() + tokens.expires_in * 1000)
        : null,
      estado: EstadoWearable.conectado,
    },
  });
}

function generarSesionesSandbox(proveedor: Proveedor): SesionImportada[] {
  const hoy = new Date();
  return [
    {
      fecha: formatearFechaIso(restarDiasUtc(hoy, 2)),
      horaDormir: "23:05",
      horaDespertar: "06:45",
      frecuenciaCardiaca: 61,
      calidadSueno: CalidadSueno.Buena,
      observaciones: `Sesión sincronizada desde ${proveedor === "google_fit" ? "Google Fit" : "Fitbit"}.`,
    },
    {
      fecha: formatearFechaIso(restarDiasUtc(hoy, 1)),
      horaDormir: "22:40",
      horaDespertar: "06:50",
      frecuenciaCardiaca: 58,
      calidadSueno: CalidadSueno.Excelente,
      observaciones: `Sesión sincronizada desde ${proveedor === "google_fit" ? "Google Fit" : "Fitbit"}.`,
    },
  ];
}

/**
 * RN-10: Importa sesiones desde el proveedor haciendo upsert por (usuario, fecha, origen)
 * sin duplicar ni sobrescribir jamás los registros manuales del usuario.
 */
export async function sincronizarWearable(usuarioId: number, proveedor: Proveedor) {
  const dispositivo = await prisma.dispositivoWearable.findUnique({
    where: { usuarioId_proveedor: { usuarioId, proveedor } },
  });

  if (!dispositivo || dispositivo.estado !== EstadoWearable.conectado) {
    throw new AppError(400, "Debes conectar primero el dispositivo antes de sincronizar.");
  }

  let tokenAcceso: string;
  try {
    tokenAcceso = descifrarTexto(dispositivo.accessTokenCifrado);
  } catch {
    throw new AppError(500, "No fue posible descifrar las credenciales del dispositivo.");
  }

  let sesiones: SesionImportada[];
  if (tokenAcceso.startsWith("sandbox_access_")) {
    sesiones = generarSesionesSandbox(proveedor);
  } else {
    // Punto de extensión para consulta HTTP con timeout hacia la API externa del proveedor
    try {
      const urlSalud =
        proveedor === "google_fit"
          ? "https://www.googleapis.com/fitness/v1/users/me/sessions?activityType=72"
          : "https://api.fitbit.com/1.2/user/-/sleep/list.json?sort=desc&limit=7&offset=0";

      const resp = await fetch(urlSalud, {
        headers: { Authorization: `Bearer ${tokenAcceso}` },
        signal: AbortSignal.timeout(8000),
      });

      if (!resp.ok) {
        throw new Error(`HTTP ${resp.status}`);
      }
      sesiones = [];
    } catch {
      throw new AppError(
        502,
        "El servicio externo wearable no respondió. Puedes continuar usando el registro manual.",
      );
    }
  }

  const origen = proveedor as OrigenDatos;
  let creados = 0;
  let actualizados = 0;

  for (const s of sesiones) {
    const fechaUtc = aFechaUtc(s.fecha);
    const duracionMinutos = calcularDuracionMinutos(s.horaDormir, s.horaDespertar);

    const existente = await prisma.registroSueno.findFirst({
      where: { usuarioId, fecha: fechaUtc, origenDatos: origen },
      select: { id: true },
    });

    if (existente) {
      await prisma.registroSueno.update({
        where: { id: existente.id },
        data: {
          horaDormir: aHoraUtc(s.horaDormir),
          horaDespertar: aHoraUtc(s.horaDespertar),
          duracionMinutos,
          frecuenciaCardiaca: s.frecuenciaCardiaca,
          calidadSueno: s.calidadSueno,
          observaciones: s.observaciones,
        },
      });
      actualizados += 1;
    } else {
      await prisma.registroSueno.create({
        data: {
          usuarioId,
          fecha: fechaUtc,
          horaDormir: aHoraUtc(s.horaDormir),
          horaDespertar: aHoraUtc(s.horaDespertar),
          duracionMinutos,
          frecuenciaCardiaca: s.frecuenciaCardiaca,
          calidadSueno: s.calidadSueno,
          origenDatos: origen,
          observaciones: s.observaciones,
        },
      });
      creados += 1;
    }
  }

  const ahora = new Date();
  await prisma.dispositivoWearable.update({
    where: { id: dispositivo.id },
    data: { ultimaSincronizacion: ahora },
  });

  return {
    proveedor,
    creados,
    actualizados,
    ultima_sincronizacion: ahora.toISOString(),
  };
}

export async function desconectarWearable(usuarioId: number, proveedor: Proveedor): Promise<void> {
  await prisma.dispositivoWearable.deleteMany({
    where: { usuarioId, proveedor },
  });
}
