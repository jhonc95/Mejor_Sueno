import { z } from "zod";

export const proveedorParamSchema = z.object({
  proveedor: z.enum(["google_fit", "fitbit"], {
    errorMap: () => ({ message: "Proveedor wearable no soportado (usa google_fit o fitbit)." }),
  }),
});

export type Proveedor = z.infer<typeof proveedorParamSchema>["proveedor"];
