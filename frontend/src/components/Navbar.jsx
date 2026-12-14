import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  LogOut,
  Menu,
  X,
  CalendarCheck,
  LayoutGrid,
  BarChart3,
  ArrowUpRight,
  Sun,
  Moon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem('fmc_theme') === 'dark';
    } catch {
      return false;
    }
  });

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('fmc_theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 18);
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.min(100, (y / docHeight) * 100) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const isHome = location.pathname === '/';

  const linkStyle = (path) =>
    location.pathname === path
      ? 'px-3.5 py-1.5 rounded-full bg-pine text-linen font-medium transition-all'
      : 'px-3.5 py-1.5 rounded-full text-pine/75 hover:text-pine hover:bg-stone/80 transition-all';

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-white/85 backdrop-blur-xl shadow-sm border-b border-hairline/80'
          : 'bg-linen/80 backdrop-blur-md border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-11 h-11 rounded-2xl bg-pine text-linen flex items-center justify-center font-serif font-semibold text-base tracking-tight shadow-sm group-hover:bg-terracotta group-hover:rotate-3 transition-all duration-300">
              FMÇ
            </div>
            <div className="leading-tight">
              <span className="font-serif text-xl font-semibold text-pine block">
                FMÇ Suites
              </span>
              <span className="text-[10px] uppercase tracking-[0.26em] text-sage font-medium">
                Boutique Hotel
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1.5 text-sm">
            <Link to="/" className={linkStyle('/')}>
              Odalar
            </Link>

            {isHome && (
              <>
                <a
                  href="#planlayici"
                  className="px-3.5 py-1.5 rounded-full text-pine/75 hover:text-pine hover:bg-stone/80 transition-all"
                >
                  Deneyimler
                </a>
                <a
                  href="#hakkimizda"
                  className="px-3.5 py-1.5 rounded-full text-pine/75 hover:text-pine hover:bg-stone/80 transition-all"
                >
                  Hakkımızda
                </a>
                <a
                  href="#yorumlar"
                  className="px-3.5 py-1.5 rounded-full text-pine/75 hover:text-pine hover:bg-stone/80 transition-all"
                >
                  Yorumlar
                </a>
                <a
                  href="#sss"
                  className="px-3.5 py-1.5 rounded-full text-pine/75 hover:text-pine hover:bg-stone/80 transition-all"
                >
                  SSS
                </a>
              </>
            )}

            {isAuthenticated && user.rol === 'misafir' && (
              <Link to="/hesabim" className={`flex items-center gap-1.5 ${linkStyle('/hesabim')}`}>
                <CalendarCheck className="w-4 h-4" />
                Rezervasyonlarım
              </Link>
            )}

            {isAuthenticated && (user.rol === 'resepsiyon' || user.rol === 'yonetici') && (
              <Link to="/resepsiyon" className={`flex items-center gap-1.5 ${linkStyle('/resepsiyon')}`}>
                <LayoutGrid className="w-4 h-4" />
                Resepsiyon
              </Link>
            )}

            {isAuthenticated && user.rol === 'yonetici' && (
              <Link to="/yonetici" className={`flex items-center gap-1.5 ${linkStyle('/yonetici')}`}>
                <BarChart3 className="w-4 h-4" />
                Yönetim
              </Link>
            )}
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            {/* Karanlık / Aydınlık Mod Anahtarı */}
            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              className="w-10 h-10 rounded-full bg-white border border-hairline flex items-center justify-center text-pine hover:border-terracotta hover:text-terracotta transition-all cursor-pointer"
              title={darkMode ? 'Aydınlık Moda Geç' : 'Karanlık Moda Geç'}
              aria-label="Tema değiştir"
            >
              {darkMode ? <Sun className="w-4 h-4 text-terracotta" /> : <Moon className="w-4 h-4" />}
            </button>

            {isAuthenticated ? (
              <>
                <div className="flex items-center gap-2.5 pl-2 pr-3.5 py-1.5 rounded-full bg-white border border-hairline shadow-xs text-xs">
                  <span className="w-6 h-6 rounded-full bg-terracotta/15 text-terracotta font-semibold flex items-center justify-center uppercase">
                    {(user.adSoyad || user.kullaniciAdi || 'U')[0]}
                  </span>
                  <span className="font-semibold text-pine">
                    {user.adSoyad || user.kullaniciAdi}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium text-sage hover:text-pine hover:bg-stone transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Çıkış
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-pine/80 hover:text-terracotta transition-colors"
                >
                  Giriş Yap
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-semibold bg-pine text-linen hover:bg-terracotta shadow-sm hover:shadow-md transition-all duration-300"
                >
                  Üye Ol
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>

          <div className="md:hidden flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              className="p-2.5 rounded-full border border-hairline text-pine bg-white"
              aria-label="Tema değiştir"
            >
              {darkMode ? <Sun className="w-4 h-4 text-terracotta" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2.5 rounded-full border border-hairline text-pine bg-white"
              aria-label="Menü"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* İnce Kaydırma İlerleme Çubuğu */}
      <div className="h-[2px] w-full bg-transparent overflow-hidden">
        <div
          className="h-full bg-terracotta transition-all duration-150"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-hairline px-5 py-5 space-y-2 text-sm shadow-lg">
          <Link to="/" onClick={() => setMobileOpen(false)} className="block py-2 font-medium text-pine">
            Odalar
          </Link>
          {isHome && (
            <>
              <a href="#yorumlar" onClick={() => setMobileOpen(false)} className="block py-2 text-pine">
                Yorumlar
              </a>
              <a href="#hakkimizda" onClick={() => setMobileOpen(false)} className="block py-2 text-pine">
                Hakkımızda
              </a>
            </>
          )}
          {isAuthenticated && user.rol === 'misafir' && (
            <Link to="/hesabim" onClick={() => setMobileOpen(false)} className="block py-2 text-pine">
              Rezervasyonlarım
            </Link>
          )}
          {isAuthenticated && (user.rol === 'resepsiyon' || user.rol === 'yonetici') && (
            <Link to="/resepsiyon" onClick={() => setMobileOpen(false)} className="block py-2 text-pine">
              Resepsiyon
            </Link>
          )}
          {isAuthenticated && user.rol === 'yonetici' && (
            <Link to="/yonetici" onClick={() => setMobileOpen(false)} className="block py-2 text-pine">
              Yönetim
            </Link>
          )}

          <div className="pt-3 border-t border-hairline flex flex-col gap-2">
            {isAuthenticated ? (
              <button
                onClick={handleLogout}
                className="w-full py-2.5 rounded-full bg-stone text-pine font-medium text-center"
              >
                Çıkış Yap ({user.adSoyad || user.kullaniciAdi})
              </button>
            ) : (
              <div className="flex gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-full border border-hairline text-pine font-medium"
                >
                  Giriş Yap
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-full bg-pine text-linen font-medium"
                >
                  Üye Ol
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}