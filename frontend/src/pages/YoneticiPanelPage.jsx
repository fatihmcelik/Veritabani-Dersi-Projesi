import { useEffect, useState } from 'react';
import {
  BarChart3,
  BedDouble,
  Tag,
  Users,
  Receipt,
  ScrollText,
  RefreshCw,
  Plus,
  Trash2,
  Pencil,
  TrendingUp,
  Percent,
  Banknote,
  CreditCard,
  CalendarDays,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import toast from 'react-hot-toast';
import api from '../api/axios';
import Pagination from '../components/Pagination';

const AYLAR = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

const MENU_ITEMS = [
  { id: 'raporlar', label: 'Analitik & Raporlar', icon: BarChart3 },
  { id: 'odalar', label: 'Odalar & Oda Tipleri', icon: BedDouble },
  { id: 'fiyatlar', label: 'Sezon & Ek Hizmetler', icon: Tag },
  { id: 'personeller', label: 'Personel Yönetimi', icon: Users },
  { id: 'odemeler', label: 'Ödeme Geçmişi', icon: Receipt },
  { id: 'loglar', label: 'İşlem Logları', icon: ScrollText },
];

const PAGE_SIZE = 15;
const formatTL = (val) => `${Number(val || 0).toLocaleString('tr-TR')} ₺`;
const todayStr = new Date().toISOString().split('T')[0];

export default function YoneticiPanelPage() {
  const [activeTab, setActiveTab] = useState('raporlar');
  const [loading, setLoading] = useState(true);

  // Rapor State
  const [yil, setYil] = useState(new Date().getFullYear());
  const [aylikRaporlar, setAylikRaporlar] = useState([]);
  const [raporLoading, setRaporLoading] = useState(false);

  // Yönetim Verileri
  const [odalar, setOdalar] = useState([]);
  const [odaTipleri, setOdaTipleri] = useState([]);
  const [sezonFiyatlari, setSezonFiyatlari] = useState([]);
  const [ekHizmetler, setEkHizmetler] = useState([]);
  const [personeller, setPersoneller] = useState([]);
  const [odemeler, setOdemeler] = useState([]);
  const [loglar, setLoglar] = useState([]);
  const [logFiltre, setLogFiltre] = useState('hepsi');

  // Sayfalama
  const [odemePage, setOdemePage] = useState(1);
  const [logPage, setLogPage] = useState(1);

  // Form ve Düzenleme (PUT) State'leri
  const [editOdaTipiId, setEditOdaTipiId] = useState(null);
  const [odaTipiForm, setOdaTipiForm] = useState({ tipAdi: '', kapasite: 2, temelFiyat: '', aciklama: '' });

  const [editOdaId, setEditOdaId] = useState(null);
  const [odaForm, setOdaForm] = useState({ odaNumarasi: '', kat: 1, odaTipiId: '', durum: 'bos' });

  const [yeniSezon, setYeniSezon] = useState({
    odaTipiId: '',
    baslangicTarihi: '',
    bitisTarihi: '',
    gecelikFiyat: '',
  });

  const [editHizmetId, setEditHizmetId] = useState(null);
  const [hizmetForm, setHizmetForm] = useState({ hizmetAdi: '', birimFiyat: '' });

  const [editPersonelId, setEditPersonelId] = useState(null);
  const [personelForm, setPersonelForm] = useState({
    kullaniciAdi: '',
    sifre: '',
    ad: '',
    soyad: '',
    gorev: 'resepsiyonist',
    iseGirisTarihi: todayStr,
  });

  const loadRaporlar = async (seciliYil = yil) => {
    setRaporLoading(true);
    try {
      const promises = Array.from({ length: 12 }, (_, idx) =>
        api
          .get('/raporlar/aylik', { params: { yil: seciliYil, ay: idx + 1 } })
          .then((res) => {
            const raw = Array.isArray(res.data) ? res.data[0] : res.data;
            return {
              ayNo: idx + 1,
              ayAdi: AYLAR[idx],
              aktifOda: Number(raw?.aktif_oda_sayisi || 0),
              rezervasyonSayisi: Number(raw?.rezervasyon_sayisi || 0),
              dolulukOrani: Number(raw?.doluluk_orani_yuzde || 0),
              nakitGelir: Number(raw?.nakit_gelir || 0),
              kartGelir: Number(raw?.kart_gelir || 0),
              toplamGelir: Number(raw?.toplam_gelir || 0),
            };
          })
          .catch(() => ({
            ayNo: idx + 1,
            ayAdi: AYLAR[idx],
            aktifOda: 0,
            rezervasyonSayisi: 0,
            dolulukOrani: 0,
            nakitGelir: 0,
            kartGelir: 0,
            toplamGelir: 0,
          }))
      );
      setAylikRaporlar(await Promise.all(promises));
    } finally {
      setRaporLoading(false);
    }
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [odaRes, tipRes, sezonRes, hizmetRes, persRes, odemeRes, logRes] = await Promise.all([
        api.get('/odalar'),
        api.get('/oda-tipleri'),
        api.get('/sezon-fiyatlari'),
        api.get('/ek-hizmetler'),
        api.get('/personeller'),
        api.get('/odemeler'),
        api.get('/loglar'),
      ]);

      setOdalar(odaRes.data || []);
      setOdaTipleri(tipRes.data || []);
      setSezonFiyatlari(sezonRes.data || []);
      setEkHizmetler(hizmetRes.data || []);
      setPersoneller(persRes.data || []);
      setOdemeler(odemeRes.data || []);
      setLoglar(logRes.data || []);
      await loadRaporlar(yil);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Yönetici verileri yüklenemedi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleYilDegistir = (yeniYil) => {
    const numeric = Number(yeniYil);
    setYil(numeric);
    loadRaporlar(numeric);
  };

  // --- ODA TİPİ CRUD ---
  const handleOdaTipiSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      tipAdi: odaTipiForm.tipAdi,
      kapasite: Number(odaTipiForm.kapasite),
      temelFiyat: Number(odaTipiForm.temelFiyat),
      aciklama: odaTipiForm.aciklama,
    };
    try {
      if (editOdaTipiId) {
        await api.put(`/oda-tipleri/${editOdaTipiId}`, payload);
        toast.success('Oda tipi güncellendi.');
      } else {
        await api.post('/oda-tipleri', payload);
        toast.success('Yeni oda tipi eklendi.');
      }
      setEditOdaTipiId(null);
      setOdaTipiForm({ tipAdi: '', kapasite: 2, temelFiyat: '', aciklama: '' });
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Oda tipi kaydedilemedi.');
    }
  };

  const handleOdaTipiSil = async (id) => {
    if (!window.confirm('Bu oda tipini silmek istediğinize emin misiniz?')) return;
    try {
      await api.delete(`/oda-tipleri/${id}`);
      toast.success('Oda tipi silindi.');
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'İlişkili odalar olduğu için silinemedi.');
    }
  };

  // --- ODA CRUD ---
  const handleOdaSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      odaNumarasi: Number(odaForm.odaNumarasi),
      kat: Number(odaForm.kat),
      odaTipiId: Number(odaForm.odaTipiId),
      durum: odaForm.durum,
    };
    try {
      if (editOdaId) {
        await api.put(`/odalar/${editOdaId}`, payload);
        toast.success('Oda güncellendi.');
      } else {
        await api.post('/odalar', payload);
        toast.success('Yeni oda eklendi.');
      }
      setEditOdaId(null);
      setOdaForm({ odaNumarasi: '', kat: 1, odaTipiId: '', durum: 'bos' });
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Oda kaydedilemedi.');
    }
  };

  const handleOdaSil = async (id) => {
    if (!window.confirm('Bu odayı silmek istediğinize emin misiniz?')) return;
    try {
      await api.delete(`/odalar/${id}`);
      toast.success('Oda silindi.');
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'İlişkili kayıtlar nedeniyle oda silinemedi.');
    }
  };

  // --- SEZON FİYATI CRUD ---
  const handleSezonEkle = async (e) => {
    e.preventDefault();
    try {
      await api.post('/sezon-fiyatlari', {
        odaTipiId: Number(yeniSezon.odaTipiId),
        baslangicTarihi: yeniSezon.baslangicTarihi,
        bitisTarihi: yeniSezon.bitisTarihi,
        gecelikFiyat: Number(yeniSezon.gecelikFiyat),
      });
      toast.success('Sezon fiyatı tanımlandı.');
      setYeniSezon({ odaTipiId: '', baslangicTarihi: '', bitisTarihi: '', gecelikFiyat: '' });
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Sezon fiyatı eklenemedi.');
    }
  };

  const handleSezonSil = async (id) => {
    try {
      await api.delete(`/sezon-fiyatlari/${id}`);
      toast.success('Sezon fiyatı silindi.');
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Silme işlemi başarısız.');
    }
  };

  // --- EK HİZMET CRUD ---
  const handleEkHizmetSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      hizmetAdi: hizmetForm.hizmetAdi,
      birimFiyat: Number(hizmetForm.birimFiyat),
    };
    try {
      if (editHizmetId) {
        await api.put(`/ek-hizmetler/${editHizmetId}`, payload);
        toast.success('Ek hizmet güncellendi.');
      } else {
        await api.post('/ek-hizmetler', payload);
        toast.success('Ek hizmet eklendi.');
      }
      setEditHizmetId(null);
      setHizmetForm({ hizmetAdi: '', birimFiyat: '' });
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Ek hizmet kaydedilemedi.');
    }
  };

  const handleEkHizmetSil = async (id) => {
    try {
      await api.delete(`/ek-hizmetler/${id}`);
      toast.success('Ek hizmet silindi.');
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Kullanımdaki ek hizmet silinemedi.');
    }
  };

  // --- PERSONEL CRUD ---
  const handlePersonelSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editPersonelId) {
        await api.put(`/personeller/${editPersonelId}`, {
          ad: personelForm.ad,
          soyad: personelForm.soyad,
          gorev: personelForm.gorev,
          iseGirisTarihi: personelForm.iseGirisTarihi,
        });
        toast.success('Personel bilgileri güncellendi.');
      } else {
        await api.post('/personeller', personelForm);
        toast.success('Personel ve kullanıcı hesabı oluşturuldu.');
      }
      setEditPersonelId(null);
      setPersonelForm({
        kullaniciAdi: '',
        sifre: '',
        ad: '',
        soyad: '',
        gorev: 'resepsiyonist',
        iseGirisTarihi: todayStr,
      });
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Personel kaydedilemedi.');
    }
  };

  const handlePersonelSil = async (id) => {
    if (!window.confirm('Bu personeli silmek istediğinize emin misiniz?')) return;
    try {
      await api.delete(`/personeller/${id}`);
      toast.success('Personel silindi.');
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'İlişkili işlemler nedeniyle personel silinemedi.');
    }
  };

  // Yıllık KPI Özetleri
  const yillikToplamGelir = aylikRaporlar.reduce((s, r) => s + r.toplamGelir, 0);
  const yillikNakitGelir = aylikRaporlar.reduce((s, r) => s + r.nakitGelir, 0);
  const yillikKartGelir = aylikRaporlar.reduce((s, r) => s + r.kartGelir, 0);
  const yillikRezervasyon = aylikRaporlar.reduce((s, r) => s + r.rezervasyonSayisi, 0);
  const ortalamaDoluluk = aylikRaporlar.length
    ? (aylikRaporlar.reduce((s, r) => s + r.dolulukOrani, 0) / aylikRaporlar.length).toFixed(1)
    : '0.0';

  const pagedOdemeler = odemeler.slice((odemePage - 1) * PAGE_SIZE, odemePage * PAGE_SIZE);

  const filtrelenmisLoglar = loglar
    .filter((l) => logFiltre === 'hepsi' || l.tabloAdi === logFiltre)
    .sort((a, b) => b.id - a.id);
  const pagedLoglar = filtrelenmisLoglar.slice((logPage - 1) * PAGE_SIZE, logPage * PAGE_SIZE);

  return (
    <div className="min-h-[calc(100vh-4.5rem)] bg-ivory flex flex-col lg:flex-row">
      {/* SOL MENÜ */}
      <aside className="lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-cream p-4 lg:p-5 shrink-0">
        <div className="mb-5 px-2 hidden lg:block">
          <span className="text-[11px] uppercase tracking-[0.2em] text-gold-dark font-semibold">
            Yönetim & Analitik
          </span>
          <h2 className="text-xl text-navy font-semibold mt-0.5">Yönetici Paneli</h2>
        </div>

        <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0">
          {MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-navy text-ivory shadow-sm'
                    : 'text-navy/75 hover:bg-cream/60 hover:text-navy'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-gold' : 'text-navy/50'}`} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <button
          onClick={loadAll}
          disabled={loading}
          className="hidden lg:flex mt-6 w-full items-center justify-center gap-2 px-3 py-2 rounded-xl border border-cream text-xs font-medium text-navy/70 hover:bg-ivory cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Verileri Yenile
        </button>
      </aside>

      {/* ANA İÇERİK */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-28 rounded-2xl bg-cream/70 animate-pulse" />
            ))}
          </div>
        ) : (
          <>
            {/* 1. SEKME: ANALİTİK & RECHARTS GRAFİKLERİ */}
            {activeTab === 'raporlar' && (
              <div className="space-y-7">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h1 className="text-2xl sm:text-3xl text-navy font-semibold">
                      Yıllık Doluluk ve Gelir Analizi
                    </h1>
                    <p className="text-sm text-navy/60 mt-0.5">
                      Canlı veriler{' '}
                      <code className="text-xs bg-cream px-1.5 py-0.5 rounded">
                        sp_aylik_doluluk_ve_gelir_raporu
                      </code>{' '}
                      prosedüründen çekilmektedir.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <CalendarDays className="w-4 h-4 text-gold-dark" />
                    <select
                      value={yil}
                      onChange={(e) => handleYilDegistir(e.target.value)}
                      className="px-3.5 py-2 rounded-xl border border-navy/15 bg-white text-sm font-medium text-navy focus:outline-none focus:border-gold"
                    >
                      {[2024, 2025, 2026, 2027].map((y) => (
                        <option key={y} value={y}>
                          {y} Yılı
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white rounded-2xl border border-cream p-5 shadow-sm">
                    <div className="flex items-center justify-between text-xs font-semibold uppercase text-navy/60">
                      <span>Toplam Gelir ({yil})</span>
                      <TrendingUp className="w-4 h-4 text-gold-dark" />
                    </div>
                    <p className="text-2xl font-bold text-navy mt-2">{formatTL(yillikToplamGelir)}</p>
                    <p className="text-xs text-navy/50 mt-1">{yillikRezervasyon} onaylı/tamamlanan rez.</p>
                  </div>

                  <div className="bg-white rounded-2xl border border-cream p-5 shadow-sm">
                    <div className="flex items-center justify-between text-xs font-semibold uppercase text-navy/60">
                      <span>Kart Geliri</span>
                      <CreditCard className="w-4 h-4 text-navy" />
                    </div>
                    <p className="text-2xl font-bold text-navy mt-2">{formatTL(yillikKartGelir)}</p>
                    <p className="text-xs text-navy/50 mt-1">iyzico & POS tahsilatları</p>
                  </div>

                  <div className="bg-white rounded-2xl border border-cream p-5 shadow-sm">
                    <div className="flex items-center justify-between text-xs font-semibold uppercase text-navy/60">
                      <span>Nakit Gelir</span>
                      <Banknote className="w-4 h-4 text-emerald-600" />
                    </div>
                    <p className="text-2xl font-bold text-navy mt-2">{formatTL(yillikNakitGelir)}</p>
                    <p className="text-xs text-navy/50 mt-1">Resepsiyon nakit tahsilat</p>
                  </div>

                  <div className="bg-white rounded-2xl border border-cream p-5 shadow-sm">
                    <div className="flex items-center justify-between text-xs font-semibold uppercase text-navy/60">
                      <span>Yıllık Ort. Doluluk</span>
                      <Percent className="w-4 h-4 text-gold-dark" />
                    </div>
                    <p className="text-2xl font-bold text-navy mt-2">%{ortalamaDoluluk}</p>
                    <p className="text-xs text-navy/50 mt-1">{odalar.length} toplam fiziksel oda</p>
                  </div>
                </div>

                {raporLoading ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="h-80 rounded-2xl bg-cream/60 animate-pulse" />
                    <div className="h-80 rounded-2xl bg-cream/60 animate-pulse" />
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white rounded-2xl border border-cream p-6 shadow-sm">
                      <h2 className="text-lg font-semibold text-navy mb-1">
                        Aylık Gelir Dağılımı (Nakit / Kart)
                      </h2>
                      <p className="text-xs text-navy/55 mb-5">{yil} yılı tahsilat grafiği (₺)</p>
                      <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={aylikRaporlar}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#EFE8DC" />
                            <XAxis dataKey="ayAdi" tick={{ fontSize: 12, fill: '#132238' }} />
                            <YAxis tick={{ fontSize: 11, fill: '#132238' }} />
                            <Tooltip formatter={(value) => formatTL(value)} />
                            <Legend />
                            <Bar dataKey="kartGelir" name="Kart Geliri" stackId="a" fill="#132238" />
                            <Bar dataKey="nakitGelir" name="Nakit Gelir" stackId="a" fill="#C59B5F" radius={[6, 6, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-cream p-6 shadow-sm">
                      <h2 className="text-lg font-semibold text-navy mb-1">Aylık Doluluk Oranı (%)</h2>
                      <p className="text-xs text-navy/55 mb-5">{yil} yılı oda-gece kapasite kullanım oranı</p>
                      <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={aylikRaporlar}>
                            <defs>
                              <linearGradient id="goldFill" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#C59B5F" stopOpacity={0.45} />
                                <stop offset="95%" stopColor="#C59B5F" stopOpacity={0.05} />
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#EFE8DC" />
                            <XAxis dataKey="ayAdi" tick={{ fontSize: 12, fill: '#132238' }} />
                            <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: '#132238' }} />
                            <Tooltip formatter={(value) => `%${value}`} />
                            <Area
                              type="monotone"
                              dataKey="dolulukOrani"
                              name="Doluluk Oranı"
                              stroke="#132238"
                              strokeWidth={2.5}
                              fill="url(#goldFill)"
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>
                )}

                <div className="bg-white rounded-2xl border border-cream shadow-sm overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-ivory text-navy/70 text-xs uppercase border-b border-cream">
                      <tr>
                        <th className="px-4 py-3">Ay</th>
                        <th className="px-4 py-3">Rezervasyon</th>
                        <th className="px-4 py-3">Doluluk (%)</th>
                        <th className="px-4 py-3">Nakit Gelir</th>
                        <th className="px-4 py-3">Kart Gelir</th>
                        <th className="px-4 py-3 text-right">Toplam Gelir</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-cream">
                      {aylikRaporlar.map((r) => (
                        <tr key={r.ayNo} className="hover:bg-ivory/40">
                          <td className="px-4 py-2.5 font-medium text-navy">{r.ayAdi} {yil}</td>
                          <td className="px-4 py-2.5">{r.rezervasyonSayisi}</td>
                          <td className="px-4 py-2.5 font-medium">%{r.dolulukOrani}</td>
                          <td className="px-4 py-2.5">{formatTL(r.nakitGelir)}</td>
                          <td className="px-4 py-2.5">{formatTL(r.kartGelir)}</td>
                          <td className="px-4 py-2.5 text-right font-semibold text-navy">
                            {formatTL(r.toplamGelir)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 2. SEKME: ODALAR & ODA TİPLERİ */}
            {activeTab === 'odalar' && (
              <div className="space-y-8">
                <h1 className="text-2xl sm:text-3xl text-navy font-semibold">
                  Oda Tipleri ve Fiziksel Odalar
                </h1>

                {/* Oda Tipleri */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <form
                    onSubmit={handleOdaTipiSubmit}
                    className="bg-white rounded-2xl border border-cream p-5 shadow-sm space-y-3 h-fit"
                  >
                    <h2 className="text-lg font-semibold text-navy flex items-center gap-2">
                      {editOdaTipiId ? <Pencil className="w-4 h-4 text-gold-dark" /> : <Plus className="w-4 h-4 text-gold-dark" />}
                      {editOdaTipiId ? `Oda Tipi Düzenle (#${editOdaTipiId})` : 'Yeni Oda Tipi'}
                    </h2>
                    <input
                      required
                      placeholder="Tip Adı (örn. Kral Dairesi)"
                      value={odaTipiForm.tipAdi}
                      onChange={(e) => setOdaTipiForm({ ...odaTipiForm, tipAdi: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-navy/15 bg-ivory/50 text-sm"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        min={1}
                        required
                        placeholder="Kapasite"
                        value={odaTipiForm.kapasite}
                        onChange={(e) => setOdaTipiForm({ ...odaTipiForm, kapasite: e.target.value })}
                        className="px-3.5 py-2 rounded-xl border border-navy/15 bg-ivory/50 text-sm"
                      />
                      <input
                        type="number"
                        min={1}
                        step="0.01"
                        required
                        placeholder="Temel Fiyat (₺)"
                        value={odaTipiForm.temelFiyat}
                        onChange={(e) => setOdaTipiForm({ ...odaTipiForm, temelFiyat: e.target.value })}
                        className="px-3.5 py-2 rounded-xl border border-navy/15 bg-ivory/50 text-sm"
                      />
                    </div>
                    <input
                      placeholder="Açıklama (isteğe bağlı)"
                      value={odaTipiForm.aciklama}
                      onChange={(e) => setOdaTipiForm({ ...odaTipiForm, aciklama: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-navy/15 bg-ivory/50 text-sm"
                    />
                    <div className="flex gap-2">
                      {editOdaTipiId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditOdaTipiId(null);
                            setOdaTipiForm({ tipAdi: '', kapasite: 2, temelFiyat: '', aciklama: '' });
                          }}
                          className="px-3 py-2.5 rounded-xl border border-navy/20 text-xs font-medium cursor-pointer"
                        >
                          İptal
                        </button>
                      )}
                      <button
                        type="submit"
                        className="flex-1 py-2.5 rounded-xl bg-navy text-ivory text-sm font-medium hover:bg-navy-light cursor-pointer"
                      >
                        {editOdaTipiId ? 'Güncelle' : 'Oda Tipi Ekle'}
                      </button>
                    </div>
                  </form>

                  <div className="lg:col-span-2 bg-white rounded-2xl border border-cream shadow-sm overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-ivory text-navy/70 text-xs uppercase border-b border-cream">
                        <tr>
                          <th className="px-4 py-3">Tip Adı</th>
                          <th className="px-4 py-3">Kapasite</th>
                          <th className="px-4 py-3">Temel Fiyat</th>
                          <th className="px-4 py-3 text-right">İşlem</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-cream">
                        {odaTipleri.map((t) => (
                          <tr key={t.id} className="hover:bg-ivory/40">
                            <td className="px-4 py-3 font-medium text-navy">{t.tipAdi}</td>
                            <td className="px-4 py-3">{t.kapasite} Kişi</td>
                            <td className="px-4 py-3 font-semibold">{formatTL(t.temelFiyat)}</td>
                            <td className="px-4 py-3 text-right">
                              <div className="inline-flex gap-1">
                                <button
                                  onClick={() => {
                                    setEditOdaTipiId(t.id);
                                    setOdaTipiForm({
                                      tipAdi: t.tipAdi || '',
                                      kapasite: t.kapasite || 2,
                                      temelFiyat: t.temelFiyat || '',
                                      aciklama: t.aciklama || '',
                                    });
                                  }}
                                  className="p-1.5 rounded-lg text-navy hover:bg-cream cursor-pointer"
                                  title="Düzenle"
                                >
                                  <Pencil className="w-4 h-4 text-gold-dark" />
                                </button>
                                <button
                                  onClick={() => handleOdaTipiSil(t.id)}
                                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                                  title="Sil"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Fiziksel Odalar */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <form
                    onSubmit={handleOdaSubmit}
                    className="bg-white rounded-2xl border border-cream p-5 shadow-sm space-y-3 h-fit"
                  >
                    <h2 className="text-lg font-semibold text-navy flex items-center gap-2">
                      {editOdaId ? <Pencil className="w-4 h-4 text-gold-dark" /> : <Plus className="w-4 h-4 text-gold-dark" />}
                      {editOdaId ? `Oda Düzenle (#${editOdaId})` : 'Yeni Fiziksel Oda'}
                    </h2>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        required
                        placeholder="Oda No (örn. 405)"
                        value={odaForm.odaNumarasi}
                        onChange={(e) => setOdaForm({ ...odaForm, odaNumarasi: e.target.value })}
                        className="px-3.5 py-2 rounded-xl border border-navy/15 bg-ivory/50 text-sm"
                      />
                      <input
                        type="number"
                        min={1}
                        required
                        placeholder="Kat"
                        value={odaForm.kat}
                        onChange={(e) => setOdaForm({ ...odaForm, kat: e.target.value })}
                        className="px-3.5 py-2 rounded-xl border border-navy/15 bg-ivory/50 text-sm"
                      />
                    </div>
                    <select
                      required
                      value={odaForm.odaTipiId}
                      onChange={(e) => setOdaForm({ ...odaForm, odaTipiId: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-navy/15 bg-ivory/50 text-sm"
                    >
                      <option value="">Oda Tipi Seçin...</option>
                      {odaTipleri.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.tipAdi}
                        </option>
                      ))}
                    </select>
                    <select
                      value={odaForm.durum}
                      onChange={(e) => setOdaForm({ ...odaForm, durum: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-navy/15 bg-ivory/50 text-sm"
                    >
                      <option value="bos">Durum: Boş</option>
                      <option value="dolu">Durum: Dolu</option>
                      <option value="temizlikte">Durum: Temizlikte</option>
                      <option value="bakimda">Durum: Bakımda</option>
                    </select>
                    <div className="flex gap-2">
                      {editOdaId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditOdaId(null);
                            setOdaForm({ odaNumarasi: '', kat: 1, odaTipiId: '', durum: 'bos' });
                          }}
                          className="px-3 py-2.5 rounded-xl border border-navy/20 text-xs font-medium cursor-pointer"
                        >
                          İptal
                        </button>
                      )}
                      <button
                        type="submit"
                        className="flex-1 py-2.5 rounded-xl bg-navy text-ivory text-sm font-medium hover:bg-navy-light cursor-pointer"
                      >
                        {editOdaId ? 'Güncelle' : 'Oda Ekle'}
                      </button>
                    </div>
                  </form>

                  <div className="lg:col-span-2 bg-white rounded-2xl border border-cream shadow-sm overflow-x-auto max-h-96 overflow-y-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-ivory text-navy/70 text-xs uppercase border-b border-cream sticky top-0">
                        <tr>
                          <th className="px-4 py-3">Oda No</th>
                          <th className="px-4 py-3">Kat</th>
                          <th className="px-4 py-3">Tip</th>
                          <th className="px-4 py-3">Durum</th>
                          <th className="px-4 py-3 text-right">İşlem</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-cream">
                        {odalar.map((o) => (
                          <tr key={o.id} className="hover:bg-ivory/40">
                            <td className="px-4 py-2.5 font-semibold text-navy">#{o.odaNumarasi}</td>
                            <td className="px-4 py-2.5">{o.kat}. Kat</td>
                            <td className="px-4 py-2.5">{o.odaTipi?.tipAdi}</td>
                            <td className="px-4 py-2.5 capitalize">{o.durum}</td>
                            <td className="px-4 py-2.5 text-right">
                              <div className="inline-flex gap-1">
                                <button
                                  onClick={() => {
                                    setEditOdaId(o.id);
                                    setOdaForm({
                                      odaNumarasi: o.odaNumarasi || '',
                                      kat: o.kat || 1,
                                      odaTipiId: o.odaTipi?.id || '',
                                      durum: o.durum || 'bos',
                                    });
                                  }}
                                  className="p-1.5 rounded-lg text-navy hover:bg-cream cursor-pointer"
                                  title="Düzenle"
                                >
                                  <Pencil className="w-4 h-4 text-gold-dark" />
                                </button>
                                <button
                                  onClick={() => handleOdaSil(o.id)}
                                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                                  title="Sil"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* 3. SEKME: SEZON FİYATLARI & EK HİZMETLER */}
            {activeTab === 'fiyatlar' && (
              <div className="space-y-8">
                <h1 className="text-2xl sm:text-3xl text-navy font-semibold">
                  Sezon Fiyatlandırması ve Ek Hizmet Kataloğu
                </h1>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <form
                    onSubmit={handleSezonEkle}
                    className="bg-white rounded-2xl border border-cream p-5 shadow-sm space-y-3 h-fit"
                  >
                    <h2 className="text-lg font-semibold text-navy">Yeni Sezon Fiyatı</h2>
                    <select
                      required
                      value={yeniSezon.odaTipiId}
                      onChange={(e) => setYeniSezon({ ...yeniSezon, odaTipiId: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-navy/15 bg-ivory/50 text-sm"
                    >
                      <option value="">Oda Tipi Seçin...</option>
                      {odaTipleri.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.tipAdi}
                        </option>
                      ))}
                    </select>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[11px] text-navy/60">Başlangıç</label>
                        <input
                          type="date"
                          required
                          value={yeniSezon.baslangicTarihi}
                          onChange={(e) => setYeniSezon({ ...yeniSezon, baslangicTarihi: e.target.value })}
                          className="w-full px-2.5 py-2 rounded-xl border border-navy/15 bg-ivory/50 text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-navy/60">Bitiş</label>
                        <input
                          type="date"
                          required
                          value={yeniSezon.bitisTarihi}
                          onChange={(e) => setYeniSezon({ ...yeniSezon, bitisTarihi: e.target.value })}
                          className="w-full px-2.5 py-2 rounded-xl border border-navy/15 bg-ivory/50 text-xs"
                        />
                      </div>
                    </div>
                    <input
                      type="number"
                      min={1}
                      step="0.01"
                      required
                      placeholder="Gecelik Sezon Fiyatı (₺)"
                      value={yeniSezon.gecelikFiyat}
                      onChange={(e) => setYeniSezon({ ...yeniSezon, gecelikFiyat: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-navy/15 bg-ivory/50 text-sm"
                    />
                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-xl bg-navy text-ivory text-sm font-medium hover:bg-navy-light cursor-pointer"
                    >
                      Sezon Fiyatı Ekle
                    </button>
                  </form>

                  <div className="lg:col-span-2 bg-white rounded-2xl border border-cream shadow-sm overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-ivory text-navy/70 text-xs uppercase border-b border-cream">
                        <tr>
                          <th className="px-4 py-3">Oda Tipi</th>
                          <th className="px-4 py-3">Tarih Aralığı</th>
                          <th className="px-4 py-3">Gecelik Fiyat</th>
                          <th className="px-4 py-3 text-right">İşlem</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-cream">
                        {sezonFiyatlari.map((s) => (
                          <tr key={s.id} className="hover:bg-ivory/40">
                            <td className="px-4 py-3 font-medium text-navy">{s.odaTipi?.tipAdi}</td>
                            <td className="px-4 py-3">{s.baslangicTarihi} → {s.bitisTarihi}</td>
                            <td className="px-4 py-3 font-semibold">{formatTL(s.gecelikFiyat)}</td>
                            <td className="px-4 py-3 text-right">
                              <button
                                onClick={() => handleSezonSil(s.id)}
                                className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Ek Hizmetler */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <form
                    onSubmit={handleEkHizmetSubmit}
                    className="bg-white rounded-2xl border border-cream p-5 shadow-sm space-y-3 h-fit"
                  >
                    <h2 className="text-lg font-semibold text-navy">
                      {editHizmetId ? `Ek Hizmet Düzenle (#${editHizmetId})` : 'Yeni Ek Hizmet'}
                    </h2>
                    <input
                      required
                      placeholder="Hizmet Adı (örn. SPA Masaj)"
                      value={hizmetForm.hizmetAdi}
                      onChange={(e) => setHizmetForm({ ...hizmetForm, hizmetAdi: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-navy/15 bg-ivory/50 text-sm"
                    />
                    <input
                      type="number"
                      min={1}
                      step="0.01"
                      required
                      placeholder="Birim Fiyat (₺)"
                      value={hizmetForm.birimFiyat}
                      onChange={(e) => setHizmetForm({ ...hizmetForm, birimFiyat: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-navy/15 bg-ivory/50 text-sm"
                    />
                    <div className="flex gap-2">
                      {editHizmetId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditHizmetId(null);
                            setHizmetForm({ hizmetAdi: '', birimFiyat: '' });
                          }}
                          className="px-3 py-2.5 rounded-xl border border-navy/20 text-xs font-medium cursor-pointer"
                        >
                          İptal
                        </button>
                      )}
                      <button
                        type="submit"
                        className="flex-1 py-2.5 rounded-xl bg-navy text-ivory text-sm font-medium hover:bg-navy-light cursor-pointer"
                      >
                        {editHizmetId ? 'Güncelle' : 'Ek Hizmet Ekle'}
                      </button>
                    </div>
                  </form>

                  <div className="lg:col-span-2 bg-white rounded-2xl border border-cream shadow-sm overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-ivory text-navy/70 text-xs uppercase border-b border-cream">
                        <tr>
                          <th className="px-4 py-3">Hizmet Adı</th>
                          <th className="px-4 py-3">Birim Fiyat</th>
                          <th className="px-4 py-3 text-right">İşlem</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-cream">
                        {ekHizmetler.map((h) => (
                          <tr key={h.id} className="hover:bg-ivory/40">
                            <td className="px-4 py-3 font-medium text-navy">{h.hizmetAdi}</td>
                            <td className="px-4 py-3 font-semibold">{formatTL(h.birimFiyat)}</td>
                            <td className="px-4 py-3 text-right">
                              <div className="inline-flex gap-1">
                                <button
                                  onClick={() => {
                                    setEditHizmetId(h.id);
                                    setHizmetForm({
                                      hizmetAdi: h.hizmetAdi || '',
                                      birimFiyat: h.birimFiyat || '',
                                    });
                                  }}
                                  className="p-1.5 rounded-lg text-navy hover:bg-cream cursor-pointer"
                                  title="Düzenle"
                                >
                                  <Pencil className="w-4 h-4 text-gold-dark" />
                                </button>
                                <button
                                  onClick={() => handleEkHizmetSil(h.id)}
                                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                                  title="Sil"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* 4. SEKME: PERSONEL YÖNETİMİ */}
            {activeTab === 'personeller' && (
              <div className="space-y-6">
                <h1 className="text-2xl sm:text-3xl text-navy font-semibold">
                  Personel Yönetimi ({personeller.length})
                </h1>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <form
                    onSubmit={handlePersonelSubmit}
                    className="bg-white rounded-2xl border border-cream p-5 shadow-sm space-y-3 h-fit"
                  >
                    <h2 className="text-lg font-semibold text-navy">
                      {editPersonelId ? `Personel Düzenle (#${editPersonelId})` : 'Yeni Personel & Hesap'}
                    </h2>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        required
                        placeholder="Ad"
                        value={personelForm.ad}
                        onChange={(e) => setPersonelForm({ ...personelForm, ad: e.target.value })}
                        className="px-3 py-2 rounded-xl border border-navy/15 bg-ivory/50 text-sm"
                      />
                      <input
                        required
                        placeholder="Soyad"
                        value={personelForm.soyad}
                        onChange={(e) => setPersonelForm({ ...personelForm, soyad: e.target.value })}
                        className="px-3 py-2 rounded-xl border border-navy/15 bg-ivory/50 text-sm"
                      />
                    </div>

                    {!editPersonelId && (
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          required
                          placeholder="Kullanıcı Adı"
                          value={personelForm.kullaniciAdi}
                          onChange={(e) => setPersonelForm({ ...personelForm, kullaniciAdi: e.target.value })}
                          className="px-3 py-2 rounded-xl border border-navy/15 bg-ivory/50 text-sm"
                        />
                        <input
                          type="password"
                          required
                          minLength={4}
                          placeholder="Şifre"
                          value={personelForm.sifre}
                          onChange={(e) => setPersonelForm({ ...personelForm, sifre: e.target.value })}
                          className="px-3 py-2 rounded-xl border border-navy/15 bg-ivory/50 text-sm"
                        />
                      </div>
                    )}

                    <div>
                      <label className="text-[11px] text-navy/60 block mb-1">Görev</label>
                      <select
                        value={personelForm.gorev}
                        onChange={(e) => setPersonelForm({ ...personelForm, gorev: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-navy/15 bg-ivory/50 text-sm"
                      >
                        <option value="resepsiyonist">Resepsiyonist</option>
                        <option value="kat_gorevlisi">Kat Görevlisi</option>
                        <option value="yonetici">Yönetici</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[11px] text-navy/60 block mb-1">İşe Giriş Tarihi</label>
                      <input
                        type="date"
                        required
                        value={personelForm.iseGirisTarihi}
                        onChange={(e) => setPersonelForm({ ...personelForm, iseGirisTarihi: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-navy/15 bg-ivory/50 text-sm"
                      />
                    </div>

                    <div className="flex gap-2">
                      {editPersonelId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditPersonelId(null);
                            setPersonelForm({
                              kullaniciAdi: '',
                              sifre: '',
                              ad: '',
                              soyad: '',
                              gorev: 'resepsiyonist',
                              iseGirisTarihi: todayStr,
                            });
                          }}
                          className="px-3 py-2.5 rounded-xl border border-navy/20 text-xs font-medium cursor-pointer"
                        >
                          İptal
                        </button>
                      )}
                      <button
                        type="submit"
                        className="flex-1 py-2.5 rounded-xl bg-navy text-ivory text-sm font-medium hover:bg-navy-light cursor-pointer"
                      >
                        {editPersonelId ? 'Güncelle' : 'Personel Oluştur'}
                      </button>
                    </div>
                  </form>

                  <div className="lg:col-span-2 bg-white rounded-2xl border border-cream shadow-sm overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-ivory text-navy/70 text-xs uppercase border-b border-cream">
                        <tr>
                          <th className="px-4 py-3">Ad Soyad</th>
                          <th className="px-4 py-3">Görev</th>
                          <th className="px-4 py-3">Kullanıcı</th>
                          <th className="px-4 py-3">İşe Giriş</th>
                          <th className="px-4 py-3 text-right">İşlem</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-cream">
                        {personeller.map((p) => (
                          <tr key={p.id} className="hover:bg-ivory/40">
                            <td className="px-4 py-3 font-medium text-navy">
                              {p.ad} {p.soyad}
                            </td>
                            <td className="px-4 py-3 capitalize">
                              <span className="px-2.5 py-0.5 rounded-full bg-cream text-navy text-xs font-medium">
                                {String(p.gorev || '').replace('_', ' ')}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-xs text-navy/70">
                              {p.kullanici?.kullaniciAdi || '-'} ({p.kullanici?.rol || '-'})
                            </td>
                            <td className="px-4 py-3 text-xs text-navy/70">
                              {p.iseGirisTarihi || '-'}
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="inline-flex gap-1">
                                <button
                                  onClick={() => {
                                    setEditPersonelId(p.id);
                                    setPersonelForm({
                                      kullaniciAdi: p.kullanici?.kullaniciAdi || '',
                                      sifre: '',
                                      ad: p.ad || '',
                                      soyad: p.soyad || '',
                                      gorev: p.gorev || 'resepsiyonist',
                                      iseGirisTarihi: p.iseGirisTarihi || todayStr,
                                    });
                                  }}
                                  className="p-1.5 rounded-lg text-navy hover:bg-cream cursor-pointer"
                                  title="Düzenle"
                                >
                                  <Pencil className="w-4 h-4 text-gold-dark" />
                                </button>
                                <button
                                  onClick={() => handlePersonelSil(p.id)}
                                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                                  title="Sil"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* 5. SEKME: ÖDEME GEÇMİŞİ */}
            {activeTab === 'odemeler' && (
              <div className="space-y-5">
                <h1 className="text-2xl sm:text-3xl text-navy font-semibold">
                  Ödeme Geçmişi ({odemeler.length})
                </h1>

                <div className="bg-white rounded-2xl border border-cream shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-ivory text-navy/70 text-xs uppercase border-b border-cream">
                        <tr>
                          <th className="px-4 py-3.5">Ödeme #</th>
                          <th className="px-4 py-3.5">Konaklama / Oda</th>
                          <th className="px-4 py-3.5">Misafir</th>
                          <th className="px-4 py-3.5">Ödeme Türü</th>
                          <th className="px-4 py-3.5">Tarih</th>
                          <th className="px-4 py-3.5 text-right">Tutar</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-cream">
                        {pagedOdemeler.map((od) => (
                          <tr key={od.id} className="hover:bg-ivory/40">
                            <td className="px-4 py-3 font-medium">#{od.id}</td>
                            <td className="px-4 py-3">
                              Konaklama #{od.konaklama?.id} • Oda {od.konaklama?.rezervasyon?.oda?.odaNumarasi}
                            </td>
                            <td className="px-4 py-3">
                              {od.konaklama?.rezervasyon?.misafir?.ad}{' '}
                              {od.konaklama?.rezervasyon?.misafir?.soyad}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-xs font-medium uppercase ${
                                  od.odemeTuru === 'kart'
                                    ? 'bg-navy/10 text-navy'
                                    : 'bg-emerald-100 text-emerald-800'
                                }`}
                              >
                                {od.odemeTuru}
                              </span>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-xs text-navy/70">
                              {od.tarih ? new Date(od.tarih).toLocaleString('tr-TR') : '-'}
                            </td>
                            <td className="px-4 py-3 text-right font-bold text-navy">
                              {formatTL(od.tutar)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <Pagination
                    currentPage={odemePage}
                    totalItems={odemeler.length}
                    pageSize={PAGE_SIZE}
                    onPageChange={setOdemePage}
                  />
                </div>
              </div>
            )}

            {/* 6. SEKME: İŞLEM LOGLARI */}
            {activeTab === 'loglar' && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h1 className="text-2xl sm:text-3xl text-navy font-semibold">
                      Veritabanı İşlem Logları ({filtrelenmisLoglar.length})
                    </h1>
                    <p className="text-xs text-navy/60 mt-0.5">
                      MySQL AFTER INSERT / UPDATE trigger&apos;ları tarafından otomatik kaydedilir.
                    </p>
                  </div>

                  <select
                    value={logFiltre}
                    onChange={(e) => {
                      setLogFiltre(e.target.value);
                      setLogPage(1);
                    }}
                    className="px-3.5 py-2 rounded-xl border border-navy/15 bg-white text-sm"
                  >
                    <option value="hepsi">Tüm Tablolar</option>
                    <option value="Rezervasyon">Rezervasyon</option>
                    <option value="Odeme">Odeme</option>
                  </select>
                </div>

                <div className="bg-white rounded-2xl border border-cream shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-ivory text-navy/70 uppercase border-b border-cream">
                        <tr>
                          <th className="px-4 py-3">#</th>
                          <th className="px-4 py-3">Tablo</th>
                          <th className="px-4 py-3">İşlem</th>
                          <th className="px-4 py-3">Eski Veri</th>
                          <th className="px-4 py-3">Yeni Veri</th>
                          <th className="px-4 py-3">Zaman</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-cream font-mono">
                        {pagedLoglar.map((l) => (
                          <tr key={l.id} className="hover:bg-ivory/40">
                            <td className="px-4 py-2.5">{l.id}</td>
                            <td className="px-4 py-2.5 font-sans font-semibold text-navy">{l.tabloAdi}</td>
                            <td className="px-4 py-2.5">
                              <span className="px-2 py-0.5 rounded bg-gold/20 text-navy font-sans font-medium">
                                {l.islemTipi}
                              </span>
                            </td>
                            <td className="px-4 py-2.5 text-navy/60 max-w-xs break-all">{l.eskiVeri || '-'}</td>
                            <td className="px-4 py-2.5 text-navy max-w-xs break-all">{l.yeniVeri || '-'}</td>
                            <td className="px-4 py-2.5 whitespace-nowrap font-sans text-navy/60">
                              {l.islemZamani || l.tarih
                                ? new Date(l.islemZamani || l.tarih).toLocaleString('tr-TR')
                                : '-'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <Pagination
                    currentPage={logPage}
                    totalItems={filtrelenmisLoglar.length}
                    pageSize={PAGE_SIZE}
                    onPageChange={setLogPage}
                  />
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}