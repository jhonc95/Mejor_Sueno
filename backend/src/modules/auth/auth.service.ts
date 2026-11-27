import bcrypt from "bcryptjs";
import { AppError } from "../../lib/errores.js";
import { firmarToken } from "../../lib/jwt.js";
import { prisma } from "../../lib/prisma.js";
import type { LoginInput, RegistroInput } from "./auth.schema.js";

const RONDAS_BCRYPT = 10;

export interface UsuarioPublico {
  id: number;
  nombre_completo: string;
  correo: string;
  rol: string;
  fecha_nacimiento: string | null;
  fecha_registro: string;
}

function mapearUsuarioPublico(usuario: {
  id: number;
  nombreCompleto: string;
  correo: string;
  fechaNacimiento: Date | null;
  fechaRegistro: Date;
  rol: { nombre: string };
}): UsuarioPublico {
  return {
    id: usuario.id,
    nombre_completo: usuario.nombreCompleto,
    correo: usuario.correo,
    rol: usuario.rol.nombre,
    fecha_nacimiento: usuario.fechaNacimiento
      ? usuario.fechaNacimiento.toISOString().slice(0, 10)
      : null,
    fecha_registro: usuario.fechaRegistro.toISOString(),
  };
}

export async function registrarUsuario(datos: RegistroInput) {
  const existente = await prisma.usuario.findUnique({
    where: { correo: datos.correo },
    select: { id: true },
  });

  if (existente) {
    throw new AppError(409, "Este correo ya se encuentra registrado.");
  }

  const rolUsuario = await prisma.rol.upsert({
    where: { nombre: "usuario" },
    update: {},
    create: {
      nombre: "usuario",
      descripcion: "Usuario final con acceso a registro personal, metas, alarmas y estadísticas",
    },
  });

  const contrasenaHash = await bcrypt.hash(datos.contrasena, RONDAS_BCRYPT);

  // Crea la cuenta y su meta inicial por defecto (8 horas) de forma atómica
  const usuario = await prisma.usuario.create({
    data: {
      nombreCompleto: datos.nombre_completo,
      correo: datos.correo,
      contrasenaHash,
      rolId: rolUsuario.id,
      metas: {
        create: {
          horasObjetivo: 8.0,
          activa: true,
        },
      },
    },
    include: { rol: true },
  });

  const token = firmarToken({ id: usuario.id, rol: usuario.rol.nombre });
  return { token, usuario: mapearUsuarioPublico(usuario) };
}

export async function iniciarSesion(datos: LoginInput) {
  const usuario = await prisma.usuario.findUnique({
    where: { correo: datos.correo },
    include: { rol: true },
  });

  if (!usuario) {
    throw new AppError(401, "Correo o contraseña incorrectos.");
  }

  if (usuario.estado !== "activo") {
    throw new AppError(403, "Tu cuenta se encuentra inactiva. Contacta al administrador.");
  }

  const coincide = await bcrypt.compare(datos.contrasena, usuario.contrasenaHash);
  if (!coincide) {
    throw new AppError(401, "Correo o contraseña incorrectos.");
  }

  const token = firmarToken({ id: usuario.id, rol: usuario.rol.nombre });
  return { token, usuario: mapearUsuarioPublico(usuario) };
}

export async function obtenerUsuarioActual(usuarioId: number): Promise<UsuarioPublico> {
  const usuario = await prisma.usuario.findUnique({
    where: { id: usuarioId },
    include: { rol: true },
  });

  if (!usuario || usuario.estado !== "activo") {
    throw new AppError(401, "Sesión no válida.");
  }

  return mapearUsuarioPublico(usuario);
}
