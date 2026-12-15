import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import MisafirPanelPage from './pages/MisafirPanelPage';
import ResepsiyonPanelPage from './pages/ResepsiyonPanelPage';
import YoneticiPanelPage from './pages/YoneticiPanelPage';

function NotFoundPage() {
  return (
    <div className="min-h-[65vh] flex items-center justify-center px-4 bg-linen">
      <div className="text-center max-w-md space-y-4">
        <span className="font-mono text-xs uppercase tracking-widest text-terracotta font-semibold">
          Hata 404
        </span>
        <h1 className="text-4xl font-semibold text-pine">Aradığınız sayfa bulunamadı</h1>
        <p className="text-sm text-sage">
          Bağlantı değişmiş veya kaldırılmış olabilir. Ana sayfaya dönerek odalarımızı keşfedebilirsiniz.
        </p>
        <Link
          to="/"
          className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-pine text-linen text-sm font-semibold hover:bg-terracotta transition-colors"
        >
          Ana Sayfaya Dön
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="min-h-screen flex flex-col bg-linen">
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3500,
              style: {
                background: '#11241E',
                color: '#FAF8F4',
                fontSize: '14px',
                borderRadius: '14px',
              },
            }}
          />
          <Navbar />
          <div className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/sifremi-unuttum" element={<ForgotPasswordPage />} />

              <Route
                path="/hesabim"
                element={
                  <ProtectedRoute allowedRoles={['misafir']}>
                    <MisafirPanelPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/resepsiyon"
                element={
                  <ProtectedRoute allowedRoles={['resepsiyon', 'yonetici']}>
                    <ResepsiyonPanelPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/yonetici"
                element={
                  <ProtectedRoute allowedRoles={['yonetici']}>
                    <YoneticiPanelPage />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </div>
          <Footer />
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}