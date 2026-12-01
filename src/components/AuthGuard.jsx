import { Navigate } from 'react-router-dom'
import { LoaderCircle } from 'lucide-react'

export default function AuthGuard({ authState, children }) {
  if (authState.status === 'loading') {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-28 text-ink/50">
        <LoaderCircle size={26} strokeWidth={1.5} className="animate-spin text-terracotta" />
        <span className="text-sm">正在准备身份…</span>
      </div>
    )
  }
  if (authState.status === 'error') {
    return (
      <div className="mx-auto max-w-page px-5 md:px-8 py-20 text-center">
        <p className="font-display text-2xl">身份准备失败</p>
        <p className="mt-2 text-sm text-ink/60">请检查网络后刷新页面。</p>
      </div>
    )
  }
  return children
}
