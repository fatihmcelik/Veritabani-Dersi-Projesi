import { useEffect, useRef, useState } from 'react';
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
  ChevronDown,
  User,
  History,
  KeyRound,
  Lock,
  Eye,
  EyeOff,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const ROL_ETIKET = {
  misafir: 'Misafir Hesabı',
  resepsiyon: 'Resepsiyon Yetkilisi',
  yonetici: 'Otel Yöneticisi',
};

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem('fmc_theme') === 'dark';
    } catch {
      return false;
    }
  });

  // Personel / Yönetici hızlı şifre değiştirme modalı
  const [passModalOpen, setPassModalOpen] = useState(false);
  const [passForm, setPassForm] = useState({ mevcutSifre: '', yeniSifre: '', yeniSifreTekrar: '' });
  const [showPass, setShowPass] = useState(false);
  const [passSaving, setPassSaving] = useState(false);

  const userMenuRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('fmc_theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    setUserMenuOpen(false);
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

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
    setUserMenuOpen(false);
    setMobileOpen(false);
    navigate('/');
  };

  const handleStaffPassSubmit = async (e) => {
    e.preventDefault();
    if (passForm.yeniSifre !== passForm.yeniSifreTekrar) {
      toast.error('Yeni şifreler birbiriyle eşleşmiyor.');
      return;
    }
    setPassSaving(true);
    try {
      const { data } = await api.post('/auth/sifre-degistir', {
        mevcutSifre: passForm.mevcutSifre,
        yeniSifre: passForm.yeniSifre,
      });
      toast.success(data.mesaj || 'Şifreniz güncellendi.');
      setPassModalOpen(false);
      setPassForm({ mevcutSifre: '', yeniSifre: '', yeniSifreTekrar: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Şifre güncellenemedi.');
    } finally {
      setPassSaving(false);
    }
  };

  const isHome = location.pathname === '/';

  const linkStyle = (path) =>
    location.pathname === path
      ? 'px-3.5 py-1.5 rounded-full bg-pine text-linen font-medium transition-all'
      : 'px-3.5 py-1.5 rounded-full text-pine/75 hover:text-pine hover:bg-stone/80 transition-all';

  return (
    <>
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
                /* Kullanıcı Açılır Menüsü */
                <div ref={userMenuRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setUserMenuOpen((prev) => !prev)}
                    className={`flex items-center gap-2.5 pl-2 pr-3.5 py-1.5 rounded-full bg-white border transition-all text-xs cursor-pointer ${
                      userMenuOpen
                        ? 'border-terracotta shadow-sm'
                        : 'border-hairline hover:border-terracotta/60'
                    }`}
                  >
                    <span className="w-7 h-7 rounded-full bg-pine text-linen font-semibold flex items-center justify-center uppercase">
                      {(user.adSoyad || user.kullaniciAdi || 'U')[0]}
                    </span>
                    <span className="font-semibold text-pine max-w-[140px] truncate">
                      {user.adSoyad || user.kullaniciAdi}
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-sage transition-transform duration-200 ${
                        userMenuOpen ? 'rotate-180 text-terracotta' : ''
                      }`}
                    />
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2.5 w-60 bg-white rounded-2xl border border-hairline shadow-xl shadow-pine/10 overflow-hidden animate-fade-up">
                      <div className="px-4 py-3.5 bg-linen/70 border-b border-hairline">
                        <p className="text-sm font-semibold text-pine truncate">
                          {user.adSoyad || user.kullaniciAdi}
                        </p>
                        <p className="text-[11px] text-sage mt-0.5">
                          @{user.kullaniciAdi} • {ROL_ETIKET[user.rol] || user.rol}
                        </p>
                      </div>

                      <div className="p-1.5 space-y-0.5 text-sm">
                        {user.rol === 'misafir' && (
                          <>
                            <Link
                              to="/hesabim?tab=profil"
                              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-pine hover:bg-linen transition-colors"
                            >
                              <User className="w-4 h-4 text-terracotta" />
                              Profil & Güvenlik
                            </Link>
                            <Link
                              to="/hesabim?tab=rezervasyonlar"
                              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-pine hover:bg-linen transition-colors"
                            >
                              <CalendarCheck className="w-4 h-4 text-sage" />
                              Rezervasyonlarım
                            </Link>
                            <Link
                              to="/hesabim?tab=konaklamalar"
                              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-pine hover:bg-linen transition-colors"
                            >
                              <History className="w-4 h-4 text-sage" />
                              Konaklama Geçmişim
                            </Link>
                          </>
                        )}

                        {(user.rol === 'resepsiyon' || user.rol === 'yonetici') && (
                          <>
                            <Link
                              to="/resepsiyon"
                              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-pine hover:bg-linen transition-colors"
                            >
                              <LayoutGrid className="w-4 h-4 text-sage" />
                              Resepsiyon Masası
                            </Link>
                            {user.rol === 'yonetici' && (
                              <Link
                                to="/yonetici"
                                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-pine hover:bg-linen transition-colors"
                              >
                                <BarChart3 className="w-4 h-4 text-sage" />
                                Yönetim Merkezi
                              </Link>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setUserMenuOpen(false);
                                setPassModalOpen(true);
                              }}
                              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-pine hover:bg-linen transition-colors text-left cursor-pointer"
                            >
                              <KeyRound className="w-4 h-4 text-terracotta" />
                              Şifre Değiştir
                            </button>
                          </>
                        )}
                      </div>

                      <div className="p-1.5 border-t border-hairline">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-rose-700 hover:bg-rose-50 transition-colors text-left cursor-pointer"
                        >
                          <LogOut className="w-4 h-4" />
                          Çıkış Yap
                        </button>
                      </div>
                    </div>
                  )}
                </div>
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
              <>
                <Link to="/hesabim?tab=rezervasyonlar" onClick={() => setMobileOpen(false)} className="block py-2 text-pine">
                  Rezervasyonlarım
                </Link>
                <Link to="/hesabim?tab=profil" onClick={() => setMobileOpen(false)} className="block py-2 text-pine">
                  Profil & Güvenlik
                </Link>
              </>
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
                  className="w-full py-2.5 rounded-full bg-stone text-rose-700 font-medium text-center"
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

      {/* PERSONEL / YÖNETİCİ HIZLI ŞİFRE DEĞİŞTİRME MODALI */}
      {passModalOpen && (
        <div className="fixed inset-0 z-50 bg-pine/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full border border-hairline shadow-2xl overflow-hidden animate-fade-up">
            <div className="bg-pine px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg text-linen font-semibold">Şifre Değiştir</h3>
                <p className="text-xs text-terracotta">@{user?.kullaniciAdi}</p>
              </div>
              <button
                onClick={() => setPassModalOpen(false)}
                className="text-linen/70 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleStaffPassSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-sage mb-1">Mevcut Şifre</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-sage absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    value={passForm.mevcutSifre}
                    onChange={(e) => setPassForm({ ...passForm, mevcutSifre: e.target.value })}
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-hairline bg-linen/50 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((p) => !p)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sage cursor-pointer"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-sage mb-1">Yeni Şifre</label>
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  minLength={4}
                  value={passForm.yeniSifre}
                  onChange={(e) => setPassForm({ ...passForm, yeniSifre: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-sage mb-1">Yeni Şifre (Tekrar)</label>
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  minLength={4}
                  value={passForm.yeniSifreTekrar}
                  onChange={(e) => setPassForm({ ...passForm, yeniSifreTekrar: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 text-sm"
                />
              </div>

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setPassModalOpen(false)}
                  className="flex-1 py-2.5 rounded-full border border-hairline text-sm font-medium cursor-pointer"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  disabled={passSaving}
                  className="flex-1 py-2.5 rounded-full bg-pine text-linen text-sm font-semibold hover:bg-terracotta transition-colors cursor-pointer disabled:opacity-60"
                >
                  {passSaving ? 'Güncelleniyor...' : 'Güncelle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}