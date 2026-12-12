import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import MisafirPanelPage from './pages/MisafirPanelPage';
import ResepsiyonPanelPage from './pages/ResepsiyonPanelPage';
import YoneticiPanelPage from './pages/YoneticiPanelPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="min-h-screen flex flex-col bg-ivory">
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3500,
              style: { background: '#132238', color: '#FAF8F5', fontSize: '14px' },
            }}
          />
          <Navbar />
          <div className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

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

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
          <Footer />
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}