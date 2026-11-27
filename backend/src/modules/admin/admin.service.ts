import { EstadoPublicacion, EstadoUsuario, TipoNotificacion } from "@prisma/client";
import { AppError } from "../../lib/errores.js";
import { restarDiasUtc } from "../../lib/fechas.js";
import { prisma } from "../../lib/prisma.js";
import { CATEGORIA_A_PRISMA, PRISMA_A_CATEGORIA } from "../contenido/contenido.routes.js";
import type {
  FiltroUsuariosInput,
  NovedadAdminInput,
  RecomendacionAdminInput,
} from "./admin.schema.js";

/**
 * Envía una notificación masiva a todos los usuarios activos con rol 'usuario'.
 */
async function notificarUsuariosActivos(
  tipo: TipoNotificacion,
  titulo: string,
  mensaje: string,
): Promise<void> {
  const usuarios = await prisma.usuario.findMany({
    where: { estado: EstadoUsuario.activo, rol: { nombre: "usuario" } },
    select: { id: true },
  });

  if (usuarios.length === 0) return;

  await prisma.notificacion.createMany({
    data: usuarios.map((u) => ({
      usuarioId: u.id,
      tipo,
      titulo,
      mensaje,
    })),
  });
}

export async function obtenerResumenAdmin() {
  const hace30Dias = restarDiasUtc(new Date(), 30);

  const [usuariosActivos, registrosMes, recomendacionesPublicadas, novedadesPublicadas] =
    await Promise.all([
      prisma.usuario.count({ where: { estado: EstadoUsuario.activo } }),
      prisma.registroSueno.count({ where: { creadoEn: { gte: hace30Dias } } }),
      prisma.recomendacion.count({ where: { estado: EstadoPublicacion.Publicado } }),
      prisma.novedad.count({ where: { estado: EstadoPublicacion.Publicado } }),
    ]);

  return {
    usuarios_activos: usuariosActivos,
    registros_mes: registrosMes,
    recomendaciones_publicadas: recomendacionesPublicadas,
    novedades_publicadas: novedadesPublicadas,
  };
}

export async function listarRecomendacionesAdmin() {
  const lista = await prisma.recomendacion.findMany({
    orderBy: [{ creadoEn: "desc" }, { id: "desc" }],
  });

  return lista.map((r) => ({
    id: r.id,
    categoria: PRISMA_A_CATEGORIA[r.categoria],
    titulo: r.titulo,
    descripcion: r.descripcion,
    estado: r.estado,
    fecha_publicacion: r.fechaPublicacion?.toISOString() ?? null,
    creado_en: r.creadoEn.toISOString(),
  }));
}

export async function crearRecomendacionAdmin(autorId: number, datos: RecomendacionAdminInput) {
  const publicada = datos.estado === "Publicado";
  const creada = await prisma.recomendacion.create({
    data: {
      autorId,
      categoria: CATEGORIA_A_PRISMA[datos.categoria],
      titulo: datos.titulo,
      descripcion: datos.descripcion,
      estado: datos.estado,
      fechaPublicacion: publicada ? new Date() : null,
    },
  });

  if (publicada && datos.notificar_usuarios) {
    await notificarUsuariosActivos(
      TipoNotificacion.recomendacion,
      "Nueva recomendación disponible",
      datos.titulo,
    );
  }

  return {
    id: creada.id,
    categoria: PRISMA_A_CATEGORIA[creada.categoria],
    titulo: creada.titulo,
    descripcion: creada.descripcion,
    estado: creada.estado,
    fecha_publicacion: creada.fechaPublicacion?.toISOString() ?? null,
    creado_en: creada.creadoEn.toISOString(),
  };
}

export async function actualizarRecomendacionAdmin(id: number, datos: RecomendacionAdminInput) {
  const previa = await prisma.recomendacion.findUnique({ where: { id } });
  if (!previa) {
    throw new AppError(404, "Recomendación no encontrada.");
  }

  const recienPublicada =
    datos.estado === "Publicado" && previa.estado !== EstadoPublicacion.Publicado;

  const actualizada = await prisma.recomendacion.update({
    where: { id },
    data: {
      categoria: CATEGORIA_A_PRISMA[datos.categoria],
      titulo: datos.titulo,
      descripcion: datos.descripcion,
      estado: datos.estado,
      fechaPublicacion:
        datos.estado === "Publicado" ? (previa.fechaPublicacion ?? new Date()) : null,
    },
  });

  if (recienPublicada && datos.notificar_usuarios) {
    await notificarUsuariosActivos(
      TipoNotificacion.recomendacion,
      "Nueva recomendación disponible",
      datos.titulo,
    );
  }

  return {
    id: actualizada.id,
    categoria: PRISMA_A_CATEGORIA[actualizada.categoria],
    titulo: actualizada.titulo,
    descripcion: actualizada.descripcion,
    estado: actualizada.estado,
    fecha_publicacion: actualizada.fechaPublicacion?.toISOString() ?? null,
    creado_en: actualizada.creadoEn.toISOString(),
  };
}

export async function eliminarRecomendacionAdmin(id: number): Promise<void> {
  const res = await prisma.recomendacion.deleteMany({ where: { id } });
  if (res.count === 0) {
    throw new AppError(404, "Recomendación no encontrada.");
  }
}

