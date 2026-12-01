import { Link } from 'react-router-dom'
import { PawPrint, Plus, ArrowUpRight } from 'lucide-react'

export default function Layout({ authState, children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b hairline">
        <div className="mx-auto max-w-page px-5 md:px-8 py-5 flex items-center justify-between gap-4">
          <Link to="/" className="group flex items-center gap-3" aria-label="回到首页">
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-terracotta/40 text-terracotta transition-transform group-hover:-rotate-6">
              <PawPrint size={19} strokeWidth={1.75} />
            </span>
            <span>
              <span className="block font-display text-lg leading-tight tracking-wide">它曾来过</span>
              <span className="block text-[11px] tracking-[0.18em] text-ink/45">A LITTLE MEMORIAL</span>
            </span>
          </Link>
          <div className="flex items-center gap-3 md:gap-6">
            <span className="hidden sm:inline text-xs text-ink/50">
              {authState?.status === 'ready' ? '无需登录浏览 · 仅创建者可修改' : '正在准备…'}
            </span>
            <Link to="/new" className="btn-primary">
              <Plus size={16} strokeWidth={1.75} />
              <span className="hidden sm:inline">写下它的故事</span>
              <span className="sm:hidden">新增</span>
              <ArrowUpRight size={15} strokeWidth={1.75} className="hidden sm:block" />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t hairline mt-16">
        <div className="mx-auto max-w-page px-5 md:px-8 py-6 flex flex-wrap items-center justify-between gap-3 text-xs text-ink/45">
          <span>愿每一份小小的爱，都被好好记得。</span>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link to="/terms" className="hover:text-terracotta">用户协议</Link>
            <Link to="/privacy" className="hover:text-terracotta">隐私政策</Link>
            <Link to="/report" className="hover:text-terracotta">举报与删除申请</Link>
            <Link to="/admin" className="hover:text-terracotta">管理入口</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
