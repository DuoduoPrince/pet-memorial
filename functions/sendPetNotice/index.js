const nodemailer = require('nodemailer')

const API_BASE = process.env.API_BASE || 'https://medieval-cricket-d1echt5d050b19f.api.tcloudbasegateway.com'
const SERVICE_TOKEN = process.env.SERVICE_TOKEN

async function api(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${SERVICE_TOKEN}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  })
  const text = await res.text()
  if (!res.ok) throw new Error(`API ${res.status}: ${text.slice(0, 200)}`)
  return text ? JSON.parse(text) : null
}

async function readConfig() {
  const rows = await api('/v1/rdb/rest/notification_settings?id=eq.main&select=*')
  return Array.isArray(rows) && rows.length ? rows[0] : null
}

// 定时触发（无 petId）：扫描全部「待审核且尚未通知」的档案；
// 指定 petId：仅处理这一份，便于测试与兼容旧调用。
async function findPendingPets(petId) {
  if (petId) {
    if (!/^[0-9a-fA-F-]{36}$/.test(petId)) return []
    return await api(
      `/v1/rdb/rest/pets?id=eq.${petId}&status=eq.pending&notified_at=is.null&select=id,name,created_at`,
    )
  }
  return await api(
    '/v1/rdb/rest/pets?status=eq.pending&notified_at=is.null&select=id,name,created_at&order=created_at.asc&limit=10',
  )
}

async function markNotified(id) {
  await api(`/v1/rdb/rest/pets?id=eq.${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ notified_at: new Date().toISOString() }),
    headers: { Prefer: 'return=minimal' },
  })
}

function cleanText(value, max = 80) {
  return String(value || '')
    .replace(/[\r\n<>]/g, ' ')
    .trim()
    .slice(0, max)
}

function buildMail(config, pet) {
  const name = cleanText(pet.name)
  const submitted = pet.created_at
    ? new Date(pet.created_at).toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })
    : '刚刚'
  return {
    from: config.mail_from || config.smtp_user,
    to: String(config.recipient || '').trim(),
    subject: `【它曾来过】有新档案待审核：${name}`,
    text: [
      '你好，',
      '',
      '有一份新的宠物档案已提交，正在等待审核：',
      `宠物名字：${name}`,
      `档案编号：${pet.id}`,
      `提交时间：${submitted}`,
      '',
      '请登录管理后台查看并处理：',
      'https://medieval-cricket-d1echt5d050b19f-1544737604.tcloudbaseapp.com/pet-memorial/#/admin',
      '',
      '这封邮件由网站自动发出，请勿直接回复。',
    ].join('\n'),
  }
}

exports.main = async (event = {}) => {
  try {
    const data = event.data || event
    const petId = data.petId

    const config = await readConfig()
    if (!config || !config.enabled) return { ok: true, skipped: 'not-configured', sent: 0 }

    const host = String(config.smtp_host || '').trim()
    const user = String(config.smtp_user || '').trim()
    const pass = String(config.smtp_pass || '')
    const to = String(config.recipient || '').trim()
    if (!host || !user || !pass || !to) {
      return { ok: true, skipped: 'incomplete-config', sent: 0 }
    }

    const pets = await findPendingPets(petId)
    if (!Array.isArray(pets) || !pets.length) {
      return { ok: true, skipped: 'no-pending', sent: 0 }
    }

    const transport = nodemailer.createTransport({
      host,
      port: Number(config.smtp_port) || 465,
      secure: config.smtp_secure !== false,
      auth: { user, pass },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    })

    let sent = 0
    for (const pet of pets) {
      await transport.sendMail(buildMail(config, pet))
      await markNotified(pet.id)
      sent += 1
    }
    return { ok: true, sent }
  } catch (err) {
    // 不把错误细节（可能含配置内容）回传，只给安全提示
    console.error('sendPetNotice failed:', err && err.message ? err.message.slice(0, 200) : 'unknown')
    return { ok: false, error: '邮件发送失败，请检查管理后台的通知设置', sent: 0 }
  }
}
