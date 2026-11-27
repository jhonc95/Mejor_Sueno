-- CreateEnum
CREATE TYPE "estado_usuario" AS ENUM ('activo', 'inactivo');

-- CreateEnum
CREATE TYPE "calidad_sueno_enum" AS ENUM ('Mala', 'Regular', 'Buena', 'Excelente');

-- CreateEnum
CREATE TYPE "origen_datos_enum" AS ENUM ('manual', 'google_fit', 'fitbit');

-- CreateEnum
CREATE TYPE "categoria_recomendacion" AS ENUM ('Hábito', 'Rutina', 'Entorno');

-- CreateEnum
CREATE TYPE "estado_publicacion" AS ENUM ('Borrador', 'Publicado');

-- CreateEnum
CREATE TYPE "tipo_notificacion" AS ENUM ('recomendacion', 'alarma', 'registro', 'novedad', 'meta');

-- CreateEnum
CREATE TYPE "proveedor_wearable" AS ENUM ('google_fit', 'fitbit');

-- CreateEnum
CREATE TYPE "estado_wearable" AS ENUM ('conectado', 'expirado', 'desconectado');

-- CreateTable
CREATE TABLE "roles" (
    "id" SERIAL NOT NULL,
    "nombre" VARCHAR(30) NOT NULL,
    "descripcion" VARCHAR(150),

    CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "usuarios" (
    "id" SERIAL NOT NULL,
    "rol_id" INTEGER NOT NULL DEFAULT 1,
    "nombre_completo" VARCHAR(120) NOT NULL,
    "correo" VARCHAR(150) NOT NULL,
    "contrasena_hash" VARCHAR(255) NOT NULL,
    "fecha_nacimiento" DATE,
    "estado" "estado_usuario" NOT NULL DEFAULT 'activo',
    "fecha_registro" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "metas_sueno" (
    "id" SERIAL NOT NULL,
    "usuario_id" INTEGER NOT NULL,
    "horas_objetivo" DECIMAL(4,2) NOT NULL DEFAULT 8.00,
    "hora_dormir_objetivo" TIME,
    "hora_despertar_objetivo" TIME,
    "activa" BOOLEAN NOT NULL DEFAULT true,
    "actualizado_en" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "metas_sueno_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "registros_sueno" (
    "id" SERIAL NOT NULL,
    "usuario_id" INTEGER NOT NULL,
    "fecha" DATE NOT NULL,
    "hora_dormir" TIME NOT NULL,
    "hora_despertar" TIME NOT NULL,
    "duracion_minutos" SMALLINT NOT NULL,
    "frecuencia_cardiaca" SMALLINT,
    "calidad_sueno" "calidad_sueno_enum" NOT NULL,
    "origen_datos" "origen_datos_enum" NOT NULL DEFAULT 'manual',
    "observaciones" TEXT,
    "creado_en" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "registros_sueno_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "alarmas" (
    "id" SERIAL NOT NULL,
    "usuario_id" INTEGER NOT NULL,
    "hora" TIME NOT NULL,
    "etiqueta" VARCHAR(80) NOT NULL,
    "dias_repeticion" VARCHAR(40) NOT NULL DEFAULT 'Todos los días',
    "activa" BOOLEAN NOT NULL DEFAULT true,
    "creado_en" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "alarmas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recomendaciones" (
    "id" SERIAL NOT NULL,
    "autor_id" INTEGER,
    "categoria" "categoria_recomendacion" NOT NULL,
    "titulo" VARCHAR(150) NOT NULL,
    "descripcion" TEXT NOT NULL,
    "estado" "estado_publicacion" NOT NULL DEFAULT 'Borrador',
    "fecha_publicacion" TIMESTAMPTZ,
    "creado_en" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "recomendaciones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "novedades" (
    "id" SERIAL NOT NULL,
    "autor_id" INTEGER,
    "titulo" VARCHAR(150) NOT NULL,
    "descripcion" TEXT NOT NULL,
    "estado" "estado_publicacion" NOT NULL DEFAULT 'Borrador',
    "fecha_publicacion" TIMESTAMPTZ,
    "creado_en" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "novedades_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notificaciones" (
    "id" SERIAL NOT NULL,
    "usuario_id" INTEGER NOT NULL,
    "tipo" "tipo_notificacion" NOT NULL,
    "titulo" VARCHAR(120) NOT NULL,
    "mensaje" VARCHAR(255) NOT NULL,
    "leida" BOOLEAN NOT NULL DEFAULT false,
    "creado_en" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notificaciones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dispositivos_wearable" (
    "id" SERIAL NOT NULL,
    "usuario_id" INTEGER NOT NULL,
    "proveedor" "proveedor_wearable" NOT NULL,
    "cuenta_externa_id" VARCHAR(120),
    "access_token_cifrado" TEXT NOT NULL,
    "refresh_token_cifrado" TEXT,
    "token_expira_en" TIMESTAMPTZ,
    "estado" "estado_wearable" NOT NULL DEFAULT 'conectado',
    "ultima_sincronizacion" TIMESTAMPTZ,

    CONSTRAINT "dispositivos_wearable_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tokens_recuperacion" (
    "id" SERIAL NOT NULL,
    "usuario_id" INTEGER NOT NULL,
    "token_hash" VARCHAR(255) NOT NULL,
    "expira_en" TIMESTAMPTZ NOT NULL,
    "usado" BOOLEAN NOT NULL DEFAULT false,
    "creado_en" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tokens_recuperacion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "roles_nombre_key" ON "roles"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_correo_key" ON "usuarios"("correo");

-- CreateIndex
CREATE INDEX "idx_metas_usuario_activa" ON "metas_sueno"("usuario_id", "activa");

-- CreateIndex
CREATE INDEX "idx_registros_usuario_fecha" ON "registros_sueno"("usuario_id", "fecha" DESC);

-- CreateIndex
CREATE INDEX "idx_alarmas_usuario" ON "alarmas"("usuario_id", "activa");

-- CreateIndex
CREATE INDEX "idx_recomendaciones_estado" ON "recomendaciones"("estado", "fecha_publicacion" DESC);

-- CreateIndex
CREATE INDEX "idx_novedades_estado" ON "novedades"("estado", "fecha_publicacion" DESC);

-- CreateIndex
CREATE INDEX "idx_notif_usuario_leida" ON "notificaciones"("usuario_id", "leida", "creado_en" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "uq_usuario_proveedor" ON "dispositivos_wearable"("usuario_id", "proveedor");

-- CreateIndex
CREATE UNIQUE INDEX "tokens_recuperacion_token_hash_key" ON "tokens_recuperacion"("token_hash");

-- CreateIndex
CREATE INDEX "idx_tokens_expira" ON "tokens_recuperacion"("expira_en", "usado");

-- AddForeignKey
ALTER TABLE "usuarios" ADD CONSTRAINT "usuarios_rol_id_fkey" FOREIGN KEY ("rol_id") REFERENCES "roles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "metas_sueno" ADD CONSTRAINT "metas_sueno_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "registros_sueno" ADD CONSTRAINT "registros_sueno_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "alarmas" ADD CONSTRAINT "alarmas_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recomendaciones" ADD CONSTRAINT "recomendaciones_autor_id_fkey" FOREIGN KEY ("autor_id") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "novedades" ADD CONSTRAINT "novedades_autor_id_fkey" FOREIGN KEY ("autor_id") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notificaciones" ADD CONSTRAINT "notificaciones_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dispositivos_wearable" ADD CONSTRAINT "dispositivos_wearable_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tokens_recuperacion" ADD CONSTRAINT "tokens_recuperacion_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;
