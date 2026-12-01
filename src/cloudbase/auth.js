import { auth } from './app.js'

function unwrap(result) {
  if (!result) return { data: null, error: new Error('认证服务无响应') }
  if (Object.prototype.hasOwnProperty.call(result, 'error')) {
    return { data: result.data ?? null, error: result.error || null }
  }
  return { data: result, error: null }
}

let anonymousPromise = null

// 读取当前已登录用户（管理员登录后返回管理员，否则返回匿名身份）
export async function getCurrentUser() {
  const current = unwrap(await auth.getUser())
  if (!current.error && current.data?.user) return current.data.user
  return null
}

// 应用启动时静默匿名登录：保证 SDK 查询前有身份，用户无需看到登录界面
export function ensureAnonymousLogin() {
  if (anonymousPromise) return anonymousPromise
  anonymousPromise = (async () => {
    const existing = await getCurrentUser()
    if (existing) return existing

    const signed = unwrap(await auth.signInAnonymously())
    if (signed.error) throw signed.error
    if (!signed.data?.user) throw new Error('匿名登录未返回用户信息')
    return signed.data.user
  })().catch((error) => {
    anonymousPromise = null
    throw error
  })
  return anonymousPromise
}

export async function getCurrentUserId() {
  const user = (await getCurrentUser()) || (await ensureAnonymousLogin())
  return user?.id || user?.sub || null
}

// 管理员登录/退出后清理匿名登录缓存
export function resetAuthCache() {
  anonymousPromise = null
}

export async function signInAsAdmin(username, password) {
  const signed = unwrap(await auth.signInWithPassword({ username, password }))
  if (signed.error) throw signed.error
  resetAuthCache()
  return signed.data?.user || (await getCurrentUser())
}

export async function signOutCurrentUser() {
  await auth.signOut()
  resetAuthCache()
}
