import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Pencil, CalendarDays, Heart, MessageCircle, Clock3, CircleSlash2 } from 'lucide-react'
import PhotoGallery from '../components/PhotoGallery.jsx'
import { ErrorView, LoadingView, NotFoundView } from '../components/StateViews.jsx'
import { getPet } from '../models/pets.js'
import { getCurrentUserId } from '../cloudbase/auth.js'
import { yearRange } from '../utils/format.js'
import { mapCloudError } from '../utils/errors.js'

export default function PetDetailPage({ authState }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const justSubmitted = searchParams.get('submitted') === '1'
  const [pet, setPet] = useState(null)
  const [canEdit, setCanEdit] = useState(false)
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    if (authState.status === 'loading') return
    if (authState.status === 'error') {
      setStatus('error')
      setError(authState.error?.message || '身份准备失败')
      return
    }
    setStatus('loading')
    try {
      const [data, userId] = await Promise.all([getPet(id), getCurrentUserId()])
      setPet(data)
      setCanEdit(Boolean(data?.ownerId && data.ownerId === userId))
      setStatus(data ? 'ready' : 'missing')
    } catch (err) {
      setError(mapCloudError(err))
      setStatus('error')
    }
  }, [id, authState])

  useEffect(() => { load() }, [load])

  if (status === 'loading') return <div className="mx-auto max-w-page px-5 py-16"><LoadingView /></div>
  if (status === 'missing') return <div className="mx-auto max-w-page px-5"><NotFoundView /></div>
  if (status === 'error') {
    return <div className="mx-auto max-w-page px-5 py-16"><ErrorView message={error} onRetry={load} /></div>
  }

  return (
    <article className="mx-auto max-w-page px-5 md:px-8 pt-10 md:pt-16 page-enter">
      {(pet.status !== 'approved' || justSubmitted) && (
        <div className="mb-8 rounded-xl border border-terracotta/25 bg-terracotta/[0.07] px-5 py-4 text-sm leading-6 text-ink/75">
          {pet.status === 'rejected' ? (
            <span className="flex items-start gap-2">
              <CircleSlash2 size={17} strokeWidth={1.75} className="mt-0.5 shrink-0 text-terracotta" />
              这份档案未通过审核，暂未公开展示。如需修改，可点击下方编辑后重新提交。
            </span>
          ) : (
            <span className="flex items-start gap-2">
              <Clock3 size={17} strokeWidth={1.75} className="mt-0.5 shrink-0 text-terracotta" />
              这份档案正在等待审核，通过前只有你能看到。审核通过后会自动出现在公开相册中。
            </span>
          )}
        </div>
      )}

      <div className="flex items-center justify-between gap-4 mb-10">
        <Link to="/" className="btn-quiet">
          <ArrowLeft size={16} strokeWidth={1.75} />
          返回相册
        </Link>
        {canEdit ? (
          <button type="button" onClick={() => navigate(`/edit/${pet.id}`)} className="btn-quiet">
            <Pencil size={15} strokeWidth={1.75} />
            编辑这份档案
          </button>
        ) : (
          <span className="text-xs text-ink/40">仅创建者可修改</span>
        )}
      </div>

      <div className="grid grid-cols-12 gap-8 md:gap-12">
        <div className="col-span-12 md:col-span-7">
          <PhotoGallery photos={pet.photos} name={pet.name} />
        </div>
        <div className="col-span-12 md:col-span-5 md:pt-10">
          <p className="text-[11px] tracking-[0.28em] text-terracotta mb-3">A LITTLE LIFE</p>
          <h1 className="font-display text-5xl md:text-6xl leading-tight">{pet.name}</h1>
          <p className="mt-5 text-lg font-display text-sage">{yearRange(pet.birthYear, pet.passingYear)}</p>

          <div className="mt-10 space-y-6 border-t hairline pt-8">
            <div className="flex gap-4">
              <CalendarDays size={19} strokeWidth={1.75} className="mt-0.5 shrink-0 text-terracotta" />
              <div>
                <p className="text-xs tracking-[0.16em] text-ink/45">出生 / 离世</p>
                <p className="mt-1 text-sm">
                  {pet.birthYear} 年出生
                  {pet.passingYear ? ` · ${pet.passingYear} 年离开` : ' · 仍在身边'}
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <Heart size={19} strokeWidth={1.75} className="mt-0.5 shrink-0 text-terracotta" />
              <div>
                <p className="text-xs tracking-[0.16em] text-ink/45">最爱的东西</p>
                <p className="mt-1 text-sm">{pet.favoriteThings}</p>
              </div>
            </div>
          </div>

          <div className="mt-10 rounded-2xl border hairline bg-[rgba(255,253,248,0.7)] px-7 py-7">
            <p className="flex items-center gap-2 text-xs tracking-[0.16em] text-ink/45">
              <MessageCircle size={16} strokeWidth={1.75} className="text-terracotta" />
              想对它说的话
            </p>
            <p className="mt-4 font-display text-lg leading-8 whitespace-pre-wrap">{pet.message}</p>
          </div>
        </div>
      </div>
    </article>
  )
}
