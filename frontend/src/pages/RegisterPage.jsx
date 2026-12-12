import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const [form, setForm] = useState({
    kullaniciAdi: '',
    sifre: '',
    ad: '',
    soyad: '',
    tcPasaport: '',
    telefon: '',
    ePosta: '',
    dogumTarihi: '',
  });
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
      toast.success('Kaydınız oluşturuldu! Hoş geldiniz.');
      navigate('/');
    } catch (err) {
      const msg = err.response?.data?.message || 'Kayıt sırasında bir hata oluştu.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4.5rem)] flex items-center justify-center px-4 py-12 bg-ivory">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl border border-cream overflow-hidden">
        <div className="bg-navy px-8 py-7 text-center">
          <div className="w-12 h-12 rounded-xl bg-gold/15 border border-gold/40 flex items-center justify-center mx-auto mb-3">
            <UserPlus className="w-6 h-6 text-gold" />
          </div>
          <h1 className="text-2xl text-ivory font-semibold">Misafir Kaydı</h1>
          <p className="text-sm text-ivory/70 mt-1">
            Rezervasyon yapmak ve konaklamalarınızı takip etmek için üye olun
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-navy/70 mb-1">Ad</label>
              <input
                name="ad"
                required
                value={form.ad}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl border border-navy/15 bg-ivory/50 focus:bg-white focus:border-gold focus:outline-none text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-navy/70 mb-1">Soyad</label>
              <input
                name="soyad"
                required
                value={form.soyad}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl border border-navy/15 bg-ivory/50 focus:bg-white focus:border-gold focus:outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-navy/70 mb-1">Kullanıcı Adı</label>
              <input
                name="kullaniciAdi"
                required
                value={form.kullaniciAdi}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl border border-navy/15 bg-ivory/50 focus:bg-white focus:border-gold focus:outline-none text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-navy/70 mb-1">Şifre</label>
              <input
                type="password"
                name="sifre"
                required
                minLength={4}
                value={form.sifre}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl border border-navy/15 bg-ivory/50 focus:bg-white focus:border-gold focus:outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-navy/70 mb-1">TC Kimlik / Pasaport No</label>
              <input
                name="tcPasaport"
                required
                value={form.tcPasaport}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl border border-navy/15 bg-ivory/50 focus:bg-white focus:border-gold focus:outline-none text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-navy/70 mb-1">Doğum Tarihi</label>
              <input
                type="date"
                name="dogumTarihi"
                required
                value={form.dogumTarihi}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl border border-navy/15 bg-ivory/50 focus:bg-white focus:border-gold focus:outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-navy/70 mb-1">E-Posta</label>
              <input
                type="email"
                name="ePosta"
                required
                value={form.ePosta}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl border border-navy/15 bg-ivory/50 focus:bg-white focus:border-gold focus:outline-none text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-navy/70 mb-1">Telefon</label>
              <input
                name="telefon"
                required
                placeholder="05XX XXX XX XX"
                value={form.telefon}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl border border-navy/15 bg-ivory/50 focus:bg-white focus:border-gold focus:outline-none text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3 rounded-xl bg-navy text-ivory font-medium text-sm hover:bg-navy-light transition-colors disabled:opacity-60 cursor-pointer"
          >
            {loading ? 'Kayıt oluşturuluyor...' : 'Kayıt Ol ve Giriş Yap'}
          </button>

          <p className="text-center text-sm text-navy/70 pt-2">
            Zaten hesabınız var mı?{' '}
            <Link to="/login" className="text-gold-dark font-semibold hover:underline">
              Giriş Yap
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}