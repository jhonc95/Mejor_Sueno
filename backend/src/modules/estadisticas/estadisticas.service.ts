import {
  formatearFechaIso,
  letraDiaSemana,
  restarDiasUtc,
} from "../../lib/fechas.js";
import { prisma } from "../../lib/prisma.js";
import { obtenerMetaActiva } from "../perfil/perfil.service.js";
import {
  calcularPorcentajeCalidad,
  evaluarCumplimientoMeta,
  formatearDuracion,
  obtenerEtiquetaCalidad,
  type Calidad,
} from "../sueno/sueno.reglas.js";
import { mapearRegistroSueno } from "../sueno/sueno.service.js";

export async function obtenerDashboard(usuarioId: number) {
  const [ultimosRegistros, meta, noLeidas] = await Promise.all([
    prisma.registroSueno.findMany({
      where: { usuarioId },
      orderBy: [{ fecha: "desc" }, { id: "desc" }],
      take: 7,
    }),
    obtenerMetaActiva(usuarioId),
    prisma.notificacion.count({ where: { usuarioId, leida: false } }),
  ]);

  const ultima = ultimosRegistros[0] ?? null;
  const promedioMinutos =
    ultimosRegistros.length > 0
      ? Math.round(
          ultimosRegistros.reduce((acc, r) => acc + r.duracionMinutos, 0) /
            ultimosRegistros.length,
        )
      : 0;

  const evaluacionUltima = ultima
    ? evaluarCumplimientoMeta(ultima.duracionMinutos, meta.horas_objetivo)
    : { meta_cumplida: false, porcentaje_meta: 0 };

  return {
    ultima_sesion: ultima
      ? {
          ...mapearRegistroSueno(ultima),
          ...evaluacionUltima,
        }
      : null,
    promedio_semanal_minutos: promedioMinutos,
    promedio_semanal_formateado: formatearDuracion(promedioMinutos),
    meta,
    sesiones_recientes: ultimosRegistros.slice(0, 3).map(mapearRegistroSueno),
    notificaciones_no_leidas: noLeidas,
  };
}

export async function obtenerEstadisticas(usuarioId: number, dias: 7 | 30) {
  const ultimoRegistro = await prisma.registroSueno.findFirst({
    where: { usuarioId },
    orderBy: [{ fecha: "desc" }, { id: "desc" }],
    select: { fecha: true },
  });

  if (!ultimoRegistro) {
    return {
      periodo_dias: dias,
      total_registros: 0,
      promedio_minutos: 0,
      promedio_formateado: "0h 00m",
      mejor_registro_minutos: 0,
      mejor_registro_formateado: "0h 00m",
      calidad_promedio_porcentaje: 0,
      calidad_etiqueta: "Sin datos",
      serie_diaria: [],
    };
  }

  // Ancla el rango al día actual si hay registros recientes, o al último registro disponible
  const hoy = new Date();
  const desdeHoy = restarDiasUtc(hoy, dias - 1);
  const fechaAncla = ultimoRegistro.fecha >= desdeHoy ? hoy : ultimoRegistro.fecha;
  const desde = restarDiasUtc(fechaAncla, dias - 1);

  const registros = await prisma.registroSueno.findMany({
    where: {
      usuarioId,
      fecha: { gte: desde, lte: fechaAncla },
    },
    orderBy: [{ fecha: "asc" }, { id: "asc" }],
  });

  const promedioMinutos =
    registros.length > 0
      ? Math.round(
          registros.reduce((acc, r) => acc + r.duracionMinutos, 0) / registros.length,
        )
      : 0;

  const mejorMinutos = registros.reduce((max, r) => Math.max(max, r.duracionMinutos), 0);
  const calidadPorcentaje = calcularPorcentajeCalidad(
    registros.map((r) => r.calidadSueno as Calidad),
  );

  // Agrupa por fecha (si hubiera más de una sesión el mismo día, suma minutos)
  const porFecha = new Map<string, { fecha: Date; minutos: number }>();
  for (const r of registros) {
    const clave = formatearFechaIso(r.fecha);
    const prev = porFecha.get(clave);
    porFecha.set(clave, {
      fecha: r.fecha,
      minutos: (prev?.minutos ?? 0) + r.duracionMinutos,
    });
  }

  const serieDiaria = Array.from(porFecha.entries()).map(([clave, item]) => ({
    dia: letraDiaSemana(item.fecha),
    fecha: clave,
    minutos: item.minutos,
    horas: Number((item.minutos / 60).toFixed(2)),
    es_mejor: item.minutos === mejorMinutos && mejorMinutos > 0,
  }));

  return {
    periodo_dias: dias,
    total_registros: registros.length,
    promedio_minutos: promedioMinutos,
    promedio_formateado: formatearDuracion(promedioMinutos),
    mejor_registro_minutos: mejorMinutos,
    mejor_registro_formateado: formatearDuracion(mejorMinutos),
    calidad_promedio_porcentaje: calidadPorcentaje,
    calidad_etiqueta: obtenerEtiquetaCalidad(calidadPorcentaje),
    serie_diaria: serieDiaria,
  };
}
