import { Link } from 'react-router-dom'
import PhotoUploader from './PhotoUploader.jsx'

function Field({ label, error, hint, children }) {
  return (
    <label className="block">
      <span className="field-label">{label}</span>
      {children}
      {hint && !error && <span className="mt-1.5 block text-xs text-ink/40">{hint}</span>}
      {error && <span className="field-error">{error}</span>}
    </label>
  )
}

export default function PetForm({
  values,
  errors,
  onFieldChange,
  photos,
  onPhotosChange,
  consent,
  onConsentChange,
}) {
  return (
    <div className="space-y-8">
      <Field label="它的名字 *" error={errors.name}>
        <input
          className="field-input"
          value={values.name}
          onChange={(e) => onFieldChange('name', e.target.value)}
          placeholder="例如：豆豆"
          maxLength={30}
        />
      </Field>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Field label="出生年份 *" error={errors.birthYear}>
          <input
            className="field-input"
            inputMode="numeric"
            value={values.birthYear}
            onChange={(e) => onFieldChange('birthYear', e.target.value)}
            placeholder="例如：2018"
            maxLength={4}
          />
        </Field>
        <Field label="离世年份" error={errors.passingYear} hint="如果它还在身边，留空即可">
          <input
            className="field-input"
            inputMode="numeric"
            value={values.passingYear}
            onChange={(e) => onFieldChange('passingYear', e.target.value)}
            placeholder="可留空"
            maxLength={4}
          />
        </Field>
      </div>

      <Field label="最爱的东西 *" error={errors.favoriteThings}>
        <input
          className="field-input"
          value={values.favoriteThings}
          onChange={(e) => onFieldChange('favoriteThings', e.target.value)}
          placeholder="例如：晒太阳、追小虫子、你的旧毛衣"
          maxLength={60}
        />
      </Field>

      <Field label="暖心寄语 *" error={errors.message}>
        <textarea
          className="field-input min-h-[150px] resize-y leading-7"
          value={values.message}
          onChange={(e) => onFieldChange('message', e.target.value)}
          placeholder="写一些想对它说的话吧…"
          maxLength={500}
        />
      </Field>

      <div>
        <span className="field-label">照片 *</span>
        <PhotoUploader items={photos} onChange={onPhotosChange} errors={errors} />
      </div>

      <div>
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border hairline bg-[rgba(255,253,248,0.7)] px-5 py-4">
          <input
            type="checkbox"
            className="mt-1 h-4 w-4 shrink-0 accent-[#C96F4A]"
            checked={Boolean(consent)}
            onChange={(e) => onConsentChange(e.target.checked)}
          />
          <span className="text-sm leading-6 text-ink/65">
            我已阅读并同意
            <Link to="/terms" className="mx-1 text-terracotta underline underline-offset-2">用户协议</Link>
            与
            <Link to="/privacy" className="mx-1 text-terracotta underline underline-offset-2">隐私政策</Link>
            ，并确认有权上传这些照片和文字。
          </span>
        </label>
        {errors.consent && <span className="field-error">{errors.consent}</span>}
      </div>
    </div>
  )
}
