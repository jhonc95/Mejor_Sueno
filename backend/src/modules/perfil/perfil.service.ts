import bcrypt from "bcryptjs";
import { AppError } from "../../lib/errores.js";
import { aFechaUtc, aHoraUtc, formatearHoraHHmm } from "../../lib/fechas.js";
import { prisma } from "../../lib/prisma.js";
import { obtenerUsuarioActual } from "../auth/auth.service.js";
import type {
  ActualizarPerfilInput,
  CambiarContrasenaInput,
  MetaSuenoInput,
} from "./perfil.schema.js";

export interface MetaSuenoDto {
  id: number | null;
  horas_objetivo: number;
  hora_dormir_objetivo: string | null;
  hora_despertar_objetivo: string | null;
}

export async function obtenerPerfil(usuarioId: number) {
  return obtenerUsuarioActual(usuarioId);
}

export async function actualizarPerfil(usuarioId: number, datos: ActualizarPerfilInput) {
  const correoOcupado = await prisma.usuario.findFirst({
    where: { correo: datos.correo, id: { not: usuarioId } },
    select: { id: true },
  });

  if (correoOcupado) {
    throw new AppError(409, "Ese correo ya está en uso por otra cuenta.");
  }

  await prisma.usuario.update({
    where: { id: usuarioId },
    data: {
      nombreCompleto: datos.nombre_completo,
      correo: datos.correo,
      fechaNacimiento: datos.fecha_nacimiento ? aFechaUtc(datos.fecha_nacimiento) : null,
    },
  });

  return obtenerUsuarioActual(usuarioId);
}

export async function cambiarContrasena(usuarioId: number, datos: CambiarContrasenaInput) {
  const usuario = await prisma.usuario.findUnique({
    where: { id: usuarioId },
    select: { contrasenaHash: true },
  });

  if (!usuario) {
    throw new AppError(404, "Usuario no encontrado.");
  }

  const coincide = await bcrypt.compare(datos.contrasena_actual, usuario.contrasenaHash);
  if (!coincide) {
    throw new AppError(400, "La contraseña actual es incorrecta.");
  }

  const nuevoHash = await bcrypt.hash(datos.nueva_contrasena, 10);
  await prisma.usuario.update({
    where: { id: usuarioId },
    data: { contrasenaHash: nuevoHash },
  });
}

export async function obtenerMetaActiva(usuarioId: number): Promise<MetaSuenoDto> {
  const meta = await prisma.metaSueno.findFirst({
    where: { usuarioId, activa: true },
    orderBy: { id: "desc" },
  });

  if (!meta) {
    return {
      id: null,
      horas_objetivo: 8,
      hora_dormir_objetivo: null,
      hora_despertar_objetivo: null,
    };
  }

  return {
    id: meta.id,
    horas_objetivo: Number(meta.horasObjetivo),
    hora_dormir_objetivo: meta.horaDormirObjetivo ? formatearHoraHHmm(meta.horaDormirObjetivo) : null,
    hora_despertar_objetivo: meta.horaDespertarObjetivo
      ? formatearHoraHHmm(meta.horaDespertarObjetivo)
      : null,
  };
}

export async function guardarMetaActiva(
  usuarioId: number,
  datos: MetaSuenoInput,
): Promise<MetaSuenoDto> {
  const nuevaMeta = await prisma.$transaction(async (tx) => {
    await tx.metaSueno.updateMany({
      where: { usuarioId, activa: true },
      data: { activa: false },
    });

    return tx.metaSueno.create({
      data: {
        usuarioId,
        horasObjetivo: datos.horas_objetivo,
        horaDormirObjetivo: datos.hora_dormir_objetivo
          ? aHoraUtc(datos.hora_dormir_objetivo)
          : null,
        horaDespertarObjetivo: datos.hora_despertar_objetivo
          ? aHoraUtc(datos.hora_despertar_objetivo)
          : null,
        activa: true,
      },
    });
  });

  return {
    id: nuevaMeta.id,
    horas_objetivo: Number(nuevaMeta.horasObjetivo),
    hora_dormir_objetivo: nuevaMeta.horaDormirObjetivo
      ? formatearHoraHHmm(nuevaMeta.horaDormirObjetivo)
      : null,
    hora_despertar_objetivo: nuevaMeta.horaDespertarObjetivo
      ? formatearHoraHHmm(nuevaMeta.horaDespertarObjetivo)
      : null,
  };
}
