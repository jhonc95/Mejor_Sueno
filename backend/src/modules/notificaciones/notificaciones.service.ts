import { AppError } from "../../lib/errores.js";
import { prisma } from "../../lib/prisma.js";

export interface NotificacionDto {
  id: number;
  tipo: string;
  titulo: string;
  mensaje: string;
  leida: boolean;
  creado_en: string;
}

export async function listarNotificaciones(usuarioId: number): Promise<NotificacionDto[]> {
  const lista = await prisma.notificacion.findMany({
    where: { usuarioId },
    orderBy: [{ creadoEn: "desc" }, { id: "desc" }],
    take: 50,
  });

  return lista.map((n) => ({
    id: n.id,
    tipo: n.tipo,
    titulo: n.titulo,
    mensaje: n.mensaje,
    leida: n.leida,
    creado_en: n.creadoEn.toISOString(),
  }));
}

export async function marcarNotificacionLeida(usuarioId: number, id: number): Promise<void> {
  const res = await prisma.notificacion.updateMany({
    where: { id, usuarioId },
    data: { leida: true },
  });
  if (res.count === 0) {
    throw new AppError(404, "Notificación no encontrada.");
  }
}

export async function marcarTodasLeidas(usuarioId: number): Promise<number> {
  const res = await prisma.notificacion.updateMany({
    where: { usuarioId, leida: false },
    data: { leida: true },
  });
  return res.count;
}
