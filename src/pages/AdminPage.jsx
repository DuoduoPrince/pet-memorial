import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Clock3, LogOut, Trash2, XCircle } from 'lucide-react'
import Notice from '../components/Notice.jsx'
import { ErrorView, LoadingView } from '../components/StateViews.jsx'
import { listPets, deletePet, reviewPet } from '../models/pets.js'
import { deletePetPhotos } from '../cloudbase/storage.js'
import {
  getCurrentUser,
  signInAsAdmin,
  signOutCurrentUser,
} from '../cloudbase/auth.js'
import { mapCloudError } from '../utils/errors.js'
import { yearRange } from '../utils/format.js'
import NotificationSettings from '../components/NotificationSettings.jsx'
import { notifyPendingPet } from '../models/notifications.js'

const ADMIN_NAME = 'DuoduoPrince'

function isAdmin(user) {
  return user?.name === ADMIN_NAME || user?.user_metadata?.full_name === ADMIN_NAME
}

export default function AdminPage() {
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(true)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [notice, setNotice] = useState('')
  const [pets, setPets] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getCurrentUser()
      .then((current) => { if (active && isAdmin(current)) setUser(current) })
      .catch(() => {})
      .finally(() => { if (active) setChecking(false) })
    return () => { active = false }
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setPets(await listPets())
    } catch (err) {
      setError(mapCloudError(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!user) return
    load()
    // 兜底补发：提交时的通知若偶发失败，管理员进入后台时扫描一次未通知的待审核档案
    notifyPendingPet().catch(() => {})
  }, [user, load])

  const login = async (event) => {
    event.preventDefault()
    setNotice('')
    try {
      setUser(await signInAsAdmin(username.trim(), password))
      setPassword('')
    } catch (err) {
      setNotice(mapCloudError(err) || '账号或密码不正确')
    }
  }

  const logout = async () => {
    await signOutCurrentUser()
    setUser(null)
    setPets([])
  }

  const review = async (pet, nextStatus) => {
    const label = nextStatus === 'approved' ? '通过' : '驳回'
    if (!window.confirm(`确定${label}「${pet.name}」这份档案吗？`)) return
    setNotice('')
    try {
      await reviewPet(pet.id, nextStatus)
      await load()
    } catch (err) {
      setNotice(mapCloudError(err))
    }
  }

  const remove = async (pet) => {
    if (!window.confirm(`确定删除「${pet.name}」这份档案及其照片吗？此操作不可撤销。`)) return
    setNotice('')
    try {
      await deletePetPhotos(pet.photos).catch(() => {})
      await deletePet(pet.id)
      await load()
    } catch (err) {
      setNotice(mapCloudError(err))
    }
  }

  if (checking) return <div className="mx-auto max-w-page px-5 py-16"><LoadingView label="正在确认身份…" /></div>

  if (!user) {
    return (
      <div className="mx-auto max-w-page px-5 md:px-8 pt-10 md:pt-16 page-enter">
        <Link to="/" className="btn-quiet mb-10">
          <ArrowLeft size={16} strokeWidth={1.75} />
          返回相册
        </Link>
        <div className="grid grid-cols-12 gap-10 md:gap-16">
          <aside className="col-span-12 md:col-span-4 md:col-start-1">
            <h1 className="font-display text-4xl leading-tight">管理<br />入口</h1>
            <p className="mt-5 text-sm leading-7 text-ink/60">
              仅站点运营者可用。登录后可以删除违规档案和照片，普通访客没有此权限。
            </p>
          </aside>
          <form onSubmit={login} className="col-span-12 md:col-span-7 md:col-start-6">
            {notice && <div className="mb-8"><Notice type="error">{notice}</Notice></div>}
            <div className="paper-panel rounded-2xl space-y-6 px-6 py-8 md:px-10 md:py-10">
              <label className="block">
                <span className="field-label">用户名</span>
                <input className="field-input" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" required />
              </label>
              <label className="block">
                <span className="field-label">密码</span>
                <input className="field-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
              </label>
            </div>
            <div className="mt-8 flex justify-end">
              <button type="submit" className="btn-primary">登录管理后台</button>
            </div>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-page px-5 md:px-8 pt-10 md:pt-16 page-enter">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] tracking-[0.28em] text-terracotta mb-3">ADMIN CONSOLE</p>
          <h1 className="font-display text-4xl">档案管理</h1>
        </div>
        <button type="button" onClick={logout} className="btn-quiet">
          <LogOut size={15} strokeWidth={1.75} />
          退出登录
        </button>
      </div>

      {notice && <div className="mt-8"><Notice type="error">{notice}</Notice></div>}
      {error && <div className="mt-8"><ErrorView message={error} onRetry={load} /></div>}
      {loading ? (
        <div className="mt-10"><LoadingView label="正在读取档案…" /></div>
      ) : (
        <div className="mt-10 space-y-4">
          {pets.length === 0 && <p className="text-sm text-ink/55">目前没有档案。</p>}
          {pets.map((pet) => (
            <div key={pet.id} className="paper-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl px-6 py-5">
              <div>
                <p className="font-display text-xl">{pet.name}</p>
                <p className="mt-1 text-xs text-ink/50">{yearRange(pet.birthYear, pet.passingYear)} · {pet.photos.length} 张照片</p>
                <p className="mt-2 flex items-center gap-1.5 text-xs">
                  {pet.status === 'approved' ? (
                    <><CheckCircle2 size={13} className="text-sage" /> 已公开</>
                  ) : pet.status === 'rejected' ? (
                    <><XCircle size={13} className="text-[#a5442b]" /> 已驳回</>
                  ) : (
                    <><Clock3 size={13} className="text-terracotta" /> 待审核</>
                  )}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {pet.status !== 'approved' && (
                  <button type="button" onClick={() => review(pet, 'approved')} className="btn-quiet">
                    <CheckCircle2 size={15} strokeWidth={1.75} />
                    通过
                  </button>
                )}
                {pet.status !== 'rejected' && (
                  <button type="button" onClick={() => review(pet, 'rejected')} className="btn-quiet">
                    <XCircle size={15} strokeWidth={1.75} />
                    驳回
                  </button>
                )}
                <Link to={`/pet/${pet.id}`} className="btn-quiet">查看</Link>
                <button type="button" onClick={() => remove(pet)} className="btn-quiet text-[#a5442b]">
                  <Trash2 size={15} strokeWidth={1.75} />
                  删除
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {user && <NotificationSettings />}
    </div>
  )
}
