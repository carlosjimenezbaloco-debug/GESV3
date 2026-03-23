-- ============================================================================
-- SCHEMA: Sistema de Gestión de Aprendices (GIA) - SENA
-- DB: PostgreSQL (Neon)
-- ============================================================================

-- Extensiones necesarias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- TABLA: usuarios (Autenticación y roles)
-- ============================================================================
CREATE TABLE usuarios (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  nombre VARCHAR(255) NOT NULL,
  rol VARCHAR(50) NOT NULL CHECK (rol IN ('admin', 'coordinador', 'lider_ficha', 'instructor', 'bienestar')),
  activo BOOLEAN DEFAULT true,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT email_format CHECK (email ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$')
);

CREATE INDEX idx_usuarios_email ON usuarios(email);
CREATE INDEX idx_usuarios_rol ON usuarios(rol);

-- ============================================================================
-- TABLA: programas
-- ============================================================================
CREATE TABLE programas (
  id SERIAL PRIMARY KEY,
  codigo VARCHAR(50) UNIQUE NOT NULL,
  nombre VARCHAR(255) NOT NULL,
  duracion_horas INT NOT NULL CHECK (duracion_horas > 0),
  nivel VARCHAR(50) NOT NULL CHECK (nivel IN ('tecnico', 'tecnologia', 'especializacion')),
  descripcion TEXT,
  activo BOOLEAN DEFAULT true,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_programas_codigo ON programas(codigo);
CREATE INDEX idx_programas_activo ON programas(activo);

-- ============================================================================
-- TABLA: grupos (Fichas de formación)
-- ============================================================================
CREATE TABLE grupos (
  id SERIAL PRIMARY KEY,
  codigo VARCHAR(50) UNIQUE NOT NULL,
  programa_id INT NOT NULL REFERENCES programas(id) ON DELETE RESTRICT,
  lider_id INT REFERENCES usuarios(id) ON DELETE SET NULL,
  fecha_inicio DATE NOT NULL,
  fecha_fin_estimada DATE NOT NULL,
  estado VARCHAR(50) NOT NULL DEFAULT 'activo' CHECK (estado IN ('activo', 'inactivo', 'cerrado', 'proxima_productiva')),
  semestre INT CHECK (semestre > 0),
  observaciones TEXT,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fecha_valid CHECK (fecha_inicio < fecha_fin_estimada)
);

CREATE INDEX idx_grupos_codigo ON grupos(codigo);
CREATE INDEX idx_grupos_programa_id ON grupos(programa_id);
CREATE INDEX idx_grupos_lider_id ON grupos(lider_id);
CREATE INDEX idx_grupos_estado ON grupos(estado);

-- ============================================================================
-- TABLA: instructores
-- ============================================================================
CREATE TABLE instructores (
  id SERIAL PRIMARY KEY,
  documento VARCHAR(50) UNIQUE NOT NULL,
  nombre VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  telefono VARCHAR(20),
  especialidad VARCHAR(255),
  usuario_id INT UNIQUE REFERENCES usuarios(id) ON DELETE SET NULL,
  activo BOOLEAN DEFAULT true,
  fecha_contratacion DATE,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_instructores_documento ON instructores(documento);
CREATE INDEX idx_instructores_email ON instructores(email);
CREATE INDEX idx_instructores_usuario_id ON instructores(usuario_id);
CREATE INDEX idx_instructores_activo ON instructores(activo);

-- ============================================================================
-- TABLA: aprendices
-- ============================================================================
CREATE TABLE aprendices (
  id SERIAL PRIMARY KEY,
  documento VARCHAR(50) UNIQUE NOT NULL,
  nombre VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  telefono VARCHAR(20),
  fecha_nacimiento DATE,
  programa_id INT REFERENCES programas(id) ON DELETE SET NULL,
  grupo_id INT REFERENCES grupos(id) ON DELETE SET NULL,
  fecha_inscripcion DATE NOT NULL,
  estado VARCHAR(50) NOT NULL DEFAULT 'activo' CHECK (estado IN ('activo', 'inactivo', 'desertado', 'completado', 'suspendido')),
  genero VARCHAR(20),
  direccion TEXT,
  ciudad VARCHAR(255),
  tutor_nombre VARCHAR(255),
  tutor_telefono VARCHAR(20),
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_aprendices_documento ON aprendices(documento);
CREATE INDEX idx_aprendices_grupo_id ON aprendices(grupo_id);
CREATE INDEX idx_aprendices_programa_id ON aprendices(programa_id);
CREATE INDEX idx_aprendices_estado ON aprendices(estado);

-- ============================================================================
-- TABLA: competencias
-- ============================================================================
CREATE TABLE competencias (
  id SERIAL PRIMARY KEY,
  programa_id INT NOT NULL REFERENCES programas(id) ON DELETE CASCADE,
  codigo VARCHAR(50) NOT NULL,
  descripcion TEXT NOT NULL,
  horas INT NOT NULL CHECK (horas > 0),
  activo BOOLEAN DEFAULT true,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(programa_id, codigo)
);

CREATE INDEX idx_competencias_programa_id ON competencias(programa_id);

-- ============================================================================
-- TABLA: resultados_aprendizaje (RAP)
-- ============================================================================
CREATE TABLE resultados_aprendizaje (
  id SERIAL PRIMARY KEY,
  competencia_id INT NOT NULL REFERENCES competencias(id) ON DELETE CASCADE,
  codigo VARCHAR(50) NOT NULL,
  descripcion TEXT NOT NULL,
  criterios JSONB DEFAULT '[]'::jsonb, -- [{criterio: string, peso: number, descripcion: string}]
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(competencia_id, codigo)
);

CREATE INDEX idx_rap_competencia_id ON resultados_aprendizaje(competencia_id);

-- ============================================================================
-- TABLA: evaluaciones_aprendiz
-- ============================================================================
CREATE TABLE evaluaciones_aprendiz (
  id SERIAL PRIMARY KEY,
  aprendiz_id INT NOT NULL REFERENCES aprendices(id) ON DELETE CASCADE,
  resultado_aprendizaje_id INT NOT NULL REFERENCES resultados_aprendizaje(id) ON DELETE CASCADE,
  calificacion NUMERIC(5,2) NOT NULL CHECK (calificacion >= 0 AND calificacion <= 100),
  estado VARCHAR(50) NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'aprobado', 'reprobado', 'en_progreso')),
  fecha_evaluacion DATE NOT NULL,
  evaluador_id INT REFERENCES usuarios(id) ON DELETE SET NULL,
  observaciones TEXT,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(aprendiz_id, resultado_aprendizaje_id)
);

CREATE INDEX idx_evaluaciones_aprendiz_id ON evaluaciones_aprendiz(aprendiz_id);
CREATE INDEX idx_evaluaciones_rap_id ON evaluaciones_aprendiz(resultado_aprendizaje_id);
CREATE INDEX idx_evaluaciones_estado ON evaluaciones_aprendiz(estado);

-- ============================================================================
-- TABLA: novedades (Académicas y Disciplinarias)
-- ============================================================================
CREATE TABLE novedades (
  id SERIAL PRIMARY KEY,
  aprendiz_id INT NOT NULL REFERENCES aprendices(id) ON DELETE CASCADE,
  tipo VARCHAR(50) NOT NULL CHECK (tipo IN ('academica', 'disciplinaria', 'bienestar')),
  descripcion TEXT NOT NULL,
  fecha DATE NOT NULL,
  instructor_id INT REFERENCES instructores(id) ON DELETE SET NULL,
  estado VARCHAR(50) NOT NULL DEFAULT 'registrada' CHECK (estado IN ('registrada', 'procesada', 'archivada')),
  observaciones TEXT,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_novedades_aprendiz_id ON novedades(aprendiz_id);
CREATE INDEX idx_novedades_tipo ON novedades(tipo);
CREATE INDEX idx_novedades_estado ON novedades(estado);

-- ============================================================================
-- TABLA: inasistencias
-- ============================================================================
CREATE TABLE inasistencias (
  id SERIAL PRIMARY KEY,
  aprendiz_id INT NOT NULL REFERENCES aprendices(id) ON DELETE CASCADE,
  fecha DATE NOT NULL,
  instructor_id INT REFERENCES instructores(id) ON DELETE SET NULL,
  justificada BOOLEAN DEFAULT false,
  razon_justificacion TEXT,
  consecuencia VARCHAR(255),
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(aprendiz_id, fecha)
);

CREATE INDEX idx_inasistencias_aprendiz_id ON inasistencias(aprendiz_id);
CREATE INDEX idx_inasistencias_fecha ON inasistencias(fecha);

-- ============================================================================
-- TABLA: alertas (Automáticas)
-- ============================================================================
CREATE TABLE alertas (
  id SERIAL PRIMARY KEY,
  aprendiz_id INT NOT NULL REFERENCES aprendices(id) ON DELETE CASCADE,
  tipo VARCHAR(100) NOT NULL CHECK (tipo IN ('inasistencia_consecutiva', 'inasistencia_discontinua', 'bajo_rendimiento', 'riesgo_desercion', 'evaluacion_pendiente')),
  nivel VARCHAR(20) NOT NULL DEFAULT 'amarilla' CHECK (nivel IN ('verde', 'amarilla', 'roja')),
  descripcion TEXT,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  resuelta BOOLEAN DEFAULT false,
  fecha_resolucion TIMESTAMP,
  notas TEXT
);

CREATE INDEX idx_alertas_aprendiz_id ON alertas(aprendiz_id);
CREATE INDEX idx_alertas_tipo ON alertas(tipo);
CREATE INDEX idx_alertas_nivel ON alertas(nivel);
CREATE INDEX idx_alertas_resuelta ON alertas(resuelta);

-- ============================================================================
-- TABLA: comites (Académicos y Disciplinarios)
-- ============================================================================
CREATE TABLE comites (
  id SERIAL PRIMARY KEY,
  grupo_id INT NOT NULL REFERENCES grupos(id) ON DELETE RESTRICT,
  tipo VARCHAR(50) NOT NULL CHECK (tipo IN ('academico', 'disciplinario')),
  fecha DATE NOT NULL,
  estado VARCHAR(50) NOT NULL DEFAULT 'creado' CHECK (estado IN ('creado', 'citado', 'ejecutado', 'cerrado', 'cancelado')),
  presidenta_id INT REFERENCES usuarios(id) ON DELETE SET NULL,
  lugar VARCHAR(255),
  hora TIME,
  acta_url VARCHAR(500),
  observaciones TEXT,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_comites_grupo_id ON comites(grupo_id);
CREATE INDEX idx_comites_tipo ON comites(tipo);
CREATE INDEX idx_comites_estado ON comites(estado);
CREATE INDEX idx_comites_fecha ON comites(fecha);

-- ============================================================================
-- TABLA: citaciones
-- ============================================================================
CREATE TABLE citaciones (
  id SERIAL PRIMARY KEY,
  comite_id INT NOT NULL REFERENCES comites(id) ON DELETE CASCADE,
  aprendiz_id INT NOT NULL REFERENCES aprendices(id) ON DELETE CASCADE,
  fecha_citacion DATE NOT NULL,
  documento_url VARCHAR(500),
  asistencia BOOLEAN,
  justificacion_inasistencia TEXT,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(comite_id, aprendiz_id)
);

CREATE INDEX idx_citaciones_comite_id ON citaciones(comite_id);
CREATE INDEX idx_citaciones_aprendiz_id ON citaciones(aprendiz_id);

-- ============================================================================
-- TABLA: conclusiones_comite
-- ============================================================================
CREATE TABLE conclusiones_comite (
  id SERIAL PRIMARY KEY,
  comite_id INT NOT NULL REFERENCES comites(id) ON DELETE CASCADE,
  aprendiz_id INT NOT NULL REFERENCES aprendices(id) ON DELETE CASCADE,
  resultado VARCHAR(50) NOT NULL CHECK (resultado IN ('aprobado', 'reprobado', 'condicional', 'sin_novedad')),
  descripcion TEXT,
  recomendaciones TEXT,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(comite_id, aprendiz_id)
);

CREATE INDEX idx_conclusiones_comite_id ON conclusiones_comite(comite_id);
CREATE INDEX idx_conclusiones_aprendiz_id ON conclusiones_comite(aprendiz_id);

-- ============================================================================
-- TABLA: medidas (Formativas y Disciplinarias)
-- ============================================================================
CREATE TABLE medidas (
  id SERIAL PRIMARY KEY,
  conclusion_comite_id INT REFERENCES conclusiones_comite(id) ON DELETE CASCADE,
  aprendiz_id INT NOT NULL REFERENCES aprendices(id) ON DELETE CASCADE,
  tipo VARCHAR(50) NOT NULL CHECK (tipo IN ('formativa', 'disciplinaria')),
  descripcion TEXT NOT NULL,
  acuerdo_aplicable VARCHAR(20) CHECK (acuerdo_aplicable IN ('Acuerdo 007', 'Acuerdo 009')),
  fecha_creacion DATE DEFAULT CURRENT_DATE,
  estado VARCHAR(50) NOT NULL DEFAULT 'creada' CHECK (estado IN ('creada', 'en_seguimiento', 'completada', 'incumplida')),
  observaciones TEXT,
  fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_medidas_aprendiz_id ON medidas(aprendiz_id);
CREATE INDEX idx_medidas_tipo ON medidas(tipo);
CREATE INDEX idx_medidas_estado ON medidas(estado);

-- ============================================================================
-- TABLA: planes_mejoramiento
-- ============================================================================
CREATE TABLE planes_mejoramiento (
  id SERIAL PRIMARY KEY,
  medida_id INT REFERENCES medidas(id) ON DELETE SET NULL,
  aprendiz_id INT NOT NULL REFERENCES aprendices(id) ON DELETE CASCADE,
  titulo VARCHAR(255) NOT NULL,
  descripcion TEXT,
  fecha_inicio DATE NOT NULL,
  fecha_limite DATE NOT NULL,
  estado VARCHAR(50) NOT NULL DEFAULT 'en_progreso' CHECK (estado IN ('en_progreso', 'completado', 'incumplido', 'suspendido')),
  observaciones TEXT,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fecha_plan_valid CHECK (fecha_inicio < fecha_limite)
);

CREATE INDEX idx_planes_aprendiz_id ON planes_mejoramiento(aprendiz_id);
CREATE INDEX idx_planes_medida_id ON planes_mejoramiento(medida_id);
CREATE INDEX idx_planes_estado ON planes_mejoramiento(estado);

-- ============================================================================
-- TABLA: actividades_plan
-- ============================================================================
CREATE TABLE actividades_plan (
  id SERIAL PRIMARY KEY,
  plan_mejoramiento_id INT NOT NULL REFERENCES planes_mejoramiento(id) ON DELETE CASCADE,
  descripcion TEXT NOT NULL,
  criterio_evaluacion TEXT,
  peso NUMERIC(5,2) DEFAULT 100 CHECK (peso > 0 AND peso <= 100),
  fecha_limite DATE NOT NULL,
  estado VARCHAR(50) NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'en_progreso', 'completada', 'incumplida')),
  observaciones TEXT,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_actividades_plan_id ON actividades_plan(plan_mejoramiento_id);
CREATE INDEX idx_actividades_estado ON actividades_plan(estado);

-- ============================================================================
-- TABLA: evidencias
-- ============================================================================
CREATE TABLE evidencias (
  id SERIAL PRIMARY KEY,
  actividad_plan_id INT NOT NULL REFERENCES actividades_plan(id) ON DELETE CASCADE,
  archivo_url VARCHAR(500) NOT NULL,
  archivo_nombre VARCHAR(255),
  aprobada BOOLEAN DEFAULT NULL, -- NULL = pendiente, true = aprobada, false = rechazada
  comentarios TEXT,
  validador_id INT REFERENCES usuarios(id) ON DELETE SET NULL,
  fecha_subida TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_revisión TIMESTAMP
);

CREATE INDEX idx_evidencias_actividad_id ON evidencias(actividad_plan_id);
CREATE INDEX idx_evidencias_aprobada ON evidencias(aprobada);

-- ============================================================================
-- VISTA: Vista_alertas_aprendices
-- Muestra aprendices con alertas activas
-- ============================================================================
CREATE VIEW vista_alertas_aprendices AS
SELECT
  a.id,
  a.documento,
  a.nombre,
  a.grupo_id,
  g.codigo as grupo_codigo,
  COUNT(al.id) as total_alertas,
  COUNT(CASE WHEN al.nivel = 'roja' THEN 1 END) as alertas_rojas,
  COUNT(CASE WHEN al.nivel = 'amarilla' THEN 1 END) as alertas_amarillas,
  MAX(al.fecha_creacion) as ultima_alerta
FROM aprendices a
LEFT JOIN grupos g ON a.grupo_id = g.id
LEFT JOIN alertas al ON a.id = al.aprendiz_id AND al.resuelta = false
GROUP BY a.id, a.documento, a.nombre, a.grupo_id, g.codigo;

-- ============================================================================
-- VISTA: Vista_evaluaciones_por_competencia
-- Muestra el porcentaje de aprobación por competencia
-- ============================================================================
CREATE VIEW vista_evaluaciones_por_competencia AS
SELECT
  c.id,
  c.codigo,
  c.descripcion,
  c.programa_id,
  COUNT(ea.id) as total_evaluaciones,
  COUNT(CASE WHEN ea.estado = 'aprobado' THEN 1 END) as evaluaciones_aprobadas,
  ROUND(100.0 * COUNT(CASE WHEN ea.estado = 'aprobado' THEN 1 END) / NULLIF(COUNT(ea.id), 0), 2) as porcentaje_aprobacion
FROM competencias c
LEFT JOIN resultados_aprendizaje ra ON c.id = ra.competencia_id
LEFT JOIN evaluaciones_aprendiz ea ON ra.id = ea.resultado_aprendizaje_id
GROUP BY c.id, c.codigo, c.descripcion, c.programa_id;

-- ============================================================================
-- TRIGGERS
-- ============================================================================

-- Trigger: Auto-crear alerta cuando hay 3 inasistencias consecutivas
CREATE OR REPLACE FUNCTION crear_alerta_inasistencia()
RETURNS TRIGGER AS $$
BEGIN
  -- Contar inasistencias consecutivas
  WITH inasis_consecutivas AS (
    SELECT aprendiz_id, COUNT(*) as cantidad
    FROM inasistencias
    WHERE aprendiz_id = NEW.aprendiz_id
      AND fecha >= NEW.fecha - INTERVAL '6 days'
      AND fecha <= NEW.fecha
    GROUP BY aprendiz_id
  )
  INSERT INTO alertas (aprendiz_id, tipo, nivel, descripcion)
  SELECT NEW.aprendiz_id, 'inasistencia_consecutiva', 'roja',
    '3 inasistencias consecutivas registradas'
  FROM inasis_consecutivas
  WHERE cantidad >= 3
  ON CONFLICT DO NOTHING;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_alerta_inasistencia
AFTER INSERT ON inasistencias
FOR EACH ROW
EXECUTE FUNCTION crear_alerta_inasistencia();

-- Trigger: Actualizar fecha_actualizacion en todas las tablas
CREATE OR REPLACE FUNCTION actualizar_fecha_actualizacion()
RETURNS TRIGGER AS $$
BEGIN
  NEW.fecha_actualizacion = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_actualizar_usuarios BEFORE UPDATE ON usuarios
FOR EACH ROW EXECUTE FUNCTION actualizar_fecha_actualizacion();

CREATE TRIGGER trigger_actualizar_aprendices BEFORE UPDATE ON aprendices
FOR EACH ROW EXECUTE FUNCTION actualizar_fecha_actualizacion();

CREATE TRIGGER trigger_actualizar_grupos BEFORE UPDATE ON grupos
FOR EACH ROW EXECUTE FUNCTION actualizar_fecha_actualizacion();

CREATE TRIGGER trigger_actualizar_instructores BEFORE UPDATE ON instructores
FOR EACH ROW EXECUTE FUNCTION actualizar_fecha_actualizacion();

CREATE TRIGGER trigger_actualizar_programas BEFORE UPDATE ON programas
FOR EACH ROW EXECUTE FUNCTION actualizar_fecha_actualizacion();

CREATE TRIGGER trigger_actualizar_novedades BEFORE UPDATE ON novedades
FOR EACH ROW EXECUTE FUNCTION actualizar_fecha_actualizacion();

CREATE TRIGGER trigger_actualizar_comites BEFORE UPDATE ON comites
FOR EACH ROW EXECUTE FUNCTION actualizar_fecha_actualizacion();

-- ============================================================================
-- DATOS INICIALES (SEED)
-- ============================================================================

-- Usuario admin por defecto (password: admin123 - cambiar en producción)
INSERT INTO usuarios (email, password_hash, nombre, rol, activo)
VALUES ('admin@gestion-aprendices.local', '$2b$10$YIjlrPNoS5HrgFvNR8DH6OPST9/PgBkqquzi.Ss7KIUgO2t0jYMUm', 'Administrador', 'admin', true)
ON CONFLICT DO NOTHING;

-- Programas de ejemplo
INSERT INTO programas (codigo, nombre, duracion_horas, nivel, descripcion)
VALUES
  ('TSALUD', 'Técnico en Salud Oral', 2000, 'tecnico', 'Formación técnica en salud oral'),
  ('TENFERM', 'Técnico en Enfermería', 2200, 'tecnico', 'Formación técnica en enfermería'),
  ('TGASS', 'Tecnología en Gestión Administrativa del Sector Salud', 2400, 'tecnologia', 'Formación tecnológica en gestión administrativa')
ON CONFLICT DO NOTHING;