export async function listarNovedadesAdmin() {
  const lista = await prisma.novedad.findMany({
    orderBy: [{ creadoEn: "desc" }, { id: "desc" }],
  });

  return lista.map((n) => ({
    id: n.id,
    titulo: n.titulo,
    descripcion: n.descripcion,
    estado: n.estado,
    fecha_publicacion: n.fechaPublicacion?.toISOString() ?? null,
    creado_en: n.creadoEn.toISOString(),
  }));
}

export async function crearNovedadAdmin(autorId: number, datos: NovedadAdminInput) {
  const publicada = datos.estado === "Publicado";
  const creada = await prisma.novedad.create({
    data: {
      autorId,
      titulo: datos.titulo,
      descripcion: datos.descripcion,
      estado: datos.estado,
      fechaPublicacion: publicada ? new Date() : null,
    },
  });

  if (publicada && datos.notificar_usuarios) {
    await notificarUsuariosActivos(
      TipoNotificacion.novedad,
      "Nueva novedad publicada",
      datos.titulo,
    );
  }

  return {
    id: creada.id,
    titulo: creada.titulo,
    descripcion: creada.descripcion,
    estado: creada.estado,
    fecha_publicacion: creada.fechaPublicacion?.toISOString() ?? null,
    creado_en: creada.creadoEn.toISOString(),
  };
}

export async function actualizarNovedadAdmin(id: number, datos: NovedadAdminInput) {
  const previa = await prisma.novedad.findUnique({ where: { id } });
  if (!previa) {
    throw new AppError(404, "Novedad no encontrada.");
  }

  const recienPublicada =
    datos.estado === "Publicado" && previa.estado !== EstadoPublicacion.Publicado;

  const actualizada = await prisma.novedad.update({
    where: { id },
    data: {
      titulo: datos.titulo,
      descripcion: datos.descripcion,
      estado: datos.estado,
      fechaPublicacion:
        datos.estado === "Publicado" ? (previa.fechaPublicacion ?? new Date()) : null,
    },
  });

  if (recienPublicada && datos.notificar_usuarios) {
    await notificarUsuariosActivos(
      TipoNotificacion.novedad,
      "Nueva novedad publicada",
      datos.titulo,
    );
  }

  return {
    id: actualizada.id,
    titulo: actualizada.titulo,
    descripcion: actualizada.descripcion,
    estado: actualizada.estado,
    fecha_publicacion: actualizada.fechaPublicacion?.toISOString() ?? null,
    creado_en: actualizada.creadoEn.toISOString(),
  };
}

export async function eliminarNovedadAdmin(id: number): Promise<void> {
  const res = await prisma.novedad.deleteMany({ where: { id } });
  if (res.count === 0) {
    throw new AppError(404, "Novedad no encontrada.");
  }
}

export async function listarUsuariosAdmin(filtro: FiltroUsuariosInput) {
  const usuarios = await prisma.usuario.findMany({
    where: {
      ...(filtro.estado ? { estado: filtro.estado } : {}),
      ...(filtro.rol ? { rol: { nombre: filtro.rol } } : {}),
      ...(filtro.q
        ? {
            OR: [
              { nombreCompleto: { contains: filtro.q, mode: "insensitive" } },
              { correo: { contains: filtro.q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: { rol: true },
    orderBy: [{ fechaRegistro: "desc" }, { id: "asc" }],
  });

  return usuarios.map((u) => ({
    id: u.id,
    nombre_completo: u.nombreCompleto,
    correo: u.correo,
    rol: u.rol.nombre,
    estado: u.estado,
    fecha_registro: u.fechaRegistro.toISOString(),
  }));
}

export async function cambiarEstadoUsuarioAdmin(
  adminId: number,
  objetivoId: number,
  estado: "activo" | "inactivo",
) {
  if (adminId === objetivoId && estado === "inactivo") {
    throw new AppError(400, "No puedes desactivar tu propia cuenta administrativa.");
  }

  const existente = await prisma.usuario.findUnique({ where: { id: objetivoId } });
  if (!existente) {
    throw new AppError(404, "Usuario no encontrado.");
  }

  const actualizado = await prisma.usuario.update({
    where: { id: objetivoId },
    data: { estado },
    include: { rol: true },
  });

  return {
    id: actualizado.id,
    nombre_completo: actualizado.nombreCompleto,
    correo: actualizado.correo,
    rol: actualizado.rol.nombre,
    estado: actualizado.estado,
    fecha_registro: actualizado.fechaRegistro.toISOString(),
  };
}

export async function cambiarRolUsuarioAdmin(
  adminId: number,
  objetivoId: number,
  rolNombre: "usuario" | "admin",
) {
  if (adminId === objetivoId && rolNombre !== "admin") {
    throw new AppError(400, "No puedes retirar tu propio rol de administrador.");
  }

  const [existente, rol] = await Promise.all([
    prisma.usuario.findUnique({ where: { id: objetivoId } }),
    prisma.rol.findUnique({ where: { nombre: rolNombre } }),
  ]);

  if (!existente) {
    throw new AppError(404, "Usuario no encontrado.");
  }
  if (!rol) {
    throw new AppError(400, "Rol no válido.");
  }

  const actualizado = await prisma.usuario.update({
    where: { id: objetivoId },
    data: { rolId: rol.id },
    include: { rol: true },
  });

  return {
    id: actualizado.id,
    nombre_completo: actualizado.nombreCompleto,
    correo: actualizado.correo,
    rol: actualizado.rol.nombre,
    estado: actualizado.estado,
    fecha_registro: actualizado.fechaRegistro.toISOString(),
  };
}
