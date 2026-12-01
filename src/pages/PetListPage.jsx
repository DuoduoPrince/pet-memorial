import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowDownRight, Plus } from 'lucide-react'
import PetCard from '../components/PetCard.jsx'
import { EmptyView, ErrorView, LoadingView } from '../components/StateViews.jsx'
import { listPets } from '../models/pets.js'
import { mapCloudError } from '../utils/errors.js'

export default function PetListPage({ authState }) {
  const navigate = useNavigate()
  const [pets, setPets] = useState([])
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
      setPets(await listPets())
      setStatus('ready')
    } catch (err) {
      setError(mapCloudError(err))
      setStatus('error')
    }
  }, [authState])

  useEffect(() => { load() }, [load])

  return (
    <div className="mx-auto max-w-page px-5 md:px-8 pt-12 md:pt-20">
      <section className="grid grid-cols-12 gap-6 items-end">
        <div className="col-span-12 md:col-span-8 md:col-start-2">
          <p className="text-[11px] tracking-[0.28em] text-terracotta mb-4">PET MEMORIAL · 它曾来过</p>
          <h1 className="font-display text-4xl leading-tight md:text-6xl">
            有些爱，<br className="hidden md:block" />
            值得被好好记得。
          </h1>
        </div>
        <div className="col-span-12 md:col-span-4 md:pb-2">
          <p className="text-sm leading-7 text-ink/60 max-w-sm">
            把它的照片、名字和那些说不完的话，安放在这里。随时回来看看，它一直都在。
          </p>
          <ArrowDownRight size={22} strokeWidth={1.5} className="mt-5 text-sage hidden md:block" />
        </div>
      </section>

      <div className="mt-14 md:mt-20">
        {status === 'loading' && <LoadingView />}
        {status === 'error' && <ErrorView message={error} onRetry={load} />}
        {status === 'ready' && pets.length === 0 && (
          <EmptyView onCreate={() => navigate('/new')} />
        )}
        {status === 'ready' && pets.length > 0 && (
          <>
            <div className="flex items-center justify-between mb-8">
              <p className="text-xs tracking-[0.2em] text-ink/45">共 {pets.length} 份档案</p>
              <button type="button" onClick={() => navigate('/new')} className="btn-quiet">
                <Plus size={15} strokeWidth={1.75} />
                新增档案
              </button>
            </div>
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-x-10 md:gap-y-14">
              {pets.map((pet, index) => <PetCard key={pet.id} pet={pet} index={index} />)}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
