import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Building2,
  LogOut,
  User,
  Menu,
  X,
  CalendarCheck,
  LayoutDashboard,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const isActive = (path) =>
    location.pathname === path
      ? 'text-gold font-semibold'
      : 'text-ivory/85 hover:text-gold transition-colors';

  return (
    <nav className="sticky top-0 z-40 bg-navy/95 backdrop-blur-md border-b border-gold/20 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gold/15 border border-gold/40 flex items-center justify-center group-hover:bg-gold/25 transition-colors">
              <Building2 className="w-5 h-5 text-gold" />
            </div>
            <div>
              <span className="font-serif text-xl tracking-wide text-ivory block leading-none">
                Grand Horizon
              </span>
              <span className="text-[10px] uppercase tracking-[0.25em] text-gold/90">
                Boutique Hotel
              </span>
            </div>
          </Link>

          {/* Masaüstü Menü */}
          <div className="hidden md:flex items-center gap-7 text-sm">
            <Link to="/" className={isActive('/')}>
              Odalar & Rezervasyon
            </Link>

            {isAuthenticated && user.rol === 'misafir' && (
              <Link to="/hesabim" className={`flex items-center gap-1.5 ${isActive('/hesabim')}`}>
                <CalendarCheck className="w-4 h-4" />
                Rezervasyonlarım
              </Link>
            )}

            {isAuthenticated && (user.rol === 'resepsiyon' || user.rol === 'yonetici') && (
              <Link to="/resepsiyon" className={`flex items-center gap-1.5 ${isActive('/resepsiyon')}`}>
                <LayoutDashboard className="w-4 h-4" />
                Resepsiyon Paneli
              </Link>
            )}

            {isAuthenticated && user.rol === 'yonetici' && (
              <Link to="/yonetici" className={`flex items-center gap-1.5 ${isActive('/yonetici')}`}>
                <ShieldCheck className="w-4 h-4" />
                Yönetici Paneli
              </Link>
            )}
          </div>

          {/* Sağ Kullanıcı Alanı */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-navy-light border border-gold/25 text-xs text-ivory">
                  <User className="w-3.5 h-3.5 text-gold" />
                  <span className="font-medium">{user.adSoyad || user.kullaniciAdi}</span>
                  <span className="px-2 py-0.5 rounded-full bg-gold/20 text-gold uppercase text-[10px] tracking-wider">
                    {user.rol}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium text-ivory/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Çıkış
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-ivory hover:text-gold transition-colors"
                >
                  Giriş Yap
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-lg text-sm font-medium bg-gold text-navy hover:bg-gold-dark hover:text-white transition-colors shadow-sm"
                >
                  Kayıt Ol
                </Link>
              </>
            )}
          </div>

          {/* Mobil Menü Butonu */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-lg text-ivory hover:bg-white/10"
            aria-label="Menü"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobil Açılır Menü */}
      {mobileOpen && (
        <div className="md:hidden bg-navy-light border-t border-gold/20 px-4 py-4 space-y-3 text-sm">
          <Link to="/" onClick={() => setMobileOpen(false)} className="block text-ivory py-1.5">
            Odalar & Rezervasyon
          </Link>
          {isAuthenticated && user.rol === 'misafir' && (
            <Link to="/hesabim" onClick={() => setMobileOpen(false)} className="block text-ivory py-1.5">
              Rezervasyonlarım
            </Link>
          )}
          {isAuthenticated && (user.rol === 'resepsiyon' || user.rol === 'yonetici') && (
            <Link to="/resepsiyon" onClick={() => setMobileOpen(false)} className="block text-ivory py-1.5">
              Resepsiyon Paneli
            </Link>
          )}
          {isAuthenticated && user.rol === 'yonetici' && (
            <Link to="/yonetici" onClick={() => setMobileOpen(false)} className="block text-ivory py-1.5">
              Yönetici Paneli
            </Link>
          )}

          <div className="pt-3 border-t border-white/10 flex flex-col gap-2">
            {isAuthenticated ? (
              <>
                <div className="text-xs text-gold">
                  {user.adSoyad || user.kullaniciAdi} ({user.rol})
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full py-2 rounded-lg bg-white/10 text-ivory text-left px-3"
                >
                  Çıkış Yap
                </button>
              </>
            ) : (
              <div className="flex gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2 rounded-lg border border-gold/40 text-ivory"
                >
                  Giriş Yap
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2 rounded-lg bg-gold text-navy font-medium"
                >
                  Kayıt Ol
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}