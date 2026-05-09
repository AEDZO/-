import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { LlmSettingsProvider } from './contexts/LlmSettingsContext'
import { LlmFetchEnvWarn } from './components/LlmFetchEnvWarn'
import { AppShell } from './components/AppShell'
import { ProtectedRoute } from './components/ProtectedRoute'
import { Login } from './pages/Login'
import { BrowseHome } from './pages/BrowseHome'
import { SubCategoryPage } from './pages/SubCategoryPage'
import { PlantListPage } from './pages/PlantListPage'
import { PlantDetailPage } from './pages/PlantDetailPage'

/** GitHub Pages 子路径等：与 vite.config `base` / `VITE_BASE` 一致 */
const routerBasename =
  import.meta.env.BASE_URL === '/' ? undefined : import.meta.env.BASE_URL.replace(/\/$/, '')

function App() {
  return (
    <AuthProvider>
      <LlmSettingsProvider>
        <LlmFetchEnvWarn />
        <BrowserRouter basename={routerBasename}>
          <Routes>
            <Route path="/" element={<Login />} />
            <Route element={<ProtectedRoute />}>
              <Route element={<AppShell />}>
                <Route path="/browse" element={<BrowseHome />} />
                <Route path="/browse/:categoryId" element={<SubCategoryPage />} />
                <Route path="/browse/:categoryId/:subId" element={<PlantListPage />} />
                <Route path="/browse/:categoryId/:subId/:plantId" element={<PlantDetailPage />} />
              </Route>
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </LlmSettingsProvider>
    </AuthProvider>
  )
}

export default App
