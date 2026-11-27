import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  calcularDuracionMinutos,
  calcularPorcentajeCalidad,
  evaluarCumplimientoMeta,
  formatearDuracion,
  obtenerEtiquetaCalidad,
} from "../src/modules/sueno/sueno.reglas.js";
import { registroSuenoSchema } from "../src/modules/sueno/sueno.schema.js";
import { metaSuenoSchema } from "../src/modules/perfil/perfil.schema.js";
import { alarmaSchema } from "../src/modules/alarmas/alarmas.schema.js";
import { hashSha256 } from "../src/lib/crypto.js";

describe("Reglas de negocio de sueño y validaciones Zod", () => {
  it("calcula duración cuando la sesión cruza la medianoche (CP-06)", () => {
    const minutos = calcularDuracionMinutos("23:10", "06:30");
    assert.equal(minutos, 440);
    assert.equal(formatearDuracion(minutos), "7h 20m");
  });

  it("calcula duración en el mismo día (ej. siesta)", () => {
    assert.equal(calcularDuracionMinutos("14:00", "14:45"), 45);
  });

  it("calcula porcentaje y etiqueta de calidad según RN-05 (CP-09)", () => {
    const calidad = calcularPorcentajeCalidad([
      "Excelente",
      "Excelente",
      "Buena",
      "Buena",
      "Regular",
      "Buena",
      "Buena",
    ]);
    assert.equal(calidad, 79);
    assert.equal(obtenerEtiquetaCalidad(calidad), "Buena");
  });

  it("evalúa cumplimiento de meta diaria (CP-08)", () => {
    const resultado = evaluarCumplimientoMeta(495, 8);
    assert.equal(resultado.meta_cumplida, true);
    assert.equal(resultado.porcentaje_meta, 103.1);
  });

  it("rechaza frecuencia cardíaca fuera de 30–220 lpm (CP-07)", () => {
    const res = registroSuenoSchema.safeParse({
      fecha: "2026-09-11",
      hora_dormir: "23:10",
      hora_despertar: "06:30",
      frecuencia_cardiaca: 15,
      calidad_sueno: "Buena",
    });
    assert.equal(res.success, false);
  });

  it("rechaza metas fuera del rango 4–12 horas (HU-05)", () => {
    assert.equal(metaSuenoSchema.safeParse({ horas_objetivo: 3 }).success, false);
    assert.equal(metaSuenoSchema.safeParse({ horas_objetivo: 14 }).success, false);
    assert.equal(metaSuenoSchema.safeParse({ horas_objetivo: 8 }).success, true);
  });

  it("valida esquema de alarmas con días por defecto (CP-10)", () => {
    const parsed = alarmaSchema.parse({ hora: "06:30", etiqueta: "Despertar" });
    assert.equal(parsed.dias_repeticion, "Todos los días");
    assert.equal(alarmaSchema.safeParse({ hora: "99:00", etiqueta: "X" }).success, false);
  });

  it("genera hash SHA-256 determinista para tokens de recuperación (RN-08)", () => {
    const h1 = hashSha256("token-demo");
    const h2 = hashSha256("token-demo");
    assert.equal(h1.length, 64);
    assert.equal(h1, h2);
  });
});
