import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const REGISTER_IMAGE =
  'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1000&q=80';

export default function RegisterPage() {
  const [form, setForm] = useState({
    kullaniciAdi: '',
    sifre: '',
    ad: '',
    soyad: '',
    tcPasaport: '',
    telefon: '',
    eposta: '',
    dogumTarihi: '',
  });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form);
      toast.success('FMÇ Suites üyeliğiniz oluşturuldu.');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Kayıt sırasında bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center px-4 py-12 bg-linen">
      <div className="w-full max-w-5xl bg-white rounded-[2rem] border border-hairline overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-xl shadow-pine/5">
        <div className="lg:col-span-4 relative min-h-[220px] flex flex-col justify-between p-8 text-linen overflow-hidden">
          <img
            src={REGISTER_IMAGE}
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
            <h1 className="text-3xl font-semibold leading-tight">Ayrıcalıklı dünyamıza katılın.</h1>
            <p className="text-sm text-linen/80 mt-2.5 leading-relaxed">
              Dakikalar içinde üye olun, ön ödemesiz rezervasyon yapın ve konaklamalarınızı kolayca takip edin.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="lg:col-span-8 p-8 sm:p-10 space-y-5">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-terracotta">
              Misafir Üyeliği
            </span>
            <h2 className="text-2xl sm:text-3xl font-semibold text-pine mt-1">Hesap Oluştur</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-sage mb-1">Ad</label>
              <input
                name="ad"
                required
                value={form.ad}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 focus:bg-white focus:border-terracotta focus:outline-none text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-sage mb-1">Soyad</label>
              <input
                name="soyad"
                required
                value={form.soyad}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 focus:bg-white focus:border-terracotta focus:outline-none text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-sage mb-1">Kullanıcı Adı</label>
              <input
                name="kullaniciAdi"
                required
                value={form.kullaniciAdi}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 focus:bg-white focus:border-terracotta focus:outline-none text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-sage mb-1">Şifre</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  name="sifre"
                  required
                  minLength={4}
                  value={form.sifre}
                  onChange={handleChange}
                  className="w-full pl-4 pr-11 py-2.5 rounded-xl border border-hairline bg-linen/50 focus:bg-white focus:border-terracotta focus:outline-none text-sm"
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
            <div>
              <label className="block text-xs font-medium text-sage mb-1">TC Kimlik / Pasaport</label>
              <input
                name="tcPasaport"
                required
                value={form.tcPasaport}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 focus:bg-white focus:border-terracotta focus:outline-none text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-sage mb-1">Doğum Tarihi</label>
              <input
                type="date"
                name="dogumTarihi"
                required
                value={form.dogumTarihi}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 focus:bg-white focus:border-terracotta focus:outline-none text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-sage mb-1">E-Posta</label>
              <input
                type="email"
                name="eposta"
                required
                value={form.eposta}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 focus:bg-white focus:border-terracotta focus:outline-none text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-sage mb-1">Telefon</label>
              <input
                name="telefon"
                required
                placeholder="05XX XXX XX XX"
                value={form.telefon}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 focus:bg-white focus:border-terracotta focus:outline-none text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-full bg-pine text-linen font-semibold text-sm hover:bg-terracotta transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer shadow-md"
          >
            {loading ? 'Oluşturuluyor...' : 'Üyeliği Tamamla'}
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>

          <p className="text-sm text-sage">
            Zaten hesabınız var mı?{' '}
            <Link to="/login" className="text-terracotta font-semibold hover:underline">
              Giriş Yap
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}