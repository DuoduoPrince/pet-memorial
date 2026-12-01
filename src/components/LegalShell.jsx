import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { SITE } from '../config/site.js'

export default function LegalShell({ title, updatedAt, intro, sections, actions }) {
  return (
    <article className="mx-auto max-w-page px-5 md:px-8 pt-10 md:pt-16 page-enter">
      <Link to="/" className="btn-quiet mb-10">
        <ArrowLeft size={16} strokeWidth={1.75} />
        返回相册
      </Link>

      <div className="grid grid-cols-12 gap-10 md:gap-16">
        <aside className="col-span-12 md:col-span-4 md:col-start-1">
          <div className="md:sticky md:top-10">
            <p className="text-[11px] tracking-[0.28em] text-terracotta mb-3">THE SMALL PRINT</p>
            <h1 className="font-display text-4xl leading-tight">{title}</h1>
            <p className="mt-5 text-sm leading-7 text-ink/55">
              最近更新：{updatedAt || SITE.policyVersion}
            </p>
          </div>
        </aside>

        <div className="col-span-12 md:col-span-7 md:col-start-6">
          <div className="paper-panel rounded-2xl px-6 py-8 md:px-10 md:py-10">
            <p className="mb-8 text-sm leading-7 text-ink/65">{intro}</p>
            {actions && <div className="mb-10 flex flex-wrap gap-4">{actions}</div>}
            <div className="space-y-9">
              {sections.map((section) => (
                <section key={section.heading}>
                  <h2 className="font-display text-xl text-ink">{section.heading}</h2>
                  <div className="mt-3 space-y-3 text-sm leading-7 text-ink/65">
                    {section.paragraphs.map((text, index) => <p key={index}>{text}</p>)}
                  </div>
                </section>
              ))}
            </div>
          </div>
          <p className="mt-8 text-xs leading-6 text-ink/45">
            运营者：{SITE.operatorName} · 联系邮箱：{SITE.contactEmail}
          </p>
        </div>
      </div>
    </article>
  )
}
