-- 档案只能由创建者修改：公开读取不变，写入与更新都绑定到匿名身份 sub
-- 说明：平台禁止通过 execute 删除策略，因此用 ALTER POLICY 原地收紧原有策略。

ALTER POLICY pets_insert_logged_in ON public.pets
  WITH CHECK (
    (current_setting('request.jwt.claims', true)::json ->> 'sub') IS NOT NULL
    AND owner_id = (current_setting('request.jwt.claims', true)::json ->> 'sub')
  );

ALTER POLICY pets_update_logged_in ON public.pets
  USING (owner_id = (current_setting('request.jwt.claims', true)::json ->> 'sub'))
  WITH CHECK (owner_id = (current_setting('request.jwt.claims', true)::json ->> 'sub'));
