import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CalendarCheck,
  History,
  BedDouble,
  XCircle,
  User,
  CreditCard,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Sparkles,
  Star,
  X,
  Lock,
  Save,
  Eye,
  EyeOff,
  ShieldCheck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Pagination from '../components/Pagination';

const DURUM_STIL = {
  beklemede: { badge: 'bg-amber-100 text-amber-800 border-amber-200', label: 'Onay Bekliyor', step: 1 },
  onayli: { badge: 'bg-emerald-100 text-emerald-800 border-emerald-200', label: 'Onaylandı', step: 2 },
  tamamlandi: { badge: 'bg-stone text-pine border-hairline', label: 'Tamamlandı', step: 3 },
  iptal: { badge: 'bg-rose-100 text-rose-800 border-rose-200', label: 'İptal Edildi', step: 0 },
};

const VALID_TABS = ['rezervasyonlar', 'konaklamalar', 'profil'];
const PAGE_SIZE = 8;

export default function MisafirPanelPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlTab = searchParams.get('tab');
  const tab = VALID_TABS.includes(urlTab) ? urlTab : 'rezervasyonlar';

  const setTab = (nextTab) => {
    setSearchParams({ tab: nextTab });
  };

  const [rezervasyonlar, setRezervasyonlar] = useState([]);
  const [konaklamalar, setKonaklamalar] = useState([]);
  const [degerlendirmeler, setDegerlendirmeler] = useState([]);
  const [profil, setProfil] = useState(null);
  const [loading, setLoading] = useState(true);

  const [rezPage, setRezPage] = useState(1);
  const [konPage, setKonPage] = useState(1);

  const [profilForm, setProfilForm] = useState({
    ad: '',
    soyad: '',
    telefon: '',
    eposta: '',
    dogumTarihi: '',
  });
  const [profilSaving, setProfilSaving] = useState(false);

  const [sifreForm, setSifreForm] = useState({
    mevcutSifre: '',
    yeniSifre: '',
    yeniSifreTekrar: '',
  });
  const [showPass, setShowPass] = useState(false);
  const [sifreSaving, setSifreSaving] = useState(false);

  const [puanKonaklama, setPuanKonaklama] = useState(null);
  const [puan, setPuan] = useState(5);
  const [yorum, setYorum] = useState('');
  const [puanSubmitting, setPuanSubmitting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [rezRes, konRes, profilRes, degRes] = await Promise.all([
        api.get('/rezervasyonlar'),
        api.get('/konaklamalar/benim'),
        api.get('/misafirler/profilim'),
        api.get('/degerlendirmeler/benim').catch(() => ({ data: [] })),
      ]);
      const p = profilRes.data || null;
      setRezervasyonlar((rezRes.data || []).sort((a, b) => b.id - a.id));
      setKonaklamalar((konRes.data || []).sort((a, b) => b.id - a.id));
      setProfil(p);
      setDegerlendirmeler(degRes.data || []);

      if (p) {
        setProfilForm({
          ad: p.ad || '',
          soyad: p.soyad || '',
          telefon: p.telefon || '',
          eposta: p.eposta || p.ePosta || '',
          dogumTarihi: p.dogumTarihi || '',
        });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Hesap bilgileri yüklenemedi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm(`#${id} numaralı rezervasyonunuzu iptal etmek istediğinize emin misiniz?`)) {
      return;
    }
    try {
      await api.patch(`/rezervasyonlar/${id}/durum`, null, { params: { durum: 'iptal' } });
      toast.success(`#${id} numaralı rezervasyon iptal edildi.`);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'İptal işlemi başarısız.');
    }
  };

  const handlePuanSubmit = async (e) => {
    e.preventDefault();
    setPuanSubmitting(true);
    try {
      await api.post('/degerlendirmeler', {
        konaklamaId: puanKonaklama.id,
        puan,
        yorum,
      });
      toast.success('Değerlendirmeniz için teşekkür ederiz!');
      setPuanKonaklama(null);
      setPuan(5);
      setYorum('');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Değerlendirme kaydedilemedi.');
    } finally {
      setPuanSubmitting(false);
    }
  };

  const handleProfilSubmit = async (e) => {
    e.preventDefault();
    setProfilSaving(true);
    try {
      const { data } = await api.put('/misafirler/profilim', profilForm);
      setProfil(data);
      toast.success('Profil bilgileriniz güncellendi.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Profil güncellenemedi.');
    } finally {
      setProfilSaving(false);
    }
  };

  const handleSifreSubmit = async (e) => {
    e.preventDefault();
    if (sifreForm.yeniSifre !== sifreForm.yeniSifreTekrar) {
      toast.error('Yeni şifreler birbiriyle eşleşmiyor.');
      return;
    }
    setSifreSaving(true);
    try {
      const { data } = await api.post('/auth/sifre-degistir', {
        mevcutSifre: sifreForm.mevcutSifre,
        yeniSifre: sifreForm.yeniSifre,
      });
      toast.success(data.mesaj || 'Şifreniz başarıyla değiştirildi.');
      setSifreForm({ mevcutSifre: '', yeniSifre: '', yeniSifreTekrar: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Şifre değiştirilemedi.');
    } finally {
      setSifreSaving(false);
    }
  };

  const getKonaklamaPuani = (konaklamaId) =>
    degerlendirmeler.find((d) => d.konaklama?.id === konaklamaId);

  const aktifRezSayisi = rezervasyonlar.filter(
    (r) => r.durum === 'beklemede' || r.durum === 'onayli'
  ).length;
  const tamamlananKonaklama = konaklamalar.filter((k) => k.gercekCikisZamani).length;

  const pagedRezervasyonlar = rezervasyonlar.slice((rezPage - 1) * PAGE_SIZE, rezPage * PAGE_SIZE);
  const pagedKonaklamalar = konaklamalar.slice((konPage - 1) * PAGE_SIZE, konPage * PAGE_SIZE);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Üst Karşılama Banner'ı */}
      <div className="relative bg-pine text-linen rounded-[2rem] p-7 sm:p-9 overflow-hidden shadow-xl shadow-pine/10">
        <div className="pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full bg-terracotta/25 blur-3xl" />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-terracotta">
              <Sparkles className="w-3.5 h-3.5" />
              Misafir Hesabı
            </span>
            <h1 className="text-3xl sm:text-4xl font-semibold mt-1">
              Hoş geldiniz,{' '}
              {profil ? `${profil.ad} ${profil.soyad}` : user?.adSoyad || user?.kullaniciAdi}
            </h1>
            <p className="text-sm text-linen/75 mt-1.5">
              Yaklaşan rezervasyonlarınızı yönetebilir, tamamlanan konaklamalarınızı puanlayabilir ve profilinizi güncelleyebilirsiniz.
            </p>
          </div>

          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-terracotta text-linen text-sm font-semibold hover:bg-terracotta-dark transition-colors shrink-0 shadow-md"
          >
            Yeni Rezervasyon Yap
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="relative grid grid-cols-3 gap-3 sm:gap-5 mt-7 pt-6 border-t border-linen/15">
          <div>
            <span className="text-xs text-linen/65 block">Aktif Rezervasyon</span>
            <span className="font-serif text-2xl sm:text-3xl font-bold">{aktifRezSayisi}</span>
          </div>
          <div>
            <span className="text-xs text-linen/65 block">Toplam Rezervasyon</span>
            <span className="font-serif text-2xl sm:text-3xl font-bold">{rezervasyonlar.length}</span>
          </div>
          <div>
            <span className="text-xs text-linen/65 block">Tamamlanan Konaklama</span>
            <span className="font-serif text-2xl sm:text-3xl font-bold">{tamamlananKonaklama}</span>
          </div>
        </div>
      </div>

      {/* Sekmeler */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'rezervasyonlar', label: `Rezervasyonlarım (${rezervasyonlar.length})`, icon: CalendarCheck },
          { id: 'konaklamalar', label: `Konaklama Geçmişim (${konaklamalar.length})`, icon: History },
          { id: 'profil', label: 'Profil & Güvenlik', icon: User },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-all cursor-pointer ${
                active
                  ? 'bg-pine text-linen shadow-sm'
                  : 'bg-white text-pine/75 border border-hairline hover:border-terracotta'
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? 'text-terracotta' : 'text-sage'}`} />
              {item.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 rounded-3xl bg-stone animate-pulse" />
          ))}
        </div>
      ) : tab === 'rezervasyonlar' ? (
        rezervasyonlar.length === 0 ? (
          <div className="bg-white rounded-3xl border border-hairline p-14 text-center space-y-4">
            <BedDouble className="w-10 h-10 text-terracotta mx-auto" />
            <h3 className="text-2xl font-semibold text-pine">Henüz rezervasyonunuz yok</h3>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-pine text-linen text-sm font-semibold hover:bg-terracotta transition-colors"
            >
              Odaları Keşfet
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {pagedRezervasyonlar.map((rez) => {
              const meta = DURUM_STIL[rez.durum] || DURUM_STIL.beklemede;
              const isCanceled = rez.durum === 'iptal';
              return (
                <div
                  key={rez.id}
                  className="bg-white rounded-3xl border border-hairline p-6 shadow-xs space-y-5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-linen border border-hairline flex items-center justify-center shrink-0">
                        <BedDouble className="w-6 h-6 text-terracotta" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <h3 className="text-xl font-semibold text-pine">
                            {rez.oda?.odaTipi?.tipAdi} — Oda #{rez.oda?.odaNumarasi}
                          </h3>
                          <span
                            className={`px-3 py-0.5 rounded-full text-xs font-semibold border ${meta.badge}`}
                          >
                            {meta.label}
                          </span>
                        </div>
                        <p className="text-sm text-sage mt-1">
                          {rez.girisTarihi} → {rez.cikisTarihi} • {rez.kisiSayisi} Misafir • Kod #{rez.id}
                        </p>
                      </div>
                    </div>

                    {(rez.durum === 'beklemede' || rez.durum === 'onayli') && (
                      <button
                        onClick={() => handleCancel(rez.id)}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50 transition-colors cursor-pointer"
                      >
                        <XCircle className="w-4 h-4" />
                        İptal Et
                      </button>
                    )}
                  </div>

                  {!isCanceled && (
                    <div className="pt-4 border-t border-hairline/70 grid grid-cols-3 gap-2 text-xs">
                      {[
                        { step: 1, label: 'Talep Alındı' },
                        { step: 2, label: 'Otel Onayladı' },
                        { step: 3, label: 'Konaklama Tamamlandı' },
                      ].map((s) => {
                        const done = meta.step >= s.step;
                        return (
                          <div key={s.step} className="flex items-center gap-2">
                            <span
                              className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                                done ? 'bg-pine text-linen' : 'bg-stone text-sage'
                              }`}
                            >
                              {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3 h-3" />}
                            </span>
                            <span className={done ? 'font-medium text-pine' : 'text-sage'}>
                              {s.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}

            <div className="bg-white rounded-2xl border border-hairline overflow-hidden">
              <Pagination
                currentPage={rezPage}
                totalItems={rezervasyonlar.length}
                pageSize={PAGE_SIZE}
                onPageChange={setRezPage}
              />
            </div>
          </div>
        )
      ) : tab === 'konaklamalar' ? (
        konaklamalar.length === 0 ? (
          <div className="bg-white rounded-3xl border border-hairline p-12 text-center text-sage">
            Henüz kayıtlı bir konaklama geçmişiniz bulunmuyor.
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-hairline overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-linen text-sage text-xs uppercase border-b border-hairline">
                  <tr>
                    <th className="px-6 py-4">Konaklama</th>
                    <th className="px-6 py-4">Oda</th>
                    <th className="px-6 py-4">Giriş Zamanı</th>
                    <th className="px-6 py-4">Çıkış Zamanı</th>
                    <th className="px-6 py-4 text-right">Değerlendirme</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {pagedKonaklamalar.map((k) => {
                    const mevcutPuan = getKonaklamaPuani(k.id);
                    return (
                      <tr key={k.id} className="hover:bg-linen/50 transition-colors">
                        <td className="px-6 py-4 font-semibold text-pine">#{k.id}</td>
                        <td className="px-6 py-4">
                          <span className="font-medium text-pine">
                            Oda {k.rezervasyon?.oda?.odaNumarasi}
                          </span>{' '}
                          <span className="text-sage">({k.rezervasyon?.oda?.odaTipi?.tipAdi})</span>
                        </td>
                        <td className="px-6 py-4 text-sage">
                          {k.gercekGirisZamani ? new Date(k.gercekGirisZamani).toLocaleString('tr-TR') : '-'}
                        </td>
                        <td className="px-6 py-4 text-sage">
                          {k.gercekCikisZamani ? new Date(k.gercekCikisZamani).toLocaleString('tr-TR') : '-'}
                        </td>
                        <td className="px-6 py-4 text-right">
                          {!k.gercekCikisZamani ? (
                            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold">
                              Şu An Konaklıyor
                            </span>
                          ) : mevcutPuan ? (
                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-terracotta/15 text-terracotta text-xs font-semibold">
                              <Star className="w-3.5 h-3.5 fill-terracotta" />
                              {mevcutPuan.puan} / 5
                            </span>
                          ) : (
                            <button
                              onClick={() => {
                                setPuanKonaklama(k);
                                setPuan(5);
                                setYorum('');
                              }}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-pine text-linen text-xs font-semibold hover:bg-terracotta transition-colors cursor-pointer"
                            >
                              <Star className="w-3.5 h-3.5" />
                              Odayı Puanla
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Pagination
              currentPage={konPage}
              totalItems={konaklamalar.length}
              pageSize={PAGE_SIZE}
              onPageChange={setKonPage}
            />
          </div>
        )
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleProfilSubmit}
            className="lg:col-span-7 bg-white rounded-3xl border border-hairline shadow-xs overflow-hidden"
          >
            <div className="p-6 sm:p-7 border-b border-hairline flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-pine text-linen flex items-center justify-center font-serif text-2xl font-semibold">
                {profilForm.ad?.[0] || user?.kullaniciAdi?.[0]?.toUpperCase()}
              </div>
              <div>
                <h2 className="text-2xl text-pine font-semibold">Profil Bilgilerim</h2>
                <p className="text-xs text-sage">Kullanıcı Adı: {user?.kullaniciAdi}</p>
              </div>
            </div>

            <div className="p-6 sm:p-7 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-sage mb-1">Ad</label>
                  <input
                    required
                    value={profilForm.ad}
                    onChange={(e) => setProfilForm({ ...profilForm, ad: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 focus:bg-white focus:border-terracotta focus:outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-sage mb-1">Soyad</label>
                  <input
                    required
                    value={profilForm.soyad}
                    onChange={(e) => setProfilForm({ ...profilForm, soyad: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 focus:bg-white focus:border-terracotta focus:outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-sage mb-1">Telefon</label>
                  <input
                    required
                    value={profilForm.telefon}
                    onChange={(e) => setProfilForm({ ...profilForm, telefon: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 focus:bg-white focus:border-terracotta focus:outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-sage mb-1">Doğum Tarihi</label>
                  <input
                    type="date"
                    required
                    value={profilForm.dogumTarihi}
                    onChange={(e) => setProfilForm({ ...profilForm, dogumTarihi: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 focus:bg-white focus:border-terracotta focus:outline-none text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-sage mb-1">E-Posta Adresi</label>
                <input
                  type="email"
                  required
                  value={profilForm.eposta}
                  onChange={(e) => setProfilForm({ ...profilForm, eposta: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 focus:bg-white focus:border-terracotta focus:outline-none text-sm"
                />
              </div>

              <div className="p-3.5 rounded-2xl bg-linen border border-hairline/70 flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 text-sage">
                  <CreditCard className="w-3.5 h-3.5 text-terracotta" />
                  TC Kimlik / Pasaport (Değiştirilemez)
                </span>
                <span className="font-mono font-semibold text-pine">
                  {profil?.tcPasaport || '-'}
                </span>
              </div>

              <button
                type="submit"
                disabled={profilSaving}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-pine text-linen text-sm font-semibold hover:bg-terracotta transition-colors cursor-pointer disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                {profilSaving ? 'Kaydediliyor...' : 'Bilgileri Güncelle'}
              </button>
            </div>
          </form>

          <form
            onSubmit={handleSifreSubmit}
            className="lg:col-span-5 bg-white rounded-3xl border border-hairline shadow-xs overflow-hidden h-fit"
          >
            <div className="p-6 sm:p-7 border-b border-hairline flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-terracotta/15 text-terracotta flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl text-pine font-semibold">Şifre Değiştir</h2>
                <p className="text-xs text-sage">Hesap güvenliğiniz için güçlü şifre belirleyin</p>
              </div>
            </div>

            <div className="p-6 sm:p-7 space-y-4">
              <div>
                <label className="block text-xs font-medium text-sage mb-1">Mevcut Şifre</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-sage absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    value={sifreForm.mevcutSifre}
                    onChange={(e) => setSifreForm({ ...sifreForm, mevcutSifre: e.target.value })}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-hairline bg-linen/50 focus:bg-white focus:border-terracotta focus:outline-none text-sm"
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
                <label className="block text-xs font-medium text-sage mb-1">Yeni Şifre</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-sage absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    minLength={4}
                    value={sifreForm.yeniSifre}
                    onChange={(e) => setSifreForm({ ...sifreForm, yeniSifre: e.target.value })}
                    placeholder="En az 4 karakter"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-hairline bg-linen/50 focus:bg-white focus:border-terracotta focus:outline-none text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-sage mb-1">
                  Yeni Şifre (Tekrar)
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-sage absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    minLength={4}
                    value={sifreForm.yeniSifreTekrar}
                    onChange={(e) =>
                      setSifreForm({ ...sifreForm, yeniSifreTekrar: e.target.value })
                    }
                    placeholder="Şifrenizi tekrar girin"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-hairline bg-linen/50 focus:bg-white focus:border-terracotta focus:outline-none text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={sifreSaving}
                className="w-full py-3 rounded-full bg-pine text-linen text-sm font-semibold hover:bg-terracotta transition-colors cursor-pointer disabled:opacity-60"
              >
                {sifreSaving ? 'Güncelleniyor...' : 'Şifreyi Güncelle'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ODA PUANLAMA MODALI */}
      {puanKonaklama && (
        <div className="fixed inset-0 z-50 bg-pine/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-hairline overflow-hidden">
            <div className="bg-pine px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg text-linen font-semibold">Konaklamanızı Puanlayın</h3>
                <p className="text-xs text-terracotta">
                  Oda {puanKonaklama.rezervasyon?.oda?.odaNumarasi} •{' '}
                  {puanKonaklama.rezervasyon?.oda?.odaTipi?.tipAdi}
                </p>
              </div>
              <button
                onClick={() => setPuanKonaklama(null)}
                className="text-linen/70 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePuanSubmit} className="p-6 space-y-5">
              <div className="text-center space-y-2">
                <span className="text-xs text-sage block">Deneyiminiz nasıldı?</span>
                <div className="flex items-center justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((starVal) => (
                    <button
                      key={starVal}
                      type="button"
                      onClick={() => setPuan(starVal)}
                      className="p-1.5 transition-transform hover:scale-110 cursor-pointer"
                    >
                      <Star
                        className={`w-8 h-8 ${
                          starVal <= puan
                            ? 'text-terracotta fill-terracotta'
                            : 'text-hairline'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <span className="text-xs font-semibold text-pine block">{puan} / 5 Yıldız</span>
              </div>

              <div>
                <label className="block text-xs font-medium text-sage mb-1.5">
                  Kısa Yorumunuz (isteğe bağlı)
                </label>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={yorum}
                  onChange={(e) => setYorum(e.target.value)}
                  placeholder="Oda konforu ve hizmetlerimiz hakkındaki düşünceleriniz..."
                  className="w-full px-4 py-3 rounded-xl border border-hairline bg-linen/50 text-sm focus:outline-none focus:border-terracotta"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setPuanKonaklama(null)}
                  className="flex-1 py-2.5 rounded-full border border-hairline text-sm font-medium cursor-pointer"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  disabled={puanSubmitting}
                  className="flex-1 py-2.5 rounded-full bg-pine text-linen text-sm font-semibold hover:bg-terracotta transition-colors cursor-pointer disabled:opacity-60"
                >
                  {puanSubmitting ? 'Kaydediliyor...' : 'Puanı Gönder'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}