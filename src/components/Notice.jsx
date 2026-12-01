import { CircleAlert, CheckCircle2 } from 'lucide-react'

export default function Notice({ type = 'error', children, onClose }) {
  const isError = type === 'error'
  const Icon = isError ? CircleAlert : CheckCircle2
  return (
    <div
      className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${
        isError
          ? 'border-[#a5442b]/25 bg-[#a5442b]/[0.06] text-[#8d3823]'
          : 'border-sage/30 bg-sage/[0.08] text-ink'
      }`}
      role={isError ? 'alert' : 'status'}
    >
      <Icon size={17} strokeWidth={1.75} className="mt-0.5 shrink-0" />
      <span className="flex-1 leading-relaxed">{children}</span>
      {onClose && (
        <button type="button" onClick={onClose} className="text-xs underline underline-offset-4">
          关闭
        </button>
      )}
    </div>
  )
}
