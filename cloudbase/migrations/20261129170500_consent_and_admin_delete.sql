-- 同意记录字段 + 管理员删除权限

ALTER TABLE public.pets ADD COLUMN IF NOT EXISTS terms_accepted_at timestamptz;

-- 将下面的 UID 替换为实际管理员账号 UID 后再执行
CREATE POLICY pets_delete_admin ON public.pets
  FOR DELETE TO authenticated
  USING ((current_setting('request.jwt.claims', true)::json ->> 'sub') = '2126965407947780097');
