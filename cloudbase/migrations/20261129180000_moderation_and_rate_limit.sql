-- 审核状态 + 创建限流
-- 存量档案默认 approved，保证现有内容继续公开；新档案由前端显式写入 pending。
ALTER TABLE public.pets ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'approved';

ALTER TABLE public.pets ADD CONSTRAINT pets_status_valid CHECK (status IN ('pending', 'approved', 'rejected'));

CREATE INDEX IF NOT EXISTS idx_pets_status_created_at ON public.pets USING btree (status, created_at DESC);

-- 读取：公开仅可见 approved；创建者可见自己的全部；管理员可见全部
ALTER POLICY pets_select_public ON public.pets USING (
  status = 'approved'
  OR owner_id = (current_setting('request.jwt.claims', true)::json ->> 'sub')
  OR (current_setting('request.jwt.claims', true)::json ->> 'sub') = '2126971088596705281'
);

-- 插入：强制 pending，并按 owner_id 限流（10 分钟内最多 3 份）
ALTER POLICY pets_insert_logged_in ON public.pets WITH CHECK (
  (current_setting('request.jwt.claims', true)::json ->> 'sub') IS NOT NULL
  AND owner_id = (current_setting('request.jwt.claims', true)::json ->> 'sub')
  AND status = 'pending'
  AND (SELECT count(*) FROM public.pets p2
       WHERE p2.owner_id = (current_setting('request.jwt.claims', true)::json ->> 'sub')
       AND p2.created_at > now() - interval '10 minutes') < 3
);

ALTER POLICY pets_insert_owner ON public.pets WITH CHECK (
  (current_setting('request.jwt.claims', true)::json ->> 'sub') IS NOT NULL
  AND owner_id = (current_setting('request.jwt.claims', true)::json ->> 'sub')
  AND status = 'pending'
  AND (SELECT count(*) FROM public.pets p2
       WHERE p2.owner_id = (current_setting('request.jwt.claims', true)::json ->> 'sub')
       AND p2.created_at > now() - interval '10 minutes') < 3
);

-- 更新：创建者只能改自己的档案，且改后必须重新回到 pending
ALTER POLICY pets_update_logged_in ON public.pets
  USING (owner_id = (current_setting('request.jwt.claims', true)::json ->> 'sub'))
  WITH CHECK (
    owner_id = (current_setting('request.jwt.claims', true)::json ->> 'sub')
    AND status = 'pending'
  );

ALTER POLICY pets_update_owner ON public.pets
  USING (owner_id = (current_setting('request.jwt.claims', true)::json ->> 'sub'))
  WITH CHECK (
    owner_id = (current_setting('request.jwt.claims', true)::json ->> 'sub')
    AND status = 'pending'
  );

-- 管理员审核：可更新任意档案的状态（含 approved / rejected）
CREATE POLICY pets_update_admin ON public.pets FOR UPDATE
  USING ((current_setting('request.jwt.claims', true)::json ->> 'sub') = '2126971088596705281')
  WITH CHECK ((current_setting('request.jwt.claims', true)::json ->> 'sub') = '2126971088596705281');
