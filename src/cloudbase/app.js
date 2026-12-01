import cloudbase from '@cloudbase/js-sdk'

// 同步单例初始化：禁止动态 import 与异步 initPromise 包装
const app = cloudbase.init({
  env: import.meta.env.VITE_ENV_ID,
  region: import.meta.env.VITE_REGION || 'ap-shanghai',
  accessKey: import.meta.env.VITE_ACCESS_KEY,
  auth: { detectSessionInUrl: true },
})

export const auth = app.auth
export const db = app.rdb()
export const storageBucket = import.meta.env.VITE_STORAGE_BUCKET || 'pet-photos'
export const bucket = app.storage.from(storageBucket)

export default app
