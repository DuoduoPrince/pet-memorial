-- 宠物纪念网站：档案表、公开读/登录后写权限、照片存储桶与权限

CREATE TABLE IF NOT EXISTS public.pets (
  id text PRIMARY KEY,
  name varchar(64) NOT NULL,
  birth_year integer NOT NULL,
  passing_year integer,
  favorite_things varchar(128) NOT NULL,
  message varchar(1000) NOT NULL,
  photos jsonb NOT NULL DEFAULT '[]'::jsonb,
  owner_id varchar(64) NOT NULL DEFAULT (current_setting('request.jwt.claims', true)::json->>'sub'),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_pets_created_at ON public.pets (created_at DESC);

ALTER TABLE public.pets ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON public.pets TO anon, authenticated;
GRANT ALL ON public.pets TO service_role;

DROP POLICY IF EXISTS pets_select_public ON public.pets;
CREATE POLICY pets_select_public ON public.pets
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS pets_insert_logged_in ON public.pets;
CREATE POLICY pets_insert_logged_in ON public.pets
  FOR INSERT TO anon, authenticated
  WITH CHECK ((current_setting('request.jwt.claims', true)::json->>'sub') IS NOT NULL);

DROP POLICY IF EXISTS pets_update_logged_in ON public.pets;
CREATE POLICY pets_update_logged_in ON public.pets
  FOR UPDATE TO anon, authenticated
  USING ((current_setting('request.jwt.claims', true)::json->>'sub') IS NOT NULL)
  WITH CHECK ((current_setting('request.jwt.claims', true)::json->>'sub') IS NOT NULL);

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'pet-photos',
  'pet-photos',
  true,
  3145728,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS pet_photos_select_public ON storage.objects;
CREATE POLICY pet_photos_select_public ON storage.objects
  FOR SELECT TO anon, authenticated USING (bucket_id = 'pet-photos');

DROP POLICY IF EXISTS pet_photos_insert_logged_in ON storage.objects;
CREATE POLICY pet_photos_insert_logged_in ON storage.objects
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    bucket_id = 'pet-photos'
    AND (current_setting('request.jwt.claims', true)::json->>'sub') IS NOT NULL
  );

DROP POLICY IF EXISTS pet_photos_delete_logged_in ON storage.objects;
CREATE POLICY pet_photos_delete_logged_in ON storage.objects
  FOR DELETE TO anon, authenticated
  USING (
    bucket_id = 'pet-photos'
    AND (current_setting('request.jwt.claims', true)::json->>'sub') IS NOT NULL
  );
