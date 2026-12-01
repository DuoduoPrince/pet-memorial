-- 修复创建档案误报「创建过于频繁或内容未通过校验」
--
-- 原因：审核状态、创建者身份、限流三个条件原先都写在 INSERT 的 RLS WITH CHECK 里，
-- 任何一条不满足都返回同样的 "new row violates row-level security policy"，
-- 前端无法区分，统一提示成误导性的「创建过于频繁」。
--
-- 方案：改由服务端 BEFORE INSERT trigger 统一处理，客户端传什么都不影响结果：
--   1. 强制 owner_id = 当前登录身份（防伪造）
--   2. 强制 status = pending（防绕过审核，旧版前端写 approved 也能正常提交）
--   3. 限流独立检查，抛可识别错误码 RATE_LIMIT_EXCEEDED
-- RLS 只保留最基本的身份校验。

CREATE OR REPLACE FUNCTION public.pets_before_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_sub text;
  v_count integer;
BEGIN
  v_sub := current_setting('request.jwt.claims', true)::json ->> 'sub';

  IF v_sub IS NOT NULL AND v_sub <> '' THEN
    NEW.owner_id := v_sub;
  END IF;

  NEW.status := 'pending';

  IF NEW.owner_id IS NULL OR NEW.owner_id = '' THEN
    RAISE EXCEPTION 'NO_IDENTITY' USING ERRCODE = 'P0001';
  END IF;

  SELECT count(*) INTO v_count
    FROM public.pets p
   WHERE p.owner_id = NEW.owner_id
     AND p.created_at > now() - interval '10 minutes';

  IF v_count >= 3 THEN
    RAISE EXCEPTION 'RATE_LIMIT_EXCEEDED' USING ERRCODE = 'P0001';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS pets_before_insert_trg ON public.pets;

CREATE TRIGGER pets_before_insert_trg
  BEFORE INSERT ON public.pets
  FOR EACH ROW EXECUTE FUNCTION public.pets_before_insert();

ALTER POLICY pets_insert_logged_in ON public.pets WITH CHECK (
  (current_setting('request.jwt.claims', true)::json ->> 'sub') IS NOT NULL
  AND owner_id = (current_setting('request.jwt.claims', true)::json ->> 'sub')
);

ALTER POLICY pets_insert_owner ON public.pets WITH CHECK (
  (current_setting('request.jwt.claims', true)::json ->> 'sub') IS NOT NULL
  AND owner_id = (current_setting('request.jwt.claims', true)::json ->> 'sub')
);
