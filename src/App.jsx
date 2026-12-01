import { useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import AuthGuard from './components/AuthGuard.jsx'
import Notice from './components/Notice.jsx'
import { ensureAnonymousLogin } from './cloudbase/auth.js'
import PetListPage from './pages/PetListPage.jsx'
import PetDetailPage from './pages/PetDetailPage.jsx'
import PetNewPage from './pages/PetNewPage.jsx'
import PetEditPage from './pages/PetEditPage.jsx'
import TermsPage from './pages/TermsPage.jsx'
import PrivacyPage from './pages/PrivacyPage.jsx'
import ReportPage from './pages/ReportPage.jsx'
import AdminPage from './pages/AdminPage.jsx'

export default function App() {
  const [authState, setAuthState] = useState({ status: 'loading', error: null })

  useEffect(() => {
    let active = true
    ensureAnonymousLogin()
      .then(() => active && setAuthState({ status: 'ready', error: null }))
      .catch((error) => active && setAuthState({ status: 'error', error }))
    return () => { active = false }
  }, [])

  return (
    <Layout authState={authState}>
      {authState.status === 'error' && (
        <div className="mx-auto max-w-page px-6 pt-8">
          <Notice type="error">
            身份准备失败：{authState.error?.message || '请检查网络后重试'}
          </Notice>
        </div>
      )}
      <Routes>
        <Route path="/" element={<PetListPage authState={authState} />} />
        <Route path="/pet/:id" element={<PetDetailPage authState={authState} />} />
        <Route
          path="/new"
          element={<AuthGuard authState={authState}><PetNewPage /></AuthGuard>}
        />
        <Route
          path="/edit/:id"
          element={<AuthGuard authState={authState}><PetEditPage /></AuthGuard>}
        />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/report" element={<ReportPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}
