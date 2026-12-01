-- 邮件通知配置表：仅管理员可读写，普通访客无任何权限。
-- 配置内容（SMTP 账号、授权码、收件邮箱）由管理员在 /settings 页面自行填写。

CREATE TABLE IF NOT EXISTS public.notification_settings (
  id text PRIMARY KEY DEFAULT 'main',
  smtp_host text NOT NULL DEFAULT '',
  smtp_port integer NOT NULL DEFAULT 465,
  smtp_secure boolean NOT NULL DEFAULT true,
  smtp_user text NOT NULL DEFAULT '',
  smtp_pass text NOT NULL DEFAULT '',
  mail_from text NOT NULL DEFAULT '',
  recipient text NOT NULL DEFAULT '',
  enabled boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.notification_settings ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.notification_settings TO authenticated;
GRANT ALL ON public.notification_settings TO service_role;

-- 管理员 UID 2126971088596705281（DuoduoPrince）拥有全部行操作权限
CREATE POLICY notification_settings_admin_all ON public.notification_settings
  FOR ALL TO authenticated
  USING ((current_setting('request.jwt.claims', true)::json ->> 'sub') = '2126971088596705281')
  WITH CHECK ((current_setting('request.jwt.claims', true)::json ->> 'sub') = '2126971088596705281');

INSERT INTO public.notification_settings (id) VALUES ('main')
  ON CONFLICT (id) DO NOTHING;
