import { LoaderCircle, PawPrint, ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

export function LoadingView({ label = '正在翻开相册…' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-24 text-ink/50">
      <LoaderCircle size={26} strokeWidth={1.5} className="animate-spin text-terracotta" />
      <span className="text-sm tracking-wide">{label}</span>
    </div>
  )
}

export function EmptyView({ onCreate }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border hairline bg-[rgba(255,253,248,0.6)] px-8 py-16 text-center">
      <span className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-sage/40 text-sage">
        <PawPrint size={28} strokeWidth={1.5} />
      </span>
      <h2 className="font-display text-2xl">这里还很安静</h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink/60">
        还没有任何档案。把它的名字、照片和你想说的话留在这里吧。
      </p>
      <button type="button" onClick={onCreate} className="btn-primary mt-8">
        写下第一份档案
      </button>
    </div>
  )
}

export function ErrorView({ message, onRetry }) {
  return (
    <div className="rounded-2xl border border-[#a5442b]/20 bg-[#a5442b]/[0.05] px-8 py-14 text-center">
      <p className="font-display text-xl">没能打开相册</p>
      <p className="mt-2 text-sm text-ink/60">{message || '请稍后再试。'}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-quiet mt-6">
          重试
        </button>
      )}
    </div>
  )
}

export function NotFoundView() {
  return (
    <div className="py-24 text-center">
      <p className="font-display text-2xl">这份档案不见了</p>
      <p className="mt-2 text-sm text-ink/55">也许它换了个地方，回去看看吧。</p>
      <Link to="/" className="btn-quiet mt-7">
        <ArrowLeft size={16} strokeWidth={1.75} />
        返回列表
      </Link>
    </div>
  )
}
