import { CalidadSueno, TipoNotificacion } from "@prisma/client";
import { AppError } from "../../lib/errores.js";
import {
  aFechaUtc,
  aHoraUtc,
  formatearFechaIso,
  formatearHoraHHmm,
} from "../../lib/fechas.js";
import { prisma } from "../../lib/prisma.js";
import { obtenerMetaActiva } from "../perfil/perfil.service.js";
import {
  calcularDuracionMinutos,
  evaluarCumplimientoMeta,
  formatearDuracion,
} from "./sueno.reglas.js";
import type { FiltroSuenoQuery, RegistroSuenoInput } from "./sueno.schema.js";

export interface RegistroSuenoDto {
  id: number;
  fecha: string;
  hora_dormir: string;
  hora_despertar: string;
  duracion_minutos: number;
  duracion_formateada: string;
  frecuencia_cardiaca: number | null;
  calidad_sueno: CalidadSueno;
  origen_datos: string;
  observaciones: string | null;
}

export function mapearRegistroSueno(r: {
  id: number;
  fecha: Date;
  horaDormir: Date;
  horaDespertar: Date;
  duracionMinutos: number;
  frecuenciaCardiaca: number | null;
  calidadSueno: CalidadSueno;
  origenDatos: string;
  observaciones: string | null;
}): RegistroSuenoDto {
  return {
    id: r.id,
    fecha: formatearFechaIso(r.fecha),
    hora_dormir: formatearHoraHHmm(r.horaDormir),
    hora_despertar: formatearHoraHHmm(r.horaDespertar),
    duracion_minutos: r.duracionMinutos,
    duracion_formateada: formatearDuracion(r.duracionMinutos),
    frecuencia_cardiaca: r.frecuenciaCardiaca,
    calidad_sueno: r.calidadSueno,
    origen_datos: r.origenDatos,
    observaciones: r.observaciones,
  };
}

export async function listarRegistros(
  usuarioId: number,
  filtro: FiltroSuenoQuery,
): Promise<RegistroSuenoDto[]> {
  const registros = await prisma.registroSueno.findMany({
    where: {
      usuarioId,
      fecha: {
        ...(filtro.desde ? { gte: aFechaUtc(filtro.desde) } : {}),
        ...(filtro.hasta ? { lte: aFechaUtc(filtro.hasta) } : {}),
      },
    },
    orderBy: [{ fecha: "desc" }, { id: "desc" }],
    take: 90,
  });

  return registros.map(mapearRegistroSueno);
}

export async function crearRegistro(usuarioId: number, datos: RegistroSuenoInput) {
  const duracionMinutos = calcularDuracionMinutos(datos.hora_dormir, datos.hora_despertar);

  const registro = await prisma.registroSueno.create({
    data: {
      usuarioId,
      fecha: aFechaUtc(datos.fecha),
      horaDormir: aHoraUtc(datos.hora_dormir),
      horaDespertar: aHoraUtc(datos.hora_despertar),
      duracionMinutos,
      frecuenciaCardiaca: datos.frecuencia_cardiaca ?? null,
      calidadSueno: datos.calidad_sueno,
      origenDatos: "manual",
      observaciones: datos.observaciones || null,
    },
  });

  const meta = await obtenerMetaActiva(usuarioId);
  const evaluacion = evaluarCumplimientoMeta(duracionMinutos, meta.horas_objetivo);

  if (evaluacion.meta_cumplida) {
    await prisma.notificacion.create({
      data: {
        usuarioId,
        tipo: TipoNotificacion.meta,
        titulo: "¡Meta diaria cumplida!",
        mensaje: `Dormiste ${formatearDuracion(duracionMinutos)} y alcanzaste tu meta de ${meta.horas_objetivo}h.`,
      },
    });
  }

  return {
    registro: mapearRegistroSueno(registro),
    ...evaluacion,
  };
}

export async function actualizarRegistro(
  usuarioId: number,
  id: number,
  datos: RegistroSuenoInput,
) {
  const existente = await prisma.registroSueno.findFirst({
    where: { id, usuarioId },
    select: { id: true },
  });

  if (!existente) {
    throw new AppError(404, "Registro de sueño no encontrado.");
  }

  const duracionMinutos = calcularDuracionMinutos(datos.hora_dormir, datos.hora_despertar);

  const actualizado = await prisma.registroSueno.update({
    where: { id },
    data: {
      fecha: aFechaUtc(datos.fecha),
      horaDormir: aHoraUtc(datos.hora_dormir),
      horaDespertar: aHoraUtc(datos.hora_despertar),
      duracionMinutos,
      frecuenciaCardiaca: datos.frecuencia_cardiaca ?? null,
      calidadSueno: datos.calidad_sueno,
      observaciones: datos.observaciones || null,
    },
  });

  const meta = await obtenerMetaActiva(usuarioId);
  return {
    registro: mapearRegistroSueno(actualizado),
    ...evaluarCumplimientoMeta(duracionMinutos, meta.horas_objetivo),
  };
}

export async function eliminarRegistro(usuarioId: number, id: number): Promise<void> {
  const resultado = await prisma.registroSueno.deleteMany({
    where: { id, usuarioId },
  });

  if (resultado.count === 0) {
    throw new AppError(404, "Registro de sueño no encontrado.");
  }
}
