import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, PawPrint } from 'lucide-react'
import PetForm from '../components/PetForm.jsx'
import Notice from '../components/Notice.jsx'
import { splitPhotos } from '../components/PhotoUploader.jsx'
import { checkCreateRateLimit, createPet, recordCreate } from '../models/pets.js'
import { notifyPendingPet } from '../models/notifications.js'
import { deletePetPhotos, uploadPetPhoto } from '../cloudbase/storage.js'
import { validatePetForm } from '../utils/validation.js'
import { mapCloudError } from '../utils/errors.js'

const EMPTY = { name: '', birthYear: '', passingYear: '', favoriteThings: '', message: '' }

export default function PetNewPage() {
  const navigate = useNavigate()
  const [values, setValues] = useState(EMPTY)
  const [photos, setPhotos] = useState([])
  const [consent, setConsent] = useState(false)
  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState('')
  const [submitting, setSubmitting] = useState(false)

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

    const limited = checkCreateRateLimit()
    if (limited) {
      setNotice(limited)
      return
    }

    setSubmitting(true)
    const uploaded = []
    try {
      const { files, paths } = splitPhotos(photos)
      for (const file of files) uploaded.push(await uploadPetPhoto(file))
      const created = await createPet({
        ...values,
        photos: [...paths, ...uploaded],
        termsAccepted: consent,
      })
      recordCreate()
      notifyPendingPet(created.id).catch(() => {})
      navigate(`/pet/${created.id}?submitted=1`)
    } catch (error) {
      if (uploaded.length) await deletePetPhotos(uploaded).catch(() => {})
      setNotice(mapCloudError(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-page px-5 md:px-8 pt-10 md:pt-16 page-enter">
      <Link to="/" className="btn-quiet mb-10">
        <ArrowLeft size={16} strokeWidth={1.75} />
        返回相册
      </Link>

      <div className="grid grid-cols-12 gap-10 md:gap-16">
        <aside className="col-span-12 md:col-span-4 md:col-start-1">
          <div className="md:sticky md:top-10">
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-terracotta/40 text-terracotta">
              <PawPrint size={21} strokeWidth={1.75} />
            </span>
            <h1 className="mt-6 font-display text-4xl leading-tight">写下<br />它的故事</h1>
            <p className="mt-5 text-sm leading-7 text-ink/60">
              这些文字和照片会保存在云端，刷新页面或换一台设备，都还能回来看看。提交后会先进入待审核状态，通过后才对所有人展示。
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
            <Link to="/" className="btn-quiet">取消</Link>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? '正在保存…' : '提交审核'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
