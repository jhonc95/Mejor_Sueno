import "dotenv/config";
import {
  CalidadSueno,
  CategoriaRecomendacion,
  EstadoPublicacion,
  EstadoUsuario,
  OrigenDatos,
  PrismaClient,
  TipoNotificacion,
} from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function hora(hhmm: string): Date {
  return new Date(`1970-01-01T${hhmm}:00.000Z`);
}

function fecha(yyyyMmDd: string): Date {
  return new Date(`${yyyyMmDd}T00:00:00.000Z`);
}

async function main() {
  const rolUsuario = await prisma.rol.upsert({
    where: { nombre: "usuario" },
    update: {},
    create: {
      nombre: "usuario",
      descripcion: "Usuario final con acceso a registro personal, metas, alarmas y estadísticas",
    },
  });

  const rolAdmin = await prisma.rol.upsert({
    where: { nombre: "admin" },
    update: {},
    create: {
      nombre: "admin",
      descripcion: "Administrador con gestión CRUD de recomendaciones, novedades y usuarios",
    },
  });

  const hashAdmin = await bcrypt.hash("Admin1234", 10);
  const hashUsuario = await bcrypt.hash("Usuario1234", 10);

  const admin = await prisma.usuario.upsert({
    where: { correo: "admin@mejorsueno.local" },
    update: {},
    create: {
      rolId: rolAdmin.id,
      nombreCompleto: "Administrador Mejor Sueño",
      correo: "admin@mejorsueno.local",
      contrasenaHash: hashAdmin,
      fechaNacimiento: fecha("1990-01-15"),
      estado: EstadoUsuario.activo,
    },
  });

  const usuario = await prisma.usuario.upsert({
    where: { correo: "jhon.calderon@correo.com" },
    update: {},
    create: {
      rolId: rolUsuario.id,
      nombreCompleto: "Jhon Calderon",
      correo: "jhon.calderon@correo.com",
      contrasenaHash: hashUsuario,
      fechaNacimiento: fecha("1995-03-14"),
      estado: EstadoUsuario.activo,
    },
  });

  // Solo siembra registros de demostración si el usuario aún no tiene historial
  const registrosExistentes = await prisma.registroSueno.count({
    where: { usuarioId: usuario.id },
  });

  if (registrosExistentes === 0) {
    await prisma.metaSueno.create({
      data: {
        usuarioId: usuario.id,
        horasObjetivo: 8.0,
        horaDormirObjetivo: hora("22:30"),
        horaDespertarObjetivo: hora("06:30"),
        activa: true,
      },
    });

    // 7 registros semanales: promedio 7h 30m (450 min), mejor 8h 45m (525 min), calidad 79%
    await prisma.registroSueno.createMany({
      data: [
        { usuarioId: usuario.id, fecha: fecha("2026-09-05"), horaDormir: hora("22:45"), horaDespertar: hora("07:30"), duracionMinutos: 525, frecuenciaCardiaca: 58, calidadSueno: CalidadSueno.Excelente, origenDatos: OrigenDatos.manual, observaciones: "Descanso profundo de fin de semana." },
        { usuarioId: usuario.id, fecha: fecha("2026-09-06"), horaDormir: hora("22:57"), horaDespertar: hora("07:00"), duracionMinutos: 483, frecuenciaCardiaca: 60, calidadSueno: CalidadSueno.Excelente, origenDatos: OrigenDatos.manual, observaciones: "Dormí sin interrupciones." },
        { usuarioId: usuario.id, fecha: fecha("2026-09-07"), horaDormir: hora("23:42"), horaDespertar: hora("06:30"), duracionMinutos: 408, frecuenciaCardiaca: 64, calidadSueno: CalidadSueno.Buena, origenDatos: OrigenDatos.manual, observaciones: "Me acosté un poco tarde." },
        { usuarioId: usuario.id, fecha: fecha("2026-09-08"), horaDormir: hora("23:12"), horaDespertar: hora("06:30"), duracionMinutos: 438, frecuenciaCardiaca: 62, calidadSueno: CalidadSueno.Buena, origenDatos: OrigenDatos.manual, observaciones: "Rutina estable." },
        { usuarioId: usuario.id, fecha: fecha("2026-09-09"), horaDormir: hora("23:50"), horaDespertar: hora("06:20"), duracionMinutos: 390, frecuenciaCardiaca: 66, calidadSueno: CalidadSueno.Regular, origenDatos: OrigenDatos.manual, observaciones: "Me desperté una vez en la madrugada." },
        { usuarioId: usuario.id, fecha: fecha("2026-09-10"), horaDormir: hora("22:42"), horaDespertar: hora("06:30"), duracionMinutos: 468, frecuenciaCardiaca: 61, calidadSueno: CalidadSueno.Buena, origenDatos: OrigenDatos.manual, observaciones: "Buen descanso tras evitar pantallas." },
        { usuarioId: usuario.id, fecha: fecha("2026-09-11"), horaDormir: hora("23:12"), horaDespertar: hora("06:30"), duracionMinutos: 438, frecuenciaCardiaca: 62, calidadSueno: CalidadSueno.Buena, origenDatos: OrigenDatos.manual, observaciones: "Amanecí con buena energía." },
      ],
    });

    await prisma.alarma.createMany({
      data: [
        { usuarioId: usuario.id, hora: hora("06:30"), etiqueta: "Despertar", diasRepeticion: "L M X J V", activa: true },
        { usuarioId: usuario.id, hora: hora("14:00"), etiqueta: "Siesta", diasRepeticion: "S D", activa: false },
        { usuarioId: usuario.id, hora: hora("22:30"), etiqueta: "Hora de dormir", diasRepeticion: "Todos los días", activa: true },
      ],
    });

    await prisma.notificacion.createMany({
      data: [
        { usuarioId: usuario.id, tipo: TipoNotificacion.recomendacion, titulo: "Nueva recomendación disponible", mensaje: "Revisa un nuevo consejo para mejorar tu sueño.", leida: false },
        { usuarioId: usuario.id, tipo: TipoNotificacion.alarma, titulo: "Alarma próxima", mensaje: 'Tu alarma "Despertar" suena en 30 minutos.', leida: false },
        { usuarioId: usuario.id, tipo: TipoNotificacion.registro, titulo: "Registro guardado", mensaje: "Tu registro de sueño de anoche fue guardado.", leida: true },
        { usuarioId: usuario.id, tipo: TipoNotificacion.novedad, titulo: "Nueva novedad publicada", mensaje: "Hay una actualización disponible en Novedades.", leida: true },
      ],
    });
  }

  if ((await prisma.recomendacion.count()) === 0) {
    await prisma.recomendacion.createMany({
      data: [
        { autorId: admin.id, categoria: CategoriaRecomendacion.Habito, titulo: "Reduce la cafeína antes de dormir", descripcion: "Evita el consumo de cafeína después de las 4:00 p.m. para mejorar tu descanso.", estado: EstadoPublicacion.Publicado, fechaPublicacion: new Date("2026-09-10T13:00:00Z") },
        { autorId: admin.id, categoria: CategoriaRecomendacion.Rutina, titulo: "Mantén un horario regular", descripcion: "Acostarte y despertarte a la misma hora ayuda a regular tu ciclo de sueño.", estado: EstadoPublicacion.Publicado, fechaPublicacion: new Date("2026-09-08T13:00:00Z") },
        { autorId: admin.id, categoria: CategoriaRecomendacion.Habito, titulo: "Evita pantallas antes de dormir", descripcion: "La luz azul de los dispositivos puede retrasar la producción de melatonina.", estado: EstadoPublicacion.Publicado, fechaPublicacion: new Date("2026-09-05T13:00:00Z") },
      ],
    });
  }

  if ((await prisma.novedad.count()) === 0) {
    await prisma.novedad.createMany({
      data: [
        { autorId: admin.id, titulo: "Nueva versión de la aplicación", descripcion: "Hemos mejorado el rendimiento y corregido errores menores.", estado: EstadoPublicacion.Publicado, fechaPublicacion: new Date("2026-09-09T15:00:00Z") },
        { autorId: admin.id, titulo: "Nuevas recomendaciones de descanso", descripcion: "Agregamos contenido basado en estudios recientes sobre el sueño.", estado: EstadoPublicacion.Publicado, fechaPublicacion: new Date("2026-09-03T15:00:00Z") },
        { autorId: admin.id, titulo: "Mantenimiento programado", descripcion: "El sistema estará en mantenimiento el próximo fin de semana.", estado: EstadoPublicacion.Publicado, fechaPublicacion: new Date("2026-08-28T15:00:00Z") },
      ],
    });
  }

  console.log("Seed ejecutado correctamente.");
}

main()
  .catch((error) => {
    console.error("Error ejecutando seed:", error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
