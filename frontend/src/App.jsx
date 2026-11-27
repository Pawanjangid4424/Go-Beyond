import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { SavedProvider } from './context/SavedContext'
import Layout from './components/layout/Layout'
import ProtectedAdminRoute from './components/admin/ProtectedAdminRoute'
import HomePage from './pages/HomePage'
import ExploreCitiesPage from './pages/ExploreCitiesPage'
import AllDestinationsPage from './pages/AllDestinationsPage'
import CategoryResultsPage from './pages/CategoryResultsPage'
import DestinationDetailsPage from './pages/DestinationDetailsPage'
import AboutPage from './pages/AboutPage'
import ContactPage from './pages/ContactPage'
import AdminLoginPage from './pages/AdminLoginPage'
import AdminDashboardPage from './pages/AdminDashboardPage'

function NotFoundPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-28 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#B86A3C]">
        Off the Map
      </p>
      <h1 className="mt-2 font-serif-editorial text-5xl font-semibold text-[#1C1F1D]">
        Page Not Found
      </h1>
      <p className="mt-3 text-base text-[#555C57]">
        Even the best wanderers take a wrong turn sometimes. Let’s get you back to our city trails.
      </p>
      <Link
        to="/"
        className="mt-7 inline-flex items-center rounded-full bg-[#1B3B2B] px-7 py-3 text-sm font-semibold text-[#FAF8F4]"
      >
        Return Home
      </Link>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SavedProvider>
          <Routes>
            {/* Dedicated Protected Admin Workspace (Sidebar + Top Nav) */}
            <Route
              path="/admin"
              element={
                <ProtectedAdminRoute>
                  <AdminDashboardPage />
                </ProtectedAdminRoute>
              }
            />

            {/* Public Site + Curator Login */}
            <Route
              path="/*"
              element={
                <Layout>
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/explore" element={<ExploreCitiesPage />} />
                    <Route path="/explore/:citySlug" element={<ExploreCitiesPage />} />
                    <Route path="/destinations" element={<AllDestinationsPage />} />
                    <Route path="/categories" element={<CategoryResultsPage />} />
                    <Route path="/category/:categorySlug" element={<CategoryResultsPage />} />
                    <Route path="/destination/:slug" element={<DestinationDetailsPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/admin/login" element={<AdminLoginPage />} />
                    <Route path="*" element={<NotFoundPage />} />
                  </Routes>
                </Layout>
              }
            />
          </Routes>
        </SavedProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
