-- ====================================================================
-- BioCampus Maracaibo - Soporte Multi-Universidad y Mapas Adaptativos
-- ====================================================================
-- Ejecuta este script en el Editor SQL de tu proyecto en Supabase:
-- https://supabase.com/dashboard/project/bcvfbfflxbfwyblbgzzg/sql
-- ====================================================================

-- 1. Agregar campo university a la tabla profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
      AND table_name = 'profiles' 
      AND column_name = 'university'
  ) THEN
    ALTER TABLE public.profiles ADD COLUMN university TEXT DEFAULT 'URBE';
  END IF;
END $$;

-- 2. Crear índice para optimizar filtrados por universidad en clasificaciones y estadísticas
CREATE INDEX IF NOT EXISTS idx_profiles_university ON public.profiles (university);

-- 3. Tabla de sedes y universidades de Maracaibo
CREATE TABLE IF NOT EXISTS public.university_campuses (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  short_name TEXT NOT NULL,
  campus_name TEXT NOT NULL,
  address TEXT NOT NULL,
  city TEXT DEFAULT 'Maracaibo, Zulia',
  motto TEXT,
  description TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Habilitar RLS en university_campuses
ALTER TABLE public.university_campuses ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Lectura pública de campus universitarios" ON public.university_campuses;
CREATE POLICY "Lectura pública de campus universitarios" 
ON public.university_campuses FOR SELECT USING (true);

-- 4. Tabla de puntos de reciclaje por universidad
CREATE TABLE IF NOT EXISTS public.campus_recycling_points (
  id TEXT PRIMARY KEY,
  university_code TEXT REFERENCES public.university_campuses(code) ON DELETE CASCADE,
  point_num INTEGER NOT NULL,
  name TEXT NOT NULL,
  building TEXT NOT NULL,
  zone TEXT NOT NULL,
  location_desc TEXT NOT NULL,
  coord_x INTEGER NOT NULL,
  coord_y INTEGER NOT NULL,
  accepted_types TEXT[] NOT NULL DEFAULT '{"plastic","paper"}'::text[],
  tips TEXT,
  status TEXT DEFAULT 'Operativo',
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.campus_recycling_points ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Lectura pública de puntos de reciclaje" ON public.campus_recycling_points;
CREATE POLICY "Lectura pública de puntos de reciclaje" 
ON public.campus_recycling_points FOR SELECT USING (true);

-- 5. Tabla de zonas para check-in por universidad
CREATE TABLE IF NOT EXISTS public.campus_zones (
  id TEXT PRIMARY KEY,
  university_code TEXT REFERENCES public.university_campuses(code) ON DELETE CASCADE,
  name TEXT NOT NULL,
  emoji TEXT DEFAULT '🏛️',
  description TEXT NOT NULL,
  xp_reward INTEGER DEFAULT 30,
  gradient TEXT DEFAULT 'from-[#2d7a4f] to-[#52b788]',
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.campus_zones ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Lectura pública de zonas de check-in" ON public.campus_zones;
CREATE POLICY "Lectura pública de zonas de check-in" 
ON public.campus_zones FOR SELECT USING (true);

-- 6. Tabla de rutas sombreadas por universidad
CREATE TABLE IF NOT EXISTS public.campus_shaded_routes (
  id TEXT PRIMARY KEY,
  university_code TEXT REFERENCES public.university_campuses(code) ON DELETE CASCADE,
  name TEXT NOT NULL,
  from_zone TEXT NOT NULL,
  to_zone TEXT NOT NULL,
  distance TEXT NOT NULL,
  shade_level INTEGER NOT NULL DEFAULT 85,
  trees INTEGER NOT NULL DEFAULT 15,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.campus_shaded_routes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Lectura pública de rutas sombreadas" ON public.campus_shaded_routes;
CREATE POLICY "Lectura pública de rutas sombreadas" 
ON public.campus_shaded_routes FOR SELECT USING (true);

-- 7. Funciones RPC en Base de Datos

-- A. Función para actualizar la universidad del usuario de forma atómica y segura
CREATE OR REPLACE FUNCTION public.set_user_university(p_user_id UUID, p_university TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_updated BOOLEAN;
BEGIN
  UPDATE public.profiles
  SET university = UPPER(TRIM(p_university))
  WHERE id = p_user_id;
  
  GET DIAGNOSTICS v_updated = ROW_COUNT;
  
  RETURN jsonb_build_object(
    'success', v_updated,
    'user_id', p_user_id,
    'university', UPPER(TRIM(p_university))
  );
END;
$$;

-- B. Función para obtener datos completos del campus según universidad
CREATE OR REPLACE FUNCTION public.get_campus_data(p_university_code TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_campus JSONB;
  v_points JSONB;
  v_zones JSONB;
  v_routes JSONB;
BEGIN
  -- Obtener info del campus
  SELECT to_jsonb(c) INTO v_campus 
  FROM public.university_campuses c 
  WHERE c.code = UPPER(TRIM(p_university_code));
  
  -- Obtener puntos de reciclaje
  SELECT coalesce(jsonb_agg(to_jsonb(p) ORDER BY p.point_num ASC), '[]'::jsonb) INTO v_points 
  FROM public.campus_recycling_points p 
  WHERE p.university_code = UPPER(TRIM(p_university_code));
  
  -- Obtener zonas de check-in
  SELECT coalesce(jsonb_agg(to_jsonb(z)), '[]'::jsonb) INTO v_zones 
  FROM public.campus_zones z 
  WHERE z.university_code = UPPER(TRIM(p_university_code));
  
  -- Obtener rutas sombreadas
  SELECT coalesce(jsonb_agg(to_jsonb(r)), '[]'::jsonb) INTO v_routes 
  FROM public.campus_shaded_routes r 
  WHERE r.university_code = UPPER(TRIM(p_university_code));
  
  RETURN jsonb_build_object(
    'campus', v_campus,
    'recycling_points', v_points,
    'zones', v_zones,
    'routes', v_routes
  );
END;
$$;

-- 8. Inserción de Universidades de Maracaibo (Seed Data)
INSERT INTO public.university_campuses (code, name, short_name, campus_name, address, motto, description, latitude, longitude)
VALUES
  ('URBE', 'Universidad Privada Dr. Rafael Belloso Chacín', 'URBE', 'Campus Central El Naranjal', 'Prolongación Circunvalación 2 con Av. Guajira', 'Somos Comunidad Verde URBE', 'Campus moderno con bloques académicos, feria de comida, canchas y auditorio.', 10.6974, -71.6372),
  ('LUZ', 'La Universidad del Zulia', 'LUZ', 'Ciudad Universitaria', 'Av. Guajira / Av. Universidad / Cecilio Acosta', 'Post Nubila Phoebus · Luz y Ecología', 'Universidad autónoma centenaria con extensas facultades, Maczul y senderos arbolados.', 10.6725, -71.6341),
  ('URU', 'Universidad Rafael Urdaneta', 'URU', 'Campus Parque La Marina', 'Sector La Arreaga / Av. El Milagro, Vereda del Lago', 'Hacia la Grandeza · Frente al Lago', 'Campus bioclimático frente al Lago de Maracaibo con Aula Magna y manglares.', 10.6382, -71.6025),
  ('UNICA', 'Universidad Católica Cecilio Acosta', 'UNICA', 'Campus La Arreaga', 'Av. 15 (Las Delicias) con Circunvalación 2', 'Educación, Humanismo y Valores Verdes', 'Campus humanístico enfocado en artes, comunicación y ecología.', 10.6611, -71.6219),
  ('UJGH', 'Universidad José Gregorio Hernández', 'UJGH', 'Sede Las Delicias', 'Av. Las Delicias con Calle 67', 'Ciencia y Vocación al Servicio del Planeta', 'Sede centralizada con auditorios y patios ajardinados de salud y administración.', 10.6658, -71.6198),
  ('IUPSM', 'Instituto Universitario Politécnico Santiago Mariño', 'Santiago Mariño', 'Extensión Maracaibo', 'Av. La Limpia / Calle 72', 'Ingeniería y Tecnología Sustentable', 'Centro politécnico con talleres técnicos y reciclaje de materiales.', 10.6552, -71.6433),
  ('UNERMB', 'Universidad Nacional Experimental Rafael María Baralt', 'UNERMB', 'Sede Maracaibo', 'Av. Los Haticos con Calle 100', 'Educación Transformadora y Soberanía Verde', 'Sede universitaria comunitaria con investigación agroecológica.', 10.6278, -71.6145),
  ('OTRA', 'Otra Institución de Maracaibo', 'Otra Institución', 'Sede Maracaibo', 'Municipio Maracaibo', 'Cuidando el Ecosistema Zuliano', 'Estudiantes y miembros comprometidos con la sostenibilidad en Maracaibo.', 10.6666, -71.6124)
ON CONFLICT (code) DO UPDATE 
SET 
  name = EXCLUDED.name,
  short_name = EXCLUDED.short_name,
  campus_name = EXCLUDED.campus_name,
  address = EXCLUDED.address,
  motto = EXCLUDED.motto,
  description = EXCLUDED.description;
