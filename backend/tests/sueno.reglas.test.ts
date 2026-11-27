import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  calcularDuracionMinutos,
  calcularPorcentajeCalidad,
  evaluarCumplimientoMeta,
  formatearDuracion,
} from "../src/modules/sueno/sueno.reglas.js";

describe("Reglas de negocio de sueño", () => {
  it("calcula duración cuando la sesión cruza la medianoche (CP-06)", () => {
    const minutos = calcularDuracionMinutos("23:10", "06:30");
    assert.equal(minutos, 440);
    assert.equal(formatearDuracion(minutos), "7h 20m");
  });

  it("calcula duración en el mismo día (ej. siesta)", () => {
    assert.equal(calcularDuracionMinutos("14:00", "14:45"), 45);
  });

  it("calcula porcentaje de calidad promedio según RN-05", () => {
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
  });

  it("evalúa cumplimiento de meta diaria (CP-08)", () => {
    const resultado = evaluarCumplimientoMeta(495, 8);
    assert.equal(resultado.meta_cumplida, true);
    assert.equal(resultado.porcentaje_meta, 103.1);
  });
});
