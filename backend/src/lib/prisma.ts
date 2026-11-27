import { PrismaClient } from "@prisma/client";

// Reutiliza una única instancia del cliente para evitar múltiples pools en desarrollo
export const prisma = new PrismaClient();
