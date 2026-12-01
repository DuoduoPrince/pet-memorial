import { db } from '../cloudbase/app.js'
import { getCurrentUserId } from '../cloudbase/auth.js'

const TABLE = 'pets'

function fromRow(row) {
  if (!row) return null
  let photos = []
  try {
    photos = typeof row.photos === 'string' ? JSON.parse(row.photos) : (row.photos || [])
  } catch {
    photos = []
  }
  return {
    id: row.id,
    name: row.name,
    birthYear: row.birth_year,
    passingYear: row.passing_year ?? null,
    favoriteThings: row.favorite_things,
    message: row.message,
    photos: Array.isArray(photos) ? photos : [],
    ownerId: row.owner_id,
    status: row.status ?? 'approved',
    termsAcceptedAt: row.terms_accepted_at ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function toRow(values) {
  return {
    name: values.name.trim(),
    birth_year: Number(values.birthYear),
    passing_year: values.passingYear === '' || values.passingYear == null
      ? null
      : Number(values.passingYear),
    favorite_things: values.favoriteThings.trim(),
    message: values.message.trim(),
    photos: values.photos || [],
    // 新建与编辑都进入待审核；管理员审核时单独改 status
    ...(values.review === true ? {} : { status: 'pending' }),
    updated_at: new Date().toISOString(),
    ...(values.termsAccepted ? { terms_accepted_at: new Date().toISOString() } : {}),
  }
}

function check(result) {
  if (result?.error) throw result.error
  return result?.data
}

export async function listPets() {
  const result = check(
    await db.from(TABLE).select('*').order('created_at', { ascending: false }),
  )
  return (result || []).map(fromRow)
}

export async function getPet(id) {
  const result = check(
    await db.from(TABLE).select('*').eq('id', id).single(),
  )
  return fromRow(result)
}

export async function createPet(values) {
  const userId = await getCurrentUserId()
  const row = {
    id: crypto.randomUUID(),
    ...toRow(values),
    owner_id: userId,
  }
  const result = check(
    await db.from(TABLE).insert(row).select().single(),
  )
  return fromRow(result)
}

// 管理员审核：通过或驳回任意档案
export async function reviewPet(id, status) {
  const result = await db.from(TABLE)
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()
  if (result.error) throw result.error
  if (!result.data) throw new Error('未找到该档案或没有审核权限')
  return fromRow(result.data)
}

// 本地限流：与数据库规则一致（10 分钟内最多 3 份）
const RATE_KEY = 'pet-memorial-create-times'
const RATE_WINDOW_MS = 10 * 60 * 1000
const RATE_MAX = 3

export function checkCreateRateLimit() {
  const now = Date.now()
  let times = []
  try {
    times = JSON.parse(localStorage.getItem(RATE_KEY) || '[]')
  } catch {
    times = []
  }
  times = times.filter((t) => now - t < RATE_WINDOW_MS)
  localStorage.setItem(RATE_KEY, JSON.stringify(times))
  if (times.length >= RATE_MAX) {
    const wait = Math.ceil((RATE_WINDOW_MS - (now - times[0])) / 60000)
    return `10 分钟内最多创建 ${RATE_MAX} 份档案，请约 ${wait} 分钟后再试`
  }
  return ''
}

export function recordCreate() {
  const now = Date.now()
  let times = []
  try {
    times = JSON.parse(localStorage.getItem(RATE_KEY) || '[]')
  } catch {
    times = []
  }
  times = times.filter((t) => now - t < RATE_WINDOW_MS)
  times.push(now)
  localStorage.setItem(RATE_KEY, JSON.stringify(times))
}

export async function deletePet(id) {
  const result = await db.from(TABLE).delete().eq('id', id)
  if (result?.error) {
    if (/permission|401|403/i.test(String(result.error.message))) {
      throw new Error('只有管理员可以删除档案')
    }
    throw result.error
  }
  return true
}

export async function updatePet(id, values) {
  const userId = await getCurrentUserId()
  const updated = await db.from(TABLE)
    // 编辑后重新进入待审核，清空通知标记以便再次提醒管理员
    .update({ ...toRow(values), notified_at: null })
    .eq('id', id)
    .eq('owner_id', userId)
    .select()
    .single()

  if (updated.error && /no rows|406|not found/i.test(String(updated.error.message))) {
    throw new Error('只有创建这份档案的人可以修改')
  }
  if (updated.error) throw updated.error
  if (!updated.data) throw new Error('只有创建这份档案的人可以修改')
  return fromRow(updated.data)
}
