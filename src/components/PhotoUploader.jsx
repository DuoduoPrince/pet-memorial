import { useRef, useState } from 'react'
import { ImagePlus, Trash2 } from 'lucide-react'
import { getPetPhotoUrls, validateImageFile } from '../cloudbase/storage.js'

export const MAX_PHOTOS = 3

export function newPhotoItem(file) {
  return {
    uid: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    file,
    previewUrl: URL.createObjectURL(file),
    path: null,
  }
}

export function existingPhotoItem(path) {
  return { uid: `existing-${path}`, path, file: null, previewUrl: null }
}

export function splitPhotos(items) {
  return {
    files: items.filter((item) => item.file).map((item) => item.file),
    paths: items.filter((item) => item.path).map((item) => item.path),
  }
}

export default function PhotoUploader({ items, onChange, errors }) {
  const inputRef = useRef(null)
  const [localError, setLocalError] = useState('')

  const addFiles = (fileList) => {
    setLocalError('')
    const incoming = Array.from(fileList || [])
    const room = MAX_PHOTOS - items.length
    if (room <= 0) {
      setLocalError(`每份档案最多 ${MAX_PHOTOS} 张照片`)
      return
    }
    if (incoming.length > room) {
      setLocalError(`每份档案最多 ${MAX_PHOTOS} 张照片`)
    }

    const accepted = []
    for (const file of incoming.slice(0, room)) {
      const error = validateImageFile(file)
      if (error) {
        setLocalError(error)
        continue
      }
      accepted.push(newPhotoItem(file))
    }
    if (accepted.length) onChange([...items, ...accepted])
    if (inputRef.current) inputRef.current.value = ''
  }

  const remove = (uid) => {
    const target = items.find((item) => item.uid === uid)
    if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl)
    onChange(items.filter((item) => item.uid !== uid))
    setLocalError('')
  }

  return (
    <div>
      <div className="grid grid-cols-3 gap-4">
        {items.map((item) => {
          const url = item.path ? getPetPhotoUrls([item.path])[item.path] : item.previewUrl
          return (
            <div key={item.uid} className="relative aspect-square overflow-hidden rounded-xl border hairline bg-sand/50">
              {url && <img src={url} alt="照片预览" className="h-full w-full object-cover" />}
              <button
                type="button"
                onClick={() => remove(item.uid)}
                className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-paper/90 text-ink transition-colors hover:text-terracotta"
                aria-label="移除这张照片"
              >
                <Trash2 size={15} strokeWidth={1.75} />
              </button>
            </div>
          )
        })}
        {items.length < MAX_PHOTOS && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex aspect-square flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-sage/50 bg-sage/[0.04] text-sage transition-colors hover:border-terracotta hover:text-terracotta"
          >
            <ImagePlus size={24} strokeWidth={1.5} />
            <span className="text-xs">添加照片</span>
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        multiple
        className="hidden"
        onChange={(event) => addFiles(event.target.files)}
      />
      <p className="mt-3 text-xs text-ink/45">
        最多 {MAX_PHOTOS} 张，单张不超过 3MB · 支持 JPG / PNG / WebP / GIF
      </p>
      {(localError || errors?.photos) && (
        <p className="field-error">{localError || errors.photos}</p>
      )}
    </div>
  )
}
