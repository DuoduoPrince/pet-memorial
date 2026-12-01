import { useEffect, useState } from 'react'
import { BellRing, MailCheck } from 'lucide-react'
import Notice from './Notice.jsx'
import { getNotificationSettings, saveNotificationSettings } from '../models/notifications.js'
import { mapCloudError } from '../utils/errors.js'

const EMPTY = {
  smtpHost: '',
  smtpPort: '465',
  smtpSecure: true,
  smtpUser: '',
  smtpPass: '',
  mailFrom: '',
  recipient: '',
  enabled: false,
}

export default function NotificationSettings() {
  const [values, setValues] = useState(EMPTY)
  const [loading, setLoading] = useState(true)
  const [configured, setConfigured] = useState(false)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getNotificationSettings()
      .then((cfg) => {
        if (!active || !cfg) return
        setConfigured(Boolean(cfg.smtp_host && cfg.smtp_user && cfg.recipient))
        setValues({
          smtpHost: cfg.smtp_host || '',
          smtpPort: String(cfg.smtp_port || 465),
          smtpSecure: cfg.smtp_secure !== false,
          smtpUser: cfg.smtp_user || '',
          smtpPass: '',
          mailFrom: cfg.mail_from || '',
          recipient: cfg.recipient || '',
          enabled: Boolean(cfg.enabled),
        })
      })
      .catch(() => {})
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const change = (key) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  const submit = async (event) => {
    event.preventDefault()
    setNotice('')
    setError('')
    if (!values.smtpHost || !values.smtpUser || !values.recipient) {
      setError('请填写 SMTP 服务器、邮箱账号和收件邮箱')
      return
    }
    if (!values.smtpPass && configured) {
      setError('请填写邮箱授权码（为安全起见，系统不会显示已保存的授权码）')
      return
    }
    if (!values.smtpPass && !configured) {
      setError('请填写邮箱授权码')
      return
    }
    setSaving(true)
    try {
      await saveNotificationSettings(values)
      setConfigured(true)
      setValues((prev) => ({ ...prev, smtpPass: '' }))
      setNotice('通知设置已保存。有人提交新档案时，系统会发邮件提醒你。')
    } catch (err) {
      setError(mapCloudError(err) || '保存失败，请检查权限或稍后再试')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <p className="mt-6 text-sm text-ink/55">正在读取通知设置…</p>

  return (
    <section className="paper-panel mt-12 rounded-2xl px-6 py-8 md:px-10 md:py-10">
      <div className="mb-7 flex items-center gap-3">
        <BellRing size={20} strokeWidth={1.75} className="text-terracotta" />
        <div>
          <h2 className="font-display text-2xl">邮件通知</h2>
          <p className="mt-1 text-xs text-ink/55">有人提交新档案时，自动发邮件提醒你审核</p>
        </div>
      </div>

      {configured && (
        <div className="mb-7 flex items-center gap-2 text-xs text-sage">
          <MailCheck size={14} strokeWidth={1.75} />
          已保存邮件配置{values.enabled ? '，通知已开启' : '，当前未开启'}
        </div>
      )}

      {notice && <div className="mb-6"><Notice type="success">{notice}</Notice></div>}
      {error && <div className="mb-6"><Notice type="error">{error}</Notice></div>}

      <form onSubmit={submit} className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2">
          <label className="block">
            <span className="field-label">SMTP 服务器</span>
            <input className="field-input" value={values.smtpHost} onChange={change('smtpHost')} placeholder="例如 smtp.qq.com" required />
          </label>
          <label className="block">
            <span className="field-label">端口</span>
            <input className="field-input" value={values.smtpPort} onChange={change('smtpPort')} inputMode="numeric" required />
          </label>
          <label className="block">
            <span className="field-label">邮箱账号</span>
            <input className="field-input" value={values.smtpUser} onChange={change('smtpUser')} placeholder="发件邮箱地址" required />
          </label>
          <label className="block">
            <span className="field-label">邮箱授权码</span>
            <input className="field-input" type="password" value={values.smtpPass} onChange={change('smtpPass')} placeholder={configured ? '留空表示不修改' : '不是登录密码'} autoComplete="new-password" />
          </label>
          <label className="block">
            <span className="field-label">发件人显示（可选）</span>
            <input className="field-input" value={values.mailFrom} onChange={change('mailFrom')} placeholder="默认使用邮箱账号" />
          </label>
          <label className="block">
            <span className="field-label">收件邮箱（提醒发到这个邮箱）</span>
            <input className="field-input" value={values.recipient} onChange={change('recipient')} placeholder="你自己的邮箱" required />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <label className="flex items-center gap-2 text-sm text-ink/75">
            <input type="checkbox" checked={values.smtpSecure} onChange={change('smtpSecure')} />
            使用 SSL（端口 465 通常勾选，587 通常不勾选）
          </label>
          <label className="flex items-center gap-2 text-sm text-ink/75">
            <input type="checkbox" checked={values.enabled} onChange={change('enabled')} />
            开启新档案提醒
          </label>
        </div>

        <p className="text-xs leading-6 text-ink/50">
          这些信息只保存在你自己的云环境中，仅管理员账号可读写，不会出现在公开页面，也不会回传给访客。为安全起见，授权码保存后不会再次显示；如需更换，直接填写新的授权码即可。
        </p>

        <div className="flex justify-end">
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? '正在保存…' : '保存通知设置'}
          </button>
        </div>
      </form>
    </section>
  )
}
