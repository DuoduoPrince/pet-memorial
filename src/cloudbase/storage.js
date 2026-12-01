import { bucket } from './app.js'
import { sanitizeFileName } from '../utils/format.js'

export const MAX_PHOTO_SIZE = 3 * 1024 * 1024
export const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

export function validateImageFile(file) {
  if (!ALLOWED_MIME.includes(file.type)) {
    return '仅支持 JPG、PNG、WebP、GIF 图片'
  }
  if (file.size > MAX_PHOTO_SIZE) {
    return `「${file.name}」超过 3MB，请压缩后再上传`
  }
  return null
}

export async function uploadPetPhoto(file) {
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase()
  const safeName = sanitizeFileName(file.name.replace(/\.[^.]+$/, ''))
  const path = `pets/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeName}.${ext}`

  const { data, error } = await bucket.upload(path, file, {
    contentType: file.type || 'image/jpeg',
    upsert: false,
  })
  if (error) throw error
  if (!data?.path) throw new Error('上传成功但未返回文件路径')
  return data.path
}

export function getPetPhotoUrls(paths) {
  const urls = {}
  for (const path of paths || []) {
    urls[path] = bucket.getPublicUrl(path)?.data?.publicUrl || ''
  }
  return urls
}

export async function deletePetPhotos(paths) {
  if (!paths?.length) return
  const { error } = await bucket.remove(paths)
  if (error) throw error
}
