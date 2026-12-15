import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, KeyRound, Lock, ArrowRight, ArrowLeft, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';

const RESET_IMAGE =
  'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=80';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState(1);
  const [kimlik, setKimlik] = useState('');
  const [maskeliEposta, setMaskeliEposta] = useState('');
  const [kod, setKod] = useState('');
  const [yeniSifre, setYeniSifre] = useState('');
  const [yeniSifreTekrar, setYeniSifreTekrar] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleKodGonder = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/sifremi-unuttum', { kimlik: kimlik.trim() });
      setMaskeliEposta(data.maskeliEposta || '');
      toast.success(data.mesaj || 'Doğrulama kodu e-postanıza gönderildi.');
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Doğrulama kodu gönderilemedi.');
    } finally {
      setLoading(false);
    }
  };

  const handleSifreSifirla = async (e) => {
    e.preventDefault();
    if (yeniSifre !== yeniSifreTekrar) {
      toast.error('Yeni şifreler birbiriyle eşleşmiyor.');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post('/auth/sifre-sifirla', {
        kimlik: kimlik.trim(),
        kod: kod.trim(),
        yeniSifre,
      });
      toast.success(data.mesaj || 'Şifreniz güncellendi.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Şifre sıfırlama başarısız.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center px-4 py-12 bg-linen">
      <div className="w-full max-w-4xl bg-white rounded-[2rem] border border-hairline overflow-hidden grid grid-cols-1 md:grid-cols-12 shadow-xl shadow-pine/5">
        <div className="md:col-span-5 relative min-h-[220px] flex flex-col justify-between p-8 text-linen overflow-hidden">
          <img
            src={RESET_IMAGE}
            alt="FMÇ Suites"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-pine/90 via-pine/60 to-pine/30" />

          <div className="relative z-10">
            <span className="inline-block px-3.5 py-1.5 rounded-xl bg-terracotta font-serif font-semibold text-sm">
              FMÇ Suites
            </span>
          </div>

          <div className="relative z-10 mt-10">
            <h1 className="text-3xl font-semibold leading-tight">Hesap Güvenliği</h1>
            <p className="text-sm text-linen/80 mt-2.5 leading-relaxed">
              Kayıtlı e-posta adresinize gönderilen 6 haneli tek kullanımlık doğrulama koduyla yeni şifrenizi güvenle belirleyin.
            </p>
          </div>
        </div>

        <div className="md:col-span-7 p-8 sm:p-11">
          {step === 1 ? (
            <form onSubmit={handleKodGonder} className="space-y-5">
              <div>
                <span className="text-xs font-semibold uppercase tracking-widest text-terracotta">
                  Adım 1 / 2
                </span>
                <h2 className="text-2xl sm:text-3xl font-semibold text-pine mt-1">
                  Şifremi Unuttum
                </h2>
                <p className="text-sm text-sage mt-1.5">
                  Kullanıcı adınızı veya hesabınıza kayıtlı e-posta adresinizi girin.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-sage mb-1.5">
                  Kullanıcı Adı veya E-Posta
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-sage absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={kimlik}
                    onChange={(e) => setKimlik(e.target.value)}
                    placeholder="ornek@eposta.com veya kullanici_adi"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-hairline bg-linen/50 focus:bg-white focus:border-terracotta focus:outline-none text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-full bg-pine text-linen font-semibold text-sm hover:bg-terracotta transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer shadow-md"
              >
                {loading ? 'Gönderiliyor...' : 'Doğrulama Kodu Gönder'}
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>

              <div className="pt-2">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 text-sm text-sage hover:text-terracotta transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Giriş ekranına dön
                </Link>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSifreSifirla} className="space-y-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-widest text-terracotta">
                  Adım 2 / 2
                </span>
                <h2 className="text-2xl sm:text-3xl font-semibold text-pine mt-1">
                  Yeni Şifre Belirle
                </h2>
                <p className="text-xs text-sage mt-1.5">
                  <strong className="text-pine">{maskeliEposta || kimlik}</strong> adresine gönderilen 6 haneli kodu girin.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-sage mb-1">
                  6 Haneli Doğrulama Kodu
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-sage absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={kod}
                    onChange={(e) => setKod(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="123456"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-hairline bg-linen/50 focus:bg-white focus:border-terracotta focus:outline-none text-sm font-mono tracking-[0.3em]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-sage mb-1">Yeni Şifre</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-sage absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    minLength={4}
                    value={yeniSifre}
                    onChange={(e) => setYeniSifre(e.target.value)}
                    placeholder="En az 4 karakter"
                    className="w-full pl-11 pr-11 py-3 rounded-xl border border-hairline bg-linen/50 focus:bg-white focus:border-terracotta focus:outline-none text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((p) => !p)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sage hover:text-pine cursor-pointer"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-sage mb-1">
                  Yeni Şifre (Tekrar)
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-sage absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    minLength={4}
                    value={yeniSifreTekrar}
                    onChange={(e) => setYeniSifreTekrar(e.target.value)}
                    placeholder="Şifrenizi tekrar girin"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-hairline bg-linen/50 focus:bg-white focus:border-terracotta focus:outline-none text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-full bg-pine text-linen font-semibold text-sm hover:bg-terracotta transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer shadow-md"
              >
                <CheckCircle2 className="w-4 h-4" />
                {loading ? 'Güncelleniyor...' : 'Şifremi Güncelle'}
              </button>

              <div className="flex items-center justify-between pt-1 text-xs">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-sage hover:text-pine cursor-pointer"
                >
                  ← E-postayı değiştir
                </button>
                <button
                  type="button"
                  onClick={handleKodGonder}
                  disabled={loading}
                  className="text-terracotta font-semibold hover:underline cursor-pointer"
                >
                  Kodu Tekrar Gönder
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}