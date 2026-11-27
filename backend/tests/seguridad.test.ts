import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { cifrarTexto, descifrarTexto } from "../src/lib/crypto.js";
import { estadoUsuarioSchema, rolUsuarioSchema } from "../src/modules/admin/admin.schema.js";
import { proveedorParamSchema } from "../src/modules/wearables/wearables.schema.js";

describe("Seguridad, cifrado AES-256-GCM y validaciones de Sprint 4", () => {
  it("cifra y descifra tokens OAuth sin exponer el valor plano (RNF-03)", () => {
    const tokenOriginal = "ya29.token_secreto_google_fit_123456";
    const cifrado = cifrarTexto(tokenOriginal);
    assert.notEqual(cifrado, tokenOriginal);
    assert.equal(cifrado.includes(tokenOriginal), false);
    assert.equal(descifrarTexto(cifrado), tokenOriginal);
  });

  it("rechaza un texto cifrado manipulado (integridad GCM)", () => {
    const cifrado = cifrarTexto("token_integro");
    const alterado = cifrado.slice(0, -2) + "ff";
    assert.throws(() => descifrarTexto(alterado));
  });

  it("valida esquemas de gestión de usuarios y proveedores wearable", () => {
    assert.equal(estadoUsuarioSchema.safeParse({ estado: "inactivo" }).success, true);
    assert.equal(estadoUsuarioSchema.safeParse({ estado: "borrado" }).success, false);
    assert.equal(rolUsuarioSchema.safeParse({ rol: "admin" }).success, true);
    assert.equal(rolUsuarioSchema.safeParse({ rol: "superadmin" }).success, false);
    assert.equal(proveedorParamSchema.safeParse({ proveedor: "google_fit" }).success, true);
    assert.equal(proveedorParamSchema.safeParse({ proveedor: "apple_watch" }).success, false);
  });
});
