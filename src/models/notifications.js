import app from '../cloudbase/app.js'

const SETTINGS_TABLE = 'notification_settings'

// 配置只有管理员能读写（数据库 RLS 限制）；普通访客调用会被拒绝。
export async function getNotificationSettings() {
  const result = await app.rdb()
    .from(SETTINGS_TABLE)
    .select('*')
    .eq('id', 'main')
    .single()
  if (result.error) throw result.error
  return result.data || null
}

export async function saveNotificationSettings(values) {
  const existing = await app.rdb()
    .from(SETTINGS_TABLE)
    .select('id')
    .eq('id', 'main')
    .single()
  const hasRow = !existing.error && Boolean(existing.data)

  const patch = {
    smtp_host: String(values.smtpHost || '').trim(),
    smtp_port: Number(values.smtpPort) || 465,
    smtp_secure: values.smtpSecure !== false,
    smtp_user: String(values.smtpUser || '').trim(),
    mail_from: String(values.mailFrom || '').trim(),
    recipient: String(values.recipient || '').trim(),
    enabled: Boolean(values.enabled),
    updated_at: new Date().toISOString(),
  }
  // 授权码留空时保留原值，避免覆盖已保存的密钥
  const pass = String(values.smtpPass || '')
  if (pass) patch.smtp_pass = pass
  else if (!hasRow) patch.smtp_pass = ''

  const result = hasRow
    ? await app.rdb().from(SETTINGS_TABLE).update(patch).eq('id', 'main')
    : await app.rdb().from(SETTINGS_TABLE).insert({ id: 'main', ...patch })
  if (result.error) throw result.error
  return true
}

// 提交档案后触发邮件通知；不传 petId 时让云函数扫描补发所有未通知的待审核档案。
// 通知失败不影响档案保存或后台使用。
export async function notifyPendingPet(petId) {
  try {
    await app.callFunction({ name: 'sendPetNotice', data: petId ? { petId } : {} })
  } catch {
    // 静默失败
  }
}
