import bcrypt from "bcryptjs";
import { env } from "../../config/env.js";
import { enviarCorreoRecuperacion } from "../../lib/correo.js";
import { generarTokenAleatorio, hashSha256 } from "../../lib/crypto.js";
import { AppError } from "../../lib/errores.js";
import { firmarToken } from "../../lib/jwt.js";
import { prisma } from "../../lib/prisma.js";
import type {
  LoginInput,
  RecuperarInput,
  RegistroInput,
  RestablecerInput,
} from "./auth.schema.js";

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

/**
 * RN-08: Genera un token temporal válido por 30 minutos sin revelar si el correo existe.
 */
export async function solicitarRecuperacion(datos: RecuperarInput): Promise<void> {
  const usuario = await prisma.usuario.findUnique({
    where: { correo: datos.correo },
    select: { id: true, correo: true, estado: true },
  });

  if (!usuario || usuario.estado !== "activo") {
    return;
  }

  const tokenPlano = generarTokenAleatorio();
  const tokenHash = hashSha256(tokenPlano);
  const expiraEn = new Date(Date.now() + 30 * 60 * 1000);

  await prisma.tokenRecuperacion.create({
    data: {
      usuarioId: usuario.id,
      tokenHash,
      expiraEn,
    },
  });

  const enlace = `${env.FRONTEND_URL}/reset-password?token=${tokenPlano}`;
  try {
    await enviarCorreoRecuperacion(usuario.correo, enlace);
  } catch (err) {
    console.error("[SMTP] Error al enviar correo de recuperación:", err);
  }
}

export async function restablecerContrasena(datos: RestablecerInput): Promise<void> {
  const tokenHash = hashSha256(datos.token);
  const registro = await prisma.tokenRecuperacion.findUnique({
    where: { tokenHash },
  });

  if (!registro || registro.usado || registro.expiraEn < new Date()) {
    throw new AppError(400, "El enlace de recuperación expiró o ya fue utilizado.");
  }

  const nuevoHash = await bcrypt.hash(datos.nueva_contrasena, RONDAS_BCRYPT);

  await prisma.$transaction([
    prisma.usuario.update({
      where: { id: registro.usuarioId },
      data: { contrasenaHash: nuevoHash },
    }),
    prisma.tokenRecuperacion.update({
      where: { id: registro.id },
      data: { usado: true },
    }),
  ]);
}
