import { useState } from 'react'
import { ImagePlus, RotateCw } from 'lucide-react'
import { getPetPhotoUrls } from '../cloudbase/storage.js'

function Photo({ path, className, label }) {
  const [retry, setRetry] = useState(0)
  const url = getPetPhotoUrls([path])[path]

  if (!url) {
    return <div className={`flex items-center justify-center bg-sand/60 ${className}`}>照片加载中</div>
  }

  return (
    <img
      src={`${url}${retry ? `?retry=${retry}` : ''}`}
      alt={label}
      className={`object-cover ${className}`}
      onError={() => setRetry((n) => n + 1)}
    />
  )
}

export default function PhotoGallery({ photos, name }) {
  const [failed, setFailed] = useState(false)
  const items = photos || []

  if (!items.length || failed) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border hairline bg-sand/40 py-20 text-ink/50">
        <ImagePlus size={26} strokeWidth={1.5} />
        <span className="text-sm">照片暂时无法显示</span>
        <button type="button" className="btn-quiet mt-2" onClick={() => setFailed(false)}>
          <RotateCw size={15} strokeWidth={1.75} />
          重新加载
        </button>
      </div>
    )
  }

  if (items.length === 1) {
    return <Photo path={items[0]} label={`${name}的照片`} className="w-full rounded-2xl" />
  }

  return (
    <div className="relative grid grid-cols-5 gap-4 md:gap-5">
      <div className="col-span-5 md:col-span-3 md:row-span-2">
        <Photo path={items[0]} label={`${name}的照片 1`} className="h-64 w-full rounded-2xl md:h-[420px]" />
      </div>
      <div className="col-span-5 md:col-span-2 grid grid-cols-2 gap-4 md:grid-cols-1 md:gap-5">
        {items.slice(1, 3).map((path, i) => (
          <Photo key={path} path={path} label={`${name}的照片 ${i + 2}`} className="h-32 w-full rounded-2xl md:h-[200px]" />
        ))}
      </div>
    </div>
  )
}
