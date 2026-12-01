# 它曾来过 · 宠物纪念册

一个用于创建、编辑、展示宠物档案的响应式网站。文字与照片保存在腾讯云开发 CloudBase（PostgreSQL + PG 云存储）中，刷新或更换设备后仍可访问。

> 产品需求与边界见 [PRD.md](./PRD.md)；实现、部署与云端配置见下文。

## 线上地址

https://medieval-cricket-d1echt5d050b19f-1544737604.tcloudbaseapp.com/pet-memorial/

> 首次打开建议加随机参数强制刷新缓存，例如 `?v=20261129170000`。

## 功能

- 公开展览全部档案，无需登录即可浏览
- 新建档案免登录；编辑仅限创建这份档案的浏览器身份，其他人看不到入口也无法提交
- 新提交或修改的档案需管理员审核通过后才会公开展示；审核前只有创建者和管理员可见
- 限流：同一身份 10 分钟内最多创建 3 份档案（前端提示 + 服务端触发器双重限制，命中时给出准确提示）
- 创建时由服务端强制绑定创建者身份并置为「待审核」，客户端无法绕过审核或伪造归属
- 字体本地托管，不向第三方字体服务发送请求
- 新建 / 编辑档案：名字、出生年份、离世年份（可空）、最爱的东西、暖心寄语
- 每份档案最多 3 张照片，单张 ≤ 3MB，支持 JPG / PNG / WebP / GIF
- 输入校验与错误提示；空状态、加载态、错误态
- 用户协议、隐私政策、举报与删除申请页面；首次提交需勾选同意并记录时间
- 管理员后台：登录后可审核、删除违规档案及其照片（仅管理员账号有权限）
- 邮件通知：有人提交新档案时自动发邮件提醒管理员；邮箱与授权码由管理员在后台自行填写，不支持公开读取
- 桌面端与移动端响应式布局

## 本地开发

```bash
npm install
npm run dev
```

环境变量在 `.env.local` 中配置（参考 `.env.example`）：

- `VITE_ENV_ID`：CloudBase 环境 ID
- `VITE_REGION`：地域，当前为 `ap-shanghai`
- `VITE_ACCESS_KEY`：publishable key（可公开，不是 SecretKey）
- `VITE_STORAGE_BUCKET`：PG 存储桶 ID，当前为 `pet-photos`

> 当前环境为体验版，无法添加 `localhost` 安全域名。因此本地开发时浏览器内的 SDK 请求可能受安全域名限制；线上部署域名已在白名单中，功能完整可用。

构建与部署：

```bash
npm run build
```

静态托管目录：`pet-memorial/`，源码产物在 `dist/`。

## 云端资源

- 环境 ID：`medieval-cricket-d1echt5d050b19f`
- 数据表：`public.pets`（RLS 控制可见性与更新；新增由 `pets_before_insert` 触发器强制绑定创建者身份、置为 `pending` 并限流）
- 存储桶：`pet-photos`（public，文件 ≤ 3MB，仅允许图片类型）
- 登录方式：匿名登录（用户无感，用于标识创建者与满足 SDK 登录要求）
- 云函数：`sendPetNotice`（Nodejs24.14），用服务端凭证读取通知配置并发送邮件；环境变量仅存于云端
- 数据库迁移：
  - `cloudbase/migrations/20261129153353_create_pets.sql`
  - `cloudbase/migrations/20261129165000_owner_only_edit.sql`（创建者专属编辑）
  - `cloudbase/migrations/20261129170500_consent_and_admin_delete.sql`（同意字段与管理员删除）
  - `cloudbase/migrations/20261129172500_switch_admin.sql`（切换管理员账号）
  - `cloudbase/migrations/20261129180000_moderation_and_rate_limit.sql`（审核状态与限流）
  - `cloudbase/migrations/20261129183000_notification_settings.sql`（邮件通知配置表）
  - `cloudbase/migrations/20261129192000_fix_insert_trigger.sql`（服务端强制身份/状态 + 独立限流）
