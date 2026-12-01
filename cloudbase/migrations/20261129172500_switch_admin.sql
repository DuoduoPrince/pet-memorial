-- 切换管理员删除权限到 DuoduoPrince（uid: 2126971088596705281）
-- 此前 pets_delete_admin 绑定的是临时管理员 memorial-admin，现改为用户指定的正式管理员。
ALTER POLICY pets_delete_admin ON public.pets
  USING ((current_setting('request.jwt.claims', true)::json ->> 'sub') = '2126971088596705281');
