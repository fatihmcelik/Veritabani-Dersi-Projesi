import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Lock, User, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [kullaniciAdi, setKullaniciAdi] = useState('');
  const [sifre, setSifre] = useState('');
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
      const msg = err.response?.data?.message || 'Kullanıcı adı veya şifre hatalı.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4.5rem)] flex items-center justify-center px-4 py-12 bg-ivory">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-cream overflow-hidden">
        <div className="bg-navy px-8 py-8 text-center">
          <div className="w-12 h-12 rounded-xl bg-gold/15 border border-gold/40 flex items-center justify-center mx-auto mb-3">
            <Building2 className="w-6 h-6 text-gold" />
          </div>
          <h1 className="text-2xl text-ivory font-semibold">Oturum Açın</h1>
          <p className="text-sm text-ivory/70 mt-1">
            Grand Horizon misafir ve personel girişi
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-navy/70 mb-1.5">
              Kullanıcı Adı
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-navy/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={kullaniciAdi}
                onChange={(e) => setKullaniciAdi(e.target.value)}
                placeholder="örn. admin veya misafir1"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-navy/15 bg-ivory/50 focus:bg-white focus:outline-none focus:border-gold text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-navy/70 mb-1.5">
              Şifre
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-navy/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={sifre}
                onChange={(e) => setSifre(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-navy/15 bg-ivory/50 focus:bg-white focus:outline-none focus:border-gold text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-navy text-ivory font-medium text-sm hover:bg-navy-light transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
          >
            {loading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
            {!loading && <ArrowRight className="w-4 h-4 text-gold" />}
          </button>

          <p className="text-center text-sm text-navy/70 pt-2">
            Henüz hesabınız yok mu?{' '}
            <Link to="/register" className="text-gold-dark font-semibold hover:underline">
              Misafir Kaydı Oluştur
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}