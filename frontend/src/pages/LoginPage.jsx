import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, User, ArrowRight, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const LOGIN_IMAGE =
  'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=80';

export default function LoginPage() {
  const [kullaniciAdi, setKullaniciAdi] = useState('');
  const [sifre, setSifre] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(kullaniciAdi.trim(), sifre);
      toast.success(`Hoş geldiniz, ${user.adSoyad || user.kullaniciAdi}`);
      if (user.rol === 'yonetici') navigate('/yonetici');
      else if (user.rol === 'resepsiyon') navigate('/resepsiyon');
      else navigate('/hesabim');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Kullanıcı adı veya şifre hatalı.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center px-4 py-12 bg-linen">
      <div className="w-full max-w-4xl bg-white rounded-[2rem] border border-hairline overflow-hidden grid grid-cols-1 md:grid-cols-12 shadow-xl shadow-pine/5">
        <div className="md:col-span-5 relative min-h-[240px] flex flex-col justify-between p-8 text-linen overflow-hidden">
          <img
            src={LOGIN_IMAGE}
            alt="FMÇ Suites"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-pine/90 via-pine/55 to-pine/30" />

          <div className="relative z-10">
            <span className="inline-block px-3.5 py-1.5 rounded-xl bg-terracotta font-serif font-semibold text-sm">
              FMÇ Suites
            </span>
          </div>

          <div className="relative z-10 mt-10">
            <h1 className="text-3xl font-semibold leading-tight">Tekrar hoş geldiniz.</h1>
            <p className="text-sm text-linen/80 mt-2.5 leading-relaxed">
              Rezervasyonlarınızı yönetin, geçmiş konaklamalarınıza ulaşın ve size özel ayrıcalıklardan yararlanın.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="md:col-span-7 p-8 sm:p-11 space-y-5">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-terracotta">
              Hesabım
            </span>
            <h2 className="text-2xl sm:text-3xl font-semibold text-pine mt-1">Giriş Yap</h2>
          </div>

          <div>
            <label className="block text-xs font-medium text-sage mb-1.5">Kullanıcı Adı</label>
            <div className="relative">
              <User className="w-4 h-4 text-sage absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={kullaniciAdi}
                onChange={(e) => setKullaniciAdi(e.target.value)}
                placeholder="Kullanıcı adınızı girin"
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-hairline bg-linen/50 focus:bg-white focus:border-terracotta focus:outline-none text-sm"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-medium text-sage">Şifre</label>
              <Link
                to="/sifremi-unuttum"
                className="text-xs font-semibold text-terracotta hover:underline"
              >
                Şifremi Unuttum?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-sage absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type={showPass ? 'text' : 'password'}
                required
                value={sifre}
                onChange={(e) => setSifre(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-11 pr-11 py-3 rounded-xl border border-hairline bg-linen/50 focus:bg-white focus:border-terracotta focus:outline-none text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPass((p) => !p)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sage hover:text-pine cursor-pointer"
                aria-label="Şifreyi göster veya gizle"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-full bg-pine text-linen font-semibold text-sm hover:bg-terracotta transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer shadow-md"
          >
            {loading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>

          <p className="text-sm text-sage pt-2">
            Henüz üye değil misiniz?{' '}
            <Link to="/register" className="text-terracotta font-semibold hover:underline">
              Hemen Kayıt Olun
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}