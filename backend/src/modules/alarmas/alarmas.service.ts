import { AppError } from "../../lib/errores.js";
import { aHoraUtc, formatearHoraHHmm } from "../../lib/fechas.js";
import { prisma } from "../../lib/prisma.js";
import type { AlarmaInput } from "./alarmas.schema.js";

export interface AlarmaDto {
  id: number;
  hora: string;
  etiqueta: string;
  dias_repeticion: string;
  activa: boolean;
}

function mapearAlarma(a: {
  id: number;
  hora: Date;
  etiqueta: string;
  diasRepeticion: string;
  activa: boolean;
}): AlarmaDto {
  return {
    id: a.id,
    hora: formatearHoraHHmm(a.hora),
    etiqueta: a.etiqueta,
    dias_repeticion: a.diasRepeticion,
    activa: a.activa,
  };
}

export async function listarAlarmas(usuarioId: number): Promise<AlarmaDto[]> {
  const alarmas = await prisma.alarma.findMany({
    where: { usuarioId },
    orderBy: [{ hora: "asc" }, { id: "asc" }],
  });
  return alarmas.map(mapearAlarma);
}

export async function crearAlarma(usuarioId: number, datos: AlarmaInput): Promise<AlarmaDto> {
  const alarma = await prisma.alarma.create({
    data: {
      usuarioId,
      hora: aHoraUtc(datos.hora),
      etiqueta: datos.etiqueta,
      diasRepeticion: datos.dias_repeticion,
      activa: datos.activa ?? true,
    },
  });
  return mapearAlarma(alarma);
}

export async function actualizarAlarma(
  usuarioId: number,
  id: number,
  datos: AlarmaInput,
): Promise<AlarmaDto> {
  const existente = await prisma.alarma.findFirst({
    where: { id, usuarioId },
    select: { id: true },
  });
  if (!existente) {
    throw new AppError(404, "Alarma no encontrada.");
  }

  const actualizada = await prisma.alarma.update({
    where: { id },
    data: {
      hora: aHoraUtc(datos.hora),
      etiqueta: datos.etiqueta,
      diasRepeticion: datos.dias_repeticion,
      ...(datos.activa !== undefined ? { activa: datos.activa } : {}),
    },
  });
  return mapearAlarma(actualizada);
}

export async function cambiarEstadoAlarma(
  usuarioId: number,
  id: number,
  activa: boolean,
): Promise<AlarmaDto> {
  const existente = await prisma.alarma.findFirst({
    where: { id, usuarioId },
    select: { id: true },
  });
  if (!existente) {
    throw new AppError(404, "Alarma no encontrada.");
  }

  const actualizada = await prisma.alarma.update({
    where: { id },
    data: { activa },
  });
  return mapearAlarma(actualizada);
}

export async function eliminarAlarma(usuarioId: number, id: number): Promise<void> {
  const res = await prisma.alarma.deleteMany({ where: { id, usuarioId } });
  if (res.count === 0) {
    throw new AppError(404, "Alarma no encontrada.");
  }
}
