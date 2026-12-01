import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, ArrowUpRight, Clock3 } from 'lucide-react'
import { getPetPhotoUrls } from '../cloudbase/storage.js'
import { excerpt, yearRange } from '../utils/format.js'

export default function PetCard({ pet, index = 0 }) {
  const [retry, setRetry] = useState(0)
  const cover = pet.photos?.[0]
  const url = cover ? getPetPhotoUrls([cover])[cover] : ''
  const shift = index % 3 === 1 ? 'md:mt-16' : index % 3 === 2 ? 'md:mt-8' : ''

  return (
    <Link
      to={`/pet/${pet.id}`}
      className={`page-enter stagger-${Math.min(index + 1, 4)} group relative block ${shift}`}
    >
      <div className="paper-panel overflow-hidden rounded-2xl transition-transform duration-300 group-hover:-translate-y-1">
        <div className="relative aspect-[4/3] overflow-hidden bg-sand/50">
          {url ? (
            <img
              src={`${url}${retry ? `?r=${retry}` : ''}`}
              alt={`${pet.name}的照片`}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              onError={() => setRetry((n) => n + 1)}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sage/60">照片加载中</div>
          )}
          <span className="absolute left-4 top-4 rounded-full bg-paper/85 px-3 py-1 text-[11px] tracking-wider text-ink/60 backdrop-blur-sm">
            {yearRange(pet.birthYear, pet.passingYear)}
          </span>
          {pet.status === 'pending' && (
            <span className="absolute right-4 top-4 flex items-center gap-1 rounded-full bg-terracotta px-3 py-1 text-[11px] text-white">
              <Clock3 size={12} strokeWidth={2} />
              待审核
            </span>
          )}
        </div>
        <div className="px-6 pb-7 pt-5">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display text-2xl leading-tight">{pet.name}</h3>
            <ArrowUpRight size={18} strokeWidth={1.75} className="mt-1 text-terracotta opacity-0 transition-opacity group-hover:opacity-100" />
          </div>
          <p className="mt-4 flex items-center gap-2 text-sm text-ink/65">
            <Heart size={14} strokeWidth={1.75} className="text-terracotta" />
            {pet.favoriteThings}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-ink/55">{excerpt(pet.message)}</p>
        </div>
      </div>
      <span className="pointer-events-none absolute -right-3 -top-6 font-display text-[86px] leading-none text-terracotta/[0.07]">
        {pet.birthYear}
      </span>
    </Link>
  )
}
