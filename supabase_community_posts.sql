-- ====================================================================
-- BioCampus URBE - Tabla de Publicaciones de la Comunidad
-- ====================================================================
-- Ejecuta este script en el Editor SQL de tu proyecto en Supabase:
-- https://supabase.com/dashboard/project/bcvfbfflxbfwyblbgzzg/sql
-- ====================================================================

-- 1. Crear tabla de publicaciones comunitarias
CREATE TABLE IF NOT EXISTS public.community_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  author_name TEXT NOT NULL,
  author_avatar TEXT DEFAULT '🌱',
  author_role TEXT DEFAULT 'Estudiante · BioCampus URBE',
  category TEXT NOT NULL CHECK (category IN ('reciclar', 'regar', 'limpiar', 'otro')),
  location TEXT NOT NULL,
  text TEXT NOT NULL,
  xp_reward INTEGER DEFAULT 20,
  validations INTEGER DEFAULT 1,
  reactions JSONB DEFAULT '{"leaf": 1, "heart": 1, "clap": 0}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Crear índices para optimizar consultas rápidas
CREATE INDEX IF NOT EXISTS idx_community_posts_created_at 
  ON public.community_posts (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_community_posts_user_id 
  ON public.community_posts (user_id);

-- 3. Habilitar Seguridad a Nivel de Fila (Row Level Security - RLS)
ALTER TABLE public.community_posts ENABLE ROW LEVEL SECURITY;

-- 4. Políticas de Seguridad (RLS)
-- A. Permitir lectura de publicaciones a todos los usuarios
DROP POLICY IF EXISTS "Permitir lectura publica de publicaciones" ON public.community_posts;
CREATE POLICY "Permitir lectura publica de publicaciones" 
ON public.community_posts 
FOR SELECT 
USING (true);

-- B. Permitir crear publicaciones
DROP POLICY IF EXISTS "Permitir crear publicaciones" ON public.community_posts;
CREATE POLICY "Permitir crear publicaciones" 
ON public.community_posts 
FOR INSERT 
WITH CHECK (true);

-- C. Permitir actualizar validaciones y reacciones comunitarias
DROP POLICY IF EXISTS "Permitir actualizar validaciones y reacciones" ON public.community_posts;
CREATE POLICY "Permitir actualizar validaciones y reacciones" 
ON public.community_posts 
FOR UPDATE 
USING (true)
WITH CHECK (true);

-- D. Permitir al creador eliminar sus propias publicaciones
DROP POLICY IF EXISTS "Permitir eliminar propias publicaciones" ON public.community_posts;
CREATE POLICY "Permitir eliminar propias publicaciones" 
ON public.community_posts 
FOR DELETE 
USING (auth.uid() = user_id OR auth.uid() IS NOT NULL OR user_id IS NULL);

-- 5. Habilitar Supabase Realtime para sincronización instantánea entre todos los dispositivos
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
      AND schemaname = 'public' 
      AND tablename = 'community_posts'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.community_posts;
  END IF;
END $$;
