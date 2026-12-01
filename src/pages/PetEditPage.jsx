import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil } from 'lucide-react'
import PetForm from '../components/PetForm.jsx'
import Notice from '../components/Notice.jsx'
import { ErrorView, LoadingView, NotFoundView } from '../components/StateViews.jsx'
import { existingPhotoItem, splitPhotos } from '../components/PhotoUploader.jsx'
import { getPet, updatePet } from '../models/pets.js'
import { notifyPendingPet } from '../models/notifications.js'
import { getCurrentUserId } from '../cloudbase/auth.js'
import { deletePetPhotos, uploadPetPhoto } from '../cloudbase/storage.js'
import { validatePetForm } from '../utils/validation.js'
import { mapCloudError } from '../utils/errors.js'

export default function PetEditPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [status, setStatus] = useState('loading')
  const [loadError, setLoadError] = useState('')
  const [values, setValues] = useState(null)
  const [photos, setPhotos] = useState([])
  const [consent, setConsent] = useState(false)
  const [originalPaths, setOriginalPaths] = useState([])
  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let active = true
    Promise.all([getPet(id), getCurrentUserId()])
      .then(([pet, userId]) => {
        if (!active) return
        if (!pet) { setStatus('missing'); return }
        if (pet.ownerId !== userId) { setStatus('forbidden'); return }
        setValues({
          name: pet.name,
          birthYear: String(pet.birthYear),
          passingYear: pet.passingYear ? String(pet.passingYear) : '',
          favoriteThings: pet.favoriteThings,
          message: pet.message,
        })
        setPhotos(pet.photos.map(existingPhotoItem))
        setOriginalPaths(pet.photos)
        setStatus('ready')
      })
      .catch((error) => {
        if (!active) return
        setLoadError(mapCloudError(error))
        setStatus('error')
      })
    return () => { active = false }
  }, [id])

  const setField = (key, value) => {
    setValues((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const submit = async (event) => {
    event.preventDefault()
    setNotice('')
    const found = validatePetForm({ ...values, photos })
    if (!consent) found.consent = '请先阅读并同意用户协议与隐私政策'
    setErrors(found)
    if (Object.keys(found).length) {
      setNotice('请先检查标出的内容')
      return
    }

    setSubmitting(true)
    const uploaded = []
    try {
      const { files, paths } = splitPhotos(photos)
      for (const file of files) uploaded.push(await uploadPetPhoto(file))
      await updatePet(id, {
        ...values,
        photos: [...paths, ...uploaded],
        termsAccepted: consent,
      })

      const removed = originalPaths.filter((path) => !paths.includes(path))
      if (removed.length) await deletePetPhotos(removed).catch(() => {})
      notifyPendingPet(id).catch(() => {})
      navigate(`/pet/${id}?submitted=1`)
    } catch (error) {
      if (uploaded.length) await deletePetPhotos(uploaded).catch(() => {})
      setNotice(mapCloudError(error))
    } finally {
      setSubmitting(false)
    }
  }

  if (status === 'loading') return <div className="mx-auto max-w-page px-5 py-16"><LoadingView label="正在读取档案…" /></div>
  if (status === 'missing') return <div className="mx-auto max-w-page px-5"><NotFoundView /></div>
  if (status === 'forbidden') {
    return (
      <div className="mx-auto max-w-page px-5 py-24 text-center">
        <p className="font-display text-2xl">只能修改自己创建的档案</p>
        <p className="mt-3 text-sm text-ink/55">这份档案由别人留下，你可以随时浏览它。</p>
        <Link to={`/pet/${id}`} className="btn-quiet mt-8">
          <ArrowLeft size={16} strokeWidth={1.75} />
          返回档案
        </Link>
      </div>
    )
  }
  if (status === 'error') return <div className="mx-auto max-w-page px-5 py-16"><ErrorView message={loadError} /></div>

  return (
    <div className="mx-auto max-w-page px-5 md:px-8 pt-10 md:pt-16 page-enter">
      <Link to={`/pet/${id}`} className="btn-quiet mb-10">
        <ArrowLeft size={16} strokeWidth={1.75} />
        返回档案
      </Link>

      <div className="grid grid-cols-12 gap-10 md:gap-16">
        <aside className="col-span-12 md:col-span-4 md:col-start-1">
          <div className="md:sticky md:top-10">
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-terracotta/40 text-terracotta">
              <Pencil size={20} strokeWidth={1.75} />
            </span>
            <h1 className="mt-6 font-display text-4xl leading-tight">补充<br />它的故事</h1>
            <p className="mt-5 text-sm leading-7 text-ink/60">
              原来的照片会保留，你也可以移除旧照片、添加新的照片。保存后会重新进入审核，通过前只有你能看到。
            </p>
          </div>
        </aside>

        <form onSubmit={submit} className="col-span-12 md:col-span-7 md:col-start-6">
          {notice && <div className="mb-8"><Notice type="error">{notice}</Notice></div>}
          <div className="paper-panel rounded-2xl px-6 py-8 md:px-10 md:py-10">
            <PetForm
              values={values}
              errors={errors}
              onFieldChange={setField}
              photos={photos}
              onPhotosChange={setPhotos}
              consent={consent}
              onConsentChange={(value) => {
                setConsent(value)
                setErrors((prev) => ({ ...prev, consent: undefined }))
              }}
            />
          </div>
          <div className="mt-8 flex items-center justify-end gap-4">
            <Link to={`/pet/${id}`} className="btn-quiet">取消</Link>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? '正在保存…' : '提交审核'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