- 管理员账号：`DuoduoPrince`（密码见本地 `.env.local` 注释，请勿提交到仓库）；后台 `/admin` 可审核通过、驳回或删除档案

控制台快捷键：

- 概览：https://tcb.cloud.tencent.com/dev?envId=medieval-cricket-d1echt5d050b19f#/overview
- 数据表：https://tcb.cloud.tencent.com/dev?envId=medieval-cricket-d1echt5d050b19f#/db/pgsql
- 身份配置：https://tcb.cloud.tencent.com/dev?envId=medieval-cricket-d1echt5d050b19f#/identity/login-manage
- 静态托管：https://tcb.cloud.tencent.com/dev?envId=medieval-cricket-d1echt5d050b19f#/hosting

## 安全说明

- 前端只包含 publishable key，不包含 API Key / SecretKey。用于命令行配置的 API Key 请勿提交到代码仓库。
- 写入隔离：新增由 `pets_before_insert` 触发器强制 `owner_id = 当前登录身份`、`status = pending`，并做 10 分钟 / 3 份限流（抛出 `RATE_LIMIT_EXCEEDED`）；客户端伪造归属或直接发布均无效。更新仍由 RLS 限制为创建者本人，删除仅管理员。
- 前端对数据库错误按码区分提示：限流单独提示「10 分钟内最多创建 3 份档案」，不再把各类拒绝笼统报成「创建过于频繁」。
- 创建者身份保存在浏览器本地。清除浏览器数据或更换设备后，将失去该浏览器所创建档案的编辑权限（浏览不受影响）。
- 发布前请把 `src/config/site.js` 中的 `contactEmail` 改成你自己的邮箱，用户协议、隐私政策和举报入口都会使用它。
- 法律页面：`/terms`、`/privacy`、`/report`；管理后台：`/admin`（登录后可在页面底部配置邮件提醒）。
- 邮件通知：配置表 `notification_settings` 的 RLS 仅允许管理员 UID 读写；云函数 `sendPetNotice` 用服务端凭证读取配置并发送，前端不接触授权码。QQ 邮箱等需在邮箱设置里开启 SMTP 并使用授权码（不是登录密码），端口通常为 465 + SSL。
- 通知触发：新建或编辑档案成功后由前端调用云函数；管理员进入后台时会再触发一次无参扫描，补发所有未通知的待审核档案。数据库 `notified_at` 字段防止重复发送；编辑档案会清空该标记以便重新提醒。云函数会校验档案状态，未配置或配置不全时静默跳过，不影响档案保存。
- 云函数调用通过环境级 OPA 用户策略（`authz.user.rego`）放通 `resource_type == "functions"`。该规则只追加 `allow`、不收紧其他资源，平台默认策略仍生效；已验证匿名登录、数据库读写、照片上传、静态页面均不受影响。体验版环境不支持定时触发器，故采用「提交时触发 + 后台补发」双保险。
- 数据表新增 `status`（`pending` / `approved` / `rejected`）：公开只读 `approved`，创建者可读写自己的档案，仅管理员可改 `status`。
- `react-router-dom` 已升级至 `7.18.7`（修复 GHSA-wrjc-x8rr-h8h6、GHSA-337j-9hxr-rhxg）。`npm audit --omit=dev` 中危及以上漏洞为 0；本项目使用 HashRouter、无 SSR，升级后路由已回归验证。

## 开源说明

- 项目采用 MIT 许可证，详见 `LICENSE`；第三方依赖与字体授权见 `NOTICE`。
- 发布到 GitHub 前确认 `.env.local`、`dist/`、`node_modules/` 未被提交；真实档案数据保存在云端，不在仓库中。
- 其他人部署时需要创建自己的 CloudBase 环境，并在 `.env.local` 中填写自己的环境 ID 与 publishable key。
